# PostgreSQL Database Schema & Constraints

- **Timestamps**: All timestamps stored in UTC (`DateTimeOffset`).
- **Financials**: `decimal(18,2)` with `>= 0` check constraints.
- **Uniqueness**: Unique indexes on `Inquiry.ReferenceNumber`, `Inquiry.IdempotencyKey`, `Hotel.Slug`, `Trip.Slug`, `Car.Slug`, `Destination.Slug`, `Offer.Slug`, `PageContent.Slug`, and `RefreshToken.TokenHash`.
- **Date Integrity**: Check constraints enforce `CheckOutDateUtc >= CheckInDateUtc` on inquiries and `EndsAtUtc >= StartsAtUtc` on offers.
- **Concurrency**: PostgreSQL row versioning (`Version`) on sensitive operational entities (`Inquiry`, `Booking`, `Hotel`, `Trip`, `Car`, `Customer`, `StaffAccount`).
- **Factual Seed**: Seeds only Adnan Tours Sarayat El Maadi business settings, Arabic/English `about` & `contact` CMS shells, and the 6 RBAC role permission matrices.
