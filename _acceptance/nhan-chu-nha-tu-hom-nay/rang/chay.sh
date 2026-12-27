#!/usr/bin/env bash
# Grading commands of nhan-chu-nha-tu-hom-nay (row ZL-5), one case for each eval that is a script. Each case runs its test
# files whole (never by the name of a case), then its red side: pha.mjs breaks the product in a copy of the tree and asks
# for the pinned message. `danh-sach` says whether every test of the row is in a list below and every listed file is there;
# every case checks the files it runs itself first, so a test that is not written yet is red and never skipped.
set -euo pipefail
cd "$(dirname "$0")/../../.."
export NO_COLOR=1
# The repository runs on Node 24, and a shell opened by `sh -c` or `env` finds another one on the Studio. The grader takes 97 for a
# broken machine and not for a red product.
thay=$(node -p process.version 2>/dev/null) || thay="no Node at all"
echo "Node $thay"
case "$thay" in v24.*) ;; *) echo "chay.sh: Node 24 is needed, and this is $thay" >&2; exit 97 ;; esac
R=_acceptance/nhan-chu-nha-tu-hom-nay/rang
M=src/modules/messaging
W=src/modules/workspace
SAMPLE=tests/e2e/nhan-chu-nha.spec.ts

# The suites of Today as rows 14 and DT-3 left them, both frames: this row put a button on their lines (AC-1). Not in here is DT-3's
# nhac-coc-tam-ngung-gia, a limit of 300 ms on the clock: a grading round runs five measures at once.
TODAY_UNIT="tests/hom-nay-dong-ket-qua.test.tsx tests/hom-nay-goi.test.tsx tests/hom-nay-ho-trang.test.ts tests/hom-nay-khe-day.test.tsx tests/hom-nay-luat.test.ts tests/hom-nay-man.test.tsx tests/hom-nay-ngan.test.tsx tests/nhac-coc-tam-ngung-luat.test.ts tests/nhac-coc-tam-ngung-man.test.tsx"
TODAY_DB="hom-nay nhac-coc-tam-ngung"
TODAY_BROWSER="tests/e2e-db/hom-nay.spec.ts tests/e2e-db/nhac-coc-tam-ngung.spec.ts tests/e2e/hom-nay.spec.ts"

# What each eval runs: <unit files> | <database files> | <browser files>: a name is tests/e2e-db/nhan-chu-nha-<name>, a path is itself.
# One under tests/e2e/ runs on the sample company, without a database.
tep() {
  case "$1" in
    E1) echo "tests/nhan-chu-nha-hom-nay.test.tsx $TODAY_UNIT|nhan-chu-nha-cua nhan-chu-nha-khoa $TODAY_DB|nut $TODAY_BROWSER" ;;
    E2) echo "$M/ask-store.test.ts tests/nhan-chu-nha-ngan.test.tsx tests/nhan-chu-nha-chua-nhan.test.tsx|nhan-chu-nha nhan-chu-nha-cua nhan-chu-nha-dau-tien nhan-chu-nha-khoa nhan-chu-nha-gat-ra|ngan" ;;
    E3) echo "tests/nhan-chu-nha-cau-san.test.ts tests/nhan-chu-nha-ngan.test.tsx||" ;;
    E4) echo "$M/ask-http.test.ts tests/nhan-chu-nha-ngan.test.tsx tests/zalo-khong-gui.test.ts|nhan-chu-nha nhan-chu-nha-cua nhan-chu-nha-dau-tien|gui" ;;
    E5) echo "$M/ask.test.ts $W/ask-order.test.ts tests/nhan-chu-nha-moc.test.ts tests/nhan-chu-nha-hom-nay.test.tsx|nhan-chu-nha-cua|dau" ;;
    E6) echo "$M/ask.test.ts $M/ask-store.test.ts tests/nhan-chu-nha-hom-nay.test.tsx|nhan-chu-nha-cua nhan-chu-nha-gat-ra nhan-chu-nha-che-khoa|tra-loi" ;;
    E7) echo "$M/ask-store.test.ts tests/nhan-chu-nha-ngan.test.tsx|nhan-chu-nha nhan-chu-nha-cua nhan-chu-nha-doc-lai|khong-di" ;;
    E8) echo "|nhan-chu-nha nhan-chu-nha-cua nhan-chu-nha-khoa giao-guong bang-quyen bang-quyen-api|dung-nguoi" ;;
    E9) echo "tests/nhan-chu-nha-nhat-ky.test.ts|nhan-chu-nha-cua nhan-chu-nha-khoa|noi-bo" ;;
    E10) echo "$M/ui/inbox/next-task.test.tsx tests/nhan-chu-nha-mo-hop-thu.test.tsx|nhan-chu-nha-cua nhan-chu-nha-khoa nhan-chu-nha-gat-ra ket-ban-api|viec-ke" ;;
    E11) echo "tests/nhan-chu-nha-bang.test.ts||" ;;
    E12) echo "tests/nhan-chu-nha-thu-that.test.ts||" ;;
  esac
}

