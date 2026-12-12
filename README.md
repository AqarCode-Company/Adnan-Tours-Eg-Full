# Adnan Tours Platform (`عدنان تورز`)

Production monorepo for **Adnan Tours**, Sarayat El Maadi, Street 5, Building 3B, Ground Floor, Cairo, Egypt.

> **"Your gateway to Egypt and beyond."** / **"بوابتك إلى مصر والعالم."**

## Monorepo Layout

- `apps/website` — Bilingual (Arabic RTL default / English LTR) Next.js App Router public website with GSAP + Motion design system, SEO metadata, JSON-LD, and inquiry workflows.
- `apps/dashboard` — Protected Next.js App Router employee operations dashboard at `/dashboard` (RBAC, inquiries CRM, bookings, hotels, trips, cars, flights, CMS, media library, offers, reports, and settings).
- `apps/api` — Clean Architecture ASP.NET Core 10 Web API with Entity Framework Core, PostgreSQL, ASP.NET Core Identity, JWT + rotating HttpOnly refresh tokens, FluentValidation, Serilog, OpenAPI, Redis caching, and background jobs.
- `packages/shared-types` — Shared strict TypeScript DTOs, enums, and pagination contracts.
- `packages/shared-schemas` — Shared Zod validation schemas for forms and API payloads (bilingual error keys).
- `packages/api-client` — Typed REST client with in-memory bearer token management, refresh retry, idempotency keys, and ProblemDetails error parsing.
- `packages/design-tokens` — Centralized brand tokens (Editorial Travel Luxury palette, light/dark semantic variables, typography, and spacing scales).
- `packages/typescript-config` & `packages/eslint-config` — Shared strict TypeScript and ESLint presets.
- `infrastructure/` — Dockerfiles, reverse-proxy/deployment configs, and monitoring templates.
- `docs/` — Architecture, API, database, deployment, admin user guide, and production readiness checklist.
- `scripts/` — Database migration, factual seed, and secure initial admin provisioning scripts.

## Quick Start (Local Development via Docker)

1. Copy `.env.example` to `.env` and populate `POSTGRES_PASSWORD`, `JWT_SIGNING_KEY`, and initial `ADMIN_PROVISIONING_EMAIL` / `ADMIN_PROVISIONING_PASSWORD`.
2. Start the full stack:
   ```bash
   docker compose up --build
   ```
3. Access services:
   - Public Website: `http://localhost:3001`
   - Admin Dashboard: `http://localhost:3002/dashboard`
   - ASP.NET Core API & Swagger: `http://localhost:5080/swagger`
   - Health Checks: `http://localhost:5080/health/ready`

## Workspace Commands (`pnpm` + `turbo`)

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm build
pnpm test
```
