#!/usr/bin/env bash
# Company isolation suite (SP-1, hồ sơ cach-ly-moi-san). Runs on this lane's Postgres container, never on real data:
#   1. a fresh scratch database, migrations applied twice (the second run applies nothing);
#   2. db/tests/cach-ly.sql — 71 cases under the API role, using the door's own statements;
#   3. thirteen break cases (seventy-three break files), each file on its own scratch database: the suite must go red with the
#      pinned messages;
#   4. the app's login role (row 7c): db/tests/vai-dang-nhap.sql on the clean database in a rolled-back transaction;
#      db/tests/vai-dang-nhap-phien.sql on a connection logged in AS quy_hang_login; seven break files, each in one
#      rolled-back transaction with the catalog case (roles belong to the whole cluster, so a break is never committed),
#      then the catalog case once more — a trace left on the cluster fails it.
# Every case prints `ok <case>` exactly once; the last line is
# `cach-ly: 89 ca đạt, vai quy_hang_app, nối bằng quy_hang_login`.
# Missing, repeated or failing cases are named and the exit code is not 0.
#
#   DB_LANE=n bash db/scripts/cach-ly.sh       (see db/scripts/psql.sh for DB_LANE and PSQL)
#   TESTS_DIR — another copy of db/tests (tests of this runner only, tests/db/cach-ly.db.test.ts).
#   CACH_LY_NHAN — a tag ([a-z0-9]+) put in every scratch database name, so two runs on one lane at the same time
#   (a grading round runs its commands in parallel) never drop each other's databases.
#
# It only creates and drops databases named cach_ly_*.
set -uo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=db/scripts/psql.sh
source "$here/psql.sh"
tests="${TESTS_DIR:-$here/../tests}"
migrations="${MIGRATIONS_DIR:-$here/../migrations}"
# Every run has its own label, so two runs on one lane never share a scratch database: CACH_LY_NHAN when set, else
# p<pid of this run>.
nhan="${CACH_LY_NHAN:-p$$}"
case "$nhan" in *[!a-z0-9]*) echo "từ chối: CACH_LY_NHAN chỉ gồm chữ thường và số, không phải $nhan" >&2; exit 2 ;; esac
lanh="cach_ly_${nhan}_lanh"

