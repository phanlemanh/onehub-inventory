#!/usr/bin/env bash
# The browser tests of this record on Linux's letters: the tests, the dev server and the database stay on this machine,
# only Chromium runs in the Playwright image, which must already be here (never pulled). Row DT-5a met a column pushed out
# of the grid's frame on Linux alone.
# Usage: bash _acceptance/du-an-cho-khop/rang/linux.sh '<test name filter>' <project>... ; SPEC picks another file
set -euo pipefail
cd "$(dirname "$0")/../../.."
FILTER="${1:?a test name filter}"
shift
IMAGE=mcr.microsoft.com/playwright:v1.65.0-noble
PORT="${DT5_LINUX_PORT:-3985}"
NAME="dt5-linux-$$"
if lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then echo "linux.sh: port $PORT is taken" >&2; exit 2; fi
docker run -d --rm --init --pull=never --name "$NAME" --shm-size=1g -p "127.0.0.1:$PORT:3000" \
  -v "$PWD/node_modules:/w/node_modules:ro" -w /w "$IMAGE" \
  node node_modules/playwright/cli.js run-server --port 3000 --host 0.0.0.0 >/dev/null
trap 'docker rm -f "$NAME" >/dev/null 2>&1 || true' EXIT
for _ in $(seq 1 60); do
  docker logs "$NAME" 2>&1 | grep -q "Listening on" && ready=1 && break
  sleep 0.5
done
[ "${ready:-}" = 1 ] || { echo "linux.sh: the browser server did not start" >&2; docker logs "$NAME" >&2; exit 2; }
docker exec "$NAME" uname -sm
out=.acceptance-runs/du-an-cho-khop/linux.log
mkdir -p "$(dirname "$out")"
set +e
PW_TEST_CONNECT_WS_ENDPOINT="ws://127.0.0.1:$PORT/" PW_TEST_CONNECT_EXPOSE_NETWORK="<loopback>" \
  DATABASE_URL= DB_LANE="${DB_LANE:-b}" DB_PORT="${DB_PORT:-5584}" \
  npx playwright test -c playwright.db.config.ts "${SPEC:-tests/e2e-db/du-an-cho-khop.spec.ts}" -g "$FILTER" \
  "${@/#/--project=}" --reporter=list 2>&1 | tee "$out"
status=${PIPESTATUS[0]}
set -e
[ "$status" -eq 0 ] || exit "$status"
grep -Eq '[1-9][0-9]* passed' "$out" || { echo "linux.sh: no test ran" >&2; exit 1; }
