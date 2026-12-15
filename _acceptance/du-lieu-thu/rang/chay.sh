#!/usr/bin/env bash
# Commands of the record du-lieu-thu, one per group of evals.yaml, run from the repository root.
# Usage: bash _acceptance/du-lieu-thu/rang/chay.sh <group>   ·   --list prints the groups.
# Database groups use the lane's Postgres: DB_LANE/DB_PORT, default dlt/5620 (a grading round may set its own).
# No .env value is read here; every address below is a placeholder.
set -euo pipefail
cd "$(dirname "$0")/../../.."
echo "repo root $(pwd)"

NHOM="kho nap cach-ly moi-vao ke-hoach ca-nhan chu-kho mau-cu cach-dung chi-ban-thu huong-dan ma-ngau-nhien"
GUIDE=docs/van-hanh/du-lieu-thu.md
lane() { DB_LANE="${DB_LANE:-dlt}" DB_PORT="${DB_PORT:-5620}" "$@"; }
vdb() { lane npx vitest run -c vitest.db.config.ts tests/db/du-lieu-thu.db.test.ts -t "$1" --reporter=verbose; }
vunit() { npx vitest run tests/du-lieu-thu.test.ts -t "$1" --coverage.enabled=false --reporter=verbose; }
do_() { echo "DO $*" >&2; exit 1; }

# The eight lines a dry run prints, in order.
EXPECTED_COUNTS='  thành viên: 11
  hàng: 90
  liên hệ: 50
  chủ nhà của căn: 60
  cuộc gọi chủ nhà: 6
  link đã gửi: 14
  nhãn riêng: 3
  căn chờ khớp: 3'

