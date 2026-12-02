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
cleanup() { [ -n "$TMP" ] && git -C "$ROOT" worktree remove --force "$TMP/src" >/dev/null 2>&1; [ -n "$TMP" ] && rm -rf "$TMP"; }
trap cleanup EXIT
docker info >/dev/null 2>&1 || { echo "linux-four: docker is not running here"; exit 3; }
docker run --rm -v "$SRC":/src:ro -v onehub-npm-cache:/root/.npm -e CI=1 -e DATABASE_URL= node:24-bookworm bash -lc '
  mkdir /work && cd /src && tar --exclude=./node_modules --exclude=./.next --exclude=./.git --exclude=./coverage --exclude=./.acceptance-runs --exclude=./test-results -cf - . | tar -C /work -xf -
  cd /work
  npm ci --no-audit --no-fund >/tmp/npm.log 2>&1 || { tail -20 /tmp/npm.log; exit 3; }
  npx playwright install --with-deps chromium >/tmp/pw.log 2>&1 || { tail -20 /tmp/pw.log; exit 3; }
  npx playwright test tests/e2e/ghim-ngan.spec.ts:135 tests/e2e/ghim-ngan.spec.ts:355 tests/e2e/screens/sent.spec.ts:68 tests/e2e/screens/sent.spec.ts:89 --project=1440 --reporter=line > /tmp/out.log 2>&1
  code=$?
  grep -E "✘|passed|failed|Expected:|Received:" /tmp/out.log | head -20
  exit $code'
code=$?
echo "linux-four: $REF exit $code"
exit $code
