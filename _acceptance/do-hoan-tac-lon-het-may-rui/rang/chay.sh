#!/usr/bin/env bash
# The grading bench of do-hoan-tac-lon-het-may-rui, one branch per eval of evals.yaml. Run from anywhere:
#   bash _acceptance/do-hoan-tac-lon-het-may-rui/rang/chay.sh <E1…E7>
# Each branch runs the real check on the tree as it is, then every break its eval names on a throwaway copy of HEAD
# (`git worktree add --detach` under .acceptance-runs/, node_modules cloned, removed on every way out). A break counts
# only when its run exits non-zero and prints the pinned message. Database: this lane's Postgres (DB_LANE, DB_PORT),
# lane C when neither is set; one database branch at a time, because E3, E4 and E7 read the clock.
# Exit: 0 when every run gave what its eval expects, 1 otherwise, 2 for a wrong argument.
set -uo pipefail
cd "$(dirname "$0")/../../.."
ROOT=$PWD
export DB_LANE="${DB_LANE:-c}" DB_PORT="${DB_PORT:-5581}" DATABASE_URL= ANTHROPIC_API_KEY= NO_COLOR=1
SLUG=do-hoan-tac-lon-het-may-rui
RANG=_acceptance/$SLUG/rang
HOME_RUNS=.acceptance-runs/$SLUG
KY=_acceptance/nap-tep-ai-siet-bai-canh/rang
UNDO=tests/db/hoan-tac-lan-nhap-lon.db.test.ts
STORE=src/modules/imports/store.ts
MOI=071_chi_muc_can_cho_cua_tin.sql
CHI_MUC='chi muc|public.listing_pending_units|CREATE INDEX listing_pending_units_unit_idx ON public.listing_pending_units USING btree (pending_unit_id)'
# The signed record's bench as main has it since pull request 399, by git hash (decisions.jsonl has the one before).
BAN_KY=67a454dad1e19334132c80f48bdfbb1a82a612d3
SUA=(node "$ROOT/$KY/sua.mjs")
VTDB=(npx vitest run -c vitest.db.config.ts --silent=false "$UNDO" -t)
GIO="undoes 400, 800 and 1,600"
fail=0 OUT=""
hong() { echo "KHÔNG đạt: $*"; fail=1; }

# What the row is compared with: the branch point, or once the row is on main, the main it was merged into.
# -s: without it git prints the merge's patch after its name once the row is on main.
GOP=$(git log -s --first-parent --diff-merges=first-parent --diff-filter=A --format=%H -1 refs/remotes/origin/main -- "db/migrations/$MOI")
if [ -n "$GOP" ]; then AT=$GOP BASE=$(git rev-parse "$GOP^1"); else AT=HEAD BASE=$(git merge-base HEAD refs/remotes/origin/main); fi
[ -n "$BASE" ] || { echo "KHÔNG đạt: không đọc được gốc so sánh từ origin/main"; exit 1; }

COPIES=() DBS=() TMP="" LOCKED=""
clean_up() {
  local x
  for x in "${COPIES[@]+"${COPIES[@]}"}"; do git worktree remove --force "$x" >/dev/null 2>&1; done
  for x in "${DBS[@]+"${DBS[@]}"}"; do pg_cmd postgres "drop database if exists $x with (force)" >/dev/null 2>&1; done
  [ -n "$TMP" ] && rm -r "$TMP"
  [ -n "$LOCKED" ] && rm -r "$HOME_RUNS/db.lock"
  return 0
}
trap clean_up EXIT
trap 'exit 130' INT TERM

new_copy() { # <var> <commit>
  local sha dir="$ROOT/$HOME_RUNS/cay-$$-${#COPIES[@]}"
  mkdir -p "$HOME_RUNS"
  sha=$(git rev-parse --verify -q "$2^{commit}") && git worktree add -q --detach "$dir" "$sha" >/dev/null ||
    { echo "KHÔNG đạt: không dựng được bản sao cây ở $2"; exit 1; }
  COPIES+=("$dir")
  if [ "$(uname)" = Darwin ]; then cp -cR node_modules "$dir/node_modules"; else cp -a --reflink=auto node_modules "$dir/node_modules"; fi ||
    { echo "KHÔNG đạt: không chép được node_modules"; exit 1; }
  printf -v "$1" '%s' "$dir"
}
db_lock() {
  mkdir -p "$HOME_RUNS"
  until mkdir "$HOME_RUNS/db.lock" 2>/dev/null; do
    if [ -f "$HOME_RUNS/db.lock/pid" ] && ! kill -0 "$(cat "$HOME_RUNS/db.lock/pid")" 2>/dev/null; then rm -r "$HOME_RUNS/db.lock"; fi
    sleep 2
  done
  LOCKED=1
  echo $$ >"$HOME_RUNS/db.lock/pid"
  # shellcheck source=db/scripts/psql.sh
  source db/scripts/psql.sh
  echo "Postgres của dãy: DB_LANE=$DB_LANE DB_PORT=$DB_PORT"
}

