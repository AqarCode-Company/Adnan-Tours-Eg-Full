# Database model and constraints

PostgreSQL is the primary relational store for the API. This page records the current documented data conventions; EF Core entity configuration and migrations under apps/api remain authoritative.

## Data conventions

- **Time:** Persist timestamps in UTC and use offset-aware values at application boundaries.
- **Money:** Use fixed-precision decimal values (documented convention: decimal(18,2)) and reject negative amounts where the business rule requires non-negative values.
- **Slugs:** Public catalog and CMS slugs are expected to be unique.
- **Refresh credentials:** Persist only token hashes, not raw refresh-token values.
- **Inquiry retries:** Idempotency keys prevent duplicate inquiry creation when clients retry supported requests.
- **Concurrency:** Operational records should use concurrency protection where concurrent staff edits could overwrite one another.

## Documented unique constraints

The schema documentation identifies unique indexes for inquiry reference number and idempotency key; hotel, trip, car, destination, offer, and PageContent slugs; and refresh-token hash.

## Documented date constraints

- Inquiry checkout date must not precede its check-in date.
- Offer end date must not precede its start date.

## Seed data policy

Seed only verified company settings, approved bilingual CMS starter content, and required role/permission definitions. Do not insert fabricated travel inventory, customer records, prices, testimonials, or supplier availability.

## Making schema changes

1. Update the relevant domain entity and EF Core configuration.
2. Create and review an EF Core migration.
3. Confirm upgrade behavior against a disposable database.
4. Verify constraints and indexes match the business rule.
5. Update this document if a persisted convention or important constraint changes.
6. Include backup and rollback considerations for production migrations.

For operational backup requirements, see the [Deployment guide](../deployment/guide.md).
