namespace AdnanTours.Contracts.Common;

public sealed record PagedResult<T>(
    IReadOnlyList<T> Items,
    int Page,
    int PageSize,
    int TotalCount,
    int TotalPages);

public sealed record SeoMetadataContract(
    string? SeoTitleEn,
    string? SeoTitleAr,
    string? MetaDescriptionEn,
    string? MetaDescriptionAr,
    string? CanonicalUrl,
    string? OgImageUrl,
    bool NoIndex);
