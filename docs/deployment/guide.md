# Deployment & Operations Guide

## Architecture

The deployable application is a workspace monorepo:

- apps/website: bilingual Next.js public website.
- apps/dashboard: Next.js operations dashboard.
- apps/api: ASP.NET Core 10 Web API.
- packages/: shared TypeScript contracts, schemas, API client, design tokens, and tooling.
- infrastructure/: Dockerfiles, Nginx configuration, and monitoring templates.

The old root-level Vite/Express prototype has been removed. Do not run the former root server.ts or vite.config.ts; use the workspace commands below.

## Local prerequisites

- Node.js 22+
- pnpm 9.15+
- .NET SDK 10
- Docker Engine and Docker Compose

## Local Docker deployment

1. Copy .env.example to .env.
2. Replace POSTGRES_PASSWORD and JWT_SIGNING_KEY with strong random development values. Set the initial administrator values only when provisioning is needed.
3. Start the stack:

   ```bash
   docker compose up --build
   ```

4. Verify:
   - Website: http://localhost:3001
   - Dashboard: http://localhost:3002/dashboard
   - API Swagger (development only): http://localhost:5080/swagger
   - Liveness: http://localhost:5080/health/live
   - Readiness: http://localhost:5080/health/ready

## Workspace commands

```bash
pnpm install
pnpm dev
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Run API validation separately:

```bash
dotnet restore apps/api/AdnanTours.sln
dotnet build apps/api/AdnanTours.sln -c Release
dotnet test apps/api/AdnanTours.sln -c Release
```

## Production notes

- Do not expose PostgreSQL or Redis publicly. Remove local development port mappings or restrict them to private interfaces in production.
- Set production environment variables through the hosting platform's secret manager.
- Configure TLS and production CORS origins before opening public traffic.
- Swagger is intentionally enabled only in Development.
- Replace disabled email/payment/flight/hotel adapters before claiming those workflows are live.
- Configure managed database backups and verify restoration.
- Review integrations-and-secrets.md and production-readiness-checklist.md before release.