CA_SQL=(
  doi-chung-vai-chu-thay-du
  chua-dat-san-khong-thay-gi
  san-rong-khong-thay-gi
  ket-noi-da-dung-khong-thay-gi
  a-chi-thay-chinh-minh
  a-thay-thoa-thuan-cua-minh-va-hop-tac
  a-khong-them-dong-ten-b
  a-khong-sua-dong-cua-b
  a-khong-chuyen-dong-sang-b
  vai-api-khong-tao-sua-san
  vai-api-khong-xoa-thoa-thuan
  moi-bang-cong-ty-ep-luat-theo-dong
  luat-doc-ghi-theo-san
  vai-api-khong-so-huu-khong-vuot
  a-ghi-duoc-dong-cua-minh
  vai-api-khong-quyen-nguy-hiem
  vai-api-chi-cham-bang-co-luat
  dang-xem-khong-vuot-luat
  ham-dac-quyen-trong-danh-sach
  dang-xem-ghi-khong-vuot-luat
  lop-rieng-theo-san
  du-an-cho-theo-san
  vung-lam-viec-theo-san
  thue-phi-theo-san
  can-chao-theo-san
  nhap-excel-theo-san
  nhap-excel-can-cho-theo-san
  nhap-excel-moi-noi-cua-minh
  gia-tri-rieng-theo-san
  gia-tri-rieng-cung-san
  chu-nha-theo-san
  lien-he-theo-san
  dau-mo-so-theo-san
  gan-tu-can-cho-theo-san
  anh-can-theo-san
  anh-noi-bo-theo-vai
  lien-he-dau-mo-so-theo-san
  lien-he-vong-doi
  muc-thue-phi
  lich-su-theo-san
  gui-link-cach-ly
  dau-mo-so-hom-nay
  cuoc-goi-theo-san
  ghi-cuoc-goi-Talked
  ghi-cuoc-goi-OwnerPaused
  ghi-cuoc-goi-DetailsCompleted
  ghi-cuoc-goi-DepositFell
  ghi-cuoc-goi-OwnerResumed
  ghi-cuoc-goi-StillPaused
  ghi-cuoc-goi-OwnerChangedMind
  ghi-cuoc-goi-WantsToRelist
  gia-day-theo-san
  ban-giao-theo-san
  khoa-mat-moi-vai
  lien-he-da-xoa
  can-da-xoa
  lien-he-da-go
  dau-xoa-khi-them
  lien-he-da-go-moi
  so-do-toc-do-theo-san
  luot-goi-ai-theo-san
  go-thanh-vien-theo-san
  zalo-theo-san
  hop-thu-theo-san
  the-can-tin-theo-san
  quan-he-zalo-theo-san
  giao-cuoc-theo-san
  tin-hoi-can-theo-san
  phia-dong-theo-san
  goi-y-tra-loi-theo-san
  the-gui-khach-theo-san
)
CA_LENH=(
  ap-hai-lan
  pha-thu-bo-ep-luat
  pha-thu-luat-them-khong-kiem
  pha-thu-luat-doc-mo
  pha-thu-bang-moi-luat-mo
  pha-thu-ghi-bi-chan
  pha-thu-quyen-nguy-hiem
  pha-thu-bang-khong-luat
  pha-thu-dang-xem-vuot
  pha-thu-ham-dac-quyen
  pha-thu-dang-xem-chi-ghi
  pha-thu-gia-tri-rieng-long
  pha-thu-lich-su-chi-them
  pha-thu-lien-he-da-go-moi
)
CA_DANG_NHAP=(
  vai-dang-nhap-khong-ve-chu
  dang-nhap-khong-ve-vai-chu
  dang-nhap-qua-cua-doc-duoc
  pha-thu-vai-dang-nhap
)
# Break files of the login role (db/tests/pha-thu/<file>.sql) → the line its red run must contain.
VAI_DANG_NHAP_PHA=(cap-vai-chu cap-vai-danh-tinh cap-ke-thua so-huu-bang vuot-luat quyen-thang quyen-ham-thang)
vai_dang_nhap_ghim() {
  case "$1" in
    cap-vai-chu) printf '%s\n' "HỎNG vai-dang-nhap-khong-ve-chu: quy_hang_login về được vai chủ postgres" ;;
    cap-vai-danh-tinh)
      printf '%s\n' "HỎNG vai-dang-nhap-khong-ve-chu: quy_hang_login vượt được luật theo dòng qua quy_hang_identity" ;;
    cap-ke-thua) printf '%s\n' "HỎNG vai-dang-nhap-khong-ve-chu: quy_hang_login kế thừa quyền của quy_hang_app" ;;
    so-huu-bang) printf '%s\n' "HỎNG vai-dang-nhap-khong-ve-chu: quy_hang_login sở hữu public.agreements" ;;
    vuot-luat) printf '%s\n' "HỎNG vai-dang-nhap-khong-ve-chu: quy_hang_login vượt được luật theo dòng" ;;
    quyen-thang)
      printf '%s\n' "HỎNG vai-dang-nhap-khong-ve-chu: quy_hang_login có quyền thẳng trên public.agreements SELECT" ;;
    quyen-ham-thang)
      printf '%s\n' "HỎNG vai-dang-nhap-khong-ve-chu: quy_hang_login chạy được hàm public.ham_chu_mau mà quy_hang_app không chạy được" ;;
  esac
}
# Break case → its break files (db/tests/pha-thu/<file>.sql), each on its own scratch database.
pha_thu_tep() {
  case "$1" in
    bo-ep-luat) printf '%s\n' bo-ep-luat goc-nhin-bo-ep-luat lop-rieng-khong-ep thue-phi-khong-ep can-chao-khong-ep \
      anh-can-khong-ep muc-thue-phi-bo-ep-rls lich-su-khong-ep-rls gui-link-khong-ep luot-goi-ai-khong-ep du-an-cho-khong-ep \
      zalo-khong-ep hop-thu-khong-ep hop-thu-tin-khong-ep hop-thu-viec-khong-ep \
      quan-he-zalo-khong-ep nguon-so-khong-ep lan-tim-khong-ep dang-mo-khong-ep \
      phia-dong-khong-ep viec-khach-mua-khong-ep the-can-khong-ep anh-tu-tin-khong-ep \
      goi-y-khong-ep goi-y-da-ghi-khong-ep goi-y-bo-qua-khong-ep goi-y-luot-khong-ep goi-y-cong-tac-khong-ep ;;
    luat-them-khong-kiem)
      printf '%s\n' luat-them-khong-kiem luat-them-khong-kiem-doi-tac luat-ghi-for-all-doi-tac luat-xoa-doi-tac \
        nhap-excel-xoa-mo nhap-excel-can-cho-cheo-san nhap-excel-moi-noi-mo \
        gan-can-danh-muc-luat-cu gan-can-cho-luat-cu ;;
    luat-doc-mo)
      printf '%s\n' luat-doc-mo luat-doc-mo-hoac-true luat-doc-mo-khac-san ma-rieng-doc-mo \
        chu-nha-khong-cua-minh lien-he-khong-dieu-kien-san lien-he-dau-mo-so-khong-dieu-kien-san \
        nhat-ky-khong-dieu-kien-san can-chao-khong-dieu-kien-san luot-goi-ai-doc-mo quan-he-zalo-doc-mo giao-cuoc-khac-san tin-hoi-can-khac-san \
        the-can-doc-mo goi-y-doc-mo ;;
    bang-moi-luat-mo) printf '%s\n' bang-moi-luat-mo ;;
    ghi-bi-chan) printf '%s\n' ghi-bi-chan ;;
    quyen-nguy-hiem) printf '%s\n' cap-xoa-sach cap-trigger-public ;;
    bang-khong-luat) printf '%s\n' bang-schema-khac bang-public-khong-cot-san danh-muc-ghi-duoc danh-muc-khong-khai ;;
    dang-xem-vuot) printf '%s\n' dang-xem-thuong dang-xem-vat-chat ;;
    ham-dac-quyen) printf '%s\n' ham-dac-quyen-public ham-trigger-dac-quyen ;;
    dang-xem-chi-ghi) printf '%s\n' dang-xem-chi-xoa dang-xem-chi-sua-cot dang-xem-chi-them-schema-khac ;;
    gia-tri-rieng-long) printf '%s\n' gia-tri-rieng-khong-nguon gia-tri-rieng-gan-mo gia-tri-rieng-sua-mo ;;
    lich-su-chi-them) printf '%s\n' lich-su-cap-update ;;
    lien-he-da-go-moi) printf '%s\n' lien-he-da-go-moi-khong-dieu-kien-san ;;
  esac
}
# Break file → the lines its red run must contain.
pha_thu_ghim() {
  case "$1" in
    bo-ep-luat) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: agreements" ;;
    goc-nhin-bo-ep-luat) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: saved_view" ;;
    lop-rieng-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: company_fields" ;;
    thue-phi-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: company_fee_items" ;;
    can-chao-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: listings" ;;
    anh-can-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: listing_photos" ;;
    lich-su-khong-ep-rls) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: listing_events" ;;
    muc-thue-phi-bo-ep-rls)
      printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: company_fee_schedule_versions" "HỎNG muc-thue-phi" ;;
    gui-link-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: share_link" ;;
    luot-goi-ai-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: import_ai_call_days" ;;
    du-an-cho-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: company_pending_subdivisions" ;;
    zalo-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: messaging_channels" ;;
    hop-thu-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: conversations" ;;
    hop-thu-tin-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: conversation_entries" ;;
    hop-thu-viec-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: messaging_tasks" ;;
    quan-he-zalo-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: messaging_relations" ;;
    nguon-so-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: contact_numbers" ;;
    lan-tim-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: number_lookups" ;;
    dang-mo-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: conversation_viewers" ;;
    the-can-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: conversation_cards" ;;
    anh-tu-tin-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: conversation_photos" ;;
    the-can-doc-mo) printf '%s\n' "HỎNG luat-doc-ghi-theo-san: conversation_cards — luật conversation_cards_read" ;;
    giao-cuoc-khac-san) printf '%s\n' "HỎNG giao-cuoc-theo-san: assignee of another company" ;;
    tin-hoi-can-khac-san) printf '%s\n' "HỎNG tin-hoi-can-theo-san: unit of another company" ;;
    phia-dong-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: conversation_sides" ;;
    viec-khach-mua-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: messaging_buyer_tasks" ;;
    goi-y-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: owner_reply_suggestions" ;;
    goi-y-da-ghi-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: owner_reply_records" ;;
    goi-y-bo-qua-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: owner_reply_dismissals" ;;
    goi-y-luot-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: owner_reply_call_days" ;;
    goi-y-cong-tac-khong-ep) printf '%s\n' "HỎNG moi-bang-cong-ty-ep-luat-theo-dong: owner_reply_switches" ;;
    luat-them-khong-kiem) printf '%s\n' "HỎNG a-khong-them-dong-ten-b" "HỎNG luat-doc-ghi-theo-san: agreements" ;;
    luat-them-khong-kiem-doi-tac) printf '%s\n' "HỎNG luat-doc-ghi-theo-san: agreements" ;;
    luat-ghi-for-all-doi-tac) printf '%s\n' "HỎNG luat-doc-ghi-theo-san: bang_doi_tac_mau" ;;
    luat-xoa-doi-tac) printf '%s\n' "HỎNG luat-doc-ghi-theo-san: agreements" ;;
    nhap-excel-xoa-mo) printf '%s\n' "HỎNG nhap-excel-theo-san" "HỎNG luat-doc-ghi-theo-san: listings" ;;
    nhap-excel-can-cho-cheo-san) printf '%s\n' "HỎNG nhap-excel-can-cho-theo-san: câu chạy được" ;;
    nhap-excel-moi-noi-mo) printf '%s\n' "HỎNG nhap-excel-moi-noi-cua-minh: câu chạy được" ;;
    gan-can-danh-muc-luat-cu)
      printf '%s\n' "HỎNG luat-doc-ghi-theo-san: listing_units — luật listing_units_insert_by_permission kiểm không đúng dạng cho phép" ;;
    gan-can-cho-luat-cu)
      printf '%s\n' "HỎNG luat-doc-ghi-theo-san: listing_pending_units — luật listing_pending_units_insert_by_permission kiểm không đúng dạng cho phép" ;;
    luat-doc-mo | luat-doc-mo-hoac-true)
      printf '%s\n' "HỎNG chua-dat-san-khong-thay-gi: agreements" "HỎNG luat-doc-ghi-theo-san: agreements" ;;
    luat-doc-mo-khac-san) printf '%s\n' "HỎNG luat-doc-ghi-theo-san: agreements" ;;
    nhat-ky-khong-dieu-kien-san) printf '%s\n' "HỎNG luat-doc-ghi-theo-san: admin_events" ;;
    ma-rieng-doc-mo)
      printf '%s\n' "HỎNG luat-doc-ghi-theo-san: company_catalog_aliases — luật ma_rieng_doc_mo không đúng dạng cho phép: true" ;;
    bang-moi-luat-mo) printf '%s\n' "HỎNG luat-doc-ghi-theo-san: bang_mau_cach_ly" ;;
    ghi-bi-chan) printf '%s\n' "HỎNG a-ghi-duoc-dong-cua-minh" ;;
    cap-xoa-sach) printf '%s\n' "HỎNG vai-api-khong-quyen-nguy-hiem: public.agreements TRUNCATE" ;;
    cap-trigger-public) printf '%s\n' "HỎNG vai-api-khong-quyen-nguy-hiem: public.companies TRIGGER" ;;
    bang-schema-khac) printf '%s\n' "HỎNG vai-api-chi-cham-bang-co-luat: kho_ngoai.listings_mau" ;;
    bang-public-khong-cot-san) printf '%s\n' "HỎNG vai-api-chi-cham-bang-co-luat: public.bang_tra_cuu_mau" ;;
    danh-muc-ghi-duoc)
      printf '%s\n' "HỎNG vai-api-chi-cham-bang-co-luat: public.catalog_units — vai ghi được danh mục chung" ;;
    danh-muc-khong-khai)
      printf '%s\n' "HỎNG vai-api-chi-cham-bang-co-luat: public.catalog_khong_khai — bảng không có company_id mà vai chạm được, không phải danh mục chung đã khai" ;;
    dang-xem-thuong) printf '%s\n' "HỎNG dang-xem-khong-vuot-luat: public.agreements_tat_ca" ;;
    dang-xem-vat-chat) printf '%s\n' "HỎNG dang-xem-khong-vuot-luat: public.agreements_dem" ;;
    ham-dac-quyen-public) printf '%s\n' "HỎNG ham-dac-quyen-trong-danh-sach: public.dem_moi_thoa_thuan" ;;
    ham-trigger-dac-quyen) printf '%s\n' "HỎNG ham-dac-quyen-trong-danh-sach: public.ghi_vet_thoa_thuan" ;;
    dang-xem-chi-xoa) printf '%s\n' "HỎNG dang-xem-ghi-khong-vuot-luat: public.agreements_xoa DELETE" ;;
    dang-xem-chi-sua-cot) printf '%s\n' "HỎNG dang-xem-ghi-khong-vuot-luat: public.agreements_sua_ben UPDATE" ;;
    dang-xem-chi-them-schema-khac) printf '%s\n' "HỎNG dang-xem-ghi-khong-vuot-luat: kho_xem.agreements_them INSERT" ;;
    gia-tri-rieng-khong-nguon) printf '%s\n' "HỎNG gia-tri-rieng-theo-san: câu chạy được" ;;
    gia-tri-rieng-gan-mo) printf '%s\n' "HỎNG gia-tri-rieng-theo-san: sàn B gắn được" ;;
    gia-tri-rieng-sua-mo) printf '%s\n' "HỎNG gia-tri-rieng-cung-san: quản trị sàn sửa được" ;;
    chu-nha-khong-cua-minh) printf '%s\n' "HỎNG chu-nha-theo-san: Q đọc được chủ nhà căn P giữ" ;;
    lien-he-khong-dieu-kien-san)
      printf '%s\n' "HỎNG luat-doc-ghi-theo-san: contacts — luật contacts_read không đúng dạng cho phép: true" ;;
    can-chao-khong-dieu-kien-san)
      printf '%s\n' "HỎNG luat-doc-ghi-theo-san: listings — luật listings_read không đúng dạng cho phép: true" ;;
    luot-goi-ai-doc-mo)
      printf '%s\n' "HỎNG luat-doc-ghi-theo-san: import_ai_call_days — luật import_ai_call_days_read không đúng dạng cho phép: true" \
        "HỎNG luot-goi-ai-theo-san: đầu chủ A đọc 2 dòng" ;;
    quan-he-zalo-doc-mo)
      printf '%s\n' "HỎNG luat-doc-ghi-theo-san: messaging_relations — luật messaging_relations_read không đúng dạng cho phép: true" ;;
    goi-y-doc-mo)
      printf '%s\n' "HỎNG luat-doc-ghi-theo-san: owner_reply_suggestions — luật owner_reply_suggestions_read không đúng dạng cho phép: true" ;;
    lich-su-cap-update) printf '%s\n' "HỎNG lich-su-theo-san: câu chạy được" ;;
    lien-he-dau-mo-so-khong-dieu-kien-san)
      printf '%s\n' "HỎNG luat-doc-ghi-theo-san: contact_phone_reveals — luật contact_phone_reveals_read không đúng dạng cho phép: true" ;;
    lien-he-da-go-moi-khong-dieu-kien-san) printf '%s\n' "HỎNG lien-he-da-go-moi" ;;
  esac
}

