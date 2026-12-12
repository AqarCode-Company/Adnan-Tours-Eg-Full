# Architecture overview

Adnan Tours is a three-surface application: a public Next.js website, a staff dashboard, and an ASP.NET Core API. The frontends communicate with the API; persistence and authoritative business rules remain on the server.

## Runtime boundaries

- **Website — apps/website:** Next.js App Router application for customers. Supports Arabic and English localized routes, with Arabic as the default locale and RTL presentation.
- **Dashboard — apps/dashboard:** Next.js App Router application for staff workflows. The UI presents operational features, but the API remains responsible for authorization and data integrity.
- **API — apps/api:** ASP.NET Core 10 HTTP API organized into Domain, Contracts, Application, Infrastructure, and Api projects.
- **Data services:** PostgreSQL is the primary relational database. Redis is configured as a supporting cache service in the Compose environment.
- **Shared packages:** TypeScript contracts, Zod schemas, API client, design tokens, and shared tooling support the JavaScript applications.

## Request flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend as Website or Dashboard
    participant API as ASP.NET Core API
    participant DB as PostgreSQL
    User->>Frontend: Browse or submit an action
    Frontend->>API: HTTPS request to /api/v1
    API->>API: Authenticate, authorize, validate
    API->>DB: Execute application use case
    DB-->>API: Persisted result
    API-->>Frontend: Versioned response
    Frontend-->>User: Render localized result
```

## Authentication boundary

The API uses ASP.NET Core Identity and JWT bearer authentication. The frontends use the shared API client for typed requests and token handling. Refresh-cookie, access-token, and CSRF behavior must remain consistent with the implementation and be reviewed when authentication code changes. Never store signing secrets in frontend-exposed variables.

## External provider boundaries

The backend defines abstractions for provider-dependent capabilities. Email notifications, payment processing, flight supplier inventory, and hotel supplier inventory currently have disabled implementations. They are extension points, not active provider connections. WhatsApp currently provides a user-initiated contact hand-off rather than a server-integrated Business API.

See [Integrations & secrets](../deployment/integrations-and-secrets.md) for the current state and owner actions.

## Design constraints

- Keep domain rules in the backend, not in React components.
- Enforce authorization and input validation on the server.
- Treat client-side schemas as usability validation, not a security boundary.
- Preserve Arabic RTL and English LTR behavior across customer-facing flows.
- Use idempotency for retryable inquiry submissions where supported by the API.
- Keep external providers behind interfaces so credentials and vendor-specific behavior do not leak into domain code.
