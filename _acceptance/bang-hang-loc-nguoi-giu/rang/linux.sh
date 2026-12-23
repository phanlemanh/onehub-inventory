#!/usr/bin/env bash
# A browser case of this record on Linux's letters: the tests, the dev server and the database stay on this machine, only
# Chromium runs in the Playwright image, which must already be here (never pulled). From B's probe (row DT-5a).
# Usage: bash _acceptance/bang-hang-loc-nguoi-giu/rang/linux.sh <db|mau> <spec> '<case name filter>' <project>...
set -euo pipefail
cd "$(dirname "$0")/../../.."
KIND="${1:?db or mau}" SPEC="${2:?a spec file}" FILTER="${3:?a case name filter}"
shift 3
IMAGE=mcr.microsoft.com/playwright:v1.65.0-noble
PORT="${BH6_LINUX_PORT:-3987}"
NAME="bh6-linux-$$"
case "$KIND" in
  db) CONFIG=playwright.db.config.ts ;;
  mau) CONFIG=playwright.config.ts ;;
  *) echo "linux.sh: db or mau" >&2; exit 2 ;;
esac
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
PW_TEST_CONNECT_WS_ENDPOINT="ws://127.0.0.1:$PORT/" PW_TEST_CONNECT_EXPOSE_NETWORK="<loopback>" \
  DATABASE_URL= DB_LANE="${DB_LANE:-v}" DB_PORT="${DB_PORT:-5593}" \
  npx playwright test -c "$CONFIG" "$SPEC" -g "$FILTER" "${@/#/--project=}" --retries=0 \
  --reporter="${LINUX_REPORTER:-list}"
