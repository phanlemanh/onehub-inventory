#!/usr/bin/env bash
# Commands of the record hop-hoi-mot-cach-tra-loi, one group per eval, run from the repository root.
# Usage: bash _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh <group>; the groups are the cases at the end
# The sample screens draw their sample data only without a database, so those groups empty DATABASE_URL.
# The faults run on a copy of the tracked files (copy_of_repo.py): nothing here edits the checkout.
set -euo pipefail
cd "$(dirname "$0")/../../.."
# One locale whatever window starts this: bash 3.2 (macOS) reads a non-ASCII letter after $name as part of the name in a
# UTF-8 one, and a script the whole unit suite runs then stops with another code.
unset LC_ALL LC_CTYPE LANG
T=tests/hop-hoi
RANG=_acceptance/hop-hoi-mot-cach-tra-loi/rang
BOXES=18 # ways into a box in tests/hop-hoi/boxes.tsx
# vitest and playwright leave out, without a word, a named file that is not there while another one is.
have() {
  local f
  for f in "$@"; do [ -f "$f" ] || { echo "named test file is not there: $f" >&2; exit 3; }; done
}
# One file, the cases of one group.
vt() { have "$1"; DATABASE_URL='' npx vitest run "$1" -t "$2" --coverage.enabled=false --reporter=verbose; }
# The sweep of every box, a third of the boxes at a time: each part is a run of its own.
sweep() {
  local part pid out pids=()
  have "$T/mo-lai.test.tsx"
  out="$(mktemp -d)"
  for part in 1 2 3; do
    # The reporter is named: in the shell of an agent vitest takes one that leaves out what the green tests print, the count.
    DATABASE_URL='' BOXES_PART="$part/3" npx vitest run "$T/mo-lai.test.tsx" --coverage.enabled=false --reporter=default >"$out/$part" 2>&1 &
    pids+=("$!")
  done
  local red=0
  for pid in "${pids[@]}"; do wait "$pid" || red=1; done
  cat "$out"/*
  # Every box in four ways out, failing in three ways: the parts together leave none out.
  awk '/^squares run: /{n += $3} END {print "squares in all: " n; exit n != 12 * '"$BOXES"'}' "$out"/* || red=1
  return "$red"
}
# Cases of the browser on the lane's Postgres (make db-up), on a page slowed CPU_RATE times: 360 and 1440 side by side, each
# with a server and a database of its own. No --reporter: it would leave out the guard that reads what React says.
export DB_LANE="${DB_LANE:-h}" DB_PORT="${DB_PORT:-5613}" CPU_RATE="${CPU_RATE:-6}"
pw() { # pw <config> <spec> <cases> <width…>
  local config="$1" spec="$2" cases="$3" size out red=0 pids=()
  shift 3
  have "$spec"
  out="$(mktemp -d)"
  for size in "$@"; do
    npx playwright test -c "$config" "$spec" --project="$size" --retries=0 -g "$cases" >"$out/$size" 2>&1 &
    pids+=("$!")
    # Two runs that make the roles of a new Postgres at once stop each other: the next one starts once this one has its own.
    [[ "$config" != *.db.* ]] || until grep -qE '^Running|Error' "$out/$size" || ! kill -0 "$!" 2>/dev/null; do sleep 1; done
  done
  for pid in "${pids[@]}"; do wait "$pid" || red=1; done
  for size in "$@"; do
    cat "$out/$size"
    grep -qE '^ *[1-9][0-9]* passed' "$out/$size" || { echo "no case ran at $size" >&2; red=1; }
    grep -qF 'gac-hydration: 0 ' "$out/$size" || { echo "the guard of hydration did not say 0 at $size" >&2; red=1; }
  done
  return "$red"
}
db() { pw playwright.db.config.ts tests/e2e-db/hop-hoi.spec.ts "$1" 360 1440; }
# Whole files on the lane's Postgres at their own pace, in four parts side by side: one worker would take hours.
quarters() {
  local out part pid red=0 pids=()
  have "$@"
  out="$(mktemp -d)"
  for part in 1 2 3 4; do
    npx playwright test -c playwright.db.config.ts --retries=0 --shard="$part/4" "$@" >"$out/$part" 2>&1 &
    pids+=("$!")
    until grep -qE '^Running|Error' "$out/$part" || ! kill -0 "$!" 2>/dev/null; do sleep 1; done
  done
  for pid in "${pids[@]}"; do wait "$pid" || red=1; done
  cat "$out"/*
  for part in 1 2 3 4; do
    grep -qE '^ *[1-9][0-9]* passed' "$out/$part" || { echo "no case ran in part $part" >&2; red=1; }
  done
  return "$red"
}
case "${1:-}" in
  mo-lai) sweep; vt "$T/mo-truoc.test.tsx" 'mo-truoc:'; vt "$T/khac-cho.test.tsx" 'another'; vt "$T/way-back.test.tsx" ''; vt "$T/bang-hang.test.tsx" 'record|view'; vt "$T/doi-vai.test.tsx" 'that:'; python3 -I "$RANG/pha.py" AC-1 ;;
  khong-mo-lai) vt "$T/khong-mo-lai.test.tsx" khong-mo-lai; python3 -I "$RANG/pha.py" AC-2 ;;
  luu-xong) vt "$T/luu-xong.test.tsx" luu-xong; python3 -I "$RANG/pha.py" AC-3 ;;
  that)
    vt "$T/doi-vai.test.tsx" 'that:'; db 'that:'
    python3 -I "$RANG/pha.py" 'the banner without'; python3 -I "$RANG/pha.py" 'in the network notice' ;;
  dang-go) vt "$T/way-back.test.tsx" 'dang-go:'; vt "$T/bang-hang.test.tsx" 'typing'; db 'dang-go:'; python3 -I "$RANG/pha.py" AC-4 ;;
  ban-ghi-doi)
    vt "$T/khong-mo-lai.test.tsx" 'ban-ghi-doi'; vt "$T/way-back.test.tsx" 'ban-ghi-doi:'; db 'ban-ghi-doi:'
    python3 -I "$RANG/pha.py" AC-5 ;;
  bo-nho)
    vt "$T/way-back.test.tsx" 'bo-nho:'; vt "$T/ways-back-end.test.tsx" 'bo-nho:'; db 'bo-nho:'; python3 -I "$RANG/pha.py" AC-6 ;;
  cho-dung)
    vt "$T/notice-regions.test.tsx" 'cho-dung:'; db 'cho-dung:'
    python3 -I "$RANG/pha.py" AC-12; python3 -I "$RANG/pha_trinh_duyet.py" AC-12 ;;
  hai-lan-bam)
    # Every browser file that means two presses close together, not only the one AC-11 names (sổ, 27/12).
    vt "$T/hai-cu.test.ts" 'two presses close together'
    pw playwright.config.ts tests/e2e/mot-khoi-mot-kieu.spec.ts 'a double press on the question' 360 1440
    pw playwright.config.ts tests/e2e/nut-luu-dung-cho.spec.ts 'nut-luu-dung-cho' 360 1440
    pw playwright.db.config.ts tests/e2e-db/xoa-bam-dup.spec.ts 'never erases' 360 1440
    pw playwright.db.config.ts tests/e2e-db/cham-dup-muc-loc.spec.ts 'a double tap' 360 414
    python3 -I "$RANG/pha_trinh_duyet.py" AC-11 ;;
  bai-cu)
    python3 -I "$RANG/bai_cu.py" names; python3 -I "$RANG/bai_cu.py" run
    # Every earlier browser file that answers a question of a box, at each width it runs at.
    press='pressAnswer|answerable|confirm-change|undo-handover|unlink-dialog|lock-dialog|remove-dialog'
    grep -lE "$press" tests/e2e/*.spec.ts | xargs npx playwright test --retries=0
    quarters $(grep -lE "$press" tests/e2e-db/*.spec.ts | grep -v /hop-hoi.spec.ts) ;;
  anh) db 'anh:'; ls .acceptance-runs/hop-hoi-mot-cach-tra-loi/anh ;;
  cu-hai) vt "$T/cu-hai.test.tsx" cu-hai; db 'cu-hai:'; python3 -I "$RANG/pha.py" AC-7 ;;
  cu-that) vt "$T/cu-hai.test.tsx" cu-that; python3 -I "$RANG/pha.py" AC-8 ;;
  canh)
    vt "$T/canh.test.ts" canh | tee "${TMPDIR:-/tmp}/canh.$$"
    # What the guard read is what a plain search finds: every use of a shared box but the one that hands `box` on.
    read=$(sed -n 's/^shared boxes read: //p' "${TMPDIR:-/tmp}/canh.$$")
    found=$(grep -rhoE '^ *<(FormDialog|LayerForm)$' src --include='*.tsx' | wc -l | tr -d ' ')
    echo "a plain search finds $found, one of them hands box on; the guard read $read"
    [ "$read" -gt 0 ] && [ "$read" -eq $((found - 1)) ]
    python3 -I "$RANG/pha.py" AC-9 ;;
  cho-qua-sat) python3 -I "$RANG/cho-qua-sat.py" ;;
  *) echo "unknown group: ${1:-}" >&2; exit 2 ;;
esac
