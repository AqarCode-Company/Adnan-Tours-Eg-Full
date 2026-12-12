using AdnanTours.Domain.Common;
using AdnanTours.Domain.Enums;

namespace AdnanTours.Domain.Entities;

public sealed class MediaAsset : SoftDeletableEntity
{
    public string FileName { get; set; } = string.Empty;
    public string StorageKey { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long SizeBytes { get; set; }
    public string PublicUrl { get; set; } = string.Empty;
    public string Category { get; set; } = "general";
    public string? AltTextEn { get; set; }
    public string? AltTextAr { get; set; }
    public string? UsageReferencesJson { get; set; }
}

public sealed class PageContent : AuditableEntity
{
    public string Slug { get; set; } = string.Empty;
    public string TitleEn { get; set; } = string.Empty;
    public string TitleAr { get; set; } = string.Empty;
    public string BodyEn { get; set; } = string.Empty;
    public string BodyAr { get; set; } = string.Empty;
    public string SectionsJson { get; set; } = "{}";
    public SeoMetadata Seo { get; set; } = new();
}

public sealed class FaqItem : AuditableEntity
{
    public string QuestionEn { get; set; } = string.Empty;
    public string QuestionAr { get; set; } = string.Empty;
    public string AnswerEn { get; set; } = string.Empty;
    public string AnswerAr { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public bool IsPublished { get; set; } = true;
}

public sealed class Testimonial : AuditableEntity
{
    public string AuthorName { get; set; } = string.Empty;
    public string? AuthorRoleEn { get; set; }
    public string? AuthorRoleAr { get; set; }
    public string QuoteEn { get; set; } = string.Empty;
    public string QuoteAr { get; set; } = string.Empty;
    public bool IsVerified { get; set; }
    public bool IsPublished { get; set; }
}

public sealed class Notification : AuditableEntity
{
    public string EventType { get; set; } = string.Empty;
    public NotificationChannel Channel { get; set; }
    public NotificationDeliveryStatus DeliveryStatus { get; set; } = NotificationDeliveryStatus.Pending;
    public string Recipient { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public string? ProviderResponse { get; set; }
    public bool IsRead { get; set; }
}

public sealed class ActivityLog : AuditableEntity
{
    public Guid? ActorStaffId { get; set; }
    public string ActorEmail { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public string EntityType { get; set; } = string.Empty;
    public string EntityId { get; set; } = string.Empty;
    public string? DetailsJson { get; set; }
    public string CorrelationId { get; set; } = string.Empty;
}

public sealed class BusinessSetting : AuditableEntity
{
    public string BusinessNameEn { get; set; } = "Adnan Tours";
    public string BusinessNameAr { get; set; } = "عدنان تورز";
    public string TaglineEn { get; set; } = "Your gateway to Egypt and beyond.";
    public string TaglineAr { get; set; } = "بوابتك إلى مصر والعالم.";
    public string AddressEn { get; set; } = "Sarayat El Maadi, Street 5, Building 3B, Ground Floor, Cairo, Egypt";
    public string AddressAr { get; set; } = "سرايات المعادي، شارع 5، عمارة 3ب، الدور الأرضي، القاهرة، مصر";
    public string Phone { get; set; } = "01114141014";
    public string WhatsAppNumber { get; set; } = "201114141014";
    public string Email { get; set; } = "info@adnan-tours.com";
    public string WebsiteUrl { get; set; } = "https://www.adnan-tours.com/";
    public string DefaultLocale { get; set; } = "ar";
    public string DefaultCurrency { get; set; } = "EGP";
    public string? BusinessHoursEn { get; set; }
    public string? BusinessHoursAr { get; set; }
    public string SocialLinksJson { get; set; } = "{}";
    public bool PaymentEnabled { get; set; }
    public decimal? VerifiedLatitude { get; set; }
    public decimal? VerifiedLongitude { get; set; }
}
