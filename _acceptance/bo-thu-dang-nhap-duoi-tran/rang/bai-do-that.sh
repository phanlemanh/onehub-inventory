#!/usr/bin/env bash
# E9b / AC-9 of row 1w: `make bai-do RUN=<run> IN=1` on a real red run of the trial that was NOT run again
# (rang/luot-do.txt). The run of the rerun trial (rang/luot-chay-lai.txt, AC-7) cannot serve: its second attempt ran the
# red part again and the upload, which overwrites, replaced the red report with a green one, so that run has no red
# test left to name (a known limit of the product, contract «Known limits»).
# The command downloads the real reports with gh and must print exactly one command,
#   `npx playwright test -c playwright.db.config.ts --project=<project> tests/e2e-db/<file>:<line>`,
# whose project is `du_an:` and whose file:line is `bai:` of luot-do.txt — the test the trial made red, at the size it
# was made red. Running that command on a Postgres of the lane is out of the contract since the scope cut of 06/12
# (contract «Known limits»), so this script does not run it.
# Both ways: after the good check it runs itself with BAI_DO_DU_AN set to another size, which must exit 1 with
# `1W-9b HONG: the command is not the trial's red test` — a wrong size the check cannot see is a check that sees nothing.
# Prints `1W-9b ok: …` (exit 0) or `1W-9b HONG: …` (exit 1); 2 when the trial is not recorded.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.." || exit 2
ghi=_acceptance/bo-thu-dang-nhap-duoi-tran/rang/luot-do.txt
[ -f "$ghi" ] || { echo "1W-9b: không chạy được — $ghi is not written yet"; exit 2; }
field() { sed -n "s/^$1:[[:space:]]*//p" "$ghi" | head -n 1; }
run_id="$(field run)"
bai="$(field bai)"
du_an="${BAI_DO_DU_AN:-$(field du_an)}"
[ -n "$run_id" ] && [ -n "$bai" ] && [ -n "$du_an" ] || { echo "1W-9b: không chạy được — run:, bai: or du_an: missing in $ghi"; exit 2; }

in="$(make -s bai-do RUN="$run_id" IN=1)" || { echo "1W-9b HONG: make bai-do RUN=$run_id IN=1 failed: $in"; exit 1; }
printf '%s\n' "$in"
n="$(printf '%s\n' "$in" | grep -c .)"
[ "$n" -eq 1 ] || { echo "1W-9b HONG: $n commands, not 1"; exit 1; }
want="npx playwright test -c playwright.db.config.ts --project=$du_an tests/e2e-db/$bai"
[ "$in" = "$want" ] || { echo "1W-9b HONG: the command is not the trial's red test at its size — want: $want"; exit 1; }
if [ -z "${BAI_DO_DU_AN:-}" ]; then
  khac=360
  [ "$du_an" = 360 ] && khac=414
  pha="$(BAI_DO_DU_AN="$khac" bash "${BASH_SOURCE[0]}" 2>&1)"
  code=$?
  printf '%s\n' "$pha" | tail -n 1
  if [ "$code" -ne 1 ] || ! printf '%s\n' "$pha" | grep -qF "1W-9b HONG: the command is not the trial's red test"; then
    echo "1W-9b HONG: break not caught — size $khac gave exit $code"
    exit 1
  fi
fi
echo "1W-9b ok: run $run_id → one command, project $du_an, $bai (the test the trial made red); size 360/414 swapped is red"
