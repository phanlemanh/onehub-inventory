#!/usr/bin/env bash
# AC-1: the four /sent tests at 1440 on Linux, installed as CI does (Node 24, npm ci, Chromium with its system deps).
# Usage (from the repository root): bash _acceptance/do-hydrate-khong-theo-tran/rang/linux-four.sh [HEAD|<commit>]
#   HEAD (default): the working tree. <commit>: a temporary detached checkout of that commit.
# Exit: Playwright's exit code; 3 when Docker or the install cannot run.
set -uo pipefail
ROOT=$(git rev-parse --show-toplevel)
REF="${1:-HEAD}"
SRC="$ROOT"; TMP=""
if [ "$REF" != "HEAD" ]; then
  TMP=$(mktemp -d)
  git -C "$ROOT" worktree add -q --detach "$TMP/src" "$REF" || exit 3
  SRC="$TMP/src"
fi
cleanup() { rmdir "$LOCK" 2>/dev/null; [ -n "$TMP" ] && git -C "$ROOT" worktree remove --force "$TMP/src" >/dev/null 2>&1; [ -n "$TMP" ] && rm -rf "$TMP"; }
trap cleanup EXIT
# One Docker run at a time: two or three containers installing and driving Chromium side by side starve the
# timing-sensitive tests (S4 round 1: E10 slowed from 3 to 8 minutes and four break cases timed out).
LOCK=/tmp/do-hydrate-docker.lock
until mkdir "$LOCK" 2>/dev/null; do sleep 5; done
docker info >/dev/null 2>&1 || { echo "linux-four: docker is not running here"; exit 3; }
OUT=$(docker run --rm -v "$SRC":/src:ro -v onehub-npm-cache:/root/.npm -e CI=1 -e DATABASE_URL= node:24-bookworm bash -lc '
  mkdir /work && cd /src && tar --exclude=./node_modules --exclude=./.next --exclude=./.git --exclude=./coverage --exclude=./.acceptance-runs --exclude=./test-results -cf - . | tar -C /work -xf -
  cd /work
  npm ci --no-audit --no-fund >/tmp/npm.log 2>&1 || { tail -20 /tmp/npm.log; exit 3; }
  npx playwright install --with-deps chromium >/tmp/pw.log 2>&1 || { tail -20 /tmp/pw.log; exit 3; }
  # By name, not by line: the fix adds a line to sent.spec.ts, so line numbers differ between the two commits.
  npx playwright test tests/e2e/ghim-ngan.spec.ts tests/e2e/screens/sent.spec.ts --project=1440 -g "on /sent\$|on five ways through the records|the recipient opens the link.s record|break: a record of another link is caught" --reporter=line > /tmp/out.log 2>&1
  code=$?
  grep -E "✘|passed|failed|Expected:|Received:" /tmp/out.log | head -20
  exit $code' 2>&1)
code=$?
echo "$OUT"
# The four tests, no more and no fewer: green needs "4 passed", red needs "4 failed".
if [ "$code" = 0 ] && ! echo "$OUT" | grep -qE "^\s*4 passed"; then echo "linux-four: did not run exactly the four tests"; code=1; fi
echo "linux-four: $REF exit $code"
exit $code
