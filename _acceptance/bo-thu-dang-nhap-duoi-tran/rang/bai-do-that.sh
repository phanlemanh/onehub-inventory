#!/usr/bin/env bash
# E9b / AC-9 of row 1w: `make bai-do` on a real red run of the trial that was NOT run again (rang/luot-do.txt). The run
# of the rerun trial (rang/luot-chay-lai.txt, AC-7) cannot serve: its second attempt ran the red part again and the
# upload, which overwrites, replaced the red report with a green one, so that run has no red test left to name.
#   (1) make bai-do RUN=<run> IN=1 downloads the real reports with gh and prints exactly one command, of the form
#       `npx playwright test -c playwright.db.config.ts --project=<project> tests/e2e-db/<file>:<line>` — the test the
#       trial made red (`bai:` of luot-do.txt, when recorded);
#   (2) on a Postgres of this grading run (a container of its own, removed at the end), make bai-do RUN=<run> runs that
#       command: its summary is `<n> passed` with n the number of tests the command lists (the one test and the sign-in
#       setup it depends on), and nothing failed or was skipped.
# Heavy (a build and a browser): ask for the machine's turn first. DB_PORT picks the port (default 5591).
# Prints `1W-9b ok: …` (exit 0) or `1W-9b HONG: …` (exit 1); 2 when the trial is not recorded or docker is missing.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.." || exit 2
ghi=_acceptance/bo-thu-dang-nhap-duoi-tran/rang/luot-do.txt
[ -f "$ghi" ] || { echo "1W-9b: không chạy được — $ghi is not written yet"; exit 2; }
run_id="$(sed -n 's/^run:[[:space:]]*//p' "$ghi" | head -n 1)"
bai="$(sed -n 's/^bai:[[:space:]]*//p' "$ghi" | head -n 1)"
[ -n "$run_id" ] || { echo "1W-9b: không chạy được — no run: in $ghi"; exit 2; }

# (1)
in="$(make -s bai-do RUN="$run_id" IN=1)" || { echo "1W-9b HONG: make bai-do RUN=$run_id IN=1 failed: $in"; exit 1; }
printf '%s\n' "$in"
n="$(printf '%s\n' "$in" | grep -c .)"
[ "$n" -eq 1 ] || { echo "1W-9b HONG: $n commands, not 1"; exit 1; }
printf '%s' "$in" | grep -Eq '^npx playwright test -c playwright\.db\.config\.ts --project=[a-z0-9-]+ tests/e2e-db/[^ ]+\.spec\.ts:[0-9]+$' ||
  { echo "1W-9b HONG: not a --project <project> <file>:<line> command: $in"; exit 1; }
if [ -n "$bai" ] && [ "${in##* tests/e2e-db/}" != "$bai" ]; then
  echo "1W-9b HONG: the command names ${in##* tests/e2e-db/}, the trial made $bai red"
  exit 1
fi

# The number of tests that command selects, listed.
# shellcheck disable=SC2086
listed="$($in --list 2>/dev/null | sed -n 's/^Total: \([0-9]*\) tests\{0,1\} in.*/\1/p')"
[ -n "$listed" ] && [ "$listed" -ge 2 ] || { echo "1W-9b HONG: the command lists ${listed:-no} tests"; exit 1; }

# (2)
command -v docker >/dev/null 2>&1 || { echo "1W-9b: không chạy được — docker is missing"; exit 2; }
port="${DB_PORT:-5591}"
name="onehub-inventory-db-cham-1w-$$"
docker run -d --rm --name "$name" -e POSTGRES_PASSWORD=local-only -p "127.0.0.1:$port:5432" postgres:16 >/dev/null ||
  { echo "1W-9b: không chạy được — cannot start Postgres on $port"; exit 2; }
trap 'docker stop "$name" >/dev/null 2>&1' EXIT
log="$(DB_PORT="$port" CI_DB_CONTAINER="$name" DB_LANE=cham-1w make -s bai-do RUN="$run_id" 2>&1)"
code=$?
printf '%s\n' "$log" | tail -n 15
passed="$(printf '%s\n' "$log" | sed -n 's/^ *\([0-9]*\) passed.*/\1/p' | tail -n 1)"
if [ "$code" -ne 0 ] || printf '%s\n' "$log" | grep -Eq '^ *[0-9]+ (failed|skipped|flaky|did not run)'; then
  echo "1W-9b HONG: the rerun on the lane is not clean (exit $code)"
  exit 1
fi
[ "$passed" = "$listed" ] || { echo "1W-9b HONG: ${passed:-0} passed, the command lists $listed"; exit 1; }
echo "1W-9b ok: run $run_id → one command (${in##* --project=}), on a Postgres of its own $passed passed = $listed listed (one test and its sign-in setup), nothing else"
