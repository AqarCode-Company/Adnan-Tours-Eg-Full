using AdnanTours.Application.Services;
using AdnanTours.Contracts.Inquiries;
using AdnanTours.Domain.Enums;
using AdnanTours.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace AdnanTours.IntegrationTests;

public sealed class InquiryIdempotencyTests
{
    [Fact]
    public async Task Duplicate_Idempotency_Key_Returns_Same_Reference_Without_Duplicate_Record()
    {
        var options = new DbContextOptionsBuilder<AdnanToursDbContext>()
            .UseInMemoryDatabase($"idempotency-{Guid.NewGuid()}")
            .Options;

        await using var db = new AdnanToursDbContext(options);
        var service = new InquiryWorkflowService(db);

        var request = new CreateInquiryRequest(
            "Nadia Hassan", "+20", "01114141014", "nadia@example.com",
            ServiceCategoryType.Trip, null, "Luxor & Aswan",
            null, null, 2, 0, null, null, null,
            "Looking for a tailored Nile itinerary.", "/ar/trips", null, "idem-key-unique-0001");

        var first = await service.SubmitGeneralInquiryAsync(request, CancellationToken.None);
        var second = await service.SubmitGeneralInquiryAsync(request, CancellationToken.None);

        Assert.False(first.DuplicateDetected);
        Assert.True(second.DuplicateDetected);
        Assert.Equal(first.ReferenceNumber, second.ReferenceNumber);
        Assert.Equal(1, await db.Inquiries.CountAsync());
    }
}
