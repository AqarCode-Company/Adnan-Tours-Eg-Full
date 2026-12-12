# Deployment & Operations Guide

## Prerequisites
- Docker & Docker Compose
- TLS certificates for `www.adnan-tours.com`
- Environment secrets configured outside source control

## Steps
1. Copy `.env.example` to `.env` and populate strong random values for `POSTGRES_PASSWORD` and `Jwt__SigningKey`.
2. Set `AdminProvisioning__Email` and `AdminProvisioning__Password` for initial bootstrap only, then clear `AdminProvisioning__Password` after the first Super Admin is created.
3. Run `docker compose up -d --build`.
4. Verify `GET /health/live` and `GET /health/ready` return `200 Healthy`.
5. Schedule `scripts/maintenance/backup-postgres.sh` via cron or managed backup policy and test restoration quarterly.