created=()
cleanup() {
  local db
  for db in "${created[@]+"${created[@]}"}"; do
    pg_cmd postgres "drop database if exists $db with (force)" >/dev/null 2>&1 || true
  done
}
trap cleanup EXIT
# A stopped run still drops its own scratch databases: exit through the EXIT trap on TERM and INT.
trap 'exit 143' TERM
trap 'exit 130' INT

# Postgres cuts a name at 63 bytes; two names cut to the same prefix would be one database.
TEN_TOI_DA=63

# fresh_db <db> [<template>]: an empty scratch database, or a clone of <template>. Postgres refuses to clone a database
# that has a session; its own message then reaches the output and the run stops, it never falls back to another way.
fresh_db() {
  case "$1" in cach_ly_*) ;; *) echo "từ chối: chỉ tạo cơ sở nháp cach_ly_*, không phải $1" >&2; exit 2 ;; esac
  if [ "${#1}" -gt "$TEN_TOI_DA" ]; then
    echo "từ chối: tên cơ sở nháp quá $TEN_TOI_DA ký tự: $1" >&2
    exit 2
  fi
  # A run that was killed may have left this scratch database behind. Drop it only when no session uses it: a
  # session on it belongs to another run, and cutting it would fail that run.
  if [ "$(pg_cmd postgres "select 1 from pg_database where datname = '$1'")" = "1" ]; then
    local n
    n=$(pg_cmd postgres "select count(*) from pg_stat_activity where datname = '$1'") || n=""
    if ! [[ "$n" =~ ^[0-9]+$ ]]; then
      echo "từ chối: không đọc được số phiên trên cơ sở nháp $1" >&2
      exit 2
    fi
    if [ "$n" -gt 0 ]; then
      echo "từ chối: cơ sở nháp $1 đang có $n phiên khác nối" >&2
      exit 2
    fi
    pg_cmd postgres "drop database $1" >/dev/null || exit 2
  fi
  # Recorded before it exists, so a run stopped during create still drops it on exit. A create that failed made
  # nothing of ours: take the name off the list so cleanup never drops a database of that name it did not make.
  created+=("$1")
  if ! pg_cmd postgres "create database $1${2:+ template $2}" >/dev/null; then
    created=("${created[@]:0:${#created[@]}-1}")
    exit 2
  fi
}

