<!-- Adnan Tours Platform documentation entry point -->

<div align="center">

# Adnan Tours Platform

### Travel operations, thoughtfully connected.

**A bilingual travel platform for Adnan Tours — public website, operations dashboard, and API.**

[![CI](https://github.com/AqarCode-Company/Adnan-Tours-Eg-Full/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/AqarCode-Company/Adnan-Tours-Eg-Full/actions/workflows/ci.yml)
[![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![pnpm](https://img.shields.io/badge/pnpm-9.15-F69220?logo=pnpm&logoColor=white)](https://pnpm.io/)
[![.NET](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![License](https://img.shields.io/badge/license-Proprietary-lightgrey)](#project-status)

[Documentation](docs/README.md) · [Local setup](docs/development/getting-started.md) · [Deployment](docs/deployment/guide.md) · [Integrations](docs/deployment/integrations-and-secrets.md)

</div>

---

## Overview

Adnan Tours is organized as a monorepo with the following application surfaces:

| Application | Location | Responsibility |
| --- | --- | --- |
| Public website | apps/website | Arabic/English customer-facing travel website |
| Admin dashboard | apps/dashboard | Staff operations and content management |
| Backend API | apps/api | ASP.NET Core API, business rules, identity, and persistence |
| Legacy app | apps/legacy | Standalone Vite and Express application with its own SQLite data |

Shared TypeScript packages live under packages/. Infrastructure and operational templates live under infrastructure/. The .NET API is maintained in this repository but is built and tested with the .NET SDK, not as a pnpm workspace package.

## Product capabilities

- Arabic-first localized website with RTL/LTR layout support.
- Customer inquiry flows for travel services.
- Staff dashboard with role-based access and operational modules.
- Versioned ASP.NET Core API with authentication and authorization.
- PostgreSQL persistence and optional Redis-backed caching.
- Shared TypeScript DTOs, validation schemas, API client, and design tokens.
- Docker-based local stack and GitHub Actions validation.

> **Integration status:** WhatsApp is currently a click-to-chat hand-off. Email, payment, flight-supplier, and hotel-supplier adapters are extension points and are not live provider integrations. See [Integrations & secrets](docs/deployment/integrations-and-secrets.md).

## Architecture

```mermaid
flowchart TB
    Customer[Customer] --> Website[Next.js Website]
    Staff[Staff] --> Dashboard[Next.js Dashboard]
    Website --> API[ASP.NET Core API]
    Dashboard --> API
    API --> DB[(PostgreSQL)]
    API -. optional cache .-> Redis[(Redis)]
```

```text
.
├── apps/
│   ├── website/       # Public Next.js application
│   ├── dashboard/     # Staff Next.js application
│   ├── legacy/        # Standalone Vite and Express application
│   └── api/           # ASP.NET Core solution
├── packages/          # Shared TypeScript packages and tooling
├── infrastructure/    # Docker, deployment and monitoring assets
├── scripts/           # Database and maintenance scripts
└── docs/              # Product and engineering documentation
```

See [Repository structure](docs/architecture/repository-structure.md) for ownership boundaries and [Architecture overview](docs/architecture/overview.md) for runtime design.

The legacy app is separate from the Next.js website and API; it does not share their database. Run it with `pnpm --filter @adnan-tours/legacy dev` on port 3000. Its local `data/` and `uploads/` directories default to the repository root; set `LEGACY_STORAGE_ROOT` to use another location. Configure `SESSION_SECRET` and, if required, `ADMIN_BOOTSTRAP_EMAIL` and `ADMIN_BOOTSTRAP_PASSWORD` in the runtime environment.

## Quick start

### Requirements

- Node.js 22 or later
- pnpm 9.15.0
- .NET SDK 10
- Docker Engine and Docker Compose

### Run with Docker Compose

1. Clone the repository and enter its directory.
2. Copy .env.example to .env.
3. Set a strong local POSTGRES_PASSWORD and a random JWT_SIGNING_KEY (at least 64 characters).
4. Start the stack:

   ```bash
   docker compose up --build
   ```

5. Open the local services:

   | Service | URL |
   | --- | --- |
   | Website | http://localhost:3001 |
   | Dashboard | http://localhost:3002/dashboard |
   | API | http://localhost:5080 |
   | API Swagger (Development) | http://localhost:5080/swagger |
   | API readiness | http://localhost:5080/health/ready |

For the non-Docker developer workflow, environment variables, and first-run notes, follow [Getting started](docs/development/getting-started.md).

## Common commands

Run from the repository root:

| Command | Purpose |
| --- | --- |
| pnpm install | Install JavaScript workspace dependencies |
| pnpm dev | Start workspace development tasks |
| pnpm lint | Run workspace ESLint tasks |
| pnpm typecheck | Run workspace TypeScript checks |
| pnpm test | Run workspace test tasks |
| pnpm build | Build workspace applications and packages |

Validate the API separately:

```bash
dotnet restore apps/api/AdnanTours.sln
dotnet build apps/api/AdnanTours.sln --configuration Release
dotnet test apps/api/AdnanTours.sln --configuration Release
```

See [Testing & quality](docs/development/testing-and-quality.md) for the full validation workflow.

## Documentation

Start at the [documentation index](docs/README.md). It links to setup, architecture, API, data model, deployment, integrations, security, operations, and dashboard guidance.

## Project status

This repository contains the current implementation and its documented extension points. A configured adapter or UI placeholder does not imply a live external service. Production readiness must be assessed against the [release checklist](docs/deployment/production-readiness-checklist.md), passing CI, production secrets, infrastructure, and provider verification.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before changing code. Keep documentation in sync with behavior, avoid duplicating detailed procedures across files, and never commit credentials or generated build artifacts.

---

<div align="center">

**Adnan Tours** · Arabic & English · Built for dependable travel operations

</div>
