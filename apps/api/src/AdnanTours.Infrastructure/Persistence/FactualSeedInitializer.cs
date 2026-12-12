using AdnanTours.Domain.Entities;
using AdnanTours.Domain.Enums;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace AdnanTours.Infrastructure.Persistence;

public static class FactualSeedInitializer
{
    private static readonly Dictionary<string, string[]> RolePermissionsMap = new()
    {
        ["Super Admin"] = PermissionConstants.All.ToArray(),
        ["Admin"] = PermissionConstants.All.Where(p => p != PermissionConstants.UsersManage).ToArray(),
        ["Manager"] =
        [
            PermissionConstants.InquiriesRead, PermissionConstants.InquiriesUpdate, PermissionConstants.InquiriesAssign,
            PermissionConstants.InquiriesExport, PermissionConstants.BookingsRead, PermissionConstants.BookingsUpdate,
            PermissionConstants.CustomersRead, PermissionConstants.CustomersExport,
            PermissionConstants.HotelsCreate, PermissionConstants.HotelsUpdate,
            PermissionConstants.TripsCreate, PermissionConstants.TripsUpdate,
            PermissionConstants.CarsManage, PermissionConstants.OffersManage,
            PermissionConstants.ContentManage, PermissionConstants.MediaManage, PermissionConstants.ReportsRead
        ],
        ["Sales Agent"] =
        [
            PermissionConstants.InquiriesRead, PermissionConstants.InquiriesUpdate,
            PermissionConstants.BookingsRead, PermissionConstants.BookingsUpdate,
            PermissionConstants.CustomersRead
        ],
        ["Content Editor"] =
        [
            PermissionConstants.HotelsCreate, PermissionConstants.HotelsUpdate,
            PermissionConstants.TripsCreate, PermissionConstants.TripsUpdate,
            PermissionConstants.CarsManage, PermissionConstants.OffersManage,
            PermissionConstants.ContentManage, PermissionConstants.MediaManage
        ],
        ["Customer Support"] =
        [
            PermissionConstants.InquiriesRead, PermissionConstants.InquiriesUpdate,
            PermissionConstants.BookingsRead, PermissionConstants.CustomersRead
        ]
    };

    public static async Task InitializeAsync(IServiceProvider services, CancellationToken cancellationToken = default)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AdnanToursDbContext>();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<ApplicationIdentityRole>>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationIdentityUser>>();
        var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("FactualSeedInitializer");

        await db.Database.MigrateAsync(cancellationToken);

        foreach (var (roleName, permissions) in RolePermissionsMap)
        {
            if (!await roleManager.RoleExistsAsync(roleName))
            {
                await roleManager.CreateAsync(new ApplicationIdentityRole
                {
                    Name = roleName,
                    Description = $"Adnan Tours {roleName} role"
                });
            }

            foreach (var perm in permissions)
            {
                var exists = await db.RolePermissions.AnyAsync(
                    x => x.RoleName == roleName && x.PermissionCode == perm,
                    cancellationToken);
                if (!exists)
                {
                    db.RolePermissions.Add(new RolePermission
                    {
                        RoleName = roleName,
                        PermissionCode = perm
                    });
                }
            }
        }

        if (!await db.BusinessSettings.AnyAsync(cancellationToken))
        {
            db.BusinessSettings.Add(new BusinessSetting
            {
                BusinessNameEn = "Adnan Tours",
                BusinessNameAr = "عدنان تورز",
                TaglineEn = "Your gateway to Egypt and beyond.",
                TaglineAr = "بوابتك إلى مصر والعالم.",
                AddressEn = "Sarayat El Maadi, Street 5, Building 3B, Ground Floor, Cairo, Egypt",
                AddressAr = "سرايات المعادي، شارع 5، عمارة 3ب، الدور الأرضي، القاهرة، مصر",
                Phone = "01114141014",
                WhatsAppNumber = "201114141014",
                Email = "info@adnan-tours.com",
                WebsiteUrl = "https://www.adnan-tours.com/",
                DefaultLocale = "ar",
                DefaultCurrency = "EGP",
                PaymentEnabled = false
            });
        }

