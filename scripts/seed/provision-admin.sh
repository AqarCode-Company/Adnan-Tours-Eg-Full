#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${ADMIN_PROVISIONING_EMAIL:-}" || -z "${ADMIN_PROVISIONING_PASSWORD:-}" ]]; then
  echo "Error: Set ADMIN_PROVISIONING_EMAIL and ADMIN_PROVISIONING_PASSWORD in your environment before running."
  exit 1
fi

AdminProvisioning__Email="${ADMIN_PROVISIONING_EMAIL}" \
AdminProvisioning__Password="${ADMIN_PROVISIONING_PASSWORD}" \
dotnet run --project apps/api/src/AdnanTours.Api --no-launch-profile
