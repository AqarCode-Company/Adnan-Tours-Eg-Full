using AdnanTours.Domain.Common;
using AdnanTours.Domain.Enums;

namespace AdnanTours.Domain.Entities;

public sealed class Inquiry : AuditableEntity
{
    public string ReferenceNumber { get; set; } = string.Empty;
    public string IdempotencyKey { get; set; } = string.Empty;
    public Guid CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
    public ServiceCategoryType ServiceType { get; set; }
    public Guid? TargetItemId { get; set; }
    public string? Destination { get; set; }
    public DateTimeOffset? CheckInDateUtc { get; set; }
    public DateTimeOffset? CheckOutDateUtc { get; set; }
    public int Adults { get; set; } = 1;
    public int Children { get; set; }
    public int? Rooms { get; set; }
    public decimal? BudgetAmount { get; set; }
    public string? BudgetCurrency { get; set; }
    public string? Message { get; set; }
    public string SourcePage { get; set; } = string.Empty;
    public string? CampaignAttribution { get; set; }
    public InquiryStatus Status { get; set; } = InquiryStatus.New;
    public Guid? AssignedStaffId { get; set; }
    public StaffAccount? AssignedStaff { get; set; }
    public DateTimeOffset? FollowUpDateUtc { get; set; }
    public DateTimeOffset? FirstContactedAtUtc { get; set; }

    public ICollection<InquiryNote> Notes { get; set; } = new List<InquiryNote>();
    public ICollection<InquiryStatusHistory> StatusHistory { get; set; } = new List<InquiryStatusHistory>();
    public FlightInquiry? FlightDetail { get; set; }
}

public sealed class InquiryNote : AuditableEntity
{
    public Guid InquiryId { get; set; }
    public Inquiry Inquiry { get; set; } = null!;
    public Guid AuthorStaffId { get; set; }
    public string AuthorName { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public string? CommunicationChannel { get; set; }
}

public sealed class InquiryStatusHistory : AuditableEntity
{
    public Guid InquiryId { get; set; }
    public Inquiry Inquiry { get; set; } = null!;
    public InquiryStatus FromStatus { get; set; }
    public InquiryStatus ToStatus { get; set; }
    public string ChangedByName { get; set; } = string.Empty;
    public string? Reason { get; set; }
}

public sealed class FlightInquiry : AuditableEntity
{
    public Guid InquiryId { get; set; }
    public Inquiry Inquiry { get; set; } = null!;
    public FlightTripType TripType { get; set; }
    public string Origin { get; set; } = string.Empty;
    public string Destination { get; set; } = string.Empty;
    public DateTimeOffset DepartureDateUtc { get; set; }
    public DateTimeOffset? ReturnDateUtc { get; set; }
    public int Adults { get; set; } = 1;
    public int Children { get; set; }
    public int Infants { get; set; }
    public CabinClass CabinClass { get; set; } = CabinClass.Economy;
    public string? AdditionalRequirements { get; set; }
}

public sealed class Booking : AuditableEntity
{
    public string ReferenceNumber { get; set; } = string.Empty;
    public Guid InquiryId { get; set; }
    public Inquiry Inquiry { get; set; } = null!;
    public Guid CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
    public ServiceCategoryType ServiceType { get; set; }
    public BookingStatus Status { get; set; } = BookingStatus.PendingReview;
    public DateTimeOffset? TravelStartUtc { get; set; }
    public DateTimeOffset? TravelEndUtc { get; set; }
    public bool SupplierConfirmed { get; set; }
    public string? CancellationReason { get; set; }
    public string? InternalNotes { get; set; }
    public ICollection<BookingItem> Items { get; set; } = new List<BookingItem>();
    public ICollection<Quotation> Quotations { get; set; } = new List<Quotation>();
}

public sealed class BookingItem : AuditableEntity
{
    public Guid BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
    public string DescriptionEn { get; set; } = string.Empty;
    public string DescriptionAr { get; set; } = string.Empty;
    public int Quantity { get; set; } = 1;
    public decimal UnitPrice { get; set; }
    public string CurrencyCode { get; set; } = "EGP";
}

public sealed class Quotation : AuditableEntity
{
    public Guid BookingId { get; set; }
    public Booking Booking { get; set; } = null!;
    public string QuoteNumber { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public string CurrencyCode { get; set; } = "EGP";
    public DateTimeOffset ValidUntilUtc { get; set; }
    public string? Notes { get; set; }
    public ICollection<QuotationItem> Items { get; set; } = new List<QuotationItem>();
}

public sealed class QuotationItem : AuditableEntity
{
    public Guid QuotationId { get; set; }
    public Quotation Quotation { get; set; } = null!;
    public string TitleEn { get; set; } = string.Empty;
    public string TitleAr { get; set; } = string.Empty;
    public int Quantity { get; set; } = 1;
    public decimal UnitAmount { get; set; }
}
