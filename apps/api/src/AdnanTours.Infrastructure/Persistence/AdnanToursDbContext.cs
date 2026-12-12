using AdnanTours.Application.Abstractions;
using AdnanTours.Domain.Common;
using AdnanTours.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace AdnanTours.Infrastructure.Persistence;

public sealed class ApplicationIdentityUser : IdentityUser<Guid>
{
    public string FullName { get; set; } = string.Empty;
}

public sealed class ApplicationIdentityRole : IdentityRole<Guid>
{
    public string Description { get; set; } = string.Empty;
}

public sealed class AdnanToursDbContext
    : IdentityDbContext<ApplicationIdentityUser, ApplicationIdentityRole, Guid>, IAdnanToursDbContext
{
    public AdnanToursDbContext(DbContextOptions<AdnanToursDbContext> options) : base(options) { }

    public DbSet<StaffAccount> StaffAccounts => Set<StaffAccount>();
    public DbSet<RolePermission> RolePermissions => Set<RolePermission>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<CustomerContact> CustomerContacts => Set<CustomerContact>();
    public DbSet<Destination> Destinations => Set<Destination>();
    public DbSet<Hotel> Hotels => Set<Hotel>();
    public DbSet<HotelAmenity> HotelAmenities => Set<HotelAmenity>();
    public DbSet<HotelImage> HotelImages => Set<HotelImage>();
    public DbSet<TripCategory> TripCategories => Set<TripCategory>();
    public DbSet<Trip> Trips => Set<Trip>();
    public DbSet<TripItineraryItem> TripItineraryItems => Set<TripItineraryItem>();
    public DbSet<TripInclusion> TripInclusions => Set<TripInclusion>();
    public DbSet<TripExclusion> TripExclusions => Set<TripExclusion>();
    public DbSet<TripDeparture> TripDepartures => Set<TripDeparture>();
    public DbSet<TripImage> TripImages => Set<TripImage>();
    public DbSet<CarCategory> CarCategories => Set<CarCategory>();
    public DbSet<Car> Cars => Set<Car>();
    public DbSet<CarImage> CarImages => Set<CarImage>();
    public DbSet<Offer> Offers => Set<Offer>();
    public DbSet<Inquiry> Inquiries => Set<Inquiry>();
    public DbSet<InquiryNote> InquiryNotes => Set<InquiryNote>();
    public DbSet<InquiryStatusHistory> InquiryStatusHistories => Set<InquiryStatusHistory>();
    public DbSet<FlightInquiry> FlightInquiries => Set<FlightInquiry>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<BookingItem> BookingItems => Set<BookingItem>();
    public DbSet<Quotation> Quotations => Set<Quotation>();
    public DbSet<QuotationItem> QuotationItems => Set<QuotationItem>();
    public DbSet<MediaAsset> MediaAssets => Set<MediaAsset>();
    public DbSet<PageContent> PageContents => Set<PageContent>();
    public DbSet<FaqItem> FaqItems => Set<FaqItem>();
    public DbSet<Testimonial> Testimonials => Set<Testimonial>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<ActivityLog> ActivityLogs => Set<ActivityLog>();
    public DbSet<BusinessSetting> BusinessSettings => Set<BusinessSetting>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.Entity<StaffAccount>(e =>
        {
            e.HasIndex(x => x.Email).IsUnique();
            e.HasIndex(x => x.IdentityUserId).IsUnique();
            e.Property(x => x.Version).IsRowVersion();
        });

        builder.Entity<RolePermission>(e =>
        {
            e.HasIndex(x => new { x.RoleName, x.PermissionCode }).IsUnique();
        });

        builder.Entity<RefreshToken>(e =>
        {
            e.HasIndex(x => x.TokenHash).IsUnique();
            e.HasOne(x => x.StaffAccount)
                .WithMany(s => s.RefreshTokens)
                .HasForeignKey(x => x.StaffAccountId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<Customer>(e =>
        {
            e.HasIndex(x => x.Email);
            e.HasIndex(x => x.Phone);
            e.Property(x => x.Version).IsRowVersion();
        });

        builder.Entity<Destination>(e =>
        {
            e.HasIndex(x => x.Slug).IsUnique();
            e.Property(x => x.Version).IsRowVersion();
        });

        builder.Entity<Hotel>(e =>
        {
            e.HasIndex(x => x.Slug).IsUnique();
            e.HasIndex(x => new { x.Status, x.IsFeatured });
            e.Property(x => x.StartingPrice).HasPrecision(18, 2);
            e.Property(x => x.Latitude).HasPrecision(9, 6);
            e.Property(x => x.Longitude).HasPrecision(9, 6);
            e.Property(x => x.Version).IsRowVersion();
            e.OwnsOne(x => x.Seo);
            e.ToTable(t => t.HasCheckConstraint("CK_Hotel_NonNegativePrice", "\"StartingPrice\" IS NULL OR \"StartingPrice\" >= 0"));
        });

        builder.Entity<TripCategory>(e => e.HasIndex(x => x.Slug).IsUnique());

        builder.Entity<Trip>(e =>
        {
            e.HasIndex(x => x.Slug).IsUnique();
            e.HasIndex(x => new { x.Status, x.IsFeatured });
            e.Property(x => x.Price).HasPrecision(18, 2);
            e.Property(x => x.DiscountPercent).HasPrecision(5, 2);
            e.Property(x => x.Version).IsRowVersion();
            e.OwnsOne(x => x.Seo);
            e.ToTable(t => t.HasCheckConstraint("CK_Trip_NonNegativePrice", "\"Price\" IS NULL OR \"Price\" >= 0"));
        });

        builder.Entity<CarCategory>(e => e.HasIndex(x => x.Slug).IsUnique());

        builder.Entity<Car>(e =>
        {
            e.HasIndex(x => x.Slug).IsUnique();
            e.HasIndex(x => new { x.Status, x.IsFeatured });
            e.Property(x => x.DailyPrice).HasPrecision(18, 2);
            e.Property(x => x.Version).IsRowVersion();
            e.ToTable(t => t.HasCheckConstraint("CK_Car_NonNegativePrice", "\"DailyPrice\" IS NULL OR \"DailyPrice\" >= 0"));
        });

        builder.Entity<Offer>(e =>
        {
            e.HasIndex(x => x.Slug).IsUnique();
            e.Property(x => x.DiscountPercent).HasPrecision(5, 2);
            e.ToTable(t => t.HasCheckConstraint("CK_Offer_DateRange", "\"EndsAtUtc\" >= \"StartsAtUtc\""));
        });

        builder.Entity<Inquiry>(e =>
        {
            e.HasIndex(x => x.ReferenceNumber).IsUnique();
            e.HasIndex(x => x.IdempotencyKey).IsUnique();
            e.HasIndex(x => new { x.Status, x.ServiceType, x.CreatedAtUtc });
            e.Property(x => x.BudgetAmount).HasPrecision(18, 2);
            e.Property(x => x.Version).IsRowVersion();
            e.ToTable(t =>
            {
                t.HasCheckConstraint("CK_Inquiry_NonNegativeBudget", "\"BudgetAmount\" IS NULL OR \"BudgetAmount\" >= 0");
                t.HasCheckConstraint("CK_Inquiry_DateRange", "\"CheckInDateUtc\" IS NULL OR \"CheckOutDateUtc\" IS NULL OR \"CheckOutDateUtc\" >= \"CheckInDateUtc\"");
            });
        });

        builder.Entity<FlightInquiry>(e =>
        {
            e.HasOne(x => x.Inquiry)
                .WithOne(i => i.FlightDetail)
                .HasForeignKey<FlightInquiry>(x => x.InquiryId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        builder.Entity<Booking>(e =>
        {
            e.HasIndex(x => x.ReferenceNumber).IsUnique();
            e.Property(x => x.Version).IsRowVersion();
        });

        builder.Entity<BookingItem>(e =>
        {
            e.Property(x => x.UnitPrice).HasPrecision(18, 2);
            e.ToTable(t => t.HasCheckConstraint("CK_BookingItem_NonNegative", "\"UnitPrice\" >= 0"));
        });

        builder.Entity<Quotation>(e =>
        {
            e.HasIndex(x => x.QuoteNumber).IsUnique();
            e.Property(x => x.TotalAmount).HasPrecision(18, 2);
            e.ToTable(t => t.HasCheckConstraint("CK_Quotation_NonNegative", "\"TotalAmount\" >= 0"));
        });

        builder.Entity<QuotationItem>(e =>
        {
            e.Property(x => x.UnitAmount).HasPrecision(18, 2);
            e.ToTable(t => t.HasCheckConstraint("CK_QuotationItem_NonNegative", "\"UnitAmount\" >= 0"));
        });

        builder.Entity<PageContent>(e =>
        {
            e.HasIndex(x => x.Slug).IsUnique();
            e.OwnsOne(x => x.Seo);
        });

        builder.Entity<BusinessSetting>(e =>
        {
            e.Property(x => x.VerifiedLatitude).HasPrecision(9, 6);
            e.Property(x => x.VerifiedLongitude).HasPrecision(9, 6);
        });
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var now = DateTimeOffset.UtcNow;
        foreach (var entry in ChangeTracker.Entries<AuditableEntity>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAtUtc = now;
                entry.Entity.UpdatedAtUtc = now;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAtUtc = now;
            }
        }
        return base.SaveChangesAsync(cancellationToken);
    }
}
