#!/usr/bin/env bash
# AC-1: every browser spec that calls the changed probes (regionHydrated, openSent, gridTable), at all four widths, on
# Linux installed as CI does. Usage (from the repository root): bash _acceptance/do-hydrate-khong-theo-tran/rang/linux-probe-users.sh
# Exit: Playwright's exit code; 3 when Docker or the install cannot run.
set -uo pipefail
ROOT=$(git rev-parse --show-toplevel)
cd "$ROOT"
SPECS=$(grep -rlE "regionHydrated|openSent|gridTable" tests/e2e --include=*.spec.ts | sort | tr '\n' ' ')
echo "linux-probe-users: specs: $SPECS"
docker info >/dev/null 2>&1 || { echo "linux-probe-users: docker is not running here"; exit 3; }
# One Docker run at a time: two or three containers installing and driving Chromium side by side starve the
# timing-sensitive tests (S4 round 1: E10 slowed from 3 to 8 minutes and four break cases timed out).
LOCK=/tmp/do-hydrate-docker.lock
until mkdir "$LOCK" 2>/dev/null; do sleep 5; done
trap 'rmdir "$LOCK" 2>/dev/null' EXIT

docker run --rm -v "$ROOT":/src:ro -v onehub-npm-cache:/root/.npm -e CI=1 -e DATABASE_URL= -e SPECS="$SPECS" node:24-bookworm bash -lc '
  mkdir /work && cd /src && tar --exclude=./node_modules --exclude=./.next --exclude=./.git --exclude=./coverage --exclude=./.acceptance-runs --exclude=./test-results -cf - . | tar -C /work -xf -
  cd /work
  npm ci --no-audit --no-fund >/tmp/npm.log 2>&1 || { tail -20 /tmp/npm.log; exit 3; }
  npx playwright install --with-deps chromium >/tmp/pw.log 2>&1 || { tail -20 /tmp/pw.log; exit 3; }
  npx playwright test $SPECS --reporter=line > /tmp/out.log 2>&1
  code=$?
  grep -E "✘|passed|failed|flaky|skipped" /tmp/out.log | tail -25
  exit $code'
code=$?
echo "linux-probe-users: exit $code"
exit $code
