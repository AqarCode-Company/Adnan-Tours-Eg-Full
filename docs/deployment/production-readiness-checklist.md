# Production Readiness Checklist

## Security and access
- [ ] Production POSTGRES_PASSWORD is unique and stored in a secrets manager.
- [ ] Jwt__SigningKey is a unique random value (at least 64 characters), stored only in a secrets manager.
- [ ] Production JWT issuer and audience match the public API/site domains.
- [ ] CORS allows only the production website and dashboard origins.
- [ ] Initial administrator is provisioned securely; bootstrap credentials are removed immediately afterwards.
- [ ] HTTPS is enforced at the reverse proxy/load balancer; security headers and HSTS are configured.
- [ ] No real .env files, credentials, database dumps, or generated build output are committed.

## Data and operations
- [ ] Production PostgreSQL and Redis are private and access-controlled.
- [ ] Automated PostgreSQL backups are enabled and a restore has been tested.
- [ ] Persistent media storage has backup, retention, and capacity policies.
- [ ] Health endpoints /health/live and /health/ready are monitored.
- [ ] Logs, errors, uptime, and resource alerts have an owner and destination.

## External integrations
- [ ] Email provider is selected and replaces the disabled sender; delivery and failure paths are tested.
- [ ] Payment provider is selected only if online payment is required; webhooks, signature validation, refunds, and idempotency are tested before enabling checkout.
- [ ] Flight and hotel supplier adapters are implemented and contract-tested before presenting live inventory.
- [ ] WhatsApp destination number and inquiry hand-off are verified.
- [ ] Analytics and cookie/consent behavior are approved for the target markets.

## Release validation
- [ ] pnpm install completes successfully from a clean checkout.
- [ ] pnpm typecheck, pnpm lint, pnpm test, and pnpm build pass.
- [ ] dotnet build apps/api/AdnanTours.sln -c Release and dotnet test apps/api/AdnanTours.sln -c Release pass.
- [ ] Docker images build from the committed Dockerfiles.
- [ ] Smoke tests cover Arabic/RTL and English/LTR, public inquiry submission, dashboard authentication/RBAC, and API health.
- [ ] A rollback plan and release owner are documented.
