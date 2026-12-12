using AdnanTours.Domain.Enums;

namespace AdnanTours.Contracts.Inquiries;

public sealed record CreateInquiryRequest(
    string CustomerName,
    string CountryCode,
    string Phone,
    string Email,
    ServiceCategoryType ServiceType,
    Guid? TargetItemId,
    string? Destination,
    DateTimeOffset? CheckInDateUtc,
    DateTimeOffset? CheckOutDateUtc,
    int Adults,
    int Children,
    int? Rooms,
    decimal? BudgetAmount,
    string? BudgetCurrency,
    string? Message,
    string SourcePage,
    string? CampaignAttribution,
    string IdempotencyKey);

public sealed record CreateFlightInquiryRequest(
    string CustomerName,
    string CountryCode,
    string Phone,
    string Email,
    FlightTripType TripType,
    string Origin,
    string Destination,
    DateTimeOffset DepartureDateUtc,
    DateTimeOffset? ReturnDateUtc,
    int Adults,
    int Children,
    int Infants,
    CabinClass CabinClass,
    string? AdditionalRequirements,
    string SourcePage,
    string IdempotencyKey);

public sealed record InquirySubmissionResponse(
    string ReferenceNumber,
    ServiceCategoryType ServiceType,
    InquiryStatus Status,
    DateTimeOffset CreatedAtUtc,
    bool DuplicateDetected);

public sealed record PublicInquiryStatusContract(
    string ReferenceNumber,
    ServiceCategoryType ServiceType,
    InquiryStatus Status,
    DateTimeOffset CreatedAtUtc,
    DateTimeOffset UpdatedAtUtc);

public sealed record UpdateInquiryStatusRequest(InquiryStatus Status, string? Reason);
public sealed record AddInquiryNoteRequest(string Content, string? Channel);
public sealed record AssignInquiryRequest(Guid AssignedUserId);
