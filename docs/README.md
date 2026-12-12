# Documentation

Welcome to the Adnan Tours engineering documentation. This index is the single entry point for project guides. Each topic has one canonical document; avoid creating parallel copies of the same instructions.

## Start here

| If you need to… | Read |
| --- | --- |
| Understand the project and run it | [Getting started](development/getting-started.md) |
| Find the right folder or understand app ownership | [Repository structure](architecture/repository-structure.md) |
| Understand runtime components and boundaries | [Architecture overview](architecture/overview.md) |
| Explore API routes | [API endpoints](api/endpoints.md) |
| Understand persisted data and constraints | [Database model](database/schema.md) |
| Configure environment variables and secrets | [Integrations & secrets](deployment/integrations-and-secrets.md) |
| Deploy and operate the stack | [Deployment guide](deployment/guide.md) |
| Check release readiness | [Production checklist](deployment/production-readiness-checklist.md) |
| Run quality checks | [Testing & quality](development/testing-and-quality.md) |
| Troubleshoot common local issues | [Troubleshooting](operations/troubleshooting.md) |
| Use the staff dashboard | [Admin guide](user-guides/admin-guide.md) |
| Review security expectations | [Security](security/security.md) |

## Documentation ownership

- **Project entry point:** root README.md.
- **Contributor workflow:** root CONTRIBUTING.md.
- **Development:** docs/development/.
- **Architecture and data:** docs/architecture/, docs/database/.
- **API route inventory:** docs/api/.
- **Deployment, integrations, and release gates:** docs/deployment/.
- **Security and operations:** docs/security/, docs/operations/.
- **Staff workflows:** docs/user-guides/.

## Documentation rules

- Link to the canonical guide instead of copying it into another page.
- Keep commands, paths, environment-variable names, and service ports synchronized with repository configuration.
- Clearly label a feature as implemented, optional, disabled, or requiring owner configuration.
- Do not publish real secrets, customer data, internal access tokens, or private infrastructure credentials.
- Update this index whenever a guide is added, renamed, or removed.