# Run cach-ly.sql on one database. Prints its ok/HỎNG lines; returns 0 only when every SQL case printed ok exactly
# once, no case failed and no unknown case appeared.
chay_bo_kiem() {
  local db="$1" lines rc=0 ca n khai
  lines=$(pg_psql -d "$db" -X -q -o /dev/null <"$tests/cach-ly.sql" 2>&1 |
    sed -nE 's/^.*(NOTICE|ERROR):  ((ok|HỎNG) .*)$/\2/p')
  [ -n "$lines" ] && printf '%s\n' "$lines"
  if grep -q '^HỎNG ' <<<"$lines"; then rc=1; fi
  for ca in "${CA_SQL[@]}"; do
    n=$(grep -cE "^ok $ca( |$)" <<<"$lines" || true)
    if [ "$n" -ne 1 ]; then
      echo "HỎNG $ca: in ok $n lần, cần đúng 1"
      rc=1
    fi
  done
  # A match inside bash, with no pipe: `printf | grep -q` under pipefail reads a listed case as unlisted when grep
  # stops at the match and printf dies of SIGPIPE writing the rest (same as db/scripts/migrate.sh).
  khai=$'\n'"$(printf '%s\n' "${CA_SQL[@]}")"$'\n'
  while read -r ca; do
    [ -z "$ca" ] && continue
    case "$khai" in
      *$'\n'"$ca"$'\n'*) ;;
      *)
        echo "HỎNG $ca: ca không có trong danh sách"
        rc=1
        ;;
    esac
  done < <(grep '^ok ' <<<"$lines" | awk '{print $2}')
  return $rc
}

