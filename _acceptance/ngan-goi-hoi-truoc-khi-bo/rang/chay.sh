#!/usr/bin/env bash
# Commands of the record ngan-goi-hoi-truoc-khi-bo, one per eval, run from the repository root.
# Usage: bash _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/chay.sh <leave|keys|save|date|e2e|red|red-e2e|roadmap>
set -euo pipefail
cd "$(dirname "$0")/../../.."
T=tests/ngan-goi-hoi-truoc-khi-bo.test.tsx
vt() { npx vitest run "$@" --coverage.enabled=false --reporter=verbose; }
case "${1:-}" in
  leave) vt "$T" -t 'leave:' ;;
  keys) vt "$T" -t 'keys:' ;;
  save) vt "$T" -t 'save:' && vt tests/ap-0312/nut-gui.test.tsx ;;
  date) TZ=America/New_York vt "$T" -t 'date:' ;;
  e2e) npx playwright test tests/e2e/ngan-goi-hoi-truoc-khi-bo.spec.ts --project=1440 --project=360 --reporter=list ;;
  red) vt tests/nut-do-du-tuong-phan.test.ts ;;
  red-e2e) npx playwright test tests/e2e/nut-do-du-tuong-phan.spec.ts --project=1440 --reporter=list ;;
  roadmap) node _acceptance/ngan-goi-hoi-truoc-khi-bo/rang/roadmap.mjs "${2:-docs/plan/lo-trinh.json}" ;;
  *) echo "unknown group: ${1:-}" >&2; exit 2 ;;
esac
