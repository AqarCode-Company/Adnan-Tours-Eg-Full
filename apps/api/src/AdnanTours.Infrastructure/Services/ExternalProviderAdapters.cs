using AdnanTours.Application.Abstractions;
using AdnanTours.Domain.Entities;
using AdnanTours.Domain.Enums;
using AdnanTours.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace AdnanTours.Infrastructure.Services;

public sealed class DisabledEmailNotificationSender : IEmailNotificationSender
{
    public Task<(bool Delivered, string ProviderMessage)> SendAsync(
        string recipientEmail,
        string subject,
        string body,
        CancellationToken cancellationToken = default)
    {
        return Task.FromResult((false, "Email provider is disabled until SMTP or transactional email credentials are configured."));
    }
}

public sealed class DisabledPaymentGatewayAdapter : IPaymentGatewayAdapter
{
    public bool IsConfigured => false;

    public Task<string> CreatePaymentIntentAsync(Guid bookingId, decimal amount, string currencyCode, CancellationToken cancellationToken = default)
    {
        throw new InvalidOperationException("Payment processing is disabled until a merchant account and payment provider credentials are configured.");
    }
}

public sealed class DisabledFlightSupplierAdapter : IFlightSupplierAdapter
{
    public bool IsConfigured => false;
}

public sealed class DisabledHotelSupplierAdapter : IHotelSupplierAdapter
{
    public bool IsConfigured => false;
}

public sealed class FollowUpReminderBackgroundService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<FollowUpReminderBackgroundService> _logger;

    public FollowUpReminderBackgroundService(IServiceScopeFactory scopeFactory, ILogger<FollowUpReminderBackgroundService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = _scopeFactory.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<AdnanToursDbContext>();
                var now = DateTimeOffset.UtcNow;

                var dueInquiries = await db.Inquiries
                    .Where(i => i.FollowUpDateUtc <= now &&
                                i.Status != InquiryStatus.Closed &&
                                i.Status != InquiryStatus.Cancelled)
                    .Take(25)
                    .ToListAsync(stoppingToken);

                foreach (var inquiry in dueInquiries)
                {
                    var alreadyAlerted = await db.Notifications.AnyAsync(
                        n => n.EventType == "FollowUpDue" && n.Subject.Contains(inquiry.ReferenceNumber),
                        stoppingToken);

                    if (!alreadyAlerted)
                    {
                        db.Notifications.Add(new Notification
                        {
                            EventType = "FollowUpDue",
                            Channel = NotificationChannel.Dashboard,
                            DeliveryStatus = NotificationDeliveryStatus.Sent,
                            Recipient = inquiry.AssignedStaffId?.ToString() ?? "StaffDashboard",
                            Subject = $"Follow-up due for {inquiry.ReferenceNumber}",
                            Body = $"Scheduled follow-up reached for inquiry {inquiry.ReferenceNumber}."
                        });
                    }
                }

                await db.SaveChangesAsync(stoppingToken);
            }
            catch (Exception ex) when (!stoppingToken.IsCancellationRequested)
            {
                _logger.LogError(ex, "Error checking inquiry follow-up reminders.");
            }

            await Task.Delay(TimeSpan.FromMinutes(15), stoppingToken);
        }
    }
}
