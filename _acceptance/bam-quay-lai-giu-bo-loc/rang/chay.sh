#!/usr/bin/env bash
# Commands of the record bam-quay-lai-giu-bo-loc (row BL-1), one per eval, run from the repository root.
# Usage: bash _acceptance/bam-quay-lai-giu-bo-loc/rang/chay.sh <pending|inventory|kinds|same-screen|ways-on|nav-entry|walks|first-read|tightened|faults|shots>
# All but first-read need this lane's Postgres, started first: `make db-up DB_LANE=bl1 DB_PORT=5611`. DB_LANE and DB_PORT
# given by the caller win. The groups with a browser wait for each other on one lock: two runs of one test file on one
# Postgres, and several servers at once, turn a good test red by the time they take.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export DB_LANE="${DB_LANE:-bl1}" DB_PORT="${DB_PORT:-5611}"
OUT="$PWD/.acceptance-runs/bam-quay-lai-giu-bo-loc"
mkdir -p "$OUT"
SPEC=tests/e2e-db/bam-quay-lai.spec.ts
turn() {
  exec 9>"$OUT/browser.lock"
  python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
}
# The product as it is built, in a build folder of this run's own: `next build` empties the one it writes to, and the
# servers of other runs in this checkout have theirs. BL1_BUILT given by the caller is taken as it is.
built() {
  [ -z "${BL1_BUILT:-}" ] || return 0
  WORK="node_modules/.cache/onehub-bl1/$$"
  mkdir -p "$WORK"
  trap 'rm -rf "$WORK"; [ ! -f "$OUT/next-env.$$" ] || mv "$OUT/next-env.$$" next-env.d.ts' EXIT
  [ ! -f next-env.d.ts ] || cp next-env.d.ts "$OUT/next-env.$$"
  node -e '
    const fs = require("fs"), base = JSON.parse(fs.readFileSync("tsconfig.json", "utf8"));
    const up = "../../../../";
    fs.writeFileSync(process.argv[1], JSON.stringify({
      compilerOptions: { ...base.compilerOptions, paths: { "@/*": [up + "src/*"] } },
      include: [up + "next-env.d.ts", up + "src"],
    }, null, 2));' "$WORK/tsconfig.json"
  env -i PATH="$PATH" HOME="$HOME" TMPDIR="${TMPDIR:-/tmp}" __NEXT_PROCESSED_ENV=true NODE_ENV=production \
    APP_ENV=staging NEXT_TELEMETRY_DISABLED=1 NEXT_DIST_DIR="$WORK/build" NEXT_TSCONFIG="$WORK/tsconfig.json" \
    AUTH_SECRET=e2e-only-secret RESEND_API_KEY=not-a-key APP_URL=https://thu.onehub.center \
    MAIL_FROM="OneHub <khong-tra-loi@thu.onehub.center>" \
    node node_modules/next/dist/bin/next build
  export BL1_BUILT="$WORK/build"
}
web() {
  [ -e "$1" ] || { echo "no such test file: $1" >&2; exit 3; }
  npx playwright test -c playwright.db.config.ts --project=1440 "$1" --grep "$2"
}
vt() {
  local f
  for f in "$@"; do [ -e "$f" ] || { echo "no such test file: $f" >&2; exit 3; }; done
  npx vitest run "$@" --coverage.enabled=false --reporter=verbose
}
case "${1:-}" in
  pending | inventory | kinds | same-screen | ways-on | nav-entry | walks)
    turn
    [ "$1" != walks ] || built
    web "$SPEC" "${2:-$1 · }"
    ;;
  first-read) vt tests/bam-quay-lai/{page,visit,typing,orders,pace,draft-link,history,long-walks,first-draw}.test.tsx tests/bam-quay-lai/{held,open-in}.test.ts src/proxy.test.ts ;;
  tightened)
    vt tests/don-mot-kieu/call-memory.test.tsx tests/don-mot-kieu/pending-address.test.ts
    turn
    web tests/e2e-db/don-mot-kieu.spec.ts "call · control: "
    # The sample company must not see a database.
    DATABASE_URL= npx playwright test --project=1440 tests/e2e/nut-luu-dung-cho.spec.ts
    ;;
  faults)
    turn
    python3 -I _acceptance/bam-quay-lai-giu-bo-loc/rang/faults.py "${@:2}"
    ;;
  shots)
    turn
    export BL1_SHOTS="${BL1_SHOTS:-$OUT/anh}"
    web "$SPEC" "shots · "
    ;;
  *)
    echo "unknown group: ${1:-}" >&2
    exit 2
    ;;
esac
