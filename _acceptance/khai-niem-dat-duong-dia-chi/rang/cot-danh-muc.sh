#!/usr/bin/env bash
# E11 (AC-11) of khai-niem-dat-duong-dia-chi: the lot and road columns of the shared catalog tables, on a lane's Postgres.
#   1. a fresh scratch database, migrations applied twice: the second run applies nothing;
#   2. every column of COT_DANH_MUC (rang/ma-tran.mjs) is there, nullable, of its type;
#   3. each enum column accepts exactly its value set of TAP_GIA_TRI; each numeric column refuses a negative; open_sides
#      refuses 0 and 4 (tried on a copy of the table, so no catalog row is needed);
#   4. the API role quy_hang_app may read every new column and may neither insert nor update it;
#   5. tests/db/danh-muc.db.test.ts passes (its E13: column set = Unit and Building properties).
# Last line on success:
#   `cot-danh-muc: 13/13 cột không bắt buộc; 2/2 tập giá trị khớp; số âm bị từ chối 6/6; open_sides 0 và 4 bị từ chối;
#    vai API đọc 13/13 không ghi 0/13; áp lần hai 0 migration; bài danh mục xanh`
# Every miss is named on stderr and the exit code is 1; 2 when the lane's Postgres is not there.
#
#   DB_LANE (default r) and DB_PORT (default 5565), as `config:executors.script.danh_muc_db_r`.
# It only creates and drops databases named dt4_cot_*.
set -uo pipefail

export DB_LANE="${DB_LANE:-r}" DB_PORT="${DB_PORT:-5565}"
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$(cd "$here/../../.." && pwd)"
# shellcheck source=../../../db/scripts/psql.sh
source "$root/db/scripts/psql.sh"

db="dt4_cot_p$$"
loi=()
trap 'pg_cmd postgres "drop database if exists $db" >/dev/null 2>&1' EXIT
pg_cmd postgres "create database $db" >/dev/null || { echo "cot-danh-muc: không tạo được $db" >&2; exit 2; }

bash "$root/db/scripts/migrate.sh" "$db" >/dev/null 2>&1 || loi+=("áp migration lần đầu đỏ")
lan2=$(bash "$root/db/scripts/migrate.sh" "$db" 2>&1 | tail -n 1)
[ "$lan2" = "xong — 0 migration mới" ] || loi+=("áp lần hai không rỗng: $lan2")

