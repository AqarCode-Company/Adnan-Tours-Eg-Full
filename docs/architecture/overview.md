# Adnan Tours — System Architecture Overview

## Monorepo Boundaries

- **Public Website (`apps/website`)**: Bilingual Arabic RTL (default) / English LTR Next.js App Router storefront. Uses Server Components by default, GSAP + Motion for React for controlled motion, and `next-intl` for localized routing.
- **Admin Dashboard (`apps/dashboard`)**: Protected Next.js App Router employee portal at `/dashboard`. Stores short-lived JWT access tokens strictly in React memory while relying on `HttpOnly` refresh cookies and `X-Requested-With` CSRF protection.
- **ASP.NET Core 10 API (`apps/api`)**: Clean Architecture modular monolith (`Domain`, `Contracts`, `Application`, `Infrastructure`, `Api`) backed by PostgreSQL 17 and Redis 7.4.

## External Provider Boundaries

Payment processing, flight GDS, hotel supplier inventory, and transactional email sit behind explicit Application interfaces (`IPaymentGatewayAdapter`, `IFlightSupplierAdapter`, `IHotelSupplierAdapter`, `IEmailNotificationSender`) and remain disabled until merchant/supplier credentials are configured.