        await SeedCmsPagesAsync(db, cancellationToken);
        await db.SaveChangesAsync(cancellationToken);

        await ProvisionInitialAdminAsync(db, userManager, config, logger, cancellationToken);
    }

    private static async Task SeedCmsPagesAsync(AdnanToursDbContext db, CancellationToken cancellationToken)
    {
        var defaultPages = new[]
        {
            new PageContent
            {
                Slug = "about",
                TitleEn = "About Adnan Tours",
                TitleAr = "عن عدنان تورز",
                BodyEn = "Adnan Tours is a travel agency based in Sarayat El Maadi, Cairo, Egypt, dedicated to tailored hotels, trips and tours, car rentals, and flight inquiries.",
                BodyAr = "عدنان تورز شركة سياحة مقرها سرايات المعادي، القاهرة، مصر، متخصصة في حجوزات الفنادق، الرحلات والبرامج السياحية، تأجير السيارات، واستفسارات الطيران.",
                SectionsJson = """{"missionEn":"Deliver transparent, attentive travel planning from Cairo to destinations worldwide.","missionAr":"تقديم تخطيط سفر واضح وموثوق من القاهرة إلى مختلف الوجهات."}"""
            },
            new PageContent
            {
                Slug = "contact",
                TitleEn = "Contact Adnan Tours",
                TitleAr = "تواصل مع عدنان تورز",
                BodyEn = "Reach our travel desk in Sarayat El Maadi by phone, email, WhatsApp, or via our online inquiry form.",
                BodyAr = "تواصل مع فريق عدنان تورز في سرايات المعادي عبر الهاتف أو البريد الإلكتروني أو واتساب أو نموذج الاستفسار.",
                SectionsJson = "{}"
            }
        };

        foreach (var page in defaultPages)
        {
            if (!await db.PageContents.AnyAsync(x => x.Slug == page.Slug, cancellationToken))
            {
                db.PageContents.Add(page);
            }
        }
    }

    private static async Task ProvisionInitialAdminAsync(
        AdnanToursDbContext db,
        UserManager<ApplicationIdentityUser> userManager,
        IConfiguration config,
        ILogger logger,
        CancellationToken cancellationToken)
    {
        if (await db.StaffAccounts.AnyAsync(cancellationToken))
        {
            return;
        }

        var adminEmail = config["AdminProvisioning:Email"];
        var adminPassword = config["AdminProvisioning:Password"];

        if (string.IsNullOrWhiteSpace(adminEmail) || string.IsNullOrWhiteSpace(adminPassword))
        {
            logger.LogWarning("No initial Super Admin provisioned. Configure AdminProvisioning__Email and AdminProvisioning__Password environment variables to bootstrap the first administrator.");
            return;
        }

        var identityUser = new ApplicationIdentityUser
        {
            UserName = adminEmail.Trim(),
            Email = adminEmail.Trim(),
            FullName = "Initial Administrator",
            EmailConfirmed = true
        };

        var result = await userManager.CreateAsync(identityUser, adminPassword);
        if (!result.Succeeded)
        {
            var errors = string.Join("; ", result.Errors.Select(e => e.Description));
            throw new InvalidOperationException($"Failed to provision initial Super Admin: {errors}");
        }

        await userManager.AddToRoleAsync(identityUser, "Super Admin");
        db.StaffAccounts.Add(new StaffAccount
        {
            IdentityUserId = identityUser.Id.ToString(),
            Email = identityUser.Email!,
            FullName = identityUser.FullName,
            IsActive = true
        });
        await db.SaveChangesAsync(cancellationToken);
        logger.LogInformation("Initial Super Admin provisioned successfully for {Email}.", identityUser.Email);
    }
}