in_ra() { grep -E "^\[E[0-9]\]| Tests |AssertionError|undo of|ratio [0-9]|undo differs|company B changed|statistics not" <<<"$OUT" | cut -c1-240 | head -40; }
# that <label> <cases> <case pattern>: the cases on the real tree; exit 0 and exactly that many cases passed.
that() {
  local code
  OUT=$("${VTDB[@]}" "$3" 2>&1); code=$?
  in_ra
  if [ $code -eq 0 ] && grep -qE "^ +Tests +$2 passed" <<<"$OUT"; then echo "xanh: $1 ($2 ca)"
  else tail -30 <<<"$OUT"; hong "$1: mã $code, cần đúng $2 ca đạt"; fi
}
# pha <name> <copy> <case pattern> <pinned ERE> <edit command…>: one break; the copy is put back afterwards.
pha() {
  local name=$1 dir=$2 ca=$3 want=$4 code; shift 4
  if ! (cd "$dir" && "$@"); then hong "ca phá không đặt được: $name"; OUT=""
  else
    OUT=$(cd "$dir" && "${VTDB[@]}" "$ca" 2>&1); code=$?
    if [ $code -ne 0 ] && grep -qE -- "$want" <<<"$OUT"; then
      echo "ca phá đỏ đúng lời: $name — $(grep -oE -- "$want.*" <<<"$OUT" | head -1 | cut -c1-200)"
    else in_ra; hong "ca phá $name: mã $code, cần lời «$want»"; fi
  fi
  git -C "$dir" reset -q --hard && git -C "$dir" clean -fdq
}

e1() {
  local C so
  db_lock
  that "E1 sàn có sẵn 400 và 2.000 tin, thống kê trống và vừa làm mới" 1 "reads no pending listing"
  [ "$(grep -cE '^\[E1\] (400|2000) listings already there, (empty|fresh) statistics' <<<"$OUT")" -eq 4 ] || hong "E1: không đủ bốn số đo"
  new_copy C HEAD
  pha "không có chỉ mục của 071" "$C" "reads no pending listing" "undo of 200 units read [0-9]+ rows of listing_pending_units" rm "db/migrations/$MOI"
  so=$(grep -oE '^\[E1\] .* read [0-9]+ rows' <<<"$OUT" | grep -oE '[0-9]+ rows' | cut -d' ' -f1)
  echo "số dòng đọc khi không có chỉ mục: $(tr '\n' ' ' <<<"$so")"
  [ "$(wc -w <<<"$so")" -eq 4 ] && ! awk '$1 < 80000 { bad = 1 } END { exit !bad }' <<<"$so" || hong "E1: chiều đỏ có số dưới 80.000 hay thiếu số"
}

e2() {
  local C NOT_EXISTS=$'\n        and not exists (select from listing_pending_units x where x.pending_unit_id = p.id)'
  [ "$(git hash-object "$KY/hoan-tac-goc.json")" = "$(git rev-parse "$BASE:$KY/hoan-tac-goc.json")" ] || hong "E2: bản chụp hoan-tac-goc.json khác bản trên main"
  db_lock
  that "E2 hai bản chụp, hai công ty, thế giới nới luật hàng" 4 "snapshot:|leaves every row|break world"
  new_copy C HEAD
  pha "bỏ điều kiện «còn tin khác»" "$C" "snapshot: undoes a small" "undo differs: .* retired here, live in the snapshot" "${SUA[@]}" "$STORE" "$NOT_EXISTS" ""
  pha "bỏ điều kiện «đã khớp danh mục»" "$C" "snapshot: undoes a small" "undo differs: .* retired here, live in the snapshot" \
    "${SUA[@]}" "$STORE" $'\n        and (p.unit_key is null or p.project_source in (\'File\', \'Supplemented\'))' ""
}

