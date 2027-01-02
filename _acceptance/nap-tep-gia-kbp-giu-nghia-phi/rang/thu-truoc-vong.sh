#!/usr/bin/env bash
# The checks asked for before the code of this row is saved: `kiem` (make check, the build, the server tests of the row and the one
# older file that met the columns held back), then, only when those are green, the browser suite. It prints the hash of the tree it
# read, before and after: the saved tree has to carry the same one. `bam` prints the hash alone. `bai` tries E1 … E7 and E9, each by
# the very command of evals.yaml, in four groups side by side: every one has a Postgres and ports of its own; `bai E6 …` tries those
# alone, one after the other. `sau-sua` is for a few lines changed on the server after a green `kiem`: all of it but the whole
# browser suite, whose place the tests that paste or import take. Not evidence; the grading round runs its own.
set -uo pipefail
cd "$(dirname "$0")/../../.."
R=_acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang

# Everything git would save, in an index of its own: the real index and the tree are not touched.
bam() {
  local dir; dir="$(mktemp -d)"
  GIT_INDEX_FILE="$dir/index" git read-tree HEAD && GIT_INDEX_FILE="$dir/index" git add -A && GIT_INDEX_FILE="$dir/index" git write-tree
}
buoc() { # name, command...
  local name="$1" from=$SECONDS ma; shift
  "$@"; ma=$?
  KET="$KET$name=$ma ($((SECONDS - from)) s) "
  [ "$ma" -eq 0 ] || DO=1
}

# One group of evals, one after the other; a red one does not hold the next back. The logs and the exit codes go to $NHAT.
nhom() {
  local e cmd from ma
  for e in "$@"; do
    cmd="$(awk -v id="$e" '$1 == "-" && $2 == "id:" { on = ($3 == id) } on && $1 == "cmd:" { sub(/^ *cmd: /, ""); print; exit }' "$R/../evals.yaml")"
    case "$cmd" in config:*) cmd="KBP_ANH=1 bash $R/chay.sh $e" ;; esac # the pictures an eye reads
    from=$SECONDS
    env -u DB_LANE -u DB_PORT bash -c "${cmd:?no command for $e}" >"$NHAT/$e.log" 2>&1; ma=$?
    echo "$e=$ma ($((SECONDS - from)) s)" | tee "$NHAT/$e.ma"
  done
}

# The browser tests that paste a block or import a file, at one width, on a Postgres of their own.
MAN="dan-cot-nguoi-giu them-can-tren-luoi them-can-theo-vi-tri ghep-cot-noi-ro-ly-do-chan nap-tep-ai-gioi-han nap-tep-ai nap-tep-boi-canh nap-tep-cot-la nap-tep-khoa-khi-dang-ghi nap-tep-trang-thai-da-giao-dich nhap-excel nhap-tep-gia-tri-nhom nhap-tep-gia-tri nhap-tep-tach-o"
man() { # width, port
  local w="$1" from=$SECONDS ma
  # shellcheck disable=SC2046
  ( export DB_LANE="kbp-man-$1" DB_PORT="$2" NO_COLOR=1 DATABASE_URL="" MIGRATE_DATABASE_URL=""
    trap 'make db-down >/dev/null 2>&1 || true' EXIT
    make db-up && npx playwright test -c playwright.db.config.ts $(printf "tests/e2e-db/%s.spec.ts " $MAN) --project="$w" --retries=0
  ) >"$NHAT/man-$w.log" 2>&1; ma=$?
  echo "man-$w=$ma ($((SECONDS - from)) s)" | tee "$NHAT/man-$w.ma"
}

KET="" DO=0 CAC=""
TRUOC="$(bam)"
case "${1:-}" in
  bam) echo "$TRUOC"; exit 0 ;;
  kiem)
    buoc check make check
    buoc build npm run build
    BA_LAN_LANES=2 buoc may-chu node "$R/ba-lan.mjs" ".acceptance-runs/nap-tep-gia-kbp-giu-nghia-phi/thu-$(date +%Y%m%dT%H%M%S)" \
      tests/db/nap-tep-gia-kbp-giu-nghia-phi.db.test.ts tests/db/chep-1.db.test.ts
    [ "$DO" -eq 1 ] || buoc e2e make e2e
    ;;
  bai)
    NHAT=".acceptance-runs/nap-tep-gia-kbp-giu-nghia-phi/bai-$(date +%Y%m%dT%H%M%S)"; mkdir -p "$NHAT"
    # E6 before E7, never beside it: the guard of the browser suite goes red when pictures land in a record while it runs.
    shift; CAC="${*:-E1 E2 E3 E4 E5 E6 E7 E9}"
    if [ $# -gt 0 ]; then nhom "$@"; else nhom E6 E7 & nhom E1 E5 & nhom E2 E9 & nhom E3 E4 & wait; fi
    for e in $CAC; do
      ma="$(cat "$NHAT/$e.ma" 2>/dev/null || echo "$e=missing")"; KET="$KET$ma "
      echo "===== $ma"
      # A green one says its totals and its breaks; a red one says everything it has left.
      case "$ma" in "$e=0 "*) grep -E 'Tests |Test Files|passed|skipped|: red with|hydration' "$NHAT/$e.log" ;; *) DO=1; tail -n 150 "$NHAT/$e.log" ;; esac
    done
    ;;
  sau-sua)
    NHAT=".acceptance-runs/nap-tep-gia-kbp-giu-nghia-phi/sau-sua-$(date +%Y%m%dT%H%M%S)"; mkdir -p "$NHAT"
    buoc check make check
    buoc build npm run build
    if [ "$DO" -eq 0 ]; then
      # The browser tests that paste or import, a Postgres for each width; beside them the evals that take no picture.
      man 1024 5821 & man 1440 5822 & nhom E2 E9 E3 E4 E1 E5 & wait
      nhom E8
      nhom E6 E7
      for e in man-1024 man-1440 E1 E2 E3 E4 E5 E6 E7 E8 E9; do
        ma="$(cat "$NHAT/$e.ma" 2>/dev/null || echo "$e=missing")"; KET="$KET$ma "
        echo "===== $ma"
        case "$ma" in "$e=0 "*) grep -E 'Tests |Test Files|passed|skipped|flaky|: red with|hydration|lane|lan ' "$NHAT/$e.log" | tail -n 30 ;; *) DO=1; tail -n 150 "$NHAT/$e.log" ;; esac
      done
    fi
    ;;
  *) echo "usage: thu-truoc-vong.sh bam | kiem | bai | sau-sua" >&2; exit 2 ;;
esac
echo "THU ${CAC:-$1}: node $(node -v) | $KET| cay truoc $TRUOC | cay sau $(bam)"
exit "$DO"
