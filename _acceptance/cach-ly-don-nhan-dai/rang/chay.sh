#!/usr/bin/env bash
# Commands of the record cach-ly-don-nhan-dai (evals E1–E4). Every eval runs on a throwaway Postgres of its own
# (container onehub-inventory-db-cldn<pid>, a port Docker picks), one at a time under this record's lock, so the names
# that appear during a run are this run's and dropping them touches nobody else. The red direction runs a broken copy of the
# test file (rang/cong-cu.mjs pha) or the test file against a copy of db/ whose runner neither refuses a long name nor
# cleans up (rang/cong-cu.mjs bo-chay); each break must change its file exactly once. Waits are on the runs ending.
set -uo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../../.."

# The runner and the test reach the lane through its container; a PSQL or admin URL of the caller would point elsewhere.
unset PSQL PSQL_LOGIN TEST_ADMIN_URL
export DB_LANE="cldn$$" DB_PORT=""
BAI=tests/db/cach-ly-hai-luot.db.test.ts
CC=_acceptance/cach-ly-don-nhan-dai/rang/cong-cu.mjs
RUNS=.acceptance-runs/cach-ly-don-nhan-dai
KHOA="$RUNS/khoa"
mkdir -p "$RUNS"

tam=""
lan=""
don() {
  [ -n "$lan" ] && docker rm -f "$lan" >/dev/null 2>&1
  [ -n "$tam" ] && rm -rf "$tam"
  rmdir "$KHOA" 2>/dev/null || true
}
trap don EXIT

# One database case at a time on this lane: wait until the lock directory can be made (the loop ends the moment the
# holder removes it). A lock older than 30 minutes is a dead run's and is taken over.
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
}

# A throwaway Postgres for this run; waits until it answers (deadline 120 s).
lan_rieng() {
  lan="onehub-inventory-db-$DB_LANE"
  docker run -d --rm --name "$lan" -e POSTGRES_PASSWORD=local-only -p 127.0.0.1::5432 postgres:16 >/dev/null || {
    echo "chay.sh: không dựng được Postgres riêng $lan (cần Docker)" >&2
    exit 1
  }
  DB_PORT=$(docker port "$lan" 5432/tcp | head -1 | sed 's/.*://')
  export DB_PORT
  local han=$((SECONDS + 120))
  until docker exec "$lan" pg_isready -U postgres -q 2>/dev/null && node "$CC" ds >/dev/null 2>&1; do
    [ "$SECONDS" -lt "$han" ] || { echo "chay.sh: Postgres riêng $lan không trả lời sau 120 giây" >&2; exit 1; }
    sleep 1
  done
}

vitest_db() {
  npx vitest run -c vitest.db.config.ts --coverage.enabled=false --reporter=verbose "$@"
}

# vitest on a broken copy made by cong-cu.mjs pha <kind>; the copy lives under $RUNS.
vitest_pha() {
  local kind="$1"
  shift
  local dir="$RUNS/pha-$kind"
  rm -rf "$dir"
  node "$CC" pha "$kind" "$dir" || {
    echo "chay.sh: bản phá $kind không dựng được" >&2
    exit 1
  }
  npx vitest run -c "$dir/vitest.config.mjs" --coverage.enabled=false --reporter=verbose "$@"
}

# A copy of db/ with the runner that neither refuses nor cleans up; sets $hong to its runner path.
hong=""
bo_chay_hong() {
  tam=$(mktemp -d "${TMPDIR:-/tmp}/cach-ly-hong-XXXXXX")
  node "$CC" bo-chay "$tam" || {
    echo "chay.sh: bộ chạy hỏng không dựng được" >&2
    exit 1
  }
  hong="$tam/db/scripts/cach-ly.sh"
}

# Names in the second list and not in the first.
moi() { comm -13 <(printf '%s\n' "$1" | sort) <(printf '%s\n' "$2" | sort) | grep . || true; }

ghi() { tee "$RUNS/$1.log"; }

