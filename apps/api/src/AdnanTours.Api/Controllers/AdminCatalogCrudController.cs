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
[Route("api/v{version:apiVersion}/admin/catalog")]
public sealed class AdminCatalogCrudController : ControllerBase
{
    private readonly IAdnanToursDbContext _db;

    public AdminCatalogCrudController(IAdnanToursDbContext db)
    {
        _db = db;
    }

    // Hotels
    [HttpGet("hotels")]
    [RequirePermission(PermissionConstants.HotelsUpdate)]
    public async Task<ActionResult<IReadOnlyList<Hotel>>> ListHotels(CancellationToken ct)
        => Ok(await _db.Hotels.AsNoTracking().Where(h => !h.IsDeleted).OrderByDescending(h => h.UpdatedAtUtc).ToListAsync(ct));

    [HttpPost("hotels")]
    [RequirePermission(PermissionConstants.HotelsCreate)]
    public async Task<ActionResult<Hotel>> CreateHotel([FromBody] Hotel hotel, CancellationToken ct)
    {
        _db.Hotels.Add(hotel);
        await _db.SaveChangesAsync(ct);
        return Created($"/api/v1/public/hotels/{hotel.Slug}", hotel);
    }

    [HttpPut("hotels/{id:guid}")]
    [RequirePermission(PermissionConstants.HotelsUpdate)]
    public async Task<IActionResult> UpdateHotel(Guid id, [FromBody] Hotel payload, CancellationToken ct)
    {
        var existing = await _db.Hotels.FirstOrDefaultAsync(h => h.Id == id && !h.IsDeleted, ct);
        if (existing is null) return NotFound();
        existing.NameEn = payload.NameEn;
        existing.NameAr = payload.NameAr;
        existing.DescriptionEn = payload.DescriptionEn;
        existing.DescriptionAr = payload.DescriptionAr;
        existing.AddressEn = payload.AddressEn;
        existing.AddressAr = payload.AddressAr;
        existing.Status = payload.Status;
        existing.IsFeatured = payload.IsFeatured;
        existing.StartingPrice = payload.StartingPrice;
        existing.CurrencyCode = payload.CurrencyCode;
        existing.PriceDisplayMode = payload.PriceDisplayMode;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpDelete("hotels/{id:guid}")]
    [RequirePermission(PermissionConstants.HotelsDelete)]
    public async Task<IActionResult> ArchiveHotel(Guid id, CancellationToken ct)
    {
        var existing = await _db.Hotels.FirstOrDefaultAsync(h => h.Id == id && !h.IsDeleted, ct);
        if (existing is null) return NotFound();
        existing.IsDeleted = true;
        existing.DeletedAtUtc = DateTimeOffset.UtcNow;
        existing.Status = PublicationStatus.Archived;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    // Trips
    [HttpGet("trips")]
    [RequirePermission(PermissionConstants.TripsUpdate)]
    public async Task<ActionResult<IReadOnlyList<Trip>>> ListTrips(CancellationToken ct)
        => Ok(await _db.Trips.AsNoTracking().Where(t => !t.IsDeleted).OrderByDescending(t => t.UpdatedAtUtc).ToListAsync(ct));

    [HttpPost("trips")]
    [RequirePermission(PermissionConstants.TripsCreate)]
    public async Task<ActionResult<Trip>> CreateTrip([FromBody] Trip trip, CancellationToken ct)
    {
        _db.Trips.Add(trip);
        await _db.SaveChangesAsync(ct);
        return Created($"/api/v1/public/trips/{trip.Slug}", trip);
    }

    [HttpPut("trips/{id:guid}")]
    [RequirePermission(PermissionConstants.TripsUpdate)]
    public async Task<IActionResult> UpdateTrip(Guid id, [FromBody] Trip payload, CancellationToken ct)
    {
        var existing = await _db.Trips.FirstOrDefaultAsync(t => t.Id == id && !t.IsDeleted, ct);
        if (existing is null) return NotFound();
        existing.NameEn = payload.NameEn;
        existing.NameAr = payload.NameAr;
        existing.ShortDescriptionEn = payload.ShortDescriptionEn;
        existing.ShortDescriptionAr = payload.ShortDescriptionAr;
        existing.FullDescriptionEn = payload.FullDescriptionEn;
        existing.FullDescriptionAr = payload.FullDescriptionAr;
        existing.DepartureLocationEn = payload.DepartureLocationEn;
        existing.DepartureLocationAr = payload.DepartureLocationAr;
        existing.DurationDays = payload.DurationDays;
        existing.Price = payload.Price;
        existing.CurrencyCode = payload.CurrencyCode;
        existing.Status = payload.Status;
        existing.IsFeatured = payload.IsFeatured;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpDelete("trips/{id:guid}")]
    [RequirePermission(PermissionConstants.TripsDelete)]
    public async Task<IActionResult> ArchiveTrip(Guid id, CancellationToken ct)
    {
        var existing = await _db.Trips.FirstOrDefaultAsync(t => t.Id == id && !t.IsDeleted, ct);
        if (existing is null) return NotFound();
        existing.IsDeleted = true;
        existing.DeletedAtUtc = DateTimeOffset.UtcNow;
        existing.Status = PublicationStatus.Archived;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    // Cars
    [HttpGet("cars")]
    [RequirePermission(PermissionConstants.CarsManage)]
    public async Task<ActionResult<IReadOnlyList<Car>>> ListCars(CancellationToken ct)
        => Ok(await _db.Cars.AsNoTracking().Where(c => !c.IsDeleted).OrderByDescending(c => c.UpdatedAtUtc).ToListAsync(ct));

    [HttpPost("cars")]
    [RequirePermission(PermissionConstants.CarsManage)]
    public async Task<ActionResult<Car>> CreateCar([FromBody] Car car, CancellationToken ct)
    {
        _db.Cars.Add(car);
        await _db.SaveChangesAsync(ct);
        return Created($"/api/v1/public/cars/{car.Slug}", car);
    }

    [HttpPut("cars/{id:guid}")]
    [RequirePermission(PermissionConstants.CarsManage)]
    public async Task<IActionResult> UpdateCar(Guid id, [FromBody] Car payload, CancellationToken ct)
    {
        var existing = await _db.Cars.FirstOrDefaultAsync(c => c.Id == id && !c.IsDeleted, ct);
        if (existing is null) return NotFound();
        existing.Make = payload.Make;
        existing.Model = payload.Model;
        existing.Year = payload.Year;
        existing.Transmission = payload.Transmission;
        existing.PassengerCapacity = payload.PassengerCapacity;
        existing.LuggageCapacity = payload.LuggageCapacity;
        existing.DailyPrice = payload.DailyPrice;
        existing.CurrencyCode = payload.CurrencyCode;
        existing.Status = payload.Status;
        existing.IsFeatured = payload.IsFeatured;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpDelete("cars/{id:guid}")]
    [RequirePermission(PermissionConstants.CarsManage)]
    public async Task<IActionResult> ArchiveCar(Guid id, CancellationToken ct)
    {
        var existing = await _db.Cars.FirstOrDefaultAsync(c => c.Id == id && !c.IsDeleted, ct);
        if (existing is null) return NotFound();
        existing.IsDeleted = true;
        existing.DeletedAtUtc = DateTimeOffset.UtcNow;
        existing.Status = PublicationStatus.Archived;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    // Offers
    [HttpGet("offers")]
    [RequirePermission(PermissionConstants.OffersManage)]
    public async Task<ActionResult<IReadOnlyList<Offer>>> ListOffers(CancellationToken ct)
        => Ok(await _db.Offers.AsNoTracking().Where(o => !o.IsDeleted).OrderByDescending(o => o.StartsAtUtc).ToListAsync(ct));

    [HttpPost("offers")]
    [RequirePermission(PermissionConstants.OffersManage)]
    public async Task<ActionResult<Offer>> CreateOffer([FromBody] Offer offer, CancellationToken ct)
    {
        _db.Offers.Add(offer);
        await _db.SaveChangesAsync(ct);
        return Created(string.Empty, offer);
    }

    [HttpPut("offers/{id:guid}")]
    [RequirePermission(PermissionConstants.OffersManage)]
    public async Task<IActionResult> UpdateOffer(Guid id, [FromBody] Offer payload, CancellationToken ct)
    {
        var existing = await _db.Offers.FirstOrDefaultAsync(o => o.Id == id && !o.IsDeleted, ct);
        if (existing is null) return NotFound();
        existing.TitleEn = payload.TitleEn;
        existing.TitleAr = payload.TitleAr;
        existing.DescriptionEn = payload.DescriptionEn;
        existing.DescriptionAr = payload.DescriptionAr;
        existing.DiscountPercent = payload.DiscountPercent;
        existing.StartsAtUtc = payload.StartsAtUtc;
        existing.EndsAtUtc = payload.EndsAtUtc;
        existing.Status = payload.Status;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpDelete("offers/{id:guid}")]
    [RequirePermission(PermissionConstants.OffersManage)]
    public async Task<IActionResult> ArchiveOffer(Guid id, CancellationToken ct)
    {
        var existing = await _db.Offers.FirstOrDefaultAsync(o => o.Id == id && !o.IsDeleted, ct);
        if (existing is null) return NotFound();
        existing.IsDeleted = true;
        existing.DeletedAtUtc = DateTimeOffset.UtcNow;
        existing.Status = PublicationStatus.Archived;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    // Destinations & FAQs
    [HttpGet("destinations")]
    [RequirePermission(PermissionConstants.ContentManage)]
    public async Task<ActionResult<IReadOnlyList<Destination>>> ListDestinations(CancellationToken ct)
        => Ok(await _db.Destinations.AsNoTracking().Where(d => !d.IsDeleted).OrderBy(d => d.NameEn).ToListAsync(ct));

    [HttpPost("destinations")]
    [RequirePermission(PermissionConstants.ContentManage)]
    public async Task<ActionResult<Destination>> CreateDestination([FromBody] Destination destination, CancellationToken ct)
    {
        _db.Destinations.Add(destination);
        await _db.SaveChangesAsync(ct);
        return Created(string.Empty, destination);
    }

    [HttpGet("faqs")]
    [RequirePermission(PermissionConstants.ContentManage)]
    public async Task<ActionResult<IReadOnlyList<FaqItem>>> ListFaqs(CancellationToken ct)
        => Ok(await _db.FaqItems.AsNoTracking().OrderBy(f => f.SortOrder).ToListAsync(ct));

    [HttpPost("faqs")]
    [RequirePermission(PermissionConstants.ContentManage)]
    public async Task<ActionResult<FaqItem>> CreateFaq([FromBody] FaqItem faq, CancellationToken ct)
    {
        _db.FaqItems.Add(faq);
        await _db.SaveChangesAsync(ct);
        return Created(string.Empty, faq);
    }
}
