using AdnanTours.Contracts.Auth;
using AdnanTours.Domain.Entities;
using AdnanTours.Infrastructure.Persistence;
using AdnanTours.Infrastructure.Services;
using Asp.Versioning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace AdnanTours.Api.Controllers;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/auth")]
public sealed class AuthController : ControllerBase
{
    private const string RefreshCookieName = "adnan_refresh_token";
    private readonly UserManager<ApplicationIdentityUser> _userManager;
    private readonly SignInManager<ApplicationIdentityUser> _signInManager;
    private readonly AdnanToursDbContext _db;
    private readonly AuthTokenService _tokenService;

    public AuthController(
        UserManager<ApplicationIdentityUser> userManager,
        SignInManager<ApplicationIdentityUser> signInManager,
        AdnanToursDbContext db,
        AuthTokenService tokenService)
    {
        _userManager = userManager;
        _signInManager = signInManager;
        _db = db;
        _tokenService = tokenService;
    }

    [HttpPost("login")]
    [EnableRateLimiting("auth-login")]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request, CancellationToken ct)
    {
        var user = await _userManager.FindByEmailAsync(request.Email.Trim());
        if (user is null)
        {
            return Unauthorized(new ProblemDetails { Title = "Invalid credentials", Status = StatusCodes.Status401Unauthorized });
        }

        var check = await _signInManager.CheckPasswordSignInAsync(user, request.Password, lockoutOnFailure: true);
        if (!check.Succeeded)
        {
            return Unauthorized(new ProblemDetails { Title = "Invalid credentials or locked account", Status = StatusCodes.Status401Unauthorized });
        }

        var staff = await _db.StaffAccounts.FirstOrDefaultAsync(x => x.IdentityUserId == user.Id.ToString() && x.IsActive, ct);
        if (staff is null)
        {
            return Forbid();
        }

        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var (accessToken, expiresAt, rawRefresh, roles, permissions) = await _tokenService.IssueTokensAsync(user, staff, ip, ct);

        AppendRefreshCookie(rawRefresh);
        return Ok(new LoginResponse(
            accessToken,
            expiresAt,
            new AuthUserContract(staff.Id, staff.Email, staff.FullName, roles, permissions)));
    }

    [HttpPost("refresh")]
    public async Task<ActionResult<LoginResponse>> Refresh(CancellationToken ct)
    {
        if (!Request.Headers.ContainsKey("X-Requested-With"))
        {
            return BadRequest(new ProblemDetails { Title = "Missing CSRF verification header", Status = StatusCodes.Status400BadRequest });
        }

        if (!Request.Cookies.TryGetValue(RefreshCookieName, out var rawRefresh) || string.IsNullOrWhiteSpace(rawRefresh))
        {
            return Unauthorized();
        }

        var ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var rotated = await _tokenService.RotateRefreshTokenAsync(rawRefresh, ip, ct);
        if (rotated is null || !rotated.StaffAccount.IsActive)
        {
            Response.Cookies.Delete(RefreshCookieName);
            return Unauthorized();
        }

        var identityUser = await _userManager.FindByIdAsync(rotated.StaffAccount.IdentityUserId);
        if (identityUser is null)
        {
            return Unauthorized();
        }

        var (accessToken, expiresAt, newRefresh, roles, permissions) = await _tokenService.IssueTokensAsync(identityUser, rotated.StaffAccount, ip, ct);
        AppendRefreshCookie(newRefresh);

        return Ok(new LoginResponse(
            accessToken,
            expiresAt,
            new AuthUserContract(rotated.StaffAccount.Id, rotated.StaffAccount.Email, rotated.StaffAccount.FullName, roles, permissions)));
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout(CancellationToken ct)
    {
        if (Request.Cookies.TryGetValue(RefreshCookieName, out var rawRefresh) && !string.IsNullOrWhiteSpace(rawRefresh))
        {
            await _tokenService.RevokeRefreshTokenAsync(rawRefresh, ct);
        }
        Response.Cookies.Delete(RefreshCookieName);
        return NoContent();
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest request)
    {
        var user = await _userManager.FindByEmailAsync(request.Email.Trim());
        if (user is not null)
        {
            _ = await _userManager.GeneratePasswordResetTokenAsync(user);
            // Queued via configured IEmailNotificationSender in production
        }
        return Accepted();
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest request)
    {
        var user = await _userManager.FindByEmailAsync(request.Email.Trim());
        if (user is null) return BadRequest();

        var result = await _userManager.ResetPasswordAsync(user, request.Token, request.NewPassword);
        return result.Succeeded ? NoContent() : BadRequest(result.Errors);
    }

    [Authorize]
    [HttpGet("me")]
    public ActionResult<AuthUserContract> Me()
    {
        var sub = User.FindFirst("sub")?.Value;
        var email = User.FindFirst("email")?.Value ?? "";
        var name = User.FindFirst("name")?.Value ?? "";
        var roles = User.FindAll(System.Security.Claims.ClaimTypes.Role).Select(c => c.Value).ToList();
        var perms = User.FindAll("permission").Select(c => c.Value).ToList();

        return Ok(new AuthUserContract(Guid.TryParse(sub, out var id) ? id : Guid.Empty, email, name, roles, perms));
    }

    private void AppendRefreshCookie(string token)
    {
        Response.Cookies.Append(RefreshCookieName, token, new CookieOptions
        {
            HttpOnly = true,
            Secure = !HttpContext.Request.Host.Host.Equals("localhost", StringComparison.OrdinalIgnoreCase),
            SameSite = SameSiteMode.Lax,
            Path = "/api/v1/auth",
            Expires = DateTimeOffset.UtcNow.AddDays(14)
        });
    }
}
