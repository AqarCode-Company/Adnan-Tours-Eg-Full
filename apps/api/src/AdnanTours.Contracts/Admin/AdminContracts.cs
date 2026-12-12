using AdnanTours.Domain.Enums;

namespace AdnanTours.Contracts.Admin;

public sealed record AdminInquirySummaryContract(
    Guid Id,
    string ReferenceNumber,
    Guid CustomerId,
    string CustomerName,
    string Phone,
    string Email,
    ServiceCategoryType ServiceType,
    string? Destination,
    InquiryStatus Status,
    Guid? AssignedUserId,
    string? AssignedUserName,
    DateTimeOffset? FollowUpDateUtc,
    DateTimeOffset CreatedAtUtc,
    DateTimeOffset UpdatedAtUtc);

public sealed record AdminInquiryDetailContract(
    Guid Id,
    string ReferenceNumber,
    Guid CustomerId,
    string CustomerName,
    string CountryCode,
    string Phone,
    string Email,
    ServiceCategoryType ServiceType,
    string? Destination,
    DateTimeOffset? CheckInDateUtc,
    DateTimeOffset? CheckOutDateUtc,
    int Adults,
    int Children,
    decimal? BudgetAmount,
    string? BudgetCurrency,
    string? Message,
    string SourcePage,
    string? CampaignAttribution,
    InquiryStatus Status,
    Guid? AssignedUserId,
    string? AssignedUserName,
    DateTimeOffset? FollowUpDateUtc,
    DateTimeOffset CreatedAtUtc,
    DateTimeOffset UpdatedAtUtc,
    IReadOnlyList<InquiryNoteContract> Notes,
    IReadOnlyList<InquiryStatusHistoryContract> StatusHistory);

public sealed record InquiryNoteContract(Guid Id, string AuthorName, string Content, string? Channel, DateTimeOffset CreatedAtUtc);
public sealed record InquiryStatusHistoryContract(Guid Id, InquiryStatus FromStatus, InquiryStatus ToStatus, string ChangedByName, string? Reason, DateTimeOffset ChangedAtUtc);

public sealed record DashboardSummaryContract(
    int TotalInquiries,
    int NewInquiries,
    int InProgressInquiries,
    int ConfirmedBookings,
    int CancelledRequests,
    int TotalCustomers,
    int PublishedHotels,
    int PublishedTrips,
    int ActiveCars,
    decimal? ConversionRatePercent,
    IReadOnlyList<DailyCountPoint> InquiryTrends,
    IReadOnlyList<ServiceCountPoint> ServiceDistribution,
    IReadOnlyList<AdminInquirySummaryContract> RecentInquiries,
    IReadOnlyList<ActivityLogContract> RecentActivity);

public sealed record DailyCountPoint(string Date, int Count);
public sealed record ServiceCountPoint(ServiceCategoryType ServiceType, int Count);
public sealed record ActivityLogContract(Guid Id, string ActorEmail, string Action, string EntityType, DateTimeOffset OccurredAtUtc);

public sealed record AdminBookingContract(
    Guid Id,
    string ReferenceNumber,
    Guid InquiryId,
    string CustomerName,
    ServiceCategoryType ServiceType,
    BookingStatus Status,
    decimal? QuotedAmount,
    string? CurrencyCode,
    DateTimeOffset? TravelStartUtc,
    DateTimeOffset? TravelEndUtc,
    bool SupplierConfirmed,
    string? CancellationReason,
    DateTimeOffset CreatedAtUtc);

public sealed record AdminCustomerContract(
    Guid Id,
    string FullName,
    string Email,
    string Phone,
    string CountryCode,
    int InquiryCount,
    int BookingCount,
    DateTimeOffset CreatedAtUtc);
