#!/usr/bin/env bash
# The browser tests of this record on Linux's letters: the dev server runs on this Mac, Chromium and the tests run in the
# Playwright image, which must already be here (never pulled). Run from anywhere.
# Usage: bash _acceptance/sua-tin-rao-cat-gia-1024/rang/linux.sh '<test name filter>'
set -euo pipefail
cd "$(dirname "$0")/../../.."
FILTER="${1:?a test name filter}"
IMAGE=mcr.microsoft.com/playwright:v1.65.0-noble
PORT="${LC_PORT:-3961}"
WORK=node_modules/.cache/lc-linux
CONFIG=playwright.lc-linux.config.ts
NAME="lc-1024-linux-$$"

docker image inspect "$IMAGE" --format 'image {{.Id}} {{.Architecture}}'
if lsof -nP -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; then echo "linux.sh: port $PORT is taken" >&2; exit 2; fi
mkdir -p "$WORK"
# Without the shared setup: it deletes run folders whose owner it cannot see, and a container sees no process of the Mac.
cat >"$CONFIG" <<'TS'
import { defineConfig } from "@playwright/test";
import base from "./playwright.config";
export default defineConfig({
  ...base,
  reporter: [["list"]],
  globalSetup: undefined,
  webServer: undefined,
  outputDir: "node_modules/.cache/lc-linux/results",
  projects: base.projects?.filter((p) => p.name === "1440"),
});
TS
cat >"$WORK/tsconfig.json" <<'JSON'
{ "extends": "../../../tsconfig.json", "compilerOptions": { "paths": { "@/*": ["../../../src/*"] } }, "include": ["../../../next-env.d.ts", "../../../src"] }
JSON
# The tests open 127.0.0.1, so the container forwards that address to the Mac.
cat >"$WORK/forward.mjs" <<'JS'
import net from "node:net";
const port = Number(process.env.E2E_PORT);
net.createServer((a) => {
  const b = net.connect(port, "host.docker.internal");
  for (const [x, y] of [[a, b], [b, a]]) { x.pipe(y); x.on("error", () => y.destroy()); }
}).listen(port, "127.0.0.1");
JS

set -m
env DATABASE_URL=" " NEXT_DIST_DIR="$WORK/next" NEXT_TSCONFIG="$WORK/tsconfig.json" E2E_DEV_INDICATOR=off \
  npx next dev -p "$PORT" >"$WORK/server.log" 2>&1 &
SERVER=$!
set +m
stop() { docker rm -f "$NAME" >/dev/null 2>&1 || true; kill -- "-$SERVER" 2>/dev/null || true; rm -f "$CONFIG"; }
trap stop EXIT
for _ in $(seq 1 120); do
  curl -fsS -o /dev/null "http://127.0.0.1:$PORT/inventory" 2>/dev/null && ready=1 && break
  kill -0 "$SERVER" 2>/dev/null || break
  sleep 1
done
[ "${ready:-}" = 1 ] || { echo "linux.sh: the dev server did not start" >&2; tail -20 "$WORK/server.log" >&2; exit 2; }

out="$WORK/out.txt"
set +e
docker run --rm --init --pull=never --name "$NAME" --shm-size=1g \
  -v "$PWD:/w" -w /w -e E2E_PORT="$PORT" -e E2E_RUN=lc-linux -e DATABASE_URL=" " -e FILTER="$FILTER" "$IMAGE" \
  bash -c 'uname -sm; node node_modules/.cache/lc-linux/forward.mjs & sleep 1
    npx playwright test -c playwright.lc-linux.config.ts tests/e2e/khung-luoi-3.spec.ts -g "$FILTER" --workers=1' 2>&1 | tee "$out"
status=${PIPESTATUS[0]}
set -e
[ "$status" -eq 0 ] || exit "$status"
grep -Eq '[1-9][0-9]* passed' "$out" || { echo "linux.sh: no test ran" >&2; exit 1; }
