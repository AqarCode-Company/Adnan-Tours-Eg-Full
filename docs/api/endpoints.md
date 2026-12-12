# API endpoints

This page is a concise route inventory for the current API. The API base path is /api/v1. Confirm request and response DTOs in apps/api/src/AdnanTours.Contracts and controller implementations before integrating a new client.

## API discovery and health

| Route | Purpose |
| --- | --- |
| /swagger | OpenAPI/Swagger UI in Development |
| /health/live | Process liveness |
| /health/ready | Readiness check |

## Authentication — /api/v1/auth

| Method | Route | Purpose |
| --- | --- | --- |
| POST | /login | Staff sign-in |
| POST | /refresh | Refresh session |
| POST | /logout | End session |
| POST | /forgot-password | Request password reset |
| POST | /reset-password | Complete password reset |
| GET | /me | Current authenticated staff profile and access context |

Authentication is enforced by the API. Confirm cookie names, token lifetimes, and header details in the current implementation before relying on them.

## Public — /api/v1/public

| Method | Route | Purpose |
| --- | --- | --- |
| GET | /settings | Public site settings |
| GET | /destinations | Destination listing |
| GET | /hotels | Hotel listing |
| GET | /hotels/{slug} | Hotel detail |
| GET | /trips | Trip listing |
| GET | /trips/{slug} | Trip detail |
| GET | /cars | Car listing |
| GET | /content/{slug} | Published content |
| GET | /faqs | Frequently asked questions |
| POST | /inquiries | Submit an inquiry |
| POST | /flight-inquiries | Submit a flight inquiry |
| GET | /inquiries/{reference}/status | Public inquiry status lookup |

Inquiry submission supports an Idempotency-Key header. Public status lookup must not expose internal staff notes.

## Admin — /api/v1/admin

| Method | Route | Purpose |
| --- | --- | --- |
| GET | /dashboard/summary | Dashboard summary |
| GET | /inquiries | Search/list inquiries |
| GET | /inquiries/{id} | Inquiry detail |
| PATCH | /inquiries/{id}/status | Update inquiry status |
| POST | /inquiries/{id}/notes | Add internal note |
| POST | /inquiries/{id}/assign | Assign inquiry |
| GET | /bookings | Booking records |
| GET | /customers | Customer records |
| POST | /media/upload | Upload media |
| PUT | /content/{slug} | Update CMS content |
| PUT | /settings | Update settings |

Catalog administration routes are grouped under /api/v1/admin/catalog/ for hotels, trips, cars, and offers.

## Integration guidance

- Treat this page as a route map, not a substitute for request/response contracts.
- Use the shared API client where possible.
- Do not infer provider booking, payment, or email functionality from the existence of inquiry endpoints.
- Keep this inventory synchronized with API controllers and versioned contracts.
