namespace AdnanTours.Domain.Enums;

public enum PublicationStatus
{
    Draft = 0,
    Published = 1,
    Archived = 2
}

public enum ServiceCategoryType
{
    Hotel = 0,
    Trip = 1,
    CarRental = 2,
    Flight = 3,
    General = 4
}

public enum InquiryStatus
{
    New = 0,
    Contacted = 1,
    InProgress = 2,
    WaitingForCustomer = 3,
    Quoted = 4,
    Confirmed = 5,
    Cancelled = 6,
    Closed = 7
}

public enum BookingStatus
{
    PendingReview = 0,
    Quoted = 1,
    AwaitingSupplier = 2,
    Confirmed = 3,
    Cancelled = 4,
    Completed = 5
}

public enum CabinClass
{
    Economy = 0,
    PremiumEconomy = 1,
    Business = 2,
    First = 3
}

public enum FlightTripType
{
    RoundTrip = 0,
    OneWay = 1
}

public enum TransmissionType
{
    Automatic = 0,
    Manual = 1
}

public enum NotificationChannel
{
    Dashboard = 0,
    Email = 1,
    Sms = 2,
    WhatsApp = 3
}

public enum NotificationDeliveryStatus
{
    Pending = 0,
    Sent = 1,
    Failed = 2,
    ProviderDisabled = 3
}

public static class PermissionConstants
{
    public const string InquiriesRead = "inquiries.read";
    public const string InquiriesUpdate = "inquiries.update";
    public const string InquiriesAssign = "inquiries.assign";
    public const string InquiriesExport = "inquiries.export";
    public const string BookingsRead = "bookings.read";
    public const string BookingsUpdate = "bookings.update";
    public const string CustomersRead = "customers.read";
    public const string CustomersExport = "customers.export";
    public const string HotelsCreate = "hotels.create";
    public const string HotelsUpdate = "hotels.update";
    public const string HotelsDelete = "hotels.delete";
    public const string TripsCreate = "trips.create";
    public const string TripsUpdate = "trips.update";
    public const string TripsDelete = "trips.delete";
    public const string CarsManage = "cars.manage";
    public const string OffersManage = "offers.manage";
    public const string ContentManage = "content.manage";
    public const string MediaManage = "media.manage";
    public const string UsersManage = "users.manage";
    public const string ReportsRead = "reports.read";
    public const string SettingsManage = "settings.manage";

    public static readonly IReadOnlyList<string> All =
    [
        InquiriesRead, InquiriesUpdate, InquiriesAssign, InquiriesExport,
        BookingsRead, BookingsUpdate, CustomersRead, CustomersExport,
        HotelsCreate, HotelsUpdate, HotelsDelete,
        TripsCreate, TripsUpdate, TripsDelete,
        CarsManage, OffersManage, ContentManage, MediaManage,
        UsersManage, ReportsRead, SettingsManage
    ];
}
