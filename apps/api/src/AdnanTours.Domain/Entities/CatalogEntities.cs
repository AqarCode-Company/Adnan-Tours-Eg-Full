using AdnanTours.Domain.Common;
using AdnanTours.Domain.Enums;

namespace AdnanTours.Domain.Entities;

public sealed class Destination : SoftDeletableEntity
{
    public string Slug { get; set; } = string.Empty;
    public string NameEn { get; set; } = string.Empty;
    public string NameAr { get; set; } = string.Empty;
    public string CountryEn { get; set; } = string.Empty;
    public string CountryAr { get; set; } = string.Empty;
    public string? SummaryEn { get; set; }
    public string? SummaryAr { get; set; }
    public string? CoverImageUrl { get; set; }
    public bool IsFeatured { get; set; }
    public PublicationStatus Status { get; set; } = PublicationStatus.Draft;
}

public sealed class Hotel : SoftDeletableEntity
{
    public string Slug { get; set; } = string.Empty;
    public string NameEn { get; set; } = string.Empty;
    public string NameAr { get; set; } = string.Empty;
    public string DescriptionEn { get; set; } = string.Empty;
    public string DescriptionAr { get; set; } = string.Empty;
    public Guid DestinationId { get; set; }
    public Destination Destination { get; set; } = null!;
    public string AddressEn { get; set; } = string.Empty;
    public string AddressAr { get; set; } = string.Empty;
    public int? VerifiedStarRating { get; set; }
    public decimal? Latitude { get; set; }
    public decimal? Longitude { get; set; }
    public string? RoomSummaryEn { get; set; }
    public string? RoomSummaryAr { get; set; }
    public string PriceDisplayMode { get; set; } = "InquiryOnly";
    public decimal? StartingPrice { get; set; }
    public string? CurrencyCode { get; set; }
    public bool IsFeatured { get; set; }
    public PublicationStatus Status { get; set; } = PublicationStatus.Draft;
    public SeoMetadata Seo { get; set; } = new();
    public ICollection<HotelAmenity> Amenities { get; set; } = new List<HotelAmenity>();
    public ICollection<HotelImage> Images { get; set; } = new List<HotelImage>();
}

public sealed class HotelAmenity : AuditableEntity
{
    public Guid HotelId { get; set; }
    public Hotel Hotel { get; set; } = null!;
    public string NameEn { get; set; } = string.Empty;
    public string NameAr { get; set; } = string.Empty;
}

public sealed class HotelImage : AuditableEntity
{
    public Guid HotelId { get; set; }
    public Hotel Hotel { get; set; } = null!;
    public string Url { get; set; } = string.Empty;
    public string? AltTextEn { get; set; }
    public string? AltTextAr { get; set; }
    public int SortOrder { get; set; }
}

public sealed class TripCategory : AuditableEntity
{
    public string Slug { get; set; } = string.Empty;
    public string NameEn { get; set; } = string.Empty;
    public string NameAr { get; set; } = string.Empty;
}

public sealed class Trip : SoftDeletableEntity
{
    public string Slug { get; set; } = string.Empty;
    public string NameEn { get; set; } = string.Empty;
    public string NameAr { get; set; } = string.Empty;
    public string ShortDescriptionEn { get; set; } = string.Empty;
    public string ShortDescriptionAr { get; set; } = string.Empty;
    public string FullDescriptionEn { get; set; } = string.Empty;
    public string FullDescriptionAr { get; set; } = string.Empty;
    public Guid CategoryId { get; set; }
    public TripCategory Category { get; set; } = null!;
    public Guid DestinationId { get; set; }
    public Destination Destination { get; set; } = null!;
    public int DurationDays { get; set; }
    public string DepartureLocationEn { get; set; } = string.Empty;
    public string DepartureLocationAr { get; set; } = string.Empty;
    public string? MeetingPointEn { get; set; }
    public string? MeetingPointAr { get; set; }
    public decimal? Price { get; set; }
    public decimal? DiscountPercent { get; set; }
    public string? CurrencyCode { get; set; }
    public int? MaxCapacity { get; set; }
    public bool IsFeatured { get; set; }
    public PublicationStatus Status { get; set; } = PublicationStatus.Draft;
    public SeoMetadata Seo { get; set; } = new();
    public ICollection<TripItineraryItem> ItineraryItems { get; set; } = new List<TripItineraryItem>();
    public ICollection<TripInclusion> Inclusions { get; set; } = new List<TripInclusion>();
    public ICollection<TripExclusion> Exclusions { get; set; } = new List<TripExclusion>();
    public ICollection<TripDeparture> Departures { get; set; } = new List<TripDeparture>();
    public ICollection<TripImage> Images { get; set; } = new List<TripImage>();
}

