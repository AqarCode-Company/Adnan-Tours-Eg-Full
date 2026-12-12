#!/usr/bin/env bash
set -euo pipefail

TIMESTAMP="$(date -u +%Y%m%d_%H%M%S)"
OUT_DIR="${1:-./backups}"
mkdir -p "${OUT_DIR}"

pg_dump "${DATABASE_URL:?Set DATABASE_URL}" --format=custom --file="${OUT_DIR}/adnan_tours_${TIMESTAMP}.dump"
echo "Backup created at ${OUT_DIR}/adnan_tours_${TIMESTAMP}.dump"
