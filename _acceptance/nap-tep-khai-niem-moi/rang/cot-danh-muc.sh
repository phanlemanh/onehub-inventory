#!/usr/bin/env bash
# E12 (AC-11) of nap-tep-khai-niem-moi: the four low-rise columns of the shared catalog table, on a lane's Postgres.
#   1. a fresh scratch database, migrations applied twice: the second run applies nothing;
#   2. catalog_units has stories, finish_level, lot_position, low_rise_type, each nullable; stories is an integer
#      checked >= 1, and each of the three others accepts exactly the value set of rang/ma-tran.mjs (TAP_GIA_TRI);
#   3. the API role quy_hang_app may read the four columns and may neither insert nor update them;
#   4. tests/db/danh-muc.db.test.ts passes (column set = Unit properties, readable column list).
# Last line on success:
#   `cot-danh-muc: 4/4 cột không bắt buộc, 3/3 tập giá trị khớp, vai API đọc 4/4 không ghi 0/4, áp lần hai 0 migration, bài danh mục xanh`
# Every miss is named and the exit code is 1; 2 when the lane's Postgres is not there.
#
#   DB_LANE (default r) and DB_PORT (default 5565), as `config:executors.script.danh_muc_db_r`.
# It only creates and drops databases named nt_f_cot_*.
set -uo pipefail

export DB_LANE="${DB_LANE:-r}" DB_PORT="${DB_PORT:-5565}"
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$(cd "$here/../../.." && pwd)"
# shellcheck source=../../../db/scripts/psql.sh
source "$root/db/scripts/psql.sh"

db="nt_f_cot_p$$"
loi=()
trap 'pg_cmd postgres "drop database if exists $db" >/dev/null 2>&1' EXIT
pg_cmd postgres "create database $db" >/dev/null || { echo "cot-danh-muc: không tạo được $db" >&2; exit 2; }

bash "$root/db/scripts/migrate.sh" "$db" >/dev/null 2>&1 || loi+=("áp migration lần đầu đỏ")
lan2=$(bash "$root/db/scripts/migrate.sh" "$db" 2>&1 | tail -n 1)
[ "$lan2" = "xong — 0 migration mới" ] || loi+=("áp lần hai không rỗng: $lan2")

cot=(stories finish_level lot_position low_rise_type)
for c in "${cot[@]}"; do
  dong=$(pg_cmd "$db" "select is_nullable || ' ' || data_type from information_schema.columns
    where table_schema = 'public' and table_name = 'catalog_units' and column_name = '$c'")
  case "$c:$dong" in
    stories:"YES integer" | finish_level:"YES text" | lot_position:"YES text" | low_rise_type:"YES text") ;;
    *) loi+=("cột sai: catalog_units.$c (${dong:-không có})") ;;
  esac
  quyen=$(pg_cmd "$db" "select has_column_privilege('quy_hang_app', 'catalog_units', '$c', 'SELECT')::text || ' ' ||
    has_column_privilege('quy_hang_app', 'catalog_units', '$c', 'INSERT')::text || ' ' ||
    has_column_privilege('quy_hang_app', 'catalog_units', '$c', 'UPDATE')::text")
  [ "$quyen" = "true false false" ] || loi+=("quyền vai API sai ở $c: đọc/thêm/sửa = $quyen")
done

dk_stories=$(pg_cmd "$db" "select pg_get_constraintdef(oid) from pg_constraint where conname = 'catalog_units_stories'")
[ "$dk_stories" = "CHECK ((stories >= 1))" ] || loi+=("ràng buộc số tầng sai: ${dk_stories:-không có}")

# Expected value sets, read from the matrix (one source): «<column>=<sorted values>» per line.
mong=$(node --input-type=module -e "
  import { TAP_GIA_TRI as T } from '$here/ma-tran.mjs';
  const cot = { finish_level: 'FinishLevel', lot_position: 'LotPosition', low_rise_type: 'LowRiseType' };
  for (const [c, k] of Object.entries(cot)) console.log(c + '=' + [...T[k]].sort().join(','));
")
khop=0
while IFS='=' read -r c tap; do
  def=$(pg_cmd "$db" "select pg_get_constraintdef(oid) from pg_constraint where conname = 'catalog_units_$c'")
  thay=$(printf '%s' "$def" | grep -o "'[A-Za-z]*'" | tr -d "'" | sort | paste -sd, -)
  if [ "$thay" = "$tap" ]; then khop=$((khop + 1)); else loi+=("tập giá trị sai ở $c: ${thay:-không có} (cần $tap)"); fi
done <<<"$mong"

if ! (cd "$root" && env -u DATABASE_URL npx vitest run -c vitest.db.config.ts tests/db/danh-muc.db.test.ts >/dev/null 2>&1); then
  loi+=("bài tests/db/danh-muc.db.test.ts đỏ")
fi

if [ ${#loi[@]} -gt 0 ]; then
  printf '%s\n' "${loi[@]}" >&2
  exit 1
fi
echo "cot-danh-muc: 4/4 cột không bắt buộc, $khop/3 tập giá trị khớp, vai API đọc 4/4 không ghi 0/4, áp lần hai 0 migration, bài danh mục xanh"
