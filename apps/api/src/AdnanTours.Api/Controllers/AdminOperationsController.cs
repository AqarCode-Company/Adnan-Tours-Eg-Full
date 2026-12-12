using AdnanTours.Api.Security;
using AdnanTours.Application.Abstractions;
using AdnanTours.Contracts.Admin;
using AdnanTours.Contracts.Common;
using AdnanTours.Contracts.Inquiries;
using AdnanTours.Domain.Entities;
using AdnanTours.Domain.Enums;
using Asp.Versioning;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AdnanTours.Api.Controllers;

[ApiController]
[Authorize]
[ApiVersion("1.0")]
[Route("api/v{version:apiVersion}/admin")]
public sealed class AdminOperationsController : ControllerBase
{
    private readonly IAdnanToursDbContext _db;

    public AdminOperationsController(IAdnanToursDbContext db)
    {
        _db = db;
    }

    [HttpGet("dashboard/summary")]
    [RequirePermission(PermissionConstants.InquiriesRead)]
    public async Task<ActionResult<DashboardSummaryContract>> GetDashboardSummary(CancellationToken ct)
    {
        var totalInquiries = await _db.Inquiries.CountAsync(ct);
        var newInquiries = await _db.Inquiries.CountAsync(i => i.Status == InquiryStatus.New, ct);
        var inProgress = await _db.Inquiries.CountAsync(i =>
            i.Status == InquiryStatus.Contacted ||
            i.Status == InquiryStatus.InProgress ||
            i.Status == InquiryStatus.WaitingForCustomer ||
            i.Status == InquiryStatus.Quoted, ct);
        var confirmedBookings = await _db.Bookings.CountAsync(b => b.Status == BookingStatus.Confirmed, ct);
        var cancelledRequests = await _db.Inquiries.CountAsync(i => i.Status == InquiryStatus.Cancelled, ct);
        var totalCustomers = await _db.Customers.CountAsync(c => !c.IsDeleted, ct);
        var publishedHotels = await _db.Hotels.CountAsync(h => !h.IsDeleted && h.Status == PublicationStatus.Published, ct);
        var publishedTrips = await _db.Trips.CountAsync(t => !t.IsDeleted && t.Status == PublicationStatus.Published, ct);
        var activeCars = await _db.Cars.CountAsync(c => !c.IsDeleted && c.Status == PublicationStatus.Published, ct);

        decimal? conversionRate = totalInquiries >= 5
            ? Math.Round((decimal)confirmedBookings / totalInquiries * 100m, 1)
            : null;

        var since = DateTimeOffset.UtcNow.AddDays(-14);
        var rawTrends = await _db.Inquiries
            .AsNoTracking()
            .Where(i => i.CreatedAtUtc >= since)
            .GroupBy(i => i.CreatedAtUtc.Date)
            .Select(g => new { Date = g.Key, Count = g.Count() })
            .OrderBy(x => x.Date)
            .ToListAsync(ct);

        var trends = rawTrends.Select(x => new DailyCountPoint(x.Date.ToString("yyyy-MM-dd"), x.Count)).ToList();

        var serviceDist = await _db.Inquiries
            .AsNoTracking()
            .GroupBy(i => i.ServiceType)
            .Select(g => new ServiceCountPoint(g.Key, g.Count()))
            .ToListAsync(ct);

        var recentInquiries = await _db.Inquiries
            .AsNoTracking()
            .Include(i => i.Customer)
            .Include(i => i.AssignedStaff)
            .OrderByDescending(i => i.CreatedAtUtc)
            .Take(8)
            .Select(i => new AdminInquirySummaryContract(
                i.Id, i.ReferenceNumber, i.CustomerId, i.Customer.FullName, i.Customer.Phone, i.Customer.Email,
                i.ServiceType, i.Destination, i.Status, i.AssignedStaffId,
                i.AssignedStaff != null ? i.AssignedStaff.FullName : null,
                i.FollowUpDateUtc, i.CreatedAtUtc, i.UpdatedAtUtc))
            .ToListAsync(ct);

        var recentActivity = await _db.ActivityLogs
            .AsNoTracking()
            .OrderByDescending(a => a.CreatedAtUtc)
            .Take(10)
            .Select(a => new ActivityLogContract(a.Id, a.ActorEmail, a.Action, a.EntityType, a.CreatedAtUtc))
            .ToListAsync(ct);

        return Ok(new DashboardSummaryContract(
            totalInquiries, newInquiries, inProgress, confirmedBookings, cancelledRequests,
            totalCustomers, publishedHotels, publishedTrips, activeCars, conversionRate,
            trends, serviceDist, recentInquiries, recentActivity));
    }

