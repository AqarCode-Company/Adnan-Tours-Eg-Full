using AdnanTours.Application.Validators;
using AdnanTours.Contracts.Inquiries;
using AdnanTours.Domain.Enums;
using Xunit;

namespace AdnanTours.UnitTests;

public sealed class InquiryValidatorTests
{
    [Fact]
    public void Should_Reject_Invalid_Date_Range_On_Inquiry()
    {
        var validator = new CreateInquiryRequestValidator();
        var req = new CreateInquiryRequest(
            "Tariq Mansour", "+20", "01114141014", "tariq@example.com",
            ServiceCategoryType.Hotel, null, "Cairo",
            DateTimeOffset.UtcNow.AddDays(5),
            DateTimeOffset.UtcNow.AddDays(2),
            2, 0, 1, null, null, null, "/ar/hotels", null, "idem-123456789012");

        var result = validator.Validate(req);
        Assert.False(result.IsValid);
    }

    [Fact]
    public void Should_Require_ReturnDate_For_RoundTrip_Flight()
    {
        var validator = new CreateFlightInquiryRequestValidator();
        var req = new CreateFlightInquiryRequest(
            "Salma Ahmed", "+20", "01001234567", "salma@example.com",
            FlightTripType.RoundTrip, "CAI", "DXB",
            DateTimeOffset.UtcNow.AddDays(10), null,
            1, 0, 0, CabinClass.Economy, null, "/ar/flights", "idem-flight-12345");

        var result = validator.Validate(req);
        Assert.False(result.IsValid);
    }
}
