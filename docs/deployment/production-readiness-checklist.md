# Production Readiness Checklist

- [ ] `Jwt__SigningKey` rotated and stored exclusively in secrets manager (>= 64 chars).
- [ ] Initial Super Admin provisioned via env vars, then `AdminProvisioning__Password` removed.
- [ ] `Cors__AllowedOrigins` restricted to production website and dashboard origins.
- [ ] HTTPS enforced via Nginx / load balancer with HSTS enabled.
- [ ] Automated PostgreSQL daily backups verified with test restore.
- [ ] Payment checkout remains disabled until merchant terms and webhook secrets are configured.
- [ ] `dotnet test apps/api/AdnanTours.sln` and `pnpm typecheck && pnpm lint` passing in CI.
