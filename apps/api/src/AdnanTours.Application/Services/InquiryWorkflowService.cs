using System.Security.Cryptography;
using AdnanTours.Application.Abstractions;
using AdnanTours.Contracts.Inquiries;
using AdnanTours.Domain.Entities;
using AdnanTours.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace AdnanTours.Application.Services;

public sealed class InquiryWorkflowService
{
    private readonly IAdnanToursDbContext _db;

    public InquiryWorkflowService(IAdnanToursDbContext db)
    {
        _db = db;
    }

    public async Task<InquirySubmissionResponse> SubmitGeneralInquiryAsync(
        CreateInquiryRequest request,
        CancellationToken cancellationToken)
    {
        var existing = await _db.Inquiries
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.IdempotencyKey == request.IdempotencyKey, cancellationToken);

        if (existing is not null)
        {
            return new InquirySubmissionResponse(
                existing.ReferenceNumber,
                existing.ServiceType,
                existing.Status,
                existing.CreatedAtUtc,
                DuplicateDetected: true);
        }

        var customer = await FindOrCreateCustomerAsync(
            request.CustomerName,
            request.CountryCode,
            request.Phone,
            request.Email,
            request.CampaignAttribution,
            cancellationToken);

        var inquiry = new Inquiry
        {
            ReferenceNumber = GenerateReference("ADN"),
            IdempotencyKey = request.IdempotencyKey,
            CustomerId = customer.Id,
            ServiceType = request.ServiceType,
            TargetItemId = request.TargetItemId,
            Destination = request.Destination?.Trim(),
            CheckInDateUtc = request.CheckInDateUtc?.ToUniversalTime(),
            CheckOutDateUtc = request.CheckOutDateUtc?.ToUniversalTime(),
            Adults = request.Adults,
            Children = request.Children,
            Rooms = request.Rooms,
            BudgetAmount = request.BudgetAmount,
            BudgetCurrency = request.BudgetCurrency?.ToUpperInvariant(),
            Message = request.Message?.Trim(),
            SourcePage = request.SourcePage.Trim(),
            CampaignAttribution = request.CampaignAttribution?.Trim(),
            Status = InquiryStatus.New
        };

        _db.Inquiries.Add(inquiry);
        _db.Notifications.Add(new Notification
        {
            EventType = "InquiryCreated",
            Channel = NotificationChannel.Dashboard,
            DeliveryStatus = NotificationDeliveryStatus.Sent,
            Recipient = "StaffDashboard",
            Subject = $"New {request.ServiceType} inquiry {inquiry.ReferenceNumber}",
            Body = $"{customer.FullName} submitted a {request.ServiceType} request from {request.SourcePage}."
        });

        await _db.SaveChangesAsync(cancellationToken);

        return new InquirySubmissionResponse(
            inquiry.ReferenceNumber,
            inquiry.ServiceType,
            inquiry.Status,
            inquiry.CreatedAtUtc,
            DuplicateDetected: false);
    }

    public async Task<InquirySubmissionResponse> SubmitFlightInquiryAsync(
        CreateFlightInquiryRequest request,
        CancellationToken cancellationToken)
    {
        var existing = await _db.Inquiries
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.IdempotencyKey == request.IdempotencyKey, cancellationToken);

        if (existing is not null)
        {
            return new InquirySubmissionResponse(
                existing.ReferenceNumber,
                existing.ServiceType,
                existing.Status,
                existing.CreatedAtUtc,
                DuplicateDetected: true);
        }

        var customer = await FindOrCreateCustomerAsync(
            request.CustomerName,
            request.CountryCode,
            request.Phone,
            request.Email,
            null,
            cancellationToken);

        var inquiry = new Inquiry
        {
            ReferenceNumber = GenerateReference("FLT"),
            IdempotencyKey = request.IdempotencyKey,
            CustomerId = customer.Id,
            ServiceType = ServiceCategoryType.Flight,
            Destination = $"{request.Origin.Trim()} -> {request.Destination.Trim()}",
            CheckInDateUtc = request.DepartureDateUtc.ToUniversalTime(),
            CheckOutDateUtc = request.ReturnDateUtc?.ToUniversalTime(),
            Adults = request.Adults,
            Children = request.Children,
            Message = request.AdditionalRequirements?.Trim(),
            SourcePage = request.SourcePage.Trim(),
            Status = InquiryStatus.New,
            FlightDetail = new FlightInquiry
            {
                TripType = request.TripType,
                Origin = request.Origin.Trim(),
                Destination = request.Destination.Trim(),
                DepartureDateUtc = request.DepartureDateUtc.ToUniversalTime(),
                ReturnDateUtc = request.ReturnDateUtc?.ToUniversalTime(),
                Adults = request.Adults,
                Children = request.Children,
                Infants = request.Infants,
                CabinClass = request.CabinClass,
                AdditionalRequirements = request.AdditionalRequirements?.Trim()
            }
        };

        _db.Inquiries.Add(inquiry);
        _db.Notifications.Add(new Notification
        {
            EventType = "FlightInquiryCreated",
            Channel = NotificationChannel.Dashboard,
            DeliveryStatus = NotificationDeliveryStatus.Sent,
            Recipient = "StaffDashboard",
            Subject = $"New flight inquiry {inquiry.ReferenceNumber}",
            Body = $"{customer.FullName}: {request.Origin} -> {request.Destination} ({request.CabinClass})."
        });

        await _db.SaveChangesAsync(cancellationToken);

        return new InquirySubmissionResponse(
            inquiry.ReferenceNumber,
            inquiry.ServiceType,
            inquiry.Status,
            inquiry.CreatedAtUtc,
            DuplicateDetected: false);
    }

    private async Task<Customer> FindOrCreateCustomerAsync(
        string fullName,
        string countryCode,
        string phone,
        string email,
        string? source,
        CancellationToken cancellationToken)
    {
        var normalizedEmail = email.Trim().ToLowerInvariant();
        var customer = await _db.Customers
            .FirstOrDefaultAsync(x => x.Email == normalizedEmail && !x.IsDeleted, cancellationToken);

        if (customer is not null)
        {
            customer.UpdatedAtUtc = DateTimeOffset.UtcNow;
            return customer;
        }

        customer = new Customer
        {
            FullName = fullName.Trim(),
            Email = normalizedEmail,
            CountryCode = countryCode.Trim(),
            Phone = phone.Trim(),
            AcquisitionSource = source
        };
        _db.Customers.Add(customer);
        return customer;
    }

    private static string GenerateReference(string prefix)
    {
        Span<byte> bytes = stackalloc byte[3];
        RandomNumberGenerator.Fill(bytes);
        var suffix = Convert.ToHexString(bytes);
        return $"{prefix}-{DateTimeOffset.UtcNow:yyyyMMdd}-{suffix}";
    }
}
