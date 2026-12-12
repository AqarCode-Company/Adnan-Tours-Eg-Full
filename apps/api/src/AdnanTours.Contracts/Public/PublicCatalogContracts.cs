using AdnanTours.Contracts.Common;
using AdnanTours.Domain.Enums;

namespace AdnanTours.Contracts.Public;

public sealed record BusinessSettingsContract(
    string BusinessNameEn,
    string BusinessNameAr,
    string TaglineEn,
    string TaglineAr,
    string AddressEn,
    string AddressAr,
    string Phone,
    string WhatsAppNumber,
    string Email,
    string WebsiteUrl,
    string DefaultLocale,
    string DefaultCurrency,
    string? BusinessHoursEn,
    string? BusinessHoursAr,
    IReadOnlyDictionary<string, string> SocialLinks,
    bool PaymentEnabled,
    decimal? VerifiedLatitude,
    decimal? VerifiedLongitude);

public sealed record DestinationContract(
    Guid Id,
    string Slug,
    string NameEn,
    string NameAr,
    string CountryEn,
    string CountryAr,
    string? SummaryEn,
    string? SummaryAr,
    string? CoverImageUrl,
    bool IsFeatured,
    PublicationStatus Status);

public sealed record HotelContract(
    Guid Id,
    string Slug,
    string NameEn,
    string NameAr,
    string DescriptionEn,
    string DescriptionAr,
    Guid DestinationId,
    string DestinationNameEn,
    string DestinationNameAr,
    string AddressEn,
    string AddressAr,
    int? VerifiedStarRating,
    decimal? Latitude,
    decimal? Longitude,
    string? RoomSummaryEn,
    string? RoomSummaryAr,
    string PriceDisplayMode,
    decimal? StartingPrice,
    string? CurrencyCode,
    IReadOnlyList<LocalizedNameContract> Amenities,
    IReadOnlyList<MediaImageContract> Images,
    bool IsFeatured,
    PublicationStatus Status,
    SeoMetadataContract Seo);

public sealed record TripContract(
    Guid Id,
    string Slug,
    string NameEn,
    string NameAr,
    string ShortDescriptionEn,
    string ShortDescriptionAr,
    string FullDescriptionEn,
    string FullDescriptionAr,
    Guid CategoryId,
    string CategoryNameEn,
    string CategoryNameAr,
    Guid DestinationId,
    string DestinationNameEn,
    string DestinationNameAr,
    int DurationDays,
    string DepartureLocationEn,
    string DepartureLocationAr,
    string? MeetingPointEn,
    string? MeetingPointAr,
    decimal? Price,
    decimal? DiscountPercent,
    string? CurrencyCode,
    int? MaxCapacity,
    IReadOnlyList<TripItineraryContract> Itinerary,
    IReadOnlyList<LocalizedTextContract> Inclusions,
    IReadOnlyList<LocalizedTextContract> Exclusions,
    IReadOnlyList<TripDepartureContract> Departures,
    IReadOnlyList<MediaImageContract> Images,
    bool IsFeatured,
    PublicationStatus Status,
    SeoMetadataContract Seo);

public sealed record CarContract(
    Guid Id,
    string Slug,
    string Make,
    string Model,
    int Year,
    Guid CategoryId,
    string CategoryNameEn,
    string CategoryNameAr,
    TransmissionType Transmission,
    int PassengerCapacity,
    int LuggageCapacity,
    string FuelTypeEn,
    string FuelTypeAr,
    decimal? DailyPrice,
    string? CurrencyCode,
    string? RentalConditionsEn,
    string? RentalConditionsAr,
    string? AvailabilityLabelEn,
    string? AvailabilityLabelAr,
    IReadOnlyList<MediaImageContract> Images,
    bool IsFeatured,
    PublicationStatus Status);

public sealed record LocalizedNameContract(string NameEn, string NameAr);
public sealed record LocalizedTextContract(string TextEn, string TextAr);
public sealed record MediaImageContract(string Url, string? AltTextEn, string? AltTextAr, int SortOrder);
public sealed record TripItineraryContract(int DayNumber, string TitleEn, string TitleAr, string DescriptionEn, string DescriptionAr);
public sealed record TripDepartureContract(DateTimeOffset DepartureDateUtc, DateTimeOffset? ReturnDateUtc, string? SeatsLabel);

public sealed record FaqItemContract(Guid Id, string QuestionEn, string QuestionAr, string AnswerEn, string AnswerAr, int SortOrder, bool IsPublished);
public sealed record TestimonialContract(Guid Id, string AuthorName, string? AuthorRoleEn, string? AuthorRoleAr, string QuoteEn, string QuoteAr, bool IsVerified, bool IsPublished);
public sealed record OfferContract(Guid Id, string Slug, string TitleEn, string TitleAr, string DescriptionEn, string DescriptionAr, decimal? DiscountPercent, DateTimeOffset StartsAtUtc, DateTimeOffset EndsAtUtc, string? BannerImageUrl, bool IsFeatured, PublicationStatus Status);
public sealed record PageContentContract(string Slug, string TitleEn, string TitleAr, string BodyEn, string BodyAr, string SectionsJson, SeoMetadataContract Seo, DateTimeOffset UpdatedAtUtc);
public sealed record HomeOverviewContract(
    BusinessSettingsContract? Settings,
    IReadOnlyList<DestinationContract> Destinations,
    IReadOnlyList<HotelContract> Hotels,
    IReadOnlyList<TripContract> Trips,
    IReadOnlyList<CarContract> Cars,
    IReadOnlyList<OfferContract> Offers,
    IReadOnlyList<FaqItemContract> Faqs,
    IReadOnlyList<TestimonialContract> Testimonials);

