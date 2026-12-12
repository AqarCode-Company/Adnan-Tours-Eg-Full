using AdnanTours.Application.Abstractions;
using AdnanTours.Application.Services;
using AdnanTours.Contracts.Common;
using AdnanTours.Contracts.Inquiries;
using AdnanTours.Contracts.Public;
using AdnanTours.Domain.Enums;
using Asp.Versioning;
using FluentValidation;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace AdnanTours.Api.Controllers;

[ApiController]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/public")]
public sealed class PublicController : ControllerBase
{
    private readonly IAdnanToursDbContext _db;
    private readonly InquiryWorkflowService _inquiryService;

    public PublicController(IAdnanToursDbContext db, InquiryWorkflowService inquiryService)
    {
        _db = db;
        _inquiryService = inquiryService;
    }

    [HttpGet("settings")]
    public async Task<ActionResult<BusinessSettingsContract>> GetSettings(CancellationToken ct)
    {
        var s = await _db.BusinessSettings.AsNoTracking().FirstOrDefaultAsync(ct);
        if (s is null) return NotFound();

        var social = JsonSerializer.Deserialize<Dictionary<string, string>>(s.SocialLinksJson) ?? new();
        return Ok(new BusinessSettingsContract(
            s.BusinessNameEn, s.BusinessNameAr, s.TaglineEn, s.TaglineAr,
            s.AddressEn, s.AddressAr, s.Phone, s.WhatsAppNumber, s.Email,
            s.WebsiteUrl, s.DefaultLocale, s.DefaultCurrency,
            s.BusinessHoursEn, s.BusinessHoursAr, social, s.PaymentEnabled,
            s.VerifiedLatitude, s.VerifiedLongitude));
    }

    [HttpGet("destinations")]
    public async Task<ActionResult<IReadOnlyList<DestinationContract>>> GetDestinations(CancellationToken ct)
    {
        var items = await _db.Destinations
            .AsNoTracking()
            .Where(d => !d.IsDeleted && d.Status == PublicationStatus.Published)
            .OrderByDescending(d => d.IsFeatured)
            .ThenBy(d => d.NameEn)
            .Select(d => new DestinationContract(
                d.Id, d.Slug, d.NameEn, d.NameAr, d.CountryEn, d.CountryAr,
                d.SummaryEn, d.SummaryAr, d.CoverImageUrl, d.IsFeatured, d.Status))
            .ToListAsync(ct);

        return Ok(items);
    }

    [HttpGet("hotels")]
    public async Task<ActionResult<PagedResult<HotelContract>>> GetHotels(
        [FromQuery] string? destination,
        [FromQuery] string? q,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 12,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 48);

        var query = _db.Hotels
            .AsNoTracking()
            .Include(h => h.Destination)
            .Include(h => h.Amenities)
            .Include(h => h.Images)
            .Where(h => !h.IsDeleted && h.Status == PublicationStatus.Published);

        if (!string.IsNullOrWhiteSpace(destination))
            query = query.Where(h => h.Destination.Slug == destination);
        if (!string.IsNullOrWhiteSpace(q))
            query = query.Where(h => EF.Functions.ILike(h.NameEn, $"%{q}%") || EF.Functions.ILike(h.NameAr, $"%{q}%"));

