using AdnanTours.Domain.Common;

namespace AdnanTours.Domain.Entities;

public sealed class Customer : SoftDeletableEntity
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string CountryCode { get; set; } = "+20";
    public string Phone { get; set; } = string.Empty;
    public string PreferredLocale { get; set; } = "ar";
    public string? AcquisitionSource { get; set; }
    public ICollection<CustomerContact> Contacts { get; set; } = new List<CustomerContact>();
    public ICollection<Inquiry> Inquiries { get; set; } = new List<Inquiry>();
    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}

public sealed class CustomerContact : AuditableEntity
{
    public Guid CustomerId { get; set; }
    public Customer Customer { get; set; } = null!;
    public string Channel { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
    public bool IsPrimary { get; set; }
}
