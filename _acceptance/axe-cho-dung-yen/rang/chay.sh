#!/usr/bin/env bash
# Commands of the record axe-cho-dung-yen, one per eval, run from anywhere.
# Usage: bash _acceptance/axe-cho-dung-yen/rang/chay.sh <E-id>
# E1 and E2 are new measures: each runs its green direction on the real files and its red direction on a copy broken
# the one way the measure exists to catch, with the message pinned. E3 and E4 run the existing cases three times each,
# with no retry, at each size named, and fail unless each size has its passed cases (a filter that matches nothing
# exits 0).
set -euo pipefail
cd "$(dirname "$0")/../../.."
HERE=_acceptance/axe-cho-dung-yen/rang
SO=tests/e2e/so-chu-nha.spec.ts
TIN=tests/e2e-db/tin-rao-gia-tri-rieng.spec.ts

# expect_red <want message> <command…>: the command must exit 1 and print the message.
expect_red() {
  local want="$1" out code=0
  shift
  out="$("$@" 2>&1)" || code=$?
  if [ "$code" -ne 1 ] || ! grep -qF -- "$want" <<<"$out"; then
    echo "chay.sh: chiều đỏ không đỏ đúng (mã $code, muốn «$want»):" >&2
    echo "$out" >&2
    exit 1
  fi
  echo "chay.sh: chiều đỏ đỏ đúng — $want"
}

# ran <log> <pattern> <at least>: fails unless at least that many passed cases name the pattern.
ran() {
  local n
  n="$(grep -E "✓" "$1" | grep -cE -- "$2" || true)"
  if [ "$n" -lt "$3" ]; then echo "chay.sh: ${n} passed case(s) named «$2», want at least $3" >&2; exit 1; fi
  echo "chay.sh: ${n} passed case(s) named «$2»"
}

base() { git merge-base HEAD "$(git rev-parse --verify -q origin/main >/dev/null && echo origin/main || echo main)"; }

