# Deployment guide

This guide covers deployment shape and operational sequence. Exact hosting-vendor setup is intentionally not prescribed because the production provider and domains must be selected by the owner.

## Deployable components

| Component | Build asset | Runtime |
| --- | --- | --- |
| Website | infrastructure/docker/website.Dockerfile | Next.js |
| Dashboard | infrastructure/docker/dashboard.Dockerfile | Next.js |
| API | infrastructure/docker/api.Dockerfile | ASP.NET Core 10 |
| PostgreSQL | Compose service | PostgreSQL 17 |
| Redis | Compose service | Redis 7.4 |

The API is built with the .NET SDK. Website, dashboard, and shared packages are managed by the pnpm/Turborepo workspace.

## Local Compose deployment

1. Copy .env.example to .env.
2. Replace the sample database password and JWT signing key with strong local-only values.
3. Start services:

   ```bash
   docker compose up --build
   ```

4. Verify readiness at http://localhost:5080/health/ready.
5. Smoke-test the website and dashboard in Arabic and English.
6. Stop services with docker compose down.

Compose publishes database and Redis ports for local development. Do not expose these ports to the public internet in production.

## Production deployment sequence

1. **Choose hosting and domains.** Decide where the two Next.js applications and API will run; define public website, dashboard, and API hostnames.
2. **Provision data services.** Create private PostgreSQL and Redis services, database users, network policies, and backup/restore procedures.
3. **Configure secrets.** Use the hosting platform's secret manager. Follow [Integrations & secrets](integrations-and-secrets.md).
4. **Build and validate.** Run JavaScript workspace checks and .NET Release build/tests against the release commit.
5. **Build container images.** Build each application image from its Dockerfile and verify runtime configuration.
6. **Configure ingress.** Set DNS, TLS, reverse proxy/load balancer, CORS origins, and security headers.
7. **Provision initial access.** Create the first administrator through the approved bootstrap process, then remove bootstrap credentials from runtime configuration.
8. **Deploy and smoke-test.** Verify health endpoints, login/authorization, public inquiry submission, media persistence, and localized rendering.
9. **Observe and recover.** Confirm monitoring, logs, alerts, backups, and a tested rollback path.

## Production safeguards

- Use HTTPS for every public endpoint.
- Keep PostgreSQL and Redis on private networks.
- Never use development fallback credentials in production.
- Restrict CORS to approved production origins.
- Keep Swagger disabled outside Development unless an explicit secured operational decision is made.
- Persist uploaded media using storage appropriate for the deployment topology.
- Apply database migrations through a controlled release step.
- Do not claim provider-dependent workflows are available until configured and end-to-end tested.

The final release gate is the [Production readiness checklist](production-readiness-checklist.md).