public sealed class TripItineraryItem : AuditableEntity
{
    public Guid TripId { get; set; }
    public Trip Trip { get; set; } = null!;
    public int DayNumber { get; set; }
    public string TitleEn { get; set; } = string.Empty;
    public string TitleAr { get; set; } = string.Empty;
    public string DescriptionEn { get; set; } = string.Empty;
    public string DescriptionAr { get; set; } = string.Empty;
}

public sealed class TripInclusion : AuditableEntity
{
    public Guid TripId { get; set; }
    public Trip Trip { get; set; } = null!;
    public string TextEn { get; set; } = string.Empty;
    public string TextAr { get; set; } = string.Empty;
}

public sealed class TripExclusion : AuditableEntity
{
    public Guid TripId { get; set; }
    public Trip Trip { get; set; } = null!;
    public string TextEn { get; set; } = string.Empty;
    public string TextAr { get; set; } = string.Empty;
}

public sealed class TripDeparture : AuditableEntity
{
    public Guid TripId { get; set; }
    public Trip Trip { get; set; } = null!;
    public DateTimeOffset DepartureDateUtc { get; set; }
    public DateTimeOffset? ReturnDateUtc { get; set; }
    public string? SeatsLabel { get; set; }
}

public sealed class TripImage : AuditableEntity
{
    public Guid TripId { get; set; }
    public Trip Trip { get; set; } = null!;
    public string Url { get; set; } = string.Empty;
    public string? AltTextEn { get; set; }
    public string? AltTextAr { get; set; }
    public int SortOrder { get; set; }
}

public sealed class CarCategory : AuditableEntity
{
    public string Slug { get; set; } = string.Empty;
    public string NameEn { get; set; } = string.Empty;
    public string NameAr { get; set; } = string.Empty;
}

public sealed class Car : SoftDeletableEntity
{
    public string Slug { get; set; } = string.Empty;
    public string Make { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;
    public int Year { get; set; }
    public Guid CategoryId { get; set; }
    public CarCategory Category { get; set; } = null!;
    public TransmissionType Transmission { get; set; }
    public int PassengerCapacity { get; set; }
    public int LuggageCapacity { get; set; }
    public string FuelTypeEn { get; set; } = string.Empty;
    public string FuelTypeAr { get; set; } = string.Empty;
    public decimal? DailyPrice { get; set; }
    public string? CurrencyCode { get; set; }
    public string? RentalConditionsEn { get; set; }
    public string? RentalConditionsAr { get; set; }
    public string? AvailabilityLabelEn { get; set; }
    public string? AvailabilityLabelAr { get; set; }
    public bool IsFeatured { get; set; }
    public PublicationStatus Status { get; set; } = PublicationStatus.Draft;
    public ICollection<CarImage> Images { get; set; } = new List<CarImage>();
}

public sealed class CarImage : AuditableEntity
{
    public Guid CarId { get; set; }
    public Car Car { get; set; } = null!;
    public string Url { get; set; } = string.Empty;
    public string? AltTextEn { get; set; }
    public string? AltTextAr { get; set; }
    public int SortOrder { get; set; }
}

public sealed class Offer : SoftDeletableEntity
{
    public string Slug { get; set; } = string.Empty;
    public string TitleEn { get; set; } = string.Empty;
    public string TitleAr { get; set; } = string.Empty;
    public string DescriptionEn { get; set; } = string.Empty;
    public string DescriptionAr { get; set; } = string.Empty;
    public decimal? DiscountPercent { get; set; }
    public DateTimeOffset StartsAtUtc { get; set; }
    public DateTimeOffset EndsAtUtc { get; set; }
    public string? BannerImageUrl { get; set; }
    public bool IsFeatured { get; set; }
    public PublicationStatus Status { get; set; } = PublicationStatus.Draft;
}
