# Getting started

This guide covers the local developer workflow for the Adnan Tours monorepo.

## Prerequisites

| Tool | Version |
| --- | --- |
| Node.js | 22 or later |
| pnpm | 9.15.0 |
| .NET SDK | 10 |
| Docker Engine + Compose | Current supported release |

Check your versions:

```bash
node --version
pnpm --version
dotnet --version
docker --version
docker compose version
```

## 1. Get the source

```bash
git clone https://github.com/AqarCode-Company/Adnan-Tours-Eg-Full.git
cd Adnan-Tours-Eg-Full
```

## 2. Configure local environment

```bash
cp .env.example .env
```

Edit .env and set at least:

- POSTGRES_PASSWORD: a strong local database password.
- JWT_SIGNING_KEY: a randomly generated signing secret of at least 64 characters.
- ADMIN_PROVISIONING_EMAIL and ADMIN_PROVISIONING_PASSWORD: only if the API's configured bootstrap flow is being used.

The canonical list of current integration state and owner-controlled secrets is in [Integrations & secrets](../deployment/integrations-and-secrets.md). Do not commit .env.

## 3. Start the complete local stack

```bash
docker compose up --build
```

| Component | Address |
| --- | --- |
| Website | http://localhost:3001 |
| Dashboard | http://localhost:3002/dashboard |
| API | http://localhost:5080 |
| Swagger (Development only) | http://localhost:5080/swagger |
| Liveness | http://localhost:5080/health/live |
| Readiness | http://localhost:5080/health/ready |

Stop the stack with docker compose down. Add -v only when you intentionally want to delete local database, Redis, and media volumes.

## 4. Work without Docker

Install JavaScript workspace dependencies:

```bash
pnpm install
```

Start workspace development tasks:

```bash
pnpm dev
```

The pnpm workspace currently includes apps/website, apps/dashboard, and packages/*. The ASP.NET Core API is built separately with the .NET SDK:

```bash
dotnet restore apps/api/AdnanTours.sln
dotnet build apps/api/AdnanTours.sln
dotnet run --project apps/api/src/AdnanTours.Api
```

The API requires reachable PostgreSQL and any configured Redis service. Set the corresponding ASP.NET Core configuration values in your local environment before running it outside Compose.

## 5. Verify your changes

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

For API changes:

```bash
dotnet build apps/api/AdnanTours.sln --configuration Release
dotnet test apps/api/AdnanTours.sln --configuration Release
```

See [Testing & quality](testing-and-quality.md) for validation scope.

## First-run notes

- Swagger is intended for Development, not public production exposure.
- Do not assume third-party email, payment, flight, or hotel supplier workflows are live.
- Use verified business content only; do not seed fabricated catalog inventory.
- If the repository does not include a pnpm lockfile, dependency resolution is not yet fully reproducible. Generate and review the lockfile in a controlled pnpm 9.15.0 environment before enabling frozen-lockfile CI installs.
