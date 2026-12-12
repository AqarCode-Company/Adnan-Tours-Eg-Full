# Adnan Tours API v1 Endpoints

Base prefix: `/api/v1` (OpenAPI/Swagger available in Development at `/swagger`).

## Authentication (`/api/v1/auth`)
- `POST /login` — Rate-limited email/password login returning short-lived JWT + HttpOnly refresh cookie.
- `POST /refresh` — Rotates hashed refresh token and checks `X-Requested-With` header.
- `POST /logout` — Revokes active refresh token and clears cookie.
- `POST /forgot-password` / `POST /reset-password`
- `GET /me` — Returns current authenticated staff roles and permissions.

## Public (`/api/v1/public`)
- `GET /settings`, `/destinations`, `/hotels`, `/hotels/{slug}`, `/trips`, `/trips/{slug}`, `/cars`, `/content/{slug}`, `/faqs`
- `POST /inquiries` & `POST /flight-inquiries` — Idempotent submission (`Idempotency-Key` header) returning reference number.
- `GET /inquiries/{reference}/status` — Public status lookup (never exposes internal notes).

## Admin (`/api/v1/admin`)
- `GET /dashboard/summary` (`inquiries.read`)
- `GET /inquiries`, `GET /inquiries/{id}`, `PATCH /inquiries/{id}/status`, `POST /inquiries/{id}/notes`, `POST /inquiries/{id}/assign`
- `GET /bookings`, `GET /customers`
- `POST /media/upload` (Binary signature + 10 MB limit)
- `PUT /content/{slug}`, `PUT /settings`
- `/catalog/hotels`, `/catalog/trips`, `/catalog/cars`, `/catalog/offers`
