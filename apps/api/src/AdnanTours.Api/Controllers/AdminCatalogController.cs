using AdnanTours.Api.Security;
using AdnanTours.Application.Abstractions;
using AdnanTours.Domain.Entities;
using AdnanTours.Domain.Enums;
using Asp.Versioning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AdnanTours.Api.Controllers;

[ApiController]
[Authorize]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/admin")]
public sealed class AdminCatalogController : ControllerBase
{
    private readonly IAdnanToursDbContext _db;
    private readonly IMediaStorageService _storage;

    public AdminCatalogController(IAdnanToursDbContext db, IMediaStorageService storage)
    {
        _db = db;
        _storage = storage;
    }

    [HttpPost("media/upload")]
    [RequirePermission(PermissionConstants.MediaManage)]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<ActionResult<MediaAsset>> UploadMedia(
        IFormFile file,
        [FromForm] string category = "general",
        [FromForm] string? altTextEn = null,
        [FromForm] string? altTextAr = null,
        CancellationToken ct = default)
    {
        if (file is null || file.Length == 0)
        {
            return BadRequest(new ProblemDetails { Title = "Empty file upload." });
        }

        await using var stream = file.OpenReadStream();
        var (storageKey, publicUrl) = await _storage.SaveAsync(stream, Path.GetFileName(file.FileName), file.ContentType, ct);

        var asset = new MediaAsset
        {
            FileName = Path.GetFileName(file.FileName),
            StorageKey = storageKey,
            ContentType = file.ContentType,
            SizeBytes = file.Length,
            PublicUrl = publicUrl,
            Category = category,
            AltTextEn = altTextEn,
            AltTextAr = altTextAr
        };

        _db.MediaAssets.Add(asset);
        await _db.SaveChangesAsync(ct);
        return Created(publicUrl, asset);
    }

    [HttpPut("content/{slug}")]
    [RequirePermission(PermissionConstants.ContentManage)]
    public async Task<IActionResult> UpsertContent(string slug, [FromBody] PageContent payload, CancellationToken ct)
    {
        var existing = await _db.PageContents.FirstOrDefaultAsync(p => p.Slug == slug, ct);
        if (existing is null)
        {
            payload.Slug = slug;
            _db.PageContents.Add(payload);
        }
        else
        {
            existing.TitleEn = payload.TitleEn;
            existing.TitleAr = payload.TitleAr;
            existing.BodyEn = payload.BodyEn;
            existing.BodyAr = payload.BodyAr;
            existing.SectionsJson = payload.SectionsJson;
            existing.Seo = payload.Seo;
        }
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPut("settings")]
    [RequirePermission(PermissionConstants.SettingsManage)]
    public async Task<IActionResult> UpdateSettings([FromBody] BusinessSetting payload, CancellationToken ct)
    {
        var existing = await _db.BusinessSettings.FirstOrDefaultAsync(ct);
        if (existing is null) return NotFound();

        existing.BusinessNameEn = payload.BusinessNameEn;
        existing.BusinessNameAr = payload.BusinessNameAr;
        existing.TaglineEn = payload.TaglineEn;
        existing.TaglineAr = payload.TaglineAr;
        existing.AddressEn = payload.AddressEn;
        existing.AddressAr = payload.AddressAr;
        existing.Phone = payload.Phone;
        existing.WhatsAppNumber = payload.WhatsAppNumber;
        existing.Email = payload.Email;
        existing.BusinessHoursEn = payload.BusinessHoursEn;
        existing.BusinessHoursAr = payload.BusinessHoursAr;
        existing.SocialLinksJson = payload.SocialLinksJson;
        existing.VerifiedLatitude = payload.VerifiedLatitude;
        existing.VerifiedLongitude = payload.VerifiedLongitude;

        await _db.SaveChangesAsync(ct);
        return NoContent();
    }
}