# The undo as it was before 32ec8d0e7, one statement per unit. The second limit is lifted in this copy only: a slow machine
# would otherwise stop the case at the clock, before it counts the statements.
ma_cu() {
  local one=$'  const r = await c.query(\n    `update company_pending_units p set retired_at = now()\n      where (p.id = any($1::uuid[])\n'
  one+=$'             or p.id::text in (select u ->> \'id\' from import_runs r\n'
  one+=$'                                cross join lateral jsonb_array_elements(r.learned -> \'pendingUnits\') u\n'
  one+=$'                                where r.status = \'undone\'))\n        and p.retired_at is null\n'
  one+=$'        and (p.unit_key is null or p.project_source in (\'File\', \'Supplemented\'))\n'
  "${SUA[@]}" "$UNDO" "const LIMIT_S = 15;" "const LIMIT_S = 3600;" && "${SUA[@]}" "$STORE" \
    "$one" $'  for (const p of l.pendingUnits) {\n    const r = await c.query(\n    `update company_pending_units set retired_at = now()\n      where id::text = $1 and retired_at is null and unit_key is null\n' \
    'x where x.pending_unit_id = p.id)`' 'x where x.pending_unit_id::text = $1)`' \
    $'    [pendingIds],\n  );\n  retired += r.rowCount ?? 0;\n' $'    [p.id],\n  );\n  retired += r.rowCount ?? 0;\n  }\n'
}

e3() {
  local C a b
  db_lock
  that "E3 số câu lệnh của chín lượt" 1 "$GIO"
  grep -E '^\[E7\] statements of one undo: 400 → [1-9]' <<<"$OUT" || hong "E3: không in số câu lệnh"
  new_copy C HEAD
  pha "gỡ từng căn một như trước 32ec8d0e7" "$C" "$GIO" "undo of 1600 sent [0-9]+ statements, undo of 400 sent [0-9]+" ma_cu
  read -r a b < <(grep -oE 'undo of 1600 sent [0-9]+ statements, undo of 400 sent [0-9]+' <<<"$OUT" | head -1 | awk '{ print $5, $NF }')
  [ $((${a:-0} - ${b:-0})) -eq 1200 ] || hong "E3: hai số lệch ${a:-?} - ${b:-?}, cần đúng 1.200"
}

e4() {
  local C lan muc='^const (SIZES|RUNS|LIMIT_S|MAX_RATIO) ='
  [ "$(grep -cE "$muc" "$UNDO")" -eq 4 ] && [ "$(grep -E "$muc" "$UNDO")" = "$(git show "$BASE:$UNDO" | grep -E "$muc")" ] ||
    hong "E4: SIZES, RUNS, LIMIT_S, MAX_RATIO khác main"
  db_lock
  for lan in 1 2 3; do that "E4 lần $lan, cơ sở mới" 1 "$GIO"; done
  new_copy C HEAD
  pha "làm mới thống kê dưới vai API" "$C" "$GIO" "statistics not refreshed" \
    "${SUA[@]}" "$UNDO" 'await o.query("analyze");' 'await o.query("set role quy_hang_app"); await o.query("analyze"); await o.query("reset role");'
  grep -E '"(listings|listing_pending_units|company_pending_units)"' <<<"$OUT" | sort -u | head -3 | grep . || hong "E4: ca phá không gọi tên bảng"
  pha "hạ trần tỉ lệ xuống 1" "$C" "$GIO" "ratio [0-9.]+ over 1" "${SUA[@]}" "$UNDO" "const MAX_RATIO = 6;" "const MAX_RATIO = 1;"
}