# --- The template and what guards it (row cach-ly-khong-do-oan). ---

# The kinds of object ke_vat lists; each is the first field of its lines.
LOAI_VAT=(luoc-do bang cot chinh-sach ham rang-buoc trigger chi-muc kieu quyen-mac-dinh phan-mo-rong so-migration dong-nap)

# ke_vat <db>: one line per object, `<kind>\t<name>\t<md5 of what it is>`, sorted. Every schema except pg_* and
# information_schema. Privileges are compared by effect (a missing list is its built-in default, the grantor is left
# out): `revoke … from anon` on a cluster that has that role writes a list equal to the default. Owners, roles and
# schemas go by name, never by oid. Seeded rows are compared without times and random ids.
ke_vat() {
  pg_sql "$1" -A -t <<'SQL' | LC_ALL=C sort | awk '{ print } END { exit NR == 0 }'
with ns as (
  select oid, nspname::text as ten, nspowner, nspacl
  from pg_namespace where nspname !~ '^pg_' and nspname <> 'information_schema'
), rel as (
  select c.*, ns.ten || '.' || c.relname as ten from pg_class c join ns on ns.oid = c.relnamespace
), typ as (
  select t.*, ns.ten || '.' || t.typname as ten
  from pg_type t join ns on ns.oid = t.typnamespace
  where not exists (select from pg_type e where e.typarray = t.oid)
    and (t.typtype <> 'c' or exists (select from pg_class c where c.oid = t.typrelid and c.relkind = 'c'))
), acl(loai, id, cot, ds) as (
  select 'n', oid, 0, coalesce(nspacl, acldefault('n', nspowner)) from ns
  union all
  select 'r', oid, 0, coalesce(relacl, acldefault((case relkind when 'S' then 's' else 'r' end)::"char", relowner))
  from rel where relkind in ('r', 'p', 'v', 'm', 'f', 'S')
  union all
  select 'c', a.attrelid, a.attnum, a.attacl
  from pg_attribute a join rel on rel.oid = a.attrelid where a.attacl is not null and not a.attisdropped
  union all
  select 'f', p.oid, 0, coalesce(p.proacl, acldefault('f', p.proowner)) from pg_proc p join ns on ns.oid = p.pronamespace
  union all
  select 'T', oid, 0, coalesce(typacl, acldefault('T', typowner)) from typ
  union all
  select 'd', oid, 0, defaclacl from pg_default_acl
), quyen as (
  select loai, id, cot, string_agg(vai || ' ' || privilege_type || ' ' || cap_lai, ', ' order by vai, privilege_type) as ds
  from (
    select loai, id, cot, privilege_type, bool_or(is_grantable) as cap_lai,
      case when grantee = 0 then 'PUBLIC' else pg_get_userbyid(grantee)::text end as vai
    from acl, aclexplode(ds) group by loai, id, cot, privilege_type, grantee
  ) q group by loai, id, cot
), vat(loai, ten, la) as (
  select 'luoc-do', ns.ten, jsonb_build_array(pg_get_userbyid(ns.nspowner), q.ds)
  from ns left join quyen q on q.loai = 'n' and q.id = ns.oid
  union all
  select 'bang', r.ten, jsonb_build_array(r.relkind, r.relpersistence, pg_get_userbyid(r.relowner), r.relrowsecurity,
    r.relforcerowsecurity, r.relreplident, (select array_agg(o order by o) from unnest(r.reloptions) o),
    case when r.relkind in ('v', 'm') then pg_get_viewdef(r.oid) end,
    (select to_jsonb(s) - 'seqrelid' from pg_sequence s where s.seqrelid = r.oid), q.ds)
  from rel r left join quyen q on q.loai = 'r' and q.id = r.oid
  where r.relkind in ('r', 'p', 'v', 'm', 'f', 'S')
  union all
  select 'cot', r.ten || '.' || a.attname, jsonb_build_array(a.attnum, format_type(a.atttypid, a.atttypmod), a.attnotnull,
    a.attidentity, a.attgenerated, (select collname from pg_collation where oid = a.attcollation),
    pg_get_expr(d.adbin, d.adrelid), q.ds)
  from rel r join pg_attribute a on a.attrelid = r.oid and a.attnum > 0 and not a.attisdropped
  left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
  left join quyen q on q.loai = 'c' and q.id = a.attrelid and q.cot = a.attnum
  where r.relkind in ('r', 'p', 'v', 'm', 'f', 'c')
  union all
  select 'chinh-sach', r.ten || '.' || p.polname, jsonb_build_array(p.polcmd, p.polpermissive,
    (select array_agg(v order by v) from (
      select case when x = 0 then 'PUBLIC' else pg_get_userbyid(x)::text end as v from unnest(p.polroles) x) vai),
    pg_get_expr(p.polqual, p.polrelid), pg_get_expr(p.polwithcheck, p.polrelid))
  from pg_policy p join rel r on r.oid = p.polrelid
  union all
  select 'ham', ns.ten || '.' || p.proname || '(' || oidvectortypes(p.proargtypes) || ')',
    jsonb_build_array(pg_get_userbyid(p.proowner), q.ds, p.prokind, p.prosecdef, p.proleakproof, p.proisstrict,
      p.provolatile, p.proparallel, (select lanname from pg_language where oid = p.prolang), p.proconfig,
      pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.prosrc, pg_get_function_sqlbody(p.oid))
  from pg_proc p join ns on ns.oid = p.pronamespace left join quyen q on q.loai = 'f' and q.id = p.oid
  union all
  -- The state of the triggers behind a foreign key belongs to the constraint: switched off, it checks nothing.
  select 'rang-buoc', coalesce(r.ten, t.ten) || '.' || c.conname, jsonb_build_array(c.contype, pg_get_constraintdef(c.oid),
    c.convalidated, (select array_agg(g.tgenabled::text order by g.tgtype, g.tgenabled::text)
                     from pg_trigger g where g.tgconstraint = c.oid and g.tgisinternal))
  from pg_constraint c left join rel r on r.oid = c.conrelid left join typ t on t.oid = c.contypid
  where coalesce(r.ten, t.ten) is not null
  union all
  select 'trigger', r.ten || '.' || g.tgname, jsonb_build_array(g.tgenabled, pg_get_triggerdef(g.oid))
  from pg_trigger g join rel r on r.oid = g.tgrelid where not g.tgisinternal
  union all
  select 'chi-muc', x.ten, jsonb_build_array(pg_get_indexdef(i.indexrelid), i.indisunique, i.indisprimary, i.indisvalid,
    i.indisready)
  from pg_index i join rel x on x.oid = i.indexrelid
  union all
  select 'kieu', t.ten, jsonb_build_array(pg_get_userbyid(t.typowner), q.ds, t.typtype, t.typnotnull, t.typdefault,
    case when t.typtype = 'd' then format_type(t.typbasetype, t.typtypmod) end,
    (select array_agg(e.enumlabel::text order by e.enumsortorder) from pg_enum e where e.enumtypid = t.oid))
  from typ t left join quyen q on q.loai = 'T' and q.id = t.oid
  union all
  select 'quyen-mac-dinh', pg_get_userbyid(d.defaclrole) || '/'
      || coalesce((select nspname from pg_namespace where oid = d.defaclnamespace), '*') || '/' || d.defaclobjtype::text,
    jsonb_build_array(q.ds)
  from pg_default_acl d left join quyen q on q.loai = 'd' and q.id = d.oid
  union all
  select 'phan-mo-rong', e.extname, jsonb_build_array(e.extversion, pg_get_userbyid(e.extowner), e.extrelocatable,
    (select nspname from pg_namespace where oid = e.extnamespace))
  from pg_extension e
  union all
  select 'so-migration', name, '[]' from public.schema_migrations
)
select loai || E'\t' || ten || E'\t' || md5(la::text) from vat;

select format(
  $f$select 'dong-nap' || E'\t' || %L || E'\t' || md5(string_agg(h, '' order by h))
     from (select md5((to_jsonb(t) - %L::text[])::text) as h from only %I.%I t) q having count(*) > 0$f$,
  n.nspname || '.' || c.relname,
  coalesce((select array_agg(a.attname::text)
     from pg_attribute a left join pg_attrdef d on d.adrelid = a.attrelid and d.adnum = a.attnum
     where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
       and (a.atttypid in ('date'::regtype, 'timestamp'::regtype, 'timestamptz'::regtype)
            or pg_get_expr(d.adbin, d.adrelid) ~ '(random_uuid|uuid_generate)')), '{}'),
  n.nspname, c.relname)
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where c.relkind = 'r' and n.nspname !~ '^pg_' and n.nspname <> 'information_schema'
  and (n.nspname, c.relname) <> ('public', 'schema_migrations')
\gexec
SQL
}