case "${1:-}" in
  E1)
    giu_khoa
    lan_rieng
    san="cach_ly_$(printf 'a%.0s' $(seq 55))"
    node "$CC" tao "$san" || exit 1
    echo "== E1 chiều xanh: ca ten-co-so-nhap, cơ sở $san có sẵn" >&2
    vitest_db "$BAI" -t ten-co-so-nhap || { echo "chay.sh E1: chiều xanh đỏ" >&2; exit 1; }
    node "$CC" co "$san" || { echo "chay.sh E1: bài xoá cơ sở không phải của nó" >&2; exit 1; }
    echo "== E1 chiều đỏ: nhãn dài mất dấu" >&2
    out=$(vitest_pha nhan-khong-dau -t ten-co-so-nhap 2>&1)
    code=$?
    printf '%s\n' "$out" | ghi E1-do >&2
    if [ "$code" -eq 0 ] || ! grep -q "ten-co-so-nhap: còn cơ sở mang nhãn dài" <<<"$out"; then
      echo "chay.sh E1: chiều đỏ không đỏ đúng lời" >&2
      exit 1
    fi
    node "$CC" co "$san" || { echo "chay.sh E1: bản phá xoá cơ sở không phải của nó" >&2; exit 1; }
    echo "== E1 chiều đỏ 2: lần dọn chọn mọi tên cach_ly_, quên điều kiện của mình" >&2
    vitest_pha don-rong -t ten-co-so-nhap 2>&1 | ghi E1-do-2 >&2
    if node "$CC" co "$san"; then
      echo "chay.sh E1: chiều đỏ 2 không xoá cơ sở đặt sẵn — phép kiểm không phân biệt" >&2
      exit 1
    fi
    echo "chay.sh E1: bản phá 2 xoá cơ sở không phải của nó — đúng chiều đỏ" >&2
    echo "chay.sh E1: đạt" >&2
    ;;
  E2)
    giu_khoa
    lan_rieng
    bo_chay_hong
    for chieu in xanh do; do
      truoc=$(node "$CC" ds) || exit 1
      if [ "$chieu" = xanh ]; then
        echo "== E2 chiều xanh: tệp bài, bộ chạy không từ chối không dọn" >&2
        CACH_LY_SH="$hong" vitest_db "$BAI" -t "ten-co-so-nhap|nhan-vua-dai" 2>&1 | ghi E2-xanh >&2
      else
        echo "== E2 chiều đỏ: bản phá không dọn, cùng bộ chạy" >&2
        CACH_LY_SH="$hong" vitest_pha khong-don -t "ten-co-so-nhap|nhan-vua-dai" 2>&1 | ghi E2-do >&2
      fi
      sau=$(node "$CC" ds) || exit 1
      con=$(moi "$truoc" "$sau")
      if [ -n "$con" ]; then
        echo "chay.sh E2: còn cơ sở bài tạo: $(tr '\n' ' ' <<<"$con")" >&2
        # shellcheck disable=SC2086
        node "$CC" xoa $con
      fi
      if [ "$chieu" = xanh ] && [ -n "$con" ]; then exit 1; fi
      if [ "$chieu" = do ]; then
        # The three kinds AC-2 names, each at least once: the long tag cut to 63 characters, the 25-character tag,
        # the untagged step stopped mid-way.
        dang_dai=$(grep -E '^cach_ly_t[0-9]+a+$' <<<"$con" | awk 'length($0) == 63' || true)
        [ -n "$dang_dai" ] || { echo "chay.sh E2: chiều đỏ thiếu dáng nhãn dài 63 ký tự" >&2; exit 1; }
        grep -qE '^cach_ly_t[0-9]+b+_' <<<"$con" || { echo "chay.sh E2: chiều đỏ thiếu dáng nhãn 25 chữ b" >&2; exit 1; }
        grep -qE '^cach_ly_p[0-9]+_' <<<"$con" || { echo "chay.sh E2: chiều đỏ thiếu dáng lượt không nhãn" >&2; exit 1; }
      fi
    done
    echo "chay.sh E2: đạt" >&2
    ;;
  E3)
    giu_khoa
    lan_rieng
    echo "== E3 chiều xanh: ca ten-cua-minh" >&2
    vitest_db "$BAI" -t ten-cua-minh || { echo "chay.sh E3: chiều xanh đỏ" >&2; exit 1; }
    echo "== E3 chiều đỏ: isOwn bỏ điều kiện ký tự kế" >&2
    out=$(vitest_pha dau-khong-chan -t ten-cua-minh 2>&1)
    code=$?
    printf '%s\n' "$out" | ghi E3-do >&2
    if [ "$code" -eq 0 ] || ! grep -q "ten-cua-minh: nhận nhầm cach_ly_t1234_lanh" <<<"$out"; then
      echo "chay.sh E3: chiều đỏ không đỏ đúng lời" >&2
      exit 1
    fi
    echo "== E3 chiều đỏ 2: mẫu LIKE không thoát gạch dưới" >&2
    out=$(vitest_pha like-tran -t ten-cua-minh 2>&1)
    code=$?
    printf '%s\n' "$out" | ghi E3-do-2 >&2
    if [ "$code" -eq 0 ] || ! grep -q "ten-cua-minh: mẫu LIKE không thoát gạch dưới" <<<"$out"; then
      echo "chay.sh E3: chiều đỏ 2 không đỏ đúng lời" >&2
      exit 1
    fi
    echo "== E3 chiều đỏ 3: namesLike bỏ likePrefix ở chỗ gọi" >&2
    out=$(vitest_pha goi-tran -t ten-cua-minh 2>&1)
    code=$?
    printf '%s\n' "$out" | ghi E3-do-3 >&2
    if [ "$code" -eq 0 ] || ! grep -q "ten-cua-minh: namesLike bắt nhầm cach_ly_p" <<<"$out"; then
      echo "chay.sh E3: chiều đỏ 3 không đỏ đúng lời" >&2
      exit 1
    fi
    echo "chay.sh E3: đạt" >&2
    ;;
  E4)
    giu_khoa
    lan_rieng
    echo "== E4 chiều xanh: cả tệp bài" >&2
    out=$(vitest_db "$BAI" 2>&1)
    code=$?
    printf '%s\n' "$out" | ghi E4-xanh >&2
    [ "$code" -eq 0 ] || { echo "chay.sh E4: chiều xanh đỏ" >&2; exit 1; }
    for ca in "two untagged runs on one lane at the same time both pass" "a name over 63 is refused" \
      "three runs stopped mid-way leave nothing" "is refused within 20 s and that session lives on" \
      "co-so-sot-khong-phien" "nhan-vua-dai" "so-phien-khong-doc-duoc" "ten-cua-minh"; do
      grep -qF "$ca" <<<"$out" || { echo "chay.sh E4: thiếu ca $ca" >&2; exit 1; }
    done
    echo "== E4 chiều đỏ: ca ten-co-so-nhap, bộ chạy không từ chối" >&2
    bo_chay_hong
    truoc=$(node "$CC" ds) || exit 1
    out=$(CACH_LY_SH="$hong" vitest_db "$BAI" -t ten-co-so-nhap 2>&1)
    code=$?
    printf '%s\n' "$out" | ghi E4-do >&2
    con=$(moi "$truoc" "$(node "$CC" ds)")
    # shellcheck disable=SC2086
    [ -n "$con" ] && node "$CC" xoa $con
    if [ "$code" -eq 0 ] || ! grep -q "ten-co-so-nhap: tên quá 63 ký tự không bị từ chối" <<<"$out"; then
      echo "chay.sh E4: chiều đỏ không đỏ đúng lời" >&2
      exit 1
    fi
    echo "chay.sh E4: đạt" >&2
    ;;
  *)
    echo "chay.sh: E1 | E2 | E3 | E4" >&2
    exit 2
    ;;
esac
