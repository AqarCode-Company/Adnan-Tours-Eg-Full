# Troubleshooting

Use this page for common local development and deployment symptoms. Confirm the failing service and inspect its logs before changing configuration.

## Docker Compose does not start

- Confirm Docker Engine is running.
- Run docker compose config to validate the Compose file and variable interpolation.
- Confirm required values exist in .env, especially JWT_SIGNING_KEY.
- Check whether ports 3001, 3002, 5080, 5432, or 6379 are already in use.
- Inspect service output with docker compose logs --tail=200 SERVICE.

## API cannot connect to PostgreSQL

- Confirm the PostgreSQL container is healthy.
- From another Compose service, use the service hostname postgres, not localhost.
- Check database name, username, password, and connection-string configuration.
- Review API logs for migration or connection errors.

## API readiness is failing

- Check /health/live first to determine whether the process is running.
- Check /health/ready for dependency readiness.
- Inspect PostgreSQL and Redis health separately.
- Do not mark the deployment healthy merely because the API process started.

## Website or dashboard cannot reach the API

- Verify the browser-visible API URL is reachable from the user's browser.
- Verify the server-side API URL uses the correct internal network hostname when running in Compose.
- Check CORS origins, API base path, TLS, and reverse-proxy routing.
- Inspect browser network errors and API logs without sharing tokens or personal data.

## pnpm command fails

- Verify Node.js and pnpm versions against the root package configuration.
- Run pnpm install after workspace manifest changes.
- If the lockfile is absent, dependency versions are not fully pinned; generate and review a lockfile before relying on frozen installs.
- Remove only generated dependency/cache directories when necessary, then reinstall. Do not delete source files or lockfiles as a troubleshooting shortcut.

## .NET restore or build fails

- Verify .NET SDK 10 is installed.
- Run dotnet restore apps/api/AdnanTours.sln.
- Check NuGet connectivity and package restore output.
- Review compiler errors before changing warning policies.

## Need to escalate

Include the service name, environment, commit SHA, exact command, sanitized error output, and steps to reproduce. Remove passwords, tokens, connection strings, customer details, and private hostnames before sharing logs.
