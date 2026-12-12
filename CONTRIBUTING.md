# Contributing to Adnan Tours

## Engineering Standards

1. **Strict TypeScript**: `strict: true`, no `any`, explicit DTO contracts in `@adnan-tours/shared-types`.
2. **Clean Architecture (.NET 10)**: `AdnanTours.Domain` has zero infrastructure dependencies. All public API payloads live in `AdnanTours.Contracts`.
3. **Factual Business Rules**: Never hardcode fabricated hotels, trips, cars, prices, schedules, testimonials, or awards.
4. **Bilingual RTL/LTR First**: Every UI string must support Arabic (`ar`, default RTL) and English (`en`, LTR) using logical CSS properties (`ms-*`, `me-*`, `ps-*`, `pe-*`).
5. **Security**: Enforce permissions on every API endpoint, validate uploaded media signatures, keep secrets out of `NEXT_PUBLIC_*` variables, and never log tokens or passwords.

## Commit & PR Checks

Run before opening a pull request:
- `pnpm typecheck && pnpm lint && pnpm test`
- `dotnet test apps/api/AdnanTours.sln`