# The files of one eval, one on a line.
cua() {
  local units dbs specs f
  IFS='|' read -r units dbs specs <<<"$(tep "$1")"
  for f in $units; do echo "$f"; done
  for f in $dbs; do echo "tests/db/$f.db.test.ts"; done
  for f in $specs; do
    case "$f" in
      */*) echo "$f" ;;
      *) echo "tests/e2e-db/nhan-chu-nha-$f.spec.ts" ;;
    esac
  done
}
co_du() {
  local f bad=0
  for f in "$@"; do [ -f "$f" ] || { echo "$f is in a list and does not exist" >&2; bad=1; }; done
  return "$bad"
}

# Called before `&&`, where bash does not end a function at its first red command: every line says so itself (tu-thu.mjs).
chay() {
  local f
  local -a all=() units=() dbs=() pw=() sample=()
  while IFS= read -r f; do all+=("$f"); done < <(cua "$1")
  co_du "${all[@]}" || return 1
  for f in "${all[@]}"; do
    case "$f" in
      tests/db/*) dbs+=("$f") ;;
      tests/e2e-db/*) pw+=("$f") ;;
      tests/e2e/*) sample+=("$f") ;;
      *) units+=("$f") ;;
    esac
  done
  [ "${#units[@]}" = 0 ] || npx vitest run --coverage.enabled=false "${units[@]}" || return 1
  [ "${#dbs[@]}" = 0 ] || npx vitest run -c vitest.db.config.ts "${dbs[@]}" || return 1
  [ "${#pw[@]}" = 0 ] || npx playwright test -c playwright.db.config.ts --project=360 --project=1440 "${pw[@]}" || return 1
  [ "${#sample[@]}" = 0 ] || DATABASE_URL= npx playwright test "${sample[@]}" || return 1
}

# A grading round starts the measures side by side, and two runs of one test file drop each other's scratch database: so there are
# five Postgres, and the measures of one of them wait for each other. The kernel holds the lock on descriptor 9 while this script or
# a child of it lives. A database given in the environment is one for all: then they all wait. As in hop-thu-giao-va-quyen (ZL-3).
postgres_of() {
  case "$1" in
    E9 | E10) echo "zl5b 5731" ;;
    E4 | E8) echo "zl5c 5732" ;;
    E3 | E5 | E7 | E11) echo "zl5d 5733" ;;
    # The frames of E11U: whoever looks at them does so while the measures run, and may not wait for one of them.
    anh | anh-mau) echo "zl5e 5734" ;;
    *) echo "zl5 5594" ;; # E1 and E2, and E6, which runs after every other one
  esac
}
cho_postgres() {
  local lane port
  read -r lane port <<<"$(postgres_of "$1")"
  export DB_LANE="${DB_LANE:-$lane}" DB_PORT="${DB_PORT:-$port}"
  mkdir -p .acceptance-runs/nhan-chu-nha-tu-hom-nay
  exec 9>".acceptance-runs/nhan-chu-nha-tu-hom-nay/csdl-$DB_PORT.lock"
  python3 -c 'import fcntl; fcntl.flock(9, fcntl.LOCK_EX)'
}

danh_sach() {
  local id f all=" $SAMPLE " bad=0
  for id in E1 E2 E3 E4 E5 E6 E7 E8 E9 E10 E11 E12; do
    while IFS= read -r f; do all+="$f "; done < <(cua "$id")
  done
  # shellcheck disable=SC2086
  co_du $all || bad=1
  while IFS= read -r f; do
    [[ "$all" == *" $f "* ]] || { echo "$f is in no list" >&2; bad=1; }
  done < <(find tests -name 'nhan-chu-nha*' \( -name '*.test.ts' -o -name '*.test.tsx' -o -name '*.spec.ts' \) | sort)
  return "$bad"
}
# With `trinh-duyet` first: the breaks that only a browser with the service sees (pha.pw.ts).
pha() { node "$R/pha.mjs" "$@"; }

# Before the hour the tests take: the files are there, the Postgres is free, and every break still fits the code that runs.
case "${1:-}" in
  E[1-9] | E1[01])
    # shellcheck disable=SC2046
    co_du $(cua "$1")
    [ "$1" != E11 ] || co_du "$SAMPLE"
    cho_postgres "$1"
    pha vua
    ;;
  anh | anh-mau) cho_postgres "$1" ;;
esac

case "${1:-}" in
  E3) chay E3 && pha E3 ;;
  # The minute of E6 is of a real clock: run it with nothing beside it.
  E1|E2|E4|E5|E6|E7|E9|E10) chay "$1" && pha "$1" && pha trinh-duyet "$1" ;;
  E8) chay E8 && bash db/scripts/cach-ly.sh && pha E8 && pha trinh-duyet E8 ;;
  E11) chay E11 && DATABASE_URL= npx playwright test "$SAMPLE" && python3 tools/proof_gate/check.py --root . && make ontology && pha E11 ;;
  # The log of the owner's trial with the real Zalo, at the commit being graded.
  E12) chay E12 && node "$R/doc-thu-that.mjs" ;;
  danh-sach) danh_sach ;;
  # The frames E11U judges.
  anh) NHAN_CHU_NHA_ANH="$PWD/.acceptance-runs/nhan-chu-nha-tu-hom-nay/e11u" ZALO_RANG=anh.pw.ts \
      npx playwright test -c "$R/playwright.config.ts" ;;
  # The picture pairs of chung-minh-man.md.
  anh-mau) NHAN_CHU_NHA_ANH="$PWD/.acceptance-runs/nhan-chu-nha-tu-hom-nay/anh-mau" ZALO_RANG=anh-mau.pw.ts \
      npx playwright test -c "$R/playwright.config.ts" ;;
  *) echo "usage: chay.sh E1..E12 | danh-sach | anh-mau | anh (E11U is a ui-check, E13 to E15 the pattern check of the repository)" >&2; exit 2 ;;
esac