# The matrix, one line per column: «table col type kind arg» (kind: values <set> | min0 | between 1,3 | -).
cot=$(node --input-type=module -e "
  import { COT_DANH_MUC as C, TAP_GIA_TRI as T } from '$here/ma-tran.mjs';
  for (const [t, cols] of Object.entries(C))
    for (const c of cols) {
      const kind = c.values ? 'values ' + c.values : c.min0 ? 'min0 -' : c.between ? 'between ' + c.between.join(',') : '- -';
      console.log([t, c.col, c.type, kind].join(' '));
    }
")
tap=$(node --input-type=module -e "
  import { TAP_GIA_TRI as T } from '$here/ma-tran.mjs';
  for (const [k, v] of Object.entries(T)) console.log(k + '=' + [...v].sort().join(','));
")

# Is the insert of <value> into <table>.<col> refused by the check named <constraint>, on a temp copy of the table without
# its not-nulls? A refusal by any other constraint does not count.
tu_choi() {
  pg_cmd "$db" "do \$\$ declare c text; cn text; begin
    create temp table t_dt4 (like $1 including constraints) on commit drop;
    for c in select column_name from information_schema.columns where table_name = 't_dt4' and is_nullable = 'NO' loop
      execute format('alter table t_dt4 alter column %I drop not null', c);
    end loop;
    begin
      insert into t_dt4 ($2) values ($3);
      raise exception 'khong tu choi';
    exception when check_violation then
      get stacked diagnostics cn = constraint_name;
      if cn <> '$4' then raise exception 'rang buoc khac: %', cn; end if;
    end;
  end \$\$" >/dev/null 2>&1
}

# Is the insert of <value> into <table>.<col> accepted, on the same kind of temp copy?
nhan() {
  pg_cmd "$db" "do \$\$ declare c text; begin
    create temp table t_dt4 (like $1 including constraints) on commit drop;
    for c in select column_name from information_schema.columns where table_name = 't_dt4' and is_nullable = 'NO' loop
      execute format('alter table t_dt4 alter column %I drop not null', c);
    end loop;
    insert into t_dt4 ($2) values ($3);
  end \$\$" >/dev/null 2>&1
}

tong=0 khong_null=0 doc=0 ghi=0 am=0 nhan_dung=0 so_nhan=0
tap_thay="" tap_sai=""
while read -r t c kieu loai arg; do
  [ -n "$t" ] || continue
  tong=$((tong + 1))
  dong=$(pg_cmd "$db" "select is_nullable || ' ' || data_type from information_schema.columns
    where table_schema = 'public' and table_name = '$t' and column_name = '$c'")
  if [ "$dong" = "YES $kieu" ]; then khong_null=$((khong_null + 1)); else loi+=("cột sai: $t.$c (${dong:-không có})"); fi
  quyen=$(pg_cmd "$db" "select has_column_privilege('quy_hang_app', '$t', '$c', 'SELECT')::text || ' ' ||
    has_column_privilege('quy_hang_app', '$t', '$c', 'INSERT')::text || ' ' ||
    has_column_privilege('quy_hang_app', '$t', '$c', 'UPDATE')::text")
  case "$quyen" in
    "true false false") doc=$((doc + 1)) ;;
    true*) doc=$((doc + 1)); ghi=$((ghi + 1)); loi+=("vai API ghi được $t.$c: đọc/thêm/sửa = $quyen") ;;
    *) loi+=("vai API không đọc được $t.$c: $quyen") ;;
  esac
  case "$loai" in
    values)
      def=$(pg_cmd "$db" "select pg_get_constraintdef(oid) from pg_constraint where conname = '${t}_$c'")
      thay=$(printf '%s' "$def" | grep -o "'[A-Za-z ]*'" | tr -d "'" | sort | paste -sd, -)
      can=$(printf '%s\n' "$tap" | sed -n "s/^$arg=//p")
      tap_thay="$tap_thay $arg"
      if [ "$thay" != "$can" ]; then tap_sai="$tap_sai $arg"; loi+=("tập giá trị sai ở $t.$c: ${thay:-không có} (cần $can)"); fi
      ;;
    min0)
      if tu_choi "$t" "$c" "-1" "${t}_$c"; then am=$((am + 1)); else loi+=("số âm không bị từ chối: $t.$c"); fi
      so_nhan=$((so_nhan + 1))
      if nhan "$t" "$c" "0"; then nhan_dung=$((nhan_dung + 1)); else loi+=("0 không được nhận: $t.$c"); fi
      ;;
    between)
      for v in 0 4; do tu_choi "$t" "$c" "$v" "${t}_$c" || loi+=("$c nhận $v: $t.$c"); done
      for v in 1 3; do
        so_nhan=$((so_nhan + 1))
        if nhan "$t" "$c" "$v"; then nhan_dung=$((nhan_dung + 1)); else loi+=("$c không nhận $v: $t.$c"); fi
      done
      ;;
  esac
done <<<"$cot"

khop=0
for k in $(printf '%s\n' $tap_thay | sort -u); do
  case " $tap_sai " in *" $k "*) ;; *) khop=$((khop + 1)) ;; esac
done
so_tap=$(printf '%s\n' "$tap" | grep -c .)
so_am=$(printf '%s\n' "$cot" | grep -c ' min0 ')

if ! (cd "$root" && env -u DATABASE_URL npx vitest run -c vitest.db.config.ts tests/db/danh-muc.db.test.ts >/dev/null 2>&1); then
  loi+=("bài tests/db/danh-muc.db.test.ts đỏ")
fi

if [ ${#loi[@]} -gt 0 ]; then
  printf '%s\n' "${loi[@]}" >&2
  exit 1
fi
echo "cot-danh-muc: $khong_null/$tong cột không bắt buộc; $khop/$so_tap tập giá trị khớp; số âm bị từ chối $am/$so_am; open_sides 0 và 4 bị từ chối; giá trị biên được nhận $nhan_dung/$so_nhan; vai API đọc $doc/$tong không ghi $ghi/$tong; áp lần hai 0 migration; bài danh mục xanh"
