using AdnanTours.Application.Abstractions;
using Microsoft.Extensions.Configuration;

namespace AdnanTours.Infrastructure.Services;

public sealed class MediaStorageService : IMediaStorageService
{
    private const long MaxFileSizeBytes = 10 * 1024 * 1024; // 10 MB
    private readonly string _rootPath;

    public MediaStorageService(IConfiguration configuration)
    {
        _rootPath = Path.GetFullPath(configuration["Storage:LocalRootPath"] ?? "/app/storage");
        Directory.CreateDirectory(_rootPath);
    }

    public async Task<(string StorageKey, string PublicUrl)> SaveAsync(
        Stream content,
        string sanitizedFileName,
        string contentType,
        CancellationToken cancellationToken = default)
    {
        if (content.Length is <= 0 or > MaxFileSizeBytes)
        {
            throw new InvalidOperationException("File size exceeds allowed bounds (1 byte - 10 MB).");
        }

        Span<byte> header = stackalloc byte[12];
        var read = await content.ReadAsync(header.ToArray(), cancellationToken);
        content.Position = 0;

        if (!MatchesSignature(header[..read], contentType))
        {
            throw new InvalidOperationException("File binary signature does not match an allowed media format.");
        }

        var safeExtension = contentType switch
        {
            "image/jpeg" => ".jpg",
            "image/png" => ".png",
            "image/webp" => ".webp",
            "application/pdf" => ".pdf",
            _ => throw new InvalidOperationException("Unsupported media content type.")
        };

        var storageKey = $"{DateTimeOffset.UtcNow:yyyy/MM}/{Guid.NewGuid():N}{safeExtension}";
        var fullTarget = Path.GetFullPath(Path.Combine(_rootPath, storageKey));
        var normalizedRoot = _rootPath.EndsWith(Path.DirectorySeparatorChar)
            ? _rootPath
            : _rootPath + Path.DirectorySeparatorChar;

        if (!fullTarget.StartsWith(normalizedRoot, StringComparison.Ordinal))
        {
            throw new UnauthorizedAccessException("Resolved storage path escapes root boundary.");
        }

        Directory.CreateDirectory(Path.GetDirectoryName(fullTarget)!);
        await using var fileStream = File.Create(fullTarget);
        await content.CopyToAsync(fileStream, cancellationToken);

        return (storageKey, $"/media/{storageKey}");
    }

    private static bool MatchesSignature(ReadOnlySpan<byte> bytes, string contentType)
    {
        return contentType switch
        {
            "image/jpeg" => bytes.Length >= 3 && bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF,
            "image/png" => bytes.Length >= 8 && bytes[0] == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47,
            "image/webp" => bytes.Length >= 12 && bytes[0] == 0x52 && bytes[1] == 0x49 && bytes[2] == 0x46 && bytes[3] == 0x46 && bytes[8] == 0x57 && bytes[9] == 0x45 && bytes[10] == 0x42 && bytes[11] == 0x50,
            "application/pdf" => bytes.Length >= 4 && bytes[0] == 0x25 && bytes[1] == 0x50 && bytes[2] == 0x44 && bytes[3] == 0x46,
            _ => false
        };
    }
}
