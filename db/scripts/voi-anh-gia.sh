#!/usr/bin/env bash
# Runs one Playwright command with photos from the stand-in for Zalo (row ZL-7):
#   bash db/scripts/voi-anh-gia.sh npx playwright test -c playwright.db.config.ts --project=1440 <file>…
# The test files that call runWithPictures (tests/e2e-db/the-can-anh-san.ts) leave every test out without it. It sets what the
# development server of these tests inherits: the preload that leads the product's calls for a photo to the stand-in, the log of the
# places it asked, and the log of what the product says. The product has no switch for this. Both logs live as long as the command.
# Callers: db/scripts/ci-db.sh (step co-phien) and db/scripts/bai-do.sh, which runs a red test again.
set -uo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
[ "$#" -gt 0 ] || {
  echo "cách dùng: bash db/scripts/voi-anh-gia.sh <lệnh>…" >&2
  exit 2
}
so="$(mktemp -d "${TMPDIR:-/tmp}/anh-gia.XXXXXX")" || exit 2
trap 'rm -rf "$so"' EXIT

PICTURES_LOG="$so/anh.log" PRODUCT_LOG="$so/san-pham.log" \
  NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--import=file://${root// /%20}/tests/support/pictures-from-fake-zalo.mjs" \
  "$@"