case "${1:-}" in
  --list) for g in $NHOM; do echo "$g"; done ;;

  # AC-1: the dry run prints every kind and connects to nothing — first with no database variable at all, then with both
  # variables pointing at a port nobody listens on (a run that connects fails there with ECONNREFUSED). Positive control:
  # the same command without --kho, on a lane database at that port, does try to connect and fails with ECONNREFUSED.
  kho)
    set +e
    ctl="$(env -u MIGRATE_DATABASE_URL -u DATABASE_URL DB_PORT=1 npx tsx db/scripts/nap-du-lieu-thu.ts du_lieu_thu 2>&1)"
    set -e
    printf '%s' "$ctl" | grep -q 'ECONNREFUSED' || do_ "kho: the control run did not try to connect"
    a="$(env -u DATABASE_URL -u MIGRATE_DATABASE_URL -u DU_LIEU_THU_EMAIL make -s du-lieu-thu KHO=1)"
    b="$(MIGRATE_DATABASE_URL=postgres://x:local-only@127.0.0.1:1/nope DATABASE_URL=postgres://x:local-only@127.0.0.1:1/nope \
      DU_LIEU_THU_EMAIL=Chu.Kho@Example.test npx tsx db/scripts/nap-du-lieu-thu.ts --kho)"
    printf '%s\n---\n%s\n' "$a" "$b"
    for out in "$a" "$b"; do
      got="$(printf '%s\n' "$out" | sed -n '2,9p')"
      [ "$got" = "$EXPECTED_COUNTS" ] || do_ "kho: the eight counts differ from the plan"
    done
    printf '%s\n' "$a" | grep -qx '  không có DU_LIEU_THU_EMAIL' || do_ "kho: no line for a missing address"
    printf '%s\n' "$b" | grep -qx '  quản trị sàn thêm: c\*\*\*@example.test' || do_ "kho: the address is not masked"
    if printf '%s\n' "$b" | grep -qi 'chu.kho@'; then do_ "kho: the whole address is printed"; fi
    echo "kho: eight counts twice, address masked, no database"
    ;;

  # AC-2: two loads into a migrated database.
  nap)
    # Read back from the database, not the loader's counters; a locked trial person is refused before any write (round 3).
    out="$(vdb "loads every planned row once|trial person is locked" 2>&1)" || { echo "$out"; do_ "nap: a case failed"; }
    echo "$out"
    echo "$out" | grep -q "Tests  2 passed" || do_ "nap: not both cases ran"
    ;;
  # AC-3 (SP-1): another company untouched; each role reads its rows under row level security.
  # The table owner's connection is watched: it never writes a company table.
  cach-ly)
    out="$(vdb "leaves another company|row level security|never writes a company table|with clause" 2>&1)" ||
      { echo "$out"; do_ "cach-ly: a case failed"; }
    echo "$out"
    echo "$out" | grep -q "Tests  4 passed" || do_ "cach-ly: not all four cases ran"
    ;;
  # AC-5: a member newly invited to each role reads what the guide promises.
  moi-vao)
    # The counts come from the guide's own table, and that table matches the plan kind by kind (round 3).
    out="$(vdb "newly invited to each role" 2>&1)" || { echo "$out"; do_ "moi-vao: the database case failed"; }
    echo "$out"
    echo "$out" | grep -q "Tests  1 passed" || do_ "moi-vao: the database case did not run"
    out="$(vunit "guide's table of counts" 2>&1)" || { echo "$out"; do_ "moi-vao: the guide and the plan disagree"; }
    echo "$out"
    echo "$out" | grep -q "Tests  2 passed" || do_ "moi-vao: not both guide cases ran"
    echo "moi-vao: newly invited members read the guide's numbers, and the guide's numbers are the plan's"
    ;;
  # AC-4: the plan is deterministic, kept to one company, and covers every state, side, outcome and link.
  ke-hoach) vunit "same on every run|another company none|into the one company|every listing state|counts every kind|link codes" ;;
  # AC-5: placeholder names, numbers and addresses only.
  ca-nhan)
    out="$(vunit "placeholder" 2>&1)" || { echo "$out"; do_ "ca-nhan: a case failed"; }
    echo "$out"
    echo "$out" | grep -q "Tests  2 passed" || do_ "ca-nhan: not both cases ran"
    ;;
  # AC-6: the owner's address — the database case, then reading and masking it.
  chu-kho)
    vdb "owner's address"
    vunit "the owner's address"
    ;;
  # AC-7: the dev sample loader after sampleKeepers was split out of tests/db/can-mau.ts.
  mau-cu) lane npx vitest run -c vitest.db.config.ts tests/db/nap-mau-dev.db.test.ts --reporter=verbose ;;

  # AC-8: no mode refuses with the usage line; so does a database name of the wrong shape; an owner's address that is not
  # an address is refused too; so is a run that names both DB and MIGRATE_DATABASE_URL (two places to write), by the
  # script and through make, for du-lieu-thu and tin-rao-doc-lai alike (one rule, db/scripts/dich-ghi.ts). None connects. Positive control: a well-formed run at port 1 does fail with ECONNREFUSED.
  cach-dung)
    set +e
    c="$(env -u MIGRATE_DATABASE_URL -u DATABASE_URL DU_LIEU_THU_EMAIL=khong-phai-dia-chi DB_PORT=1 \
      npx tsx db/scripts/nap-du-lieu-thu.ts du_lieu_thu 2>&1)"
    ec=$?
    ctl="$(env -u MIGRATE_DATABASE_URL -u DATABASE_URL DU_LIEU_THU_EMAIL=chu-kho@example.test DB_PORT=1 \
      npx tsx db/scripts/nap-du-lieu-thu.ts du_lieu_thu 2>&1)"
    a="$(env -u MIGRATE_DATABASE_URL make -s du-lieu-thu 2>&1)"
    ea=$?
    b="$(env -u MIGRATE_DATABASE_URL -u DATABASE_URL DB_PORT=1 npx tsx db/scripts/nap-du-lieu-thu.ts 'Bad-Name;' 2>&1)"
    eb=$?
    two=(MIGRATE_DATABASE_URL=postgres://x:local-only@127.0.0.1:1/nope DATABASE_URL=postgres://y:local-only@127.0.0.1:1/nope DB_PORT=1)
    d="$(env -u DU_LIEU_THU_DU_AN "${two[@]}" npx tsx db/scripts/nap-du-lieu-thu.ts du_lieu_thu 2>&1)"
    ed=$?
    m="$(env -u DU_LIEU_THU_DU_AN "${two[@]}" make -s du-lieu-thu DB=du_lieu_thu 2>&1)"
    em=$?
    r="$(env "${two[@]}" npx tsx --conditions=react-server db/scripts/doc-lai-tep.ts du_lieu_thu 2>&1)"
    er=$?
    t="$(env "${two[@]}" make -s tin-rao-doc-lai DB=du_lieu_thu 2>&1)"
    et=$?
    set -e
    printf '%s\n(exit %s)\n---\n%s\n(exit %s)\n' "$a" "$ea" "$b" "$eb"
    [ "$ea" -ne 0 ] && printf '%s' "$a" | grep -q '^cách dùng: make du-lieu-thu' || do_ "cach-dung: make without a mode"
    [ "$eb" -ne 0 ] && printf '%s' "$b" | grep -q '^nap-du-lieu-thu: cách dùng:' || do_ "cach-dung: a bad database name"
    if printf '%s' "$b" | grep -q 'ECONNREFUSED'; then do_ "cach-dung: a bad name tried to connect"; fi
    printf '%s\n(exit %s)\n' "$c" "$ec"
    [ "$ec" -ne 0 ] && printf '%s' "$c" | grep -q 'DU_LIEU_THU_EMAIL không phải một địa chỉ e-mail' ||
      do_ "cach-dung: a bad owner's address was not refused"
    if printf '%s' "$c" | grep -q 'ECONNREFUSED'; then do_ "cach-dung: a bad owner's address tried to connect"; fi
    printf '%s' "$ctl" | grep -q 'ECONNREFUSED' || do_ "cach-dung: the control run did not try to connect"
    printf '%s\n(exit %s)\n---\n%s\n(exit %s)\n' "$d" "$ed" "$m" "$em"
    printf '%s\n(exit %s)\n---\n%s\n(exit %s)\n' "$r" "$er" "$t" "$et"
    for both in "$ed:$d" "$em:$m" "$er:$r" "$et:$t"; do
      [ "${both%%:*}" -ne 0 ] && printf '%s' "${both#*:}" | grep -q 'từ chối: có cả DB lẫn MIGRATE_DATABASE_URL' ||
        do_ "cach-dung: a run naming both DB and MIGRATE_DATABASE_URL was not refused"
      if printf '%s' "${both#*:}" | grep -q 'ECONNREFUSED'; then do_ "cach-dung: a run naming both tried to connect"; fi
    done
    echo "cach-dung: all four refused before connecting, by script and make; so did tin-rao-doc-lai naming both; the control run connected"
    ;;

  # AC-9: a hosted run on any project but the declared staging one is refused before it connects (no DNS lookup, no
  # ECONNREFUSED); then the guard's unit cases, which accept both strings on the staging project.
  chi-ban-thu)
    set +e
    out="$(MIGRATE_DATABASE_URL='postgres://postgres.bbbbbbbbbbbbbbbbbbbb:local-only@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres' \
      DATABASE_URL='postgres://quy_hang_login.bbbbbbbbbbbbbbbbbbbb:local-only@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres' \
      DU_LIEU_THU_DU_AN=aaaaaaaaaaaaaaaaaaaa npx tsx db/scripts/nap-du-lieu-thu.ts 2>&1)"
    e=$?
    set -e
    printf '%s\n(exit %s)\n' "$out" "$e"
    [ "$e" -ne 0 ] && printf '%s' "$out" | grep -q 'từ chối: chuỗi nối không thuộc dự án bản thử' ||
      do_ "chi-ban-thu: another project was not refused"
    if printf '%s' "$out" | grep -qE 'ECONNREFUSED|ENOTFOUND|getaddrinfo|timeout'; then
      do_ "chi-ban-thu: the refused run tried to connect"
    fi
    vunit "a hosted run"
    echo "chi-ban-thu: another project refused before connecting"
    ;;

  # AC-10: fifteen feature sections, each with role, screen, what to try and what to expect; the three waiting parts name
  # their pull request; the sign-in section is the owner's choice.
  huong-dan)
    report="$(awk '
      /^### [0-9]+\. /{ if (s != "") print s "\t" v "\t" m "\t" t "\t" k; s = $0; v = m = t = k = 0; next }
      /^## Khi đỏ/{ if (s != "") print s "\t" v "\t" m "\t" t "\t" k; s = ""; next }
      /^- \*\*Vai/{ v++ } /^- \*\*Màn/{ m++ } /^- \*\*Thử/{ t++ } /^- \*\*Kỳ vọng/{ k++ }' "$GUIDE")"
    printf '%s\n' "$report"
    [ "$(printf '%s\n' "$report" | grep -c .)" = 15 ] || do_ "huong-dan: not fifteen feature sections"
    missing="$(printf '%s\n' "$report" | awk -F'\t' '$2 < 1 || $3 < 1 || $4 < 1 || $5 < 1 { print $1 }')"
    [ -z "$missing" ] || do_ "huong-dan: a section lacks role, screen, try or expect: $missing"
    sec() { awk -v h="$1" 'index($0, h) == 1 { on = 1; print; next } /^##/ { on = 0 } on' "$GUIDE"; }
    # 14b (#306) and 18a (#315) are on main: their sections name the real screen and wait for nothing; 18b still waits.
    if sec '### 7. ' | grep -q 'chờ PR'; then do_ "huong-dan: 14b still waits for a PR that is merged"; fi
    if sec '### 13. ' | grep -q 'chờ PR'; then do_ "huong-dan: 18a still waits for a PR that is merged"; fi
    sec '### 7. ' | grep -q '«So giá»' || do_ "huong-dan: 14b does not name the So giá tab"
    sec '### 13. ' | grep -q 'Trưởng nhóm bàn giao' || do_ "huong-dan: 18a does not give the handover to the team lead"
    sec '### 13. ' | grep -q 'mở khoá «\[Tên\] Đầu chủ thử»' || do_ "huong-dan: 18a does not unlock before a load again"
    sec '### 14. ' | grep -q 'chờ PR #316' || do_ "huong-dan: 18b does not name #316"
    login="$(sec '## Đăng nhập từng vai')"
    printf '%s' "$login" | grep -q 'Quản trị sàn' || do_ "huong-dan: the sign-in section has no company admin"
    printf '%s' "$login" | grep -q 'Thành viên' || do_ "huong-dan: the sign-in section does not invite through Thành viên"
    printf '%s' "$login" | grep -q 'ten+dau-chu@' || do_ "huong-dan: the sign-in section has no + address"
    if grep -qi 'LOGIN_CODE_OUTBOX\|chọn vai\|mã cố định' "$GUIDE"; then do_ "huong-dan: a sign-in bypass is described"; fi
    echo "huong-dan: fifteen sections whole, 14b and 18a on their real screens, 18b waits for #316, sign-in as chosen"
    ;;

  # AC-11: every link code of the trial company is random, never worked out from an id (rule code-is-random), and the
  # count line proves the case ran: a name filter that matches nothing would pass with zero cases.
  ma-ngau-nhien)
    out="$(vunit "link code random" 2>&1)" || { echo "$out"; do_ "ma-ngau-nhien: the random-code case failed"; }
    echo "$out" | grep -q "Tests  1 passed" || { echo "$out"; do_ "ma-ngau-nhien: the random-code case did not run"; }
    echo "ma-ngau-nhien: every link code random"
    ;;

  *)
    echo "nhóm không có: ${1:-}" >&2
    exit 2
    ;;
esac
