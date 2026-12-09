#!/usr/bin/env bash
# Apply the migrations that have not run yet, in number order, each file in one transaction together with its
# line in public.schema_migrations. Running it again applies nothing. Same rule as scripts/migrate.mjs of
# onehub-quy-hang (commit 1729b11f), through psql.
#
#   bash db/scripts/migrate.sh <database>
#   MIGRATIONS_DIR — another folder of NNN_*.sql files (tests only).
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=db/scripts/psql.sh
source "$here/psql.sh"

db="${1:?cách dùng: migrate.sh <cơ sở dữ liệu>}"
dir="${MIGRATIONS_DIR:-$here/../migrations}"

pg_cmd "$db" "set client_min_messages = warning; create table if not exists public.schema_migrations (name text primary key, applied_at timestamptz not null default now())" >/dev/null

# A reply cut short under load must not read as «these files are not applied yet»: every read ends with a line
# «#het <count>», a read is whole only when that many names come before it, and a short read is read again.
LAN_DOC_SO=3

doc_so() {
  pg_cmd "$db" "select coalesce(string_agg(name, E'\n' order by name) || E'\n', '') || '#het ' || count(*) from public.schema_migrations"
}

# 0 when the reply in $1 ends with «#het N» and carries exactly N names before it.
doc_tron() {
  local cuoi n co
  cuoi=$(printf '%s\n' "$1" | tail -n 1)
  case "$cuoi" in "#het "*) ;; *) return 1 ;; esac
  n=${cuoi#"#het "}
  [[ "$n" =~ ^[0-9]+$ ]] || return 1
  co=$(printf '%s\n' "$1" | sed '$d' | grep -c . || true)
  [ "$co" -eq "$n" ]
}

done_list=""
lan=0
while :; do
  lan=$((lan + 1))
  tra=$(doc_so) || tra=""
  if doc_tron "$tra"; then
    done_list=$(printf '%s\n' "$tra" | sed '$d')
    break
  fi
  if [ "$lan" -ge "$LAN_DOC_SO" ]; then
    echo "không đọc trọn sổ migration sau $LAN_DOC_SO lần đọc — không áp tệp nào" >&2
    exit 1
  fi
done

applied=0
for path in $(find "$dir" -maxdepth 1 -name '[0-9][0-9][0-9]_*.sql' | sort); do
  file="$(basename "$path")"
  # A match inside bash, with no pipe: `printf | grep -q` under pipefail reads «applied» as «not applied» when grep
  # stops at the match and printf dies of SIGPIPE writing the rest (E8, round 1).
  case $'\n'"$done_list"$'\n' in *$'\n'"$file"$'\n'*) continue ;; esac
  if ! { cat "$path"; printf "\ninsert into public.schema_migrations (name) values ('%s');\n" "$file"; } |
    pg_sql "$db" -1 -f - >/dev/null; then
    echo "lỗi khi áp $file — giao dịch đã huỷ, sổ không ghi tệp này" >&2
    exit 1
  fi
  echo "đã áp $file"
  applied=$((applied + 1))
done
echo "xong — $applied migration mới"
