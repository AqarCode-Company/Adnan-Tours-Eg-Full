using AdnanTours.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace AdnanTours.Application.Abstractions;

public interface IAdnanToursDbContext
{
    DbSet<StaffAccount> StaffAccounts { get; }
    DbSet<RolePermission> RolePermissions { get; }
    DbSet<RefreshToken> RefreshTokens { get; }
    DbSet<Customer> Customers { get; }
    DbSet<Destination> Destinations { get; }
    DbSet<Hotel> Hotels { get; }
    DbSet<TripCategory> TripCategories { get; }
    DbSet<Trip> Trips { get; }
    DbSet<CarCategory> CarCategories { get; }
    DbSet<Car> Cars { get; }
    DbSet<Offer> Offers { get; }
    DbSet<Inquiry> Inquiries { get; }
    DbSet<InquiryNote> InquiryNotes { get; }
    DbSet<InquiryStatusHistory> InquiryStatusHistories { get; }
    DbSet<FlightInquiry> FlightInquiries { get; }
    DbSet<Booking> Bookings { get; }
    DbSet<Quotation> Quotations { get; }
    DbSet<MediaAsset> MediaAssets { get; }
    DbSet<PageContent> PageContents { get; }
    DbSet<FaqItem> FaqItems { get; }
    DbSet<Testimonial> Testimonials { get; }
    DbSet<Notification> Notifications { get; }
    DbSet<ActivityLog> ActivityLogs { get; }
    DbSet<BusinessSetting> BusinessSettings { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}

public interface IEmailNotificationSender
{
    Task<(bool Delivered, string ProviderMessage)> SendAsync(
        string recipientEmail,
        string subject,
        string body,
        CancellationToken cancellationToken = default);
}

public interface IMediaStorageService
{
    Task<(string StorageKey, string PublicUrl)> SaveAsync(
        Stream content,
        string sanitizedFileName,
        string contentType,
        CancellationToken cancellationToken = default);
}

public interface IPaymentGatewayAdapter
{
    bool IsConfigured { get; }
    Task<string> CreatePaymentIntentAsync(Guid bookingId, decimal amount, string currencyCode, CancellationToken cancellationToken = default);
}

public interface IFlightSupplierAdapter
{
    bool IsConfigured { get; }
}

public interface IHotelSupplierAdapter
{
    bool IsConfigured { get; }
}