case "${1:-}" in
  E1)
    node "$HERE/kiem-cho.mjs" "$SO" "$TIN"
    tmp="$(mktemp -d)"
    # Red 1: every wait removed from a copy of each file.
    for f in "$SO" "$TIN"; do
      sed '/await dungYen(page);/d' "$f" >"$tmp/$(basename "$f")"
      expect_red "axe không chờ đứng yên: $tmp/$(basename "$f"):" node "$HERE/kiem-cho.mjs" "$tmp/$(basename "$f")"
    done
    # Red 2: the two files as they stand at the branch base, before the row: exactly two scans do not wait.
    b="$(base)"
    mkdir -p "$tmp/goc"
    for f in "$SO" "$TIN"; do git show "$b:$f" >"$tmp/goc/$(basename "$f")"; done
    out="$(node "$HERE/kiem-cho.mjs" "$tmp/goc/so-chu-nha.spec.ts" "$tmp/goc/tin-rao-gia-tri-rieng.spec.ts" 2>&1)" && {
      echo "chay.sh: bản ở gốc nhánh không đỏ — phép đo không phân biệt" >&2; exit 1; }
    n="$(grep -c "axe không chờ đứng yên:" <<<"$out" || true)"
    if [ "$n" -ne 2 ] || ! grep -q "so-chu-nha.spec.ts:" <<<"$out" || ! grep -q "tin-rao-gia-tri-rieng.spec.ts:" <<<"$out"; then
      echo "chay.sh: bản ở gốc nhánh phải đỏ đúng hai lần quét, mỗi tệp một (được $n):" >&2; echo "$out" >&2; exit 1
    fi
    echo "chay.sh: chiều đỏ đỏ đúng — bản ở gốc nhánh có 2 lần quét không chờ"
    # Red 3: the wait moved out of so-chu-nha's axe function, to the line above it — a wait in the wrong function.
    node -e '
      const fs = require("fs"); const [src, out] = process.argv.slice(1);
      const l = fs.readFileSync(src, "utf8").split("\n");
      const at = l.findIndex((x) => /const axe = async/.test(x));
      if (at < 0 || !/await dungYen\(page\);/.test(l[at + 1])) { console.error("không thấy chờ ở dòng đầu hàm axe"); process.exit(2); }
      const [w] = l.splice(at + 1, 1); l.splice(at, 0, w);
      fs.writeFileSync(out, l.join("\n"));' "$SO" "$tmp/doi-cho.spec.ts"
    expect_red "axe không chờ đứng yên: $tmp/doi-cho.spec.ts:" node "$HERE/kiem-cho.mjs" "$tmp/doi-cho.spec.ts"
    ;;
  E2)
    b="$(base)"
    git diff -U0 "$b" -- "$SO" "$TIN" | node "$HERE/kiem-diff.mjs"
    tmp="$(mktemp -d)"
    git show "$b:$TIN" >"$tmp/before.ts"
    sed 's/\.withTags(\["wcag2a", "wcag2aa"\])/.withTags(["wcag2a", "wcag2aa"]).disableRules(["color-contrast"])/' \
      "$TIN" >"$tmp/after.ts"
    diff_red() { { git diff --no-index -U0 "$tmp/before.ts" "$tmp/after.ts" || true; } | node "$HERE/kiem-diff.mjs"; }
    expect_red 'dòng thêm ngoài phép: const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).disableRules(["color-contrast"]).analyze();' diff_red
    ;;
  E3)
    log="$(mktemp)"
    # The sample company has no database: a blank DATABASE_URL keeps next dev out of database mode, as make e2e does.
    DATABASE_URL= npx playwright test "$SO" -g "bốn khổ" --project=360 --project=414 --project=1024 --project=1440 \
      --repeat-each=3 --retries=0 --reporter=list | tee "$log"
    for w in 360 414 1024 1440; do ran "$log" "\[$w\].*bốn khổ" 3; done
    ;;
  E4)
    # Lane chosen by the caller, on a database with no scratch database left over from an isolation run (d-7).
    : "${E4_DB_LANE:?chay.sh: E4 cần E4_DB_LANE và E4_DB_PORT của một Postgres dùng-một-lần}" "${E4_DB_PORT:?chay.sh: E4 cần E4_DB_PORT}"
    export DB_LANE="$E4_DB_LANE" DB_PORT="$E4_DB_PORT"
    con="onehub-inventory-db-$DB_LANE"
    sot="$(docker exec "$con" psql -U postgres -tAc "select count(*) from pg_database where datname like 'cach_ly_%'")"
    if [ "$sot" != "0" ]; then echo "chay.sh: E4: dãy $DB_LANE còn $sot cơ sở cach_ly_% sót — dùng Postgres dùng-một-lần" >&2; exit 2; fi
    echo "chay.sh: E4 chạy trên dãy $DB_LANE (cổng $DB_PORT), 0 cơ sở cach_ly_% sót"
    log="$(mktemp)"
    npx playwright test -c playwright.db.config.ts "$TIN" -g "dau-khac|than-ho-so" --project=360 --project=1440 \
      --repeat-each=3 --retries=0 --reporter=list | tee "$log"
    for w in 360 1440; do ran "$log" "\[$w\].*dau-khac" 3; ran "$log" "\[$w\].*than-ho-so" 3; done
    ;;
  E5)
    # The newest installed feature-loop, by version order (ls sorts by letters and picks an old release).
    FL="${FL:-$(ls -d "$HOME"/.claude/plugins/cache/delivery-loop/feature-loop/*/ | sort -V | tail -1)}"
    for slug in so-chu-nha tin-rao-giu-gia-tri-rieng; do
      node "$FL/scripts/pr-san-sang.mjs" --root . --slug "$slug" --chi-xet
      echo "chay.sh: bằng chứng của $slug còn mới ở $(git rev-parse --short HEAD)"
    done
    ;;
  *) echo "chay.sh: unknown eval '${1:-}'" >&2; exit 2 ;;
esac
