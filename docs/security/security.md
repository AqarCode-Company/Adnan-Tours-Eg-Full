# Security guidance

Security controls must be enforced by the server and deployment environment. Frontend validation and hidden UI controls are not authorization boundaries.

## Authentication and authorization

- Use the API's ASP.NET Core Identity and JWT authentication implementation.
- Enforce authorization and permission checks on every protected API operation.
- Apply least privilege to staff roles and review access periodically.
- Keep signing keys and refresh credentials out of source control and browser-visible configuration.
- Never log passwords, bearer tokens, refresh tokens, or reset links.
- Revoke sessions when staff access is removed or credentials are compromised.

## Input, files, and data

- Validate request payloads on the server even when the UI uses shared Zod schemas.
- Enforce file size, content-type, and file-signature checks for uploads.
- Store uploads outside executable application paths and define retention/backup policies.
- Use parameterized data access and EF Core query APIs.
- Avoid returning internal notes or staff-only fields from public endpoints.
- Apply idempotency to retryable write operations where supported.

## Secrets and environments

- Use a secret manager for production credentials.
- Keep local .env files untracked; commit sanitized examples only.
- Never place server credentials in NEXT_PUBLIC_* variables.
- Rotate exposed or suspected-compromised secrets immediately.
- Keep development Swagger and diagnostic endpoints unavailable to the public production environment.

## Infrastructure

- Terminate public traffic over HTTPS.
- Keep PostgreSQL and Redis on private networks.
- Restrict inbound ports and administrative access.
- Patch base images and runtime dependencies.
- Enable database backups and periodically test restoration.
- Monitor authentication failures, application errors, and infrastructure health.

## Reporting a vulnerability

Do not publish exploit details or secrets in a public issue. Contact the repository owner or organization's designated security contact privately and include affected component, impact, reproduction context, and a safe way to follow up.