    [HttpGet("inquiries")]
    [RequirePermission(PermissionConstants.InquiriesRead)]
    public async Task<ActionResult<PagedResult<AdminInquirySummaryContract>>> GetInquiries(
        [FromQuery] InquiryStatus? status,
        [FromQuery] ServiceCategoryType? serviceType,
        [FromQuery] string? q,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var query = _db.Inquiries
            .AsNoTracking()
            .Include(i => i.Customer)
            .Include(i => i.AssignedStaff)
            .AsQueryable();

        if (status.HasValue) query = query.Where(i => i.Status == status.Value);
        if (serviceType.HasValue) query = query.Where(i => i.ServiceType == serviceType.Value);
        if (!string.IsNullOrWhiteSpace(q))
        {
            query = query.Where(i =>
                EF.Functions.ILike(i.ReferenceNumber, $"%{q}%") ||
                EF.Functions.ILike(i.Customer.FullName, $"%{q}%") ||
                EF.Functions.ILike(i.Customer.Email, $"%{q}%"));
        }

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(i => i.CreatedAtUtc)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(i => new AdminInquirySummaryContract(
                i.Id, i.ReferenceNumber, i.CustomerId, i.Customer.FullName, i.Customer.Phone, i.Customer.Email,
                i.ServiceType, i.Destination, i.Status, i.AssignedStaffId,
                i.AssignedStaff != null ? i.AssignedStaff.FullName : null,
                i.FollowUpDateUtc, i.CreatedAtUtc, i.UpdatedAtUtc))
            .ToListAsync(ct);

        return Ok(new PagedResult<AdminInquirySummaryContract>(items, page, pageSize, total, (int)Math.Ceiling(total / (double)pageSize)));
    }

    [HttpGet("inquiries/{id:guid}")]
    [RequirePermission(PermissionConstants.InquiriesRead)]
    public async Task<ActionResult<AdminInquiryDetailContract>> GetInquiryDetail(Guid id, CancellationToken ct)
    {
        var i = await _db.Inquiries
            .AsNoTracking()
            .Include(x => x.Customer)
            .Include(x => x.AssignedStaff)
            .Include(x => x.Notes)
            .Include(x => x.StatusHistory)
            .FirstOrDefaultAsync(x => x.Id == id, ct);

        if (i is null) return NotFound();

        return Ok(new AdminInquiryDetailContract(
            i.Id, i.ReferenceNumber, i.CustomerId, i.Customer.FullName, i.Customer.CountryCode, i.Customer.Phone, i.Customer.Email,
            i.ServiceType, i.Destination, i.CheckInDateUtc, i.CheckOutDateUtc, i.Adults, i.Children,
            i.BudgetAmount, i.BudgetCurrency, i.Message, i.SourcePage, i.CampaignAttribution,
            i.Status, i.AssignedStaffId, i.AssignedStaff?.FullName, i.FollowUpDateUtc, i.CreatedAtUtc, i.UpdatedAtUtc,
            i.Notes.OrderByDescending(n => n.CreatedAtUtc).Select(n => new InquiryNoteContract(n.Id, n.AuthorName, n.Content, n.CommunicationChannel, n.CreatedAtUtc)).ToList(),
            i.StatusHistory.OrderByDescending(s => s.CreatedAtUtc).Select(s => new InquiryStatusHistoryContract(s.Id, s.FromStatus, s.ToStatus, s.ChangedByName, s.Reason, s.CreatedAtUtc)).ToList()));
    }

