# Integrations & Production Configuration

This document distinguishes integrations present in the repository from provider connections that still require owner setup. A registered adapter is not the same as a live provider account.

## Current implementation

| Area | Current state | Owner action before production |
| --- | --- | --- |
| PostgreSQL | PostgreSQL 17 is provisioned by Docker Compose; the API uses Entity Framework Core/Npgsql. | Set a strong database password. Prefer a managed production database, restrict network access, and configure automated backups and restore tests. |
| Redis | Redis 7.4 is provisioned by Docker Compose. The API enables distributed caching when a connection string is supplied. | Use a private managed Redis service or secured private network; configure credentials/TLS where supported by the hosting provider. |
| Authentication | ASP.NET Core Identity and JWT bearer authentication are wired in the API. | Generate a unique signing key of at least 64 random characters, store it in a secrets manager, and set production issuer/audience values. |
| Media storage | The current Compose setup mounts persistent local storage at /app/storage. | Confirm backup/retention policy. For horizontally scaled production, provision object storage and implement/configure its adapter before relying on local disk. |
| WhatsApp inquiries | The public site exposes a WhatsApp contact hand-off. This is a user-initiated link, not a WhatsApp Business API integration or webhook. | Verify the destination phone number and message text. A Business API workflow requires a provider account, token, webhook endpoint, and verification. |
| Analytics | An optional analytics environment setting exists in the website template. | Confirm the analytics provider and consent/privacy requirements before adding a production ID. |

## Not connected yet

The API currently registers disabled adapters for the following provider capabilities:

- Email notifications: DisabledEmailNotificationSender.
- Payments: DisabledPaymentGatewayAdapter.
- Flight inventory/booking: DisabledFlightSupplierAdapter.
- Hotel inventory/booking: DisabledHotelSupplierAdapter.

These are extension points, not active integrations. Do not advertise live payment, supplier availability, automated email, or confirmed third-party booking until a provider is selected, credentials are configured, callbacks/webhooks are implemented, and end-to-end tests pass.

No active Google Maps, Google Gemini, or WhatsApp Business API integration is established by the current production app configuration. Do not add credentials for these services unless a concrete feature and implementation are approved.

## Required owner inputs

1. Production website, dashboard, and API domains plus DNS access.
2. Hosting/container platform and TLS certificate or managed TLS configuration.
3. Production PostgreSQL and Redis endpoints/credentials, or approval to use secured managed services.
4. JWT signing key and final issuer/audience URLs.
5. Initial administrator email; use a one-time bootstrap password and remove it from runtime configuration immediately after provisioning.
6. Decision on email provider (SMTP/API), payment provider and merchant account, flight supplier, hotel supplier, and object storage.
7. Verified WhatsApp contact number and analytics/privacy decision.
8. Monitoring/alert destination and backup retention requirements.

## Secret handling

- Keep real .env files out of Git. Only sanitized .env.example templates belong in the repository.
- Configure production values in the hosting platform's secret manager, not in Dockerfiles, source files, CI logs, or committed Compose overrides.
- Rotate any credential that has ever been committed or shared.
- Do not use the development fallback values from docker-compose.yml in a public production environment.
