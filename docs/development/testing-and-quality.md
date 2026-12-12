# Testing & quality

This document defines validation commands and the boundaries of the current CI workflow.

## JavaScript workspace checks

Run from the repository root:

| Command | What it checks |
| --- | --- |
| pnpm lint | ESLint tasks exposed by workspace packages |
| pnpm typecheck | TypeScript compiler checks exposed by workspace packages |
| pnpm test | Vitest tasks exposed by workspace packages |
| pnpm build | Production builds exposed by workspace packages |

The pnpm workspace includes apps/website, apps/dashboard, and packages/*. The API under apps/api is not a pnpm package.

## ASP.NET Core API checks

Run separately:

```bash
dotnet restore apps/api/AdnanTours.sln
dotnet build apps/api/AdnanTours.sln --configuration Release
dotnet test apps/api/AdnanTours.sln --configuration Release
```

The solution contains API projects and test projects under apps/api/. Keep API validation in the .NET toolchain.

## Pull request CI

The GitHub Actions workflow at .github/workflows/ci.yml defines automated PR checks. Check the workflow run for the exact head commit being reviewed. A green run on an earlier commit does not validate later changes.

## What a green check does not prove

Passing static checks and automated tests does not by itself prove:

- production environment variables and secrets are correct;
- production DNS, TLS, reverse proxy, or firewall rules are configured;
- database backup and restore procedures work;
- external providers have active accounts or approved credentials;
- payment, flight, hotel, email, or WhatsApp Business API flows work end to end;
- production content, legal text, and privacy consent have been approved.

Use the [Production readiness checklist](../deployment/production-readiness-checklist.md) before release.