    [HttpPatch("inquiries/{id:guid}/status")]
    [RequirePermission(PermissionConstants.InquiriesUpdate)]
    public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateInquiryStatusRequest request, CancellationToken ct)
    {
        var inquiry = await _db.Inquiries.FirstOrDefaultAsync(i => i.Id == id, ct);
        if (inquiry is null) return NotFound();

        var actorEmail = User.FindFirst("email")?.Value ?? "system";
        var actorName = User.FindFirst("name")?.Value ?? actorEmail;

        if (inquiry.Status != request.Status)
        {
            _db.InquiryStatusHistories.Add(new InquiryStatusHistory
            {
                InquiryId = inquiry.Id,
                FromStatus = inquiry.Status,
                ToStatus = request.Status,
                ChangedByName = actorName,
                Reason = request.Reason?.Trim()
            });

            if (request.Status == InquiryStatus.Contacted && inquiry.FirstContactedAtUtc is null)
            {
                inquiry.FirstContactedAtUtc = DateTimeOffset.UtcNow;
            }

            inquiry.Status = request.Status;
            _db.ActivityLogs.Add(new ActivityLog
            {
                ActorEmail = actorEmail,
                Action = $"InquiryStatusChanged:{request.Status}",
                EntityType = nameof(Inquiry),
                EntityId = inquiry.Id.ToString(),
                CorrelationId = HttpContext.Response.Headers["X-Correlation-Id"].ToString()
            });
            await _db.SaveChangesAsync(ct);
        }

        return NoContent();
    }

    [HttpPost("inquiries/{id:guid}/notes")]
    [RequirePermission(PermissionConstants.InquiriesUpdate)]
    public async Task<IActionResult> AddNote(Guid id, [FromBody] AddInquiryNoteRequest request, CancellationToken ct)
    {
        var inquiry = await _db.Inquiries.FirstOrDefaultAsync(i => i.Id == id, ct);
        if (inquiry is null) return NotFound();

        var actorId = Guid.TryParse(User.FindFirst("sub")?.Value, out var parsed) ? parsed : Guid.Empty;
        var actorName = User.FindFirst("name")?.Value ?? "Staff";

        _db.InquiryNotes.Add(new InquiryNote
        {
            InquiryId = inquiry.Id,
            AuthorStaffId = actorId,
            AuthorName = actorName,
            Content = request.Content.Trim(),
            CommunicationChannel = request.Channel?.Trim()
        });

        await _db.SaveChangesAsync(ct);
        return Created(string.Empty, null);
    }

    [HttpPost("inquiries/{id:guid}/assign")]
    [RequirePermission(PermissionConstants.InquiriesAssign)]
    public async Task<IActionResult> Assign(Guid id, [FromBody] AssignInquiryRequest request, CancellationToken ct)
    {
        var inquiry = await _db.Inquiries.FirstOrDefaultAsync(i => i.Id == id, ct);
        if (inquiry is null) return NotFound();

        var staff = await _db.StaffAccounts.FirstOrDefaultAsync(s => s.Id == request.AssignedUserId && s.IsActive, ct);
        if (staff is null) return BadRequest(new ProblemDetails { Title = "Assigned staff account not found or inactive." });

        inquiry.AssignedStaffId = staff.Id;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpGet("bookings")]
    [RequirePermission(PermissionConstants.BookingsRead)]
    public async Task<ActionResult<PagedResult<AdminBookingContract>>> GetBookings(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var query = _db.Bookings.AsNoTracking().Include(b => b.Customer).Include(b => b.Quotations);
        var total = await query.CountAsync(ct);
        var rows = await query.OrderByDescending(b => b.CreatedAtUtc).Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(ct);

        var items = rows.Select(b =>
        {
            var latestQuote = b.Quotations.OrderByDescending(q => q.CreatedAtUtc).FirstOrDefault();
            return new AdminBookingContract(
                b.Id, b.ReferenceNumber, b.InquiryId, b.Customer.FullName, b.ServiceType,
                b.Status, latestQuote?.TotalAmount, latestQuote?.CurrencyCode,
                b.TravelStartUtc, b.TravelEndUtc, b.SupplierConfirmed, b.CancellationReason, b.CreatedAtUtc);
        }).ToList();

        return Ok(new PagedResult<AdminBookingContract>(items, page, pageSize, total, (int)Math.Ceiling(total / (double)pageSize)));
    }

    [HttpGet("customers")]
    [RequirePermission(PermissionConstants.CustomersRead)]
    public async Task<ActionResult<PagedResult<AdminCustomerContract>>> GetCustomers(
        [FromQuery] string? q,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var query = _db.Customers.AsNoTracking().Where(c => !c.IsDeleted);
        if (!string.IsNullOrWhiteSpace(q))
        {
            query = query.Where(c => EF.Functions.ILike(c.FullName, $"%{q}%") || EF.Functions.ILike(c.Email, $"%{q}%"));
        }

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(c => c.CreatedAtUtc)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(c => new AdminCustomerContract(
                c.Id, c.FullName, c.Email, c.Phone, c.CountryCode,
                c.Inquiries.Count, c.Bookings.Count, c.CreatedAtUtc))
            .ToListAsync(ct);

        return Ok(new PagedResult<AdminCustomerContract>(items, page, pageSize, total, (int)Math.Ceiling(total / (double)pageSize)));
    }

    [HttpGet("activity-logs")]
    [RequirePermission(PermissionConstants.AuditRead)]
    public async Task<ActionResult<PagedResult<ActivityLogContract>>> GetActivityLogs(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 25,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var query = _db.ActivityLogs.AsNoTracking();
        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(a => a.CreatedAtUtc)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(a => new ActivityLogContract(a.Id, a.ActorEmail, a.Action, a.EntityType, a.CreatedAtUtc))
            .ToListAsync(ct);

        return Ok(new PagedResult<ActivityLogContract>(items, page, pageSize, total, (int)Math.Ceiling(total / (double)pageSize)));
    }
}

