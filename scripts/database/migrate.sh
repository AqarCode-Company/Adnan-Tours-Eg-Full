#!/usr/bin/env bash
set -euo pipefail

dotnet ef database update \
  --project apps/api/src/AdnanTours.Infrastructure \
  --startup-project apps/api/src/AdnanTours.Api
