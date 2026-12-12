using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using AdnanTours.Domain.Entities;
using AdnanTours.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace AdnanTours.Infrastructure.Services;

public sealed class AuthTokenService
{
    private readonly AdnanToursDbContext _db;
    private readonly UserManager<ApplicationIdentityUser> _userManager;
    private readonly IConfiguration _config;

    public AuthTokenService(
        AdnanToursDbContext db,
        UserManager<ApplicationIdentityUser> userManager,
        IConfiguration config)
    {
        _db = db;
        _userManager = userManager;
        _config = config;
    }

    public async Task<(string AccessToken, DateTimeOffset ExpiresAtUtc, string RawRefreshToken, IReadOnlyList<string> Roles, IReadOnlyList<string> Permissions)> IssueTokensAsync(
        ApplicationIdentityUser identityUser,
        StaffAccount staffAccount,
        string clientIp,
        CancellationToken cancellationToken)
    {
        var roles = (await _userManager.GetRolesAsync(identityUser)).ToList();
        var permissions = await _db.RolePermissions
            .AsNoTracking()
            .Where(rp => roles.Contains(rp.RoleName))
            .Select(rp => rp.PermissionCode)
            .Distinct()
            .ToListAsync(cancellationToken);

        var signingKey = _config["Jwt:SigningKey"]
            ?? throw new InvalidOperationException("Jwt:SigningKey is not configured.");
        var issuer = _config["Jwt:Issuer"] ?? "https://api.adnan-tours.com";
        var audience = _config["Jwt:Audience"] ?? "https://adnan-tours.com";
        var accessMinutes = int.TryParse(_config["Jwt:AccessTokenMinutes"], out var mins) ? mins : 15;
        var refreshDays = int.TryParse(_config["Jwt:RefreshTokenDays"], out var days) ? days : 14;

        var expiresAt = DateTimeOffset.UtcNow.AddMinutes(accessMinutes);
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, staffAccount.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, staffAccount.Email),
            new("name", staffAccount.FullName),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };
        claims.AddRange(roles.Select(r => new Claim(ClaimTypes.Role, r)));
        claims.AddRange(permissions.Select(p => new Claim("permission", p)));

        var creds = new SigningCredentials(
            new SymmetricSecurityKey(Encoding.UTF8.GetBytes(signingKey)),
            SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: expiresAt.UtcDateTime,
            signingCredentials: creds);

        var rawRefreshToken = Convert.ToBase64String(RandomNumberGenerator.GetBytes(64));
        var refreshHash = HashToken(rawRefreshToken);

        _db.RefreshTokens.Add(new RefreshToken
        {
            StaffAccountId = staffAccount.Id,
            TokenHash = refreshHash,
            ExpiresAtUtc = DateTimeOffset.UtcNow.AddDays(refreshDays),
            CreatedByIp = clientIp
        });

        await _db.SaveChangesAsync(cancellationToken);
        return (new JwtSecurityTokenHandler().WriteToken(token), expiresAt, rawRefreshToken, roles, permissions);
    }

    public async Task<RefreshToken?> RotateRefreshTokenAsync(string rawRefreshToken, string clientIp, CancellationToken cancellationToken)
    {
        var hash = HashToken(rawRefreshToken);
        var existing = await _db.RefreshTokens
            .Include(rt => rt.StaffAccount)
            .FirstOrDefaultAsync(rt => rt.TokenHash == hash, cancellationToken);

        if (existing is null) return null;

        if (!existing.IsActive)
        {
            // Token reuse detected: revoke all active tokens for this account
            var activeTokens = await _db.RefreshTokens
                .Where(rt => rt.StaffAccountId == existing.StaffAccountId && rt.RevokedAtUtc == null)
                .ToListAsync(cancellationToken);
            foreach (var active in activeTokens)
            {
                active.RevokedAtUtc = DateTimeOffset.UtcNow;
            }
            await _db.SaveChangesAsync(cancellationToken);
            return null;
        }

        existing.RevokedAtUtc = DateTimeOffset.UtcNow;
        await _db.SaveChangesAsync(cancellationToken);
        return existing;
    }

    public async Task RevokeRefreshTokenAsync(string rawRefreshToken, CancellationToken cancellationToken)
    {
        var hash = HashToken(rawRefreshToken);
        var existing = await _db.RefreshTokens.FirstOrDefaultAsync(rt => rt.TokenHash == hash, cancellationToken);
        if (existing is not null && existing.RevokedAtUtc is null)
        {
            existing.RevokedAtUtc = DateTimeOffset.UtcNow;
            await _db.SaveChangesAsync(cancellationToken);
        }
    }

    public static string HashToken(string rawToken)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(rawToken));
        return Convert.ToHexString(bytes);
    }
}