# The lines that only one of two sorted texts has.
lech_hai_ben() {
  LC_ALL=C comm -3 <(printf '%s\n' "$1") <(printf '%s\n' "$2") | sed $'s/^\t//'
}

# so_mau <db a> <db b>: `<kind> <name>` of every object that differs or is on one side only, each once. Returns 0 when
# the two are the same, 1 when they differ, 2 when one of them could not be read.
so_mau() {
  local a b
  a=$(ke_vat "$1") && b=$(ke_vat "$2") || return 2
  [ "$a" = "$b" ] && return 0
  lech_hai_ben "$a" "$b" | awk -F'\t' '{ print $1 " " $2 }' | LC_ALL=C sort -u
  return 1
}

# cap_co_so <db>: what is set on the database itself, which `create database … template` does not copy: settings,
# privileges that differ from the built-in ones, an owner that is not the role that runs. One line each.
cap_co_so() {
  pg_sql "$1" -A -t <<'SQL'
with csdl as (
  select oid, datdba, datacl from pg_database where datname = current_database()
), co as (
  select grantee, privilege_type, bool_or(is_grantable) from csdl, aclexplode(coalesce(datacl, acldefault('d', datdba)))
  group by 1, 2
), goc as (
  select grantee, privilege_type, bool_or(is_grantable) from csdl, aclexplode(acldefault('d', datdba)) group by 1, 2
)
select 'chủ ' || pg_get_userbyid(datdba) from csdl where pg_get_userbyid(datdba) <> current_user
union
select 'cấu hình ' || split_part(c, '=', 1) || case when s.setrole = 0 then '' else ' của vai ' || pg_get_userbyid(s.setrole) end
from pg_db_role_setting s join csdl on csdl.oid = s.setdatabase, unnest(s.setconfig) c
union
select 'quyền ' || privilege_type || ' của ' || case when grantee = 0 then 'PUBLIC' else pg_get_userbyid(grantee)::text end
from ((table co except table goc) union (table goc except table co)) q
order by 1;
SQL
}

