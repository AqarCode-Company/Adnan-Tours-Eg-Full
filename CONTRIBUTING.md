# Contributing

Thank you for helping improve Adnan Tours. This guide defines the repository-level engineering workflow; application setup and architecture are documented in [docs/](docs/README.md).

## Before you start

- Read [Getting started](docs/development/getting-started.md).
- Review [Repository structure](docs/architecture/repository-structure.md) before moving or introducing files.
- Check existing issues and pull requests to avoid duplicate work.
- Never commit secrets, local databases, uploads, dependency folders, or generated build output.

## Engineering principles

1. **Respect application boundaries.** The public website, dashboard, and ASP.NET Core API are separate deployable applications.
2. **Keep contracts explicit.** Reuse shared DTOs and schemas where appropriate; do not duplicate API contract definitions in UI components.
3. **Preserve localization.** Customer-facing UI must support Arabic (RTL) and English (LTR). Prefer logical CSS properties and localized message resources.
4. **Protect business data.** Enforce authorization on server endpoints, validate inputs and uploads, and avoid logging credentials, tokens, or personal data.
5. **Use factual content.** Do not invent destinations, hotels, trips, prices, availability, testimonials, awards, or customer reviews.
6. **Keep provider state honest.** A disabled adapter or contact link must not be represented as a completed payment, supplier, email, or messaging integration.
7. **Prefer small, focused changes.** Keep components and services cohesive, and update the relevant documentation when behavior or configuration changes.

## Validation before opening a pull request

Run the applicable checks from the repository root:

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

For API changes, also run:

```bash
dotnet restore apps/api/AdnanTours.sln
dotnet build apps/api/AdnanTours.sln --configuration Release
dotnet test apps/api/AdnanTours.sln --configuration Release
```

See [Testing & quality](docs/development/testing-and-quality.md) for validation scope. Do not report a check as passing unless it completed successfully against the commit being reviewed.

## Pull request expectations

- Use a descriptive title and explain the user or operational impact.
- List changed applications, packages, API contracts, and configuration.
- Include screenshots for meaningful UI changes, including Arabic/RTL and English/LTR when relevant.
- Document environment-variable or database-migration changes.
- State which checks were run and include their results.
- Call out provider setup, secrets, infrastructure changes, and known limitations.
- Keep unrelated cleanup out of feature PRs.

## Commit messages

Use concise, action-oriented messages. Suggested prefixes: feat, fix, docs, refactor, test, chore, and security.

## Review checklist

- [ ] Scope and behavior are clear.
- [ ] Authorization and validation are enforced server-side where required.
- [ ] Arabic/English behavior is correct where UI is affected.
- [ ] No secrets or generated artifacts are included.
- [ ] Relevant automated checks pass.
- [ ] Documentation and configuration examples match the implementation.
