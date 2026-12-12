using AdnanTours.Contracts.Inquiries;
using FluentValidation;

namespace AdnanTours.Application.Validators;

public sealed class CreateInquiryRequestValidator : AbstractValidator<CreateInquiryRequest>
{
    public CreateInquiryRequestValidator()
    {
        RuleFor(x => x.CustomerName).NotEmpty().MinimumLength(2).MaximumLength(120);
        RuleFor(x => x.CountryCode).NotEmpty().MaximumLength(8);
        RuleFor(x => x.Phone).NotEmpty().Matches(@"^[0-9+\-\s()]{7,20}$");
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.Adults).InclusiveBetween(1, 50);
        RuleFor(x => x.Children).InclusiveBetween(0, 50);
        RuleFor(x => x.BudgetAmount).GreaterThanOrEqualTo(0).When(x => x.BudgetAmount.HasValue);
        RuleFor(x => x.SourcePage).NotEmpty().MaximumLength(200);
        RuleFor(x => x.IdempotencyKey).NotEmpty().MinimumLength(12).MaximumLength(128);
        RuleFor(x => x.CheckOutDateUtc)
            .GreaterThanOrEqualTo(x => x.CheckInDateUtc!.Value)
            .When(x => x.CheckInDateUtc.HasValue && x.CheckOutDateUtc.HasValue);
    }
}

public sealed class CreateFlightInquiryRequestValidator : AbstractValidator<CreateFlightInquiryRequest>
{
    public CreateFlightInquiryRequestValidator()
    {
        RuleFor(x => x.CustomerName).NotEmpty().MinimumLength(2).MaximumLength(120);
        RuleFor(x => x.Phone).NotEmpty().Matches(@"^[0-9+\-\s()]{7,20}$");
        RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(256);
        RuleFor(x => x.Origin).NotEmpty().MinimumLength(2).MaximumLength(100);
        RuleFor(x => x.Destination).NotEmpty().MinimumLength(2).MaximumLength(100);
        RuleFor(x => x.Adults).InclusiveBetween(1, 20);
        RuleFor(x => x.Children).InclusiveBetween(0, 20);
        RuleFor(x => x.Infants).InclusiveBetween(0, 10);
        RuleFor(x => x.SourcePage).NotEmpty().MaximumLength(200);
        RuleFor(x => x.IdempotencyKey).NotEmpty().MinimumLength(12).MaximumLength(128);
        RuleFor(x => x.ReturnDateUtc)
            .NotNull()
            .When(x => x.TripType == AdnanTours.Domain.Enums.FlightTripType.RoundTrip);
        RuleFor(x => x.ReturnDateUtc)
            .GreaterThanOrEqualTo(x => x.DepartureDateUtc)
            .When(x => x.ReturnDateUtc.HasValue);
    }
}