# chup_vai: one line per role quy_hang_*: attributes, settings for the whole cluster, and the roles it is a member of.
# Roles belong to the cluster, so a break file that changes one reaches every later database. Left out: the password
# (the lane sets it) and the members OF these roles (other tests make temporary ones on the same cluster).
chup_vai() {
  pg_sql postgres -A -t <<'SQL' | LC_ALL=C sort | awk '{ print } END { exit NR == 0 }'
select r.rolname || E'\t' || jsonb_build_array(r.rolsuper, r.rolinherit, r.rolcreaterole, r.rolcreatedb, r.rolcanlogin,
  r.rolreplication, r.rolbypassrls, r.rolconnlimit,
  (select array_agg(c order by c) from pg_db_role_setting s, unnest(s.setconfig) c
   where s.setrole = r.oid and s.setdatabase = 0),
  (select jsonb_agg(jsonb_build_array(vai, quan, ke_thua, doi_sang) order by vai) from (
     select pg_get_userbyid(m.roleid)::text as vai, bool_or(m.admin_option) as quan, bool_or(m.inherit_option) as ke_thua,
       bool_or(m.set_option) as doi_sang
     from pg_auth_members m where m.member = r.oid group by m.roleid) q))::text
from pg_roles r where r.rolname like 'quy\_hang\_%';
SQL
}

# Stops the run before the first break database: dung_som <case> <lines>.
dung_som() {
  local dong
  while IFS= read -r dong; do
    [ -n "$dong" ] && echo "HỎNG $1: $dong"
  done <<<"$2"
  echo "cach-ly: dừng trước bản phá đầu tiên — có dòng HỎNG ở trên" >&2
  exit 1
}

ket_qua=""
bao() {
  echo "$1"
  ket_qua+="$1"$'\n'
}

# 1. Migrations applied twice on a fresh database.
fresh_db "$lanh"
so_tep=$(find "$migrations" -maxdepth 1 -name '[0-9][0-9][0-9]_*.sql' | wc -l | tr -d ' ')
lan_mot=$(bash "$here/migrate.sh" "$lanh" 2>&1)
rc_mot=$?
printf '%s\n' "$lan_mot"
lan_hai=$(bash "$here/migrate.sh" "$lanh" 2>&1)
rc_hai=$?
printf '%s\n' "$lan_hai"
so_dong=$(pg_cmd "$lanh" "select count(*) from public.schema_migrations" 2>/dev/null || echo "?")
so_da_ap=$(grep -c '^đã áp ' <<<"$lan_mot" || true)
if [ "$so_dong" != "$so_tep" ]; then
  bao "HỎNG ap-hai-lan: sổ có $so_dong dòng, thư mục có $so_tep tệp"
elif [ "$rc_mot" -ne 0 ] || [ "$rc_hai" -ne 0 ]; then
  bao "HỎNG ap-hai-lan: lệnh áp migration lỗi (lần một $rc_mot, lần hai $rc_hai)"
elif [ "$so_da_ap" -ne "$so_tep" ] || ! grep -qxF "xong — 0 migration mới" <<<"$lan_hai"; then
  bao "HỎNG ap-hai-lan: lần một áp $so_da_ap/$so_tep tệp, hoặc lần hai vẫn áp"
else
  bao "ok ap-hai-lan"
fi

# The template of every break database: a clone of the clean one, taken before the suite touches it. Every run compares it
# with a database that got the real migrations, the one the session cases use below. `mau` holds its name only once it
# is cloned and compared; while it is empty no break database can be made.
mau=""
ban_sao=""
if [ "$ket_qua" = $'ok ap-hai-lan\n' ]; then
  cap=$(cap_co_so "$lanh") || cap="không đọc được cấu hình và quyền của $lanh"
  [ -z "$cap" ] || dung_som cap-co-so-du-lieu "$cap"
  ban_sao="cach_ly_${nhan}_mau"
  fresh_db "$ban_sao" "$lanh"
fi
dang_nhap="cach_ly_${nhan}_dang_nhap"
fresh_db "$dang_nhap"
bash "$here/migrate.sh" "$dang_nhap" >/dev/null 2>&1
rc_dang_nhap=$?
if [ -n "$ban_sao" ] && [ "$rc_dang_nhap" -eq 0 ]; then
  lech=$(so_mau "$ban_sao" "$dang_nhap")
  case $? in
    0) mau="$ban_sao" ;;
    1) dung_som mau-khac-ban-ap "$lech" ;;
    *) dung_som mau-khac-ban-ap "không đọc được $ban_sao hay $dang_nhap để so" ;;
  esac
fi

# 2. The suite on the clean database.
ket_lanh=$(chay_bo_kiem "$lanh")
while IFS= read -r dong; do
  [ -n "$dong" ] && bao "$dong"
done <<<"$ket_lanh"

