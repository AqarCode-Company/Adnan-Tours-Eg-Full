# Repository structure

The repository is a monorepo for independently deployable application surfaces and shared JavaScript packages. Folder ownership should remain clear so each application can evolve without absorbing unrelated responsibilities.

## Top-level map

| Path | Owns | Does not own |
| --- | --- | --- |
| apps/website/ | Public Next.js site, localization, customer-facing pages and inquiry UI | Staff administration or server-side business rules |
| apps/dashboard/ | Staff-facing Next.js UI and dashboard-specific state/components | Authorization decisions or persistent business rules |
| apps/legacy/ | Standalone Vite and Express app with separate SQLite storage | The Next.js applications or ASP.NET Core API |
| apps/api/ | ASP.NET Core solution, domain/application logic, API endpoints, persistence and server-side authorization | Next.js UI or pnpm workspace scripts |
| packages/shared-types/ | Shared TypeScript DTOs, enums and common contracts | Runtime API business logic |
| packages/shared-schemas/ | Shared client-side validation schemas | Server authorization or authoritative validation |
| packages/api-client/ | Typed HTTP client used by frontends | Database access |
| packages/design-tokens/ | Shared visual tokens | Application-specific page composition |
| packages/eslint-config/, packages/typescript-config/ | Shared development tooling configuration | Product runtime code |
| infrastructure/ | Container, deployment, proxy and monitoring assets | Application business logic |
| scripts/ | Repeatable database and maintenance utilities | Hidden production-only secrets |
| docs/ | Canonical project and operational documentation | Duplicate copies of source configuration |

## Backend layering

The API solution follows Clean Architecture boundaries:

- AdnanTours.Domain: core entities, enums and domain concepts.
- AdnanTours.Contracts: request/response contracts exposed at API boundaries.
- AdnanTours.Application: use cases, service abstractions and validation.
- AdnanTours.Infrastructure: persistence and external-service implementations.
- AdnanTours.Api: HTTP endpoints, middleware, authentication and dependency composition.

Keep dependencies pointing inward. Domain code should not depend on EF Core, HTTP controllers, or external provider SDKs.

## Change placement

- A public-page change belongs in apps/website.
- A staff workflow or dashboard presentation change belongs in apps/dashboard.
- A business rule, permission, persistence, or authoritative validation change belongs in apps/api.
- A contract genuinely shared by both frontends belongs in the relevant shared package and must remain compatible with API serialization.
- A provider implementation belongs behind its application abstraction in the backend, with secrets supplied at runtime.
- A cross-cutting configuration change should be reflected in the owning config file and its canonical documentation page.

## Workspace boundary

The root pnpm workspace currently includes apps/website, apps/dashboard, apps/legacy, and packages/*. The .NET solution under apps/api is intentionally managed using the .NET SDK and is validated separately. Do not describe the API as a pnpm workspace package.