# ap <database> <folder>: applies the folder's new migrations; prints what migrate.sh says.
ap() { MIGRATIONS_DIR=$2 bash db/scripts/migrate.sh "$1" 2>&1; }
# chup <database> <file>: the catalogue as it is now; a snapshot that cannot be read ends the branch.
chup() { pg_sql "$1" -f - <"$RANG/danh-muc.sql" | LC_ALL=C sort >"$2" || { hong "E5: không chụp được danh mục hệ thống"; exit 1; }; }
co_so() { DBS+=("$1"); pg_cmd postgres "create database $1" >/dev/null && ap "$1" "$TMP/truoc" | tail -1; }
# khac <before> <after>: every catalogue line 071 added or dropped, but the one index it is for.
khac() { LC_ALL=C comm -3 "$1" "$2" | tr -d '\t' | grep -vxF "$CHI_MUC"; }
e5() {
  local out ten="hoan_tac_071_$$"
  db_lock
  TMP=$(mktemp -d "$ROOT/$HOME_RUNS/e5-XXXXXX")
  mkdir "$TMP/truoc" "$TMP/them" "$TMP/pha"
  cp db/migrations/*.sql "$TMP/truoc/" && rm "$TMP/truoc/$MOI"
  cp db/migrations/*.sql "$TMP/them/" && echo "select 1;" >"$TMP/them/064_gia_den_sau.sql"
  cp db/migrations/*.sql "$TMP/pha/" && echo "grant truncate on company_pending_units to quy_hang_app;" >>"$TMP/pha/$MOI"

  co_so "$ten"; chup "$ten" "$TMP/1"
  [ "$(grep -c '^luat|' "$TMP/1")" -gt 50 ] || hong "E5: bản chụp danh mục hệ thống thiếu luật theo dòng"
  out=$(ap "$ten" db/migrations); echo "$out"
  [ "$out" = "đã áp $MOI"$'\n'"xong — 1 migration mới" ] || hong "E5: lần đầu không áp đúng một mình 071"
  chup "$ten" "$TMP/2"
  grep -qxF "$CHI_MUC" "$TMP/2" && ! grep -qxF "$CHI_MUC" "$TMP/1" || hong "E5: không thấy chỉ mục mới"
  if out=$(khac "$TMP/1" "$TMP/2"); then echo "$out"; hong "E5: 071 đổi thứ khác ngoài chỉ mục"; else echo "071 thêm đúng một chỉ mục; $(wc -l <"$TMP/1" | tr -d ' ') dòng danh mục không đổi"; fi
  [ "$(ap "$ten" db/migrations)" = "xong — 0 migration mới" ] || hong "E5: chạy lần hai vẫn áp"
  [ "$(ap "$ten" "$TMP/them")" = "đã áp 064_gia_den_sau.sql"$'\n'"xong — 1 migration mới" ] && [ "$(ap "$ten" "$TMP/them")" = "xong — 0 migration mới" ] &&
    echo "064 tới sau 071 được áp đúng một lần" || hong "E5: 064 tới sau 071 không được áp đúng một lần"

  co_so "${ten}_pha"; chup "${ten}_pha" "$TMP/3"; ap "${ten}_pha" "$TMP/pha" | tail -1; chup "${ten}_pha" "$TMP/4"
  out=$(khac "$TMP/3" "$TMP/4")
  if [ "$out" = "quyen bang|public.company_pending_units|quy_hang_app|TRUNCATE|false" ]; then echo "ca phá đỏ đúng lời: 071 kèm một câu grant — $out"
  else echo "$out"; hong "E5: ca phá grant không bị gọi tên"; fi

  out=$(bash db/scripts/cach-ly.sh 2>&1) && grep -E '^cach-ly: [0-9]+ ca đạt' <<<"$out" || { grep '^HỎNG' <<<"$out"; hong "E5: bộ kiểm cách ly đỏ"; }
}

do_diff() { node "$ROOT/$RANG/kiem-diff.mjs" --base "$BASE" --root "$1" 2>&1; }
# pha_diff <name> <copy> <pinned text>: the copy is already broken; the check must name it.
pha_diff() {
  local out code
  out=$(do_diff "$2"); code=$?
  if [ $code -ne 0 ] && grep -qF "$3" <<<"$out"; then echo "ca phá đỏ đúng lời: $1 — $(grep -F "$3" <<<"$out")"; else echo "$out"; hong "E6: ca phá $1"; fi
  git -C "$2" reset -q --hard
}
e6() {
  local C
  new_copy C "$AT"
  if [ "$AT" = HEAD ]; then do_diff "$ROOT" || hong "E6: cây thật ngoài phép"; else do_diff "$C" || hong "E6: lần gộp ngoài phép"; fi
  echo "// thêm" >>"$C/$STORE"
  pha_diff "sửa store.ts" "$C" "$STORE: tệp ngoài danh sách"
  "${SUA[@]}" "$C/$UNDO" $'      if (ratio > MAX_RATIO) problems.push(`ratio ${ratio.toFixed(2)} over ${MAX_RATIO}`);\n' "" || hong "E6: không đặt được ca phá"
  pha_diff "bỏ một phép kiểm của bài đo" "$C" "$UNDO: 1 dòng bị bỏ hay sửa"
}

e7() {
  [ "$(git hash-object "$KY/chay.sh")" = "$BAN_KY" ] || hong "E7: bàn chấm của hồ sơ đã ký khác bản trên main"
  db_lock
  bash "$KY/chay.sh" E7 || hong "E7: phép đo của hồ sơ đã ký đỏ"
}

case "${1:-}" in
  E1 | E2 | E3 | E4 | E5 | E6 | E7) "$(tr E e <<<"$1")" ;;
  *) echo "dùng: chay.sh <E1|E2|E3|E4|E5|E6|E7>" >&2; exit 2 ;;
esac
[ $fail -eq 0 ] && echo "$1: đạt" || echo "$1: KHÔNG đạt"
exit $fail
