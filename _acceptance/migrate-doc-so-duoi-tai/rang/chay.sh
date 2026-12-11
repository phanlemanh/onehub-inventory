#!/usr/bin/env bash
# Commands of the record migrate-doc-so-duoi-tai (evals E1–E8). Database cases run on lane C's Postgres
# (DB_LANE=c, DB_PORT=5581 unless the caller sets them), one at a time under this record's lock.
# The red direction runs the same test file with HUONG=do against db/ of the base commit
# (git merge-base HEAD origin/main, computed now), copied whole so the scripts and their cases come from one commit.
# Tests under tests/ never read git history (tests/ci-ban-sao-nong.test.ts); only this file does.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.."

export DB_LANE="${DB_LANE:-c}" DB_PORT="${DB_PORT:-5581}"
HAI_LUOT=tests/db/cach-ly-hai-luot.db.test.ts
SO_THIEU=tests/db/migrate-so-thieu.db.test.ts
RUNS=.acceptance-runs/migrate-doc-so-duoi-tai
KHOA="$RUNS/khoa"
mkdir -p "$RUNS"

tam=""
don() {
  [ -n "$tam" ] && rm -rf "$tam"
  rmdir "$KHOA" 2>/dev/null || true
}

# One database case at a time on this lane: wait until the lock directory can be made (an event, not a fixed sleep:
# the loop ends the moment the holder removes it). A lock older than 30 minutes is a dead run's and is taken over.
giu_khoa() {
  local cho=0
  until mkdir "$KHOA" 2>/dev/null; do
    if [ -n "$(find "$KHOA" -maxdepth 0 -mmin +30 2>/dev/null)" ]; then
      rmdir "$KHOA" 2>/dev/null || true
      continue
    fi
    [ $((cho % 60)) -eq 0 ] && echo "chay.sh: chờ khoá $KHOA" >&2
    cho=$((cho + 1))
    sleep 1
  done
  trap don EXIT
}

# db/ of the base commit in a temp dir; prints the dir.
goc_so() {
  local sha
  sha=$(git merge-base HEAD origin/main) || {
    echo "chay.sh: không tính được merge-base với origin/main" >&2
    exit 2
  }
  tam=$(mktemp -d "${TMPDIR:-/tmp}/goc-so-XXXXXX")
  git archive "$sha" db | tar -x -C "$tam" || {
    echo "chay.sh: không chép được db/ của $sha" >&2
    exit 2
  }
  echo "chay.sh: gốc so $sha → $tam" >&2
}

vitest_db() {
  npx vitest run -c vitest.db.config.ts --coverage.enabled=false --reporter=verbose "$@"
}

# Green on the branch's script, then red on the base commit's copy.
hai_chieu() {
  local tep="$1" ca="$2" bien="$3" tepscript="$4"
  echo "== $ca: chiều xanh" >&2
  vitest_db "$tep" -t "$ca" || return 1
  goc_so
  echo "== $ca: chiều đỏ trên gốc so" >&2
  env HUONG=do "$bien=$tam/db/scripts/$tepscript" npx vitest run -c vitest.db.config.ts --coverage.enabled=false \
    --reporter=verbose "$tep" -t "$ca" || return 1
}

case "${1:-}" in
  E1) giu_khoa; hai_chieu "$HAI_LUOT" hai-luot-khong-nhan CACH_LY_SH cach-ly.sh ;;
  E2) giu_khoa; hai_chieu "$HAI_LUOT" ten-co-so-nhap CACH_LY_SH cach-ly.sh ;;
  # The red direction of E3 is a broken copy the test makes itself (no trap line); it runs in the same case.
  E3) giu_khoa; vitest_db "$HAI_LUOT" -t don-khi-bi-ngat ;;
  E4) giu_khoa; hai_chieu "$HAI_LUOT" tu-choi-co-so-dang-dung CACH_LY_SH cach-ly.sh ;;
  E5) node _acceptance/migrate-doc-so-duoi-tai/rang/pham-vi.mjs ;;
  E7) giu_khoa; vitest_db tests/db/cach-ly.db.test.ts ;;
  E8) giu_khoa; hai_chieu "$SO_THIEU" so-thieu MIGRATE_SH migrate.sh ;;
  *) echo "chay.sh: E1 | E2 | E3 | E4 | E5 | E7 | E8 (E6 là config:executors.script.check)" >&2; exit 2 ;;
esac