# 3. Break tests: every break file of a case must turn the suite red with its pinned lines.
vai_truoc=$(chup_vai) || dung_som vai-cum-doi "không đọc được các vai quy_hang_*"
for pha in bo-ep-luat luat-them-khong-kiem luat-doc-mo bang-moi-luat-mo \
  ghi-bi-chan quyen-nguy-hiem bang-khong-luat dang-xem-vuot ham-dac-quyen dang-xem-chi-ghi gia-tri-rieng-long \
  lich-su-chi-them lien-he-da-go-moi; do
  loi_ca=""
  while IFS= read -r tep; do
    db="cach_ly_${nhan:+${nhan}_}pha_${tep//-/_}"
    [ -z "$mau" ] || fresh_db "$db" "$mau"
    if [ -z "$mau" ] || ! pg_sql "$db" <"$tests/pha-thu/$tep.sql" >/dev/null 2>&1; then
      loi_ca+="$tep: không dựng được bản phá; "
      continue
    fi
    do_ra=$(chay_bo_kiem "$db")
    rc=$?
    printf '%s\n' "$do_ra" | sed "s/^/  [pha-thu $tep] /"
    thieu=""
    while IFS= read -r ghim; do
      grep -qF "$ghim" <<<"$do_ra" || thieu+="'$ghim' "
    done < <(pha_thu_ghim "$tep")
    if [ "$rc" -eq 0 ]; then
      loi_ca+="$tep: bộ kiểm vẫn xanh trên bản phá; "
    elif [ -n "$thieu" ]; then
      loi_ca+="$tep: đỏ nhưng thiếu dòng ghim $thieu; "
    fi
  done < <(pha_thu_tep "$pha")
  if [ -n "$loi_ca" ]; then
    bao "HỎNG pha-thu-$pha: ${loi_ca%; }"
  else
    bao "ok pha-thu-$pha"
  fi
done
# No break file may leave a role of the cluster changed: every later database would run with it.
vai_sau=$(chup_vai) || vai_sau=$'(không đọc được)\t'
if [ "$vai_truoc" != "$vai_sau" ]; then
  while IFS= read -r vai; do
    bao "HỎNG vai-cum-doi: $vai"
  done < <(lech_hai_ben "$vai_truoc" "$vai_sau" | cut -f1 | LC_ALL=C sort -u)
fi

# 4. The app's login role (row 7c).
# The catalog case in one rolled-back transaction, after an optional break file. Prints its ok/HỎNG lines.
vai_dang_nhap_danh_muc() {
  local db="$1" pha="${2:-}"
  {
    echo "begin;"
    [ -n "$pha" ] && cat "$tests/pha-thu/$pha.sql"
    cat "$tests/vai-dang-nhap.sql"
    echo "rollback;"
  } | pg_psql -d "$db" -X -q -o /dev/null 2>&1 | sed -nE 's/^.*(NOTICE|ERROR):  ((ok|HỎNG) .*)$/\2/p'
}
dong=$(vai_dang_nhap_danh_muc "$lanh")
bao "${dong:-HỎNG vai-dang-nhap-khong-ve-chu: ca không in gì}"

# The session cases, on a connection logged in as quy_hang_login, on their own scratch database with two companies. It
# was made with the real migrations before the break databases, to compare the template with.
if [ "$rc_dang_nhap" -ne 0 ] || ! pg_sql "$dang_nhap" <"$tests/vai-dang-nhap-mau.sql" >/dev/null 2>&1; then
  bao "HỎNG dang-nhap-khong-ve-vai-chu: không dựng được cơ sở nháp của bước phiên"
else
  echo "phiên đăng nhập: quy_hang_login"
  phien=$(pg_psql_login -d "$dang_nhap" -X -q -o /dev/null <"$tests/vai-dang-nhap-phien.sql" 2>&1)
  rc_phien=$?
  phien_dong=$(sed -nE 's/^.*(NOTICE|ERROR):  ((ok|HỎNG) .*)$/\2/p' <<<"$phien")
  if [ -z "$phien_dong" ]; then
    bao "HỎNG dang-nhap-khong-ve-vai-chu: không mở được phiên bằng quy_hang_login (mã $rc_phien): $(head -1 <<<"$phien")"
  else
    while IFS= read -r dong; do
      [ -n "$dong" ] && bao "$dong"
    done <<<"$phien_dong"
  fi
fi

# Seven break files, each must turn the catalog case red with its pinned line; afterwards nothing is left behind.
loi_ca=""
for tep in "${VAI_DANG_NHAP_PHA[@]}"; do
  if [ ! -f "$tests/pha-thu/$tep.sql" ]; then
    loi_ca+="$tep: không có tệp phá; "
    continue
  fi
  do_ra=$(vai_dang_nhap_danh_muc "$lanh" "$tep")
  printf '%s\n' "$do_ra" | sed "s/^/  [pha-thu $tep] /"
  ghim=$(vai_dang_nhap_ghim "$tep")
  if ! grep -q '^HỎNG ' <<<"$do_ra"; then
    loi_ca+="$tep: bộ kiểm vẫn xanh trên bản phá; "
  elif ! grep -qxF "$ghim" <<<"$do_ra"; then
    loi_ca+="$tep: đỏ nhưng thiếu dòng ghim '$ghim'; "
  fi
done
if [ "$(vai_dang_nhap_danh_muc "$lanh")" != "ok vai-dang-nhap-khong-ve-chu" ]; then
  loi_ca+="bản phá để lại dấu trên cụm; "
fi
if [ -n "$loi_ca" ]; then
  bao "HỎNG pha-thu-vai-dang-nhap: ${loi_ca%; }"
else
  bao "ok pha-thu-vai-dang-nhap"
fi

# 5. Count: every case exactly once, nothing failed.
tat_ca=("${CA_SQL[@]}" "${CA_LENH[@]}" "${CA_DANG_NHAP[@]}")
dat=0
thieu_ca=()
for ca in "${tat_ca[@]}"; do
  n=$(grep -cE "^ok $ca( |$)" <<<"$ket_qua" || true)
  if [ "$n" -eq 1 ]; then dat=$((dat + 1)); else thieu_ca+=("$ca"); fi
done
if [ "$dat" -eq "${#tat_ca[@]}" ] && ! grep -q '^HỎNG ' <<<"$ket_qua"; then
  echo "cach-ly: $dat ca đạt, vai quy_hang_app, nối bằng quy_hang_login"
  exit 0
fi
echo "cach-ly: $dat/${#tat_ca[@]} ca đạt — chưa đạt: ${thieu_ca[*]:-(không)}; có dòng HỎNG ở trên" >&2
exit 1