        var total = await query.CountAsync(ct);
        var rows = await query
            .OrderByDescending(h => h.IsFeatured)
            .ThenBy(h => h.NameEn)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        var contracts = rows.Select(MapHotel).ToList();
        return Ok(new PagedResult<HotelContract>(contracts, page, pageSize, total, (int)Math.Ceiling(total / (double)pageSize)));
    }

    [HttpGet("hotels/{slug}")]
    public async Task<ActionResult<HotelContract>> GetHotelBySlug(string slug, CancellationToken ct)
    {
        var hotel = await _db.Hotels
            .AsNoTracking()
            .Include(h => h.Destination)
            .Include(h => h.Amenities)
            .Include(h => h.Images)
            .FirstOrDefaultAsync(h => h.Slug == slug && !h.IsDeleted && h.Status == PublicationStatus.Published, ct);

        return hotel is null ? NotFound() : Ok(MapHotel(hotel));
    }

    [HttpGet("trips")]
    public async Task<ActionResult<PagedResult<TripContract>>> GetTrips(
        [FromQuery] string? destination,
        [FromQuery] string? category,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 12,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 48);

        var query = _db.Trips
            .AsNoTracking()
            .Include(t => t.Category)
            .Include(t => t.Destination)
            .Include(t => t.Images)
            .Where(t => !t.IsDeleted && t.Status == PublicationStatus.Published);

        if (!string.IsNullOrWhiteSpace(destination))
            query = query.Where(t => t.Destination.Slug == destination);
        if (!string.IsNullOrWhiteSpace(category))
            query = query.Where(t => t.Category.Slug == category);

        var total = await query.CountAsync(ct);
        var rows = await query
            .OrderByDescending(t => t.IsFeatured)
            .ThenBy(t => t.NameEn)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return Ok(new PagedResult<TripContract>(rows.Select(MapTrip).ToList(), page, pageSize, total, (int)Math.Ceiling(total / (double)pageSize)));
    }

    [HttpGet("trips/{slug}")]
    public async Task<ActionResult<TripContract>> GetTripBySlug(string slug, CancellationToken ct)
    {
        var trip = await _db.Trips
            .AsNoTracking()
            .Include(t => t.Category)
            .Include(t => t.Destination)
            .Include(t => t.ItineraryItems)
            .Include(t => t.Inclusions)
            .Include(t => t.Exclusions)
            .Include(t => t.Departures)
            .Include(t => t.Images)
            .FirstOrDefaultAsync(t => t.Slug == slug && !t.IsDeleted && t.Status == PublicationStatus.Published, ct);

        return trip is null ? NotFound() : Ok(MapTrip(trip));
    }

    [HttpGet("cars")]
    public async Task<ActionResult<PagedResult<CarContract>>> GetCars(
        [FromQuery] TransmissionType? transmission,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 12,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 48);

        var query = _db.Cars
            .AsNoTracking()
            .Include(c => c.Category)
            .Include(c => c.Images)
            .Where(c => !c.IsDeleted && c.Status == PublicationStatus.Published);

        if (transmission.HasValue)
            query = query.Where(c => c.Transmission == transmission.Value);

        var total = await query.CountAsync(ct);
        var rows = await query.OrderByDescending(c => c.IsFeatured).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(ct);

        var items = rows.Select(c => new CarContract(
            c.Id, c.Slug, c.Make, c.Model, c.Year, c.CategoryId, c.Category.NameEn, c.Category.NameAr,
            c.Transmission, c.PassengerCapacity, c.LuggageCapacity, c.FuelTypeEn, c.FuelTypeAr,
            c.DailyPrice, c.CurrencyCode, c.RentalConditionsEn, c.RentalConditionsAr,
            c.AvailabilityLabelEn, c.AvailabilityLabelAr,
            c.Images.OrderBy(i => i.SortOrder).Select(i => new MediaImageContract(i.Url, i.AltTextEn, i.AltTextAr, i.SortOrder)).ToList(),
            c.IsFeatured, c.Status)).ToList();

        return Ok(new PagedResult<CarContract>(items, page, pageSize, total, (int)Math.Ceiling(total / (double)pageSize)));
    }

    [HttpGet("cars/{slug}")]
    public async Task<ActionResult<CarContract>> GetCarBySlug(string slug, CancellationToken ct)
    {
        var c = await _db.Cars
            .AsNoTracking()
            .Include(x => x.Category)
            .Include(x => x.Images)
            .FirstOrDefaultAsync(x => x.Slug == slug && !x.IsDeleted && x.Status == PublicationStatus.Published, ct);

        if (c is null) return NotFound();

        return Ok(new CarContract(
            c.Id, c.Slug, c.Make, c.Model, c.Year, c.CategoryId, c.Category.NameEn, c.Category.NameAr,
            c.Transmission, c.PassengerCapacity, c.LuggageCapacity, c.FuelTypeEn, c.FuelTypeAr,
            c.DailyPrice, c.CurrencyCode, c.RentalConditionsEn, c.RentalConditionsAr,
            c.AvailabilityLabelEn, c.AvailabilityLabelAr,
            c.Images.OrderBy(i => i.SortOrder).Select(i => new MediaImageContract(i.Url, i.AltTextEn, i.AltTextAr, i.SortOrder)).ToList(),
            c.IsFeatured, c.Status));
    }

    [HttpGet("offers")]
    public async Task<ActionResult<IReadOnlyList<OfferContract>>> GetOffers(CancellationToken ct)
    {
        var now = DateTimeOffset.UtcNow;
        var offers = await _db.Offers
            .AsNoTracking()
            .Where(o => !o.IsDeleted && o.Status == PublicationStatus.Published && o.EndsAtUtc >= now)
            .OrderByDescending(o => o.IsFeatured)
            .ThenBy(o => o.EndsAtUtc)
            .Select(o => new OfferContract(
                o.Id, o.Slug, o.TitleEn, o.TitleAr, o.DescriptionEn, o.DescriptionAr,
                o.DiscountPercent, o.StartsAtUtc, o.EndsAtUtc, o.BannerImageUrl, o.IsFeatured, o.Status))
            .ToListAsync(ct);

        return Ok(offers);
    }

    [HttpGet("home")]
    public async Task<ActionResult<HomeOverviewContract>> GetHomeOverview(CancellationToken ct)
    {
        var now = DateTimeOffset.UtcNow;
        var s = await _db.BusinessSettings.AsNoTracking().FirstOrDefaultAsync(ct);
        BusinessSettingsContract? settings = s is null
            ? null
            : new BusinessSettingsContract(
                s.BusinessNameEn, s.BusinessNameAr, s.TaglineEn, s.TaglineAr,
                s.AddressEn, s.AddressAr, s.Phone, s.WhatsAppNumber, s.Email,
                s.WebsiteUrl, s.DefaultLocale, s.DefaultCurrency,
                s.BusinessHoursEn, s.BusinessHoursAr,
                JsonSerializer.Deserialize<Dictionary<string, string>>(s.SocialLinksJson) ?? new(),
                s.PaymentEnabled, s.VerifiedLatitude, s.VerifiedLongitude);

        var destinations = await _db.Destinations.AsNoTracking()
            .Where(d => !d.IsDeleted && d.Status == PublicationStatus.Published)
            .OrderByDescending(d => d.IsFeatured).Take(6)
            .Select(d => new DestinationContract(d.Id, d.Slug, d.NameEn, d.NameAr, d.CountryEn, d.CountryAr, d.SummaryEn, d.SummaryAr, d.CoverImageUrl, d.IsFeatured, d.Status))
            .ToListAsync(ct);

        var hotelRows = await _db.Hotels.AsNoTracking()
            .Include(h => h.Destination).Include(h => h.Amenities).Include(h => h.Images)
            .Where(h => !h.IsDeleted && h.Status == PublicationStatus.Published)
            .OrderByDescending(h => h.IsFeatured).Take(6)
            .ToListAsync(ct);

        var tripRows = await _db.Trips.AsNoTracking()
            .Include(t => t.Category).Include(t => t.Destination).Include(t => t.Images)
            .Where(t => !t.IsDeleted && t.Status == PublicationStatus.Published)
            .OrderByDescending(t => t.IsFeatured).Take(6)
            .ToListAsync(ct);

        var carRows = await _db.Cars.AsNoTracking()
            .Include(c => c.Category).Include(c => c.Images)
            .Where(c => !c.IsDeleted && c.Status == PublicationStatus.Published)
            .OrderByDescending(c => c.IsFeatured).Take(4)
            .ToListAsync(ct);

        var offers = await _db.Offers.AsNoTracking()
            .Where(o => !o.IsDeleted && o.Status == PublicationStatus.Published && o.EndsAtUtc >= now)
            .OrderByDescending(o => o.IsFeatured).Take(4)
            .Select(o => new OfferContract(o.Id, o.Slug, o.TitleEn, o.TitleAr, o.DescriptionEn, o.DescriptionAr, o.DiscountPercent, o.StartsAtUtc, o.EndsAtUtc, o.BannerImageUrl, o.IsFeatured, o.Status))
            .ToListAsync(ct);

        var faqs = await _db.FaqItems.AsNoTracking()
            .Where(f => f.IsPublished).OrderBy(f => f.SortOrder)
            .Select(f => new FaqItemContract(f.Id, f.QuestionEn, f.QuestionAr, f.AnswerEn, f.AnswerAr, f.SortOrder, f.IsPublished))
            .ToListAsync(ct);

        var testimonials = await _db.Testimonials.AsNoTracking()
            .Where(t => t.IsPublished && t.IsVerified)
            .Select(t => new TestimonialContract(t.Id, t.AuthorName, t.AuthorRoleEn, t.AuthorRoleAr, t.QuoteEn, t.QuoteAr, t.IsVerified, t.IsPublished))
            .ToListAsync(ct);

        var cars = carRows.Select(c => new CarContract(
            c.Id, c.Slug, c.Make, c.Model, c.Year, c.CategoryId, c.Category.NameEn, c.Category.NameAr,
            c.Transmission, c.PassengerCapacity, c.LuggageCapacity, c.FuelTypeEn, c.FuelTypeAr,
            c.DailyPrice, c.CurrencyCode, c.RentalConditionsEn, c.RentalConditionsAr,
            c.AvailabilityLabelEn, c.AvailabilityLabelAr,
            c.Images.OrderBy(i => i.SortOrder).Select(i => new MediaImageContract(i.Url, i.AltTextEn, i.AltTextAr, i.SortOrder)).ToList(),
            c.IsFeatured, c.Status)).ToList();

        return Ok(new HomeOverviewContract(
            settings,
            destinations,
            hotelRows.Select(MapHotel).ToList(),
            tripRows.Select(MapTrip).ToList(),
            cars,
            offers,
            faqs,
            testimonials));
    }

    [HttpGet("content/{slug}")]
    public async Task<ActionResult<PageContentContract>> GetContent(string slug, CancellationToken ct)
    {
        var page = await _db.PageContents.AsNoTracking().FirstOrDefaultAsync(p => p.Slug == slug, ct);
        if (page is null) return NotFound();

        return Ok(new PageContentContract(
            page.Slug, page.TitleEn, page.TitleAr, page.BodyEn, page.BodyAr, page.SectionsJson,
            new SeoMetadataContract(page.Seo.SeoTitleEn, page.Seo.SeoTitleAr, page.Seo.MetaDescriptionEn, page.Seo.MetaDescriptionAr, page.Seo.CanonicalUrl, page.Seo.OgImageUrl, page.Seo.NoIndex),
            page.UpdatedAtUtc));
    }

    [HttpGet("faqs")]
    public async Task<ActionResult<IReadOnlyList<FaqItemContract>>> GetFaqs(CancellationToken ct)
    {
        var faqs = await _db.FaqItems
            .AsNoTracking()
            .Where(f => f.IsPublished)
            .OrderBy(f => f.SortOrder)
            .Select(f => new FaqItemContract(f.Id, f.QuestionEn, f.QuestionAr, f.AnswerEn, f.AnswerAr, f.SortOrder, f.IsPublished))
            .ToListAsync(ct);
        return Ok(faqs);
    }

    [HttpPost("inquiries")]
    [EnableRateLimiting("public-inquiry")]
    public async Task<ActionResult<InquirySubmissionResponse>> SubmitInquiry(
        [FromBody] CreateInquiryRequest request,
        [FromServices] IValidator<CreateInquiryRequest> validator,
        CancellationToken ct)
    {
        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return ValidationProblem(new ValidationProblemDetails(validation.ToDictionary()));

        var response = await _inquiryService.SubmitGeneralInquiryAsync(request, ct);
        return CreatedAtAction(nameof(GetInquiryStatus), new { reference = response.ReferenceNumber }, response);
    }

    [HttpPost("flight-inquiries")]
    [EnableRateLimiting("public-inquiry")]
    public async Task<ActionResult<InquirySubmissionResponse>> SubmitFlightInquiry(
        [FromBody] CreateFlightInquiryRequest request,
        [FromServices] IValidator<CreateFlightInquiryRequest> validator,
        CancellationToken ct)
    {
        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return ValidationProblem(new ValidationProblemDetails(validation.ToDictionary()));

        var response = await _inquiryService.SubmitFlightInquiryAsync(request, ct);
        return CreatedAtAction(nameof(GetInquiryStatus), new { reference = response.ReferenceNumber }, response);
    }

    [HttpGet("inquiries/{reference}/status")]
    public async Task<ActionResult<PublicInquiryStatusContract>> GetInquiryStatus(string reference, CancellationToken ct)
    {
        var inquiry = await _db.Inquiries
            .AsNoTracking()
            .Where(i => i.ReferenceNumber == reference.Trim().ToUpperInvariant())
            .Select(i => new PublicInquiryStatusContract(i.ReferenceNumber, i.ServiceType, i.Status, i.CreatedAtUtc, i.UpdatedAtUtc))
            .FirstOrDefaultAsync(ct);

        return inquiry is null ? NotFound() : Ok(inquiry);
    }

    private static HotelContract MapHotel(Domain.Entities.Hotel h) => new(
        h.Id, h.Slug, h.NameEn, h.NameAr, h.DescriptionEn, h.DescriptionAr,
        h.DestinationId, h.Destination.NameEn, h.Destination.NameAr,
        h.AddressEn, h.AddressAr, h.VerifiedStarRating, h.Latitude, h.Longitude,
        h.RoomSummaryEn, h.RoomSummaryAr, h.PriceDisplayMode, h.StartingPrice, h.CurrencyCode,
        h.Amenities.Select(a => new LocalizedNameContract(a.NameEn, a.NameAr)).ToList(),
        h.Images.OrderBy(i => i.SortOrder).Select(i => new MediaImageContract(i.Url, i.AltTextEn, i.AltTextAr, i.SortOrder)).ToList(),
        h.IsFeatured, h.Status,
        new SeoMetadataContract(h.Seo.SeoTitleEn, h.Seo.SeoTitleAr, h.Seo.MetaDescriptionEn, h.Seo.MetaDescriptionAr, h.Seo.CanonicalUrl, h.Seo.OgImageUrl, h.Seo.NoIndex));

    private static TripContract MapTrip(Domain.Entities.Trip t) => new(
        t.Id, t.Slug, t.NameEn, t.NameAr, t.ShortDescriptionEn, t.ShortDescriptionAr,
        t.FullDescriptionEn, t.FullDescriptionAr, t.CategoryId, t.Category.NameEn, t.Category.NameAr,
        t.DestinationId, t.Destination.NameEn, t.Destination.NameAr, t.DurationDays,
        t.DepartureLocationEn, t.DepartureLocationAr, t.MeetingPointEn, t.MeetingPointAr,
        t.Price, t.DiscountPercent, t.CurrencyCode, t.MaxCapacity,
        t.ItineraryItems.OrderBy(i => i.DayNumber).Select(i => new TripItineraryContract(i.DayNumber, i.TitleEn, i.TitleAr, i.DescriptionEn, i.DescriptionAr)).ToList(),
        t.Inclusions.Select(i => new LocalizedTextContract(i.TextEn, i.TextAr)).ToList(),
        t.Exclusions.Select(e => new LocalizedTextContract(e.TextEn, e.TextAr)).ToList(),
        t.Departures.OrderBy(d => d.DepartureDateUtc).Select(d => new TripDepartureContract(d.DepartureDateUtc, d.ReturnDateUtc, d.SeatsLabel)).ToList(),
        t.Images.OrderBy(i => i.SortOrder).Select(i => new MediaImageContract(i.Url, i.AltTextEn, i.AltTextAr, i.SortOrder)).ToList(),
        t.IsFeatured, t.Status,
        new SeoMetadataContract(t.Seo.SeoTitleEn, t.Seo.SeoTitleAr, t.Seo.MetaDescriptionEn, t.Seo.MetaDescriptionAr, t.Seo.CanonicalUrl, t.Seo.OgImageUrl, t.Seo.NoIndex));
}
