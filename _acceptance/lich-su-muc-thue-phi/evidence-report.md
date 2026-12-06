---
schema_version: 2
feature_slug: lich-su-muc-thue-phi
verdict: REJECT
failed_evals: ["E2","E3","E4","E5-db","E7","E9-db"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: a220b35d4639feebeaaa85b856a1a57525cfd0a8
human_signoff:
---

# Evidence Report: lich-su-muc-thue-phi

Round 4. Sáu eval đỏ: E2, E3, E4, E5-db, E7, E9-db. Không có lệnh fail nào nằm ngoài eval (mọi lệnh fail đều gắn eval: E2, E3, E4 cùng E5-db, E7, E9-db).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | script | FAIL |
| E3 | AC-3 | script | FAIL |
| E4 | AC-4 | test | FAIL |
| E4-ui | AC-4 | ui-check | PASS |
| E5 | AC-5 | test | PASS |
| E5-ui | AC-5 | ui-check | PASS |
| E6 | AC-6 | test | PASS |
| E6-ui | AC-6 | ui-check | PASS |
| E7 | AC-7 | script | FAIL |
| E8 | AC-8 | script | PASS |
| E9-db | AC-9 | script | FAIL |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | test | PASS |
| E10-check | AC-10 | script | PASS |
| E6-khuon | AC-6 | script | PASS |
| E5-db | AC-5 | test | FAIL |

## Evidence

- eval: E1
  run_id: minted-lich-su-muc-thue-phi-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T20:51:03Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: r4-l2-1-20261206205103
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T20:51:03Z
  output: |
    Tests  6 passed | 8 skipped (14); một test file đỏ
    migrate.sh bang_quyen_lsmtp_gui_kem_48328: psql ERROR: relation "saved_view" already exists
    lỗi khi áp 009_goc_nhin.sql — giao dịch đã huỷ, sổ không ghi tệp này
    at apiWorld tests/db/lich-su-muc-thue-phi.db.test.ts:301

- eval: E3
  run_id: r4-l3-1-20261206205103
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T20:51:03Z
  output: |
    Tests  13 passed | 1 skipped (14); suite «E2: sàn tạo sau migration 024» đỏ
    migrate.sh bang_quyen_lsmtp_san_moi_47400: psql ERROR: schema "identity" already exists
    lỗi khi áp 002_dang_nhap_ma_email.sql — giao dịch đã huỷ, sổ không ghi tệp này
    at apiWorld tests/db/lich-su-muc-thue-phi.db.test.ts:509

- eval: E4
  run_id: minted-lich-su-muc-thue-phi-E4-r4
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T20:51:03Z
  output: |
    9 passed (3.6m), 15 skipped, 1 error not part of any test
    Error: the signed-in suite wrote into _acceptance/ (4 files): E6-ui-step1.png, E6-ui-step2.png, E6-ui-step3.png, ...
    at ketThucCanh tests/e2e-db/canh-ho-so.ts:75 (teardown)
    ca ve-tay-giu-sau-doi-muc, dong-ve-tay-tren-db, cac-muc-tren-man, axe-sang-toi xanh ở 1440; các ca khác bị bỏ qua

- eval: E5-db
  run_id: minted-lich-su-muc-thue-phi-E5-db-r4
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T20:51:03Z
  output: |
    Cùng lệnh với E4 (chay.sh E4): ca dong-ve-tay-tren-db xanh ở 1440 nhưng lệnh kết thúc đỏ vì lỗi teardown ở E4, nên E5-db không được ghi nhận xanh.

- eval: E5
  run_id: minted-lich-su-muc-thue-phi-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T20:51:03Z
  output: |
    (không in dòng tóm tắt; lệnh thoát sạch)

- eval: E6
  run_id: minted-lich-su-muc-thue-phi-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T20:51:03Z
  output: |
    (không in dòng tóm tắt; lệnh thoát sạch)

- eval: E7
  run_id: r4-l7-1-20261206205103
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T20:51:03Z
  output: |
    Tests  1 failed | 11 passed | 2 skipped (14)
    FAIL chuyển đổi của migration 024 (E7, AC-7) > chạy migration lần hai không áp gì, không thêm mức «từ trước» nào
    migrate.sh bang_quyen_lsmtp_chuyen_doi_46749: psql ERROR: relation "company_labels" already exists
    lỗi khi áp 010_lop_rieng_cua_san.sql — giao dịch đã huỷ

- eval: E8
  run_id: r4-l8-1-20261206205103
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T20:51:03Z
  output: |
    cach-ly: 45 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E9-db
  run_id: minted-lich-su-muc-thue-phi-E9-db-r4
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T20:51:03Z
  output: |
    Tests  1 failed | 12 passed | 1 skipped (14)
    FAIL chuyển đổi của migration 024 (E7, AC-7) > chạy migration lần hai không áp gì
    migrate.sh bang_quyen_lsmtp_chuyen_doi_47610: psql ERROR: function "member_roles_ok" already exists with same argument types
    lỗi khi áp 003_moi_nguoi_gan_vai.sql — giao dịch đã huỷ

- eval: E9
  run_id: minted-lich-su-muc-thue-phi-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T20:51:03Z
  output: |
    (không in dòng tóm tắt; lệnh thoát sạch)

- eval: E10
  run_id: minted-lich-su-muc-thue-phi-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T20:51:03Z
  output: |
    (không in dòng tóm tắt; lệnh thoát sạch)

- eval: E10-check
  run_id: minted-lich-su-muc-thue-phi-E10-check-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-06T20:51:03Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E6-khuon
  run_id: minted-lich-su-muc-thue-phi-E6-khuon-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-06T20:51:03Z
  output: |
    13 tệp giao diện ngoài bản đồ

- eval: E4-ui
  run_id: minted-lich-su-muc-thue-phi-E4-ui-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T20:51:03Z
  screenshot: evidence/E4-ui-step1.png
  observed: |
    E4-truoc-1440 (step1): inventory screen of company "[Sàn aanh1440 thử lịch sử mức ...]", 60 rows. Row 0602 (S1.02, 68,5 m²) shows Giá chào "3 tỷ" and Về tay "2,88 tỷ". Row 0601 shows 3,36 tỷ / Về tay 3,24 tỷ. Row 0801 shows no price. This matches the scenario's "truoc doi muc".
    E4-sau-1440 (step2): pixel-identical to truoc (same file size 212750 bytes). Row 0602 is still 2,88 tỷ and 0601 is still 3,24 tỷ after the rate went back to 1%. Each row keeps the version its price was set under, as expected.
    E4-dat-lai-1440 (step3): after Y (0601) got a price of 3 tỷ and X (0602) was set again under the 1% version, both rows show Giá chào "3 tỷ" and Về tay "2,91 tỷ". The other rows are unchanged. This matches "sau dat lai" (X 2,91, Y 2,91).
    E4-sau-360 (step4): mobile card list at 360 px. 0601 shows 3,36 tỷ with "Về tay 3,24 tỷ". 0602 shows 3 tỷ with "Về tay 2,88 tỷ". 0606 shows 6,73 tỷ. 0801 shows "—". This matches the "sau" moment with no overflow.
    All 4 frames agree with the scenario's expected amounts and with each other, so "Mọi khung khớp" holds.
  network_observed: n-a (driver)

- eval: E5-ui
  run_id: minted-lich-su-muc-thue-phi-E5-ui-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T20:51:03Z
  screenshot: evidence/E5-ui-step1.png
  observed: |
    E5-X-1440-sang (tin 0602): below Giá chào 3 tỷ there is "Về tay 2,88 tỷ · theo mức từ 07/12/2026: Thuế thu nhập cá nhân 2% · Phí môi giới 2%" followed by an orange "mức cũ" badge; legible on the light background. E5-X-1440-toi: same panel and text on the dark background, with the "mức cũ" badge, legible. E5-Y-1440-sang (0601): "Về tay 2,91 tỷ · theo mức từ 07/12/2026: Thuế thu nhập cá nhân 2% · Phí môi giới 1%", no "mức cũ" badge. E5-V-1440-sang (1101): "Về tay 2,62 tỷ · theo mức từ trước: Thuế thu nhập cá nhân 2% · Lệ phí trước bạ 0,5% · Phí môi giới 1%" with a "mức cũ" badge; only the enabled fees are listed. E5-Z-1440-sang (1202): "Về tay bằng Giá chào (Không bao phí)", no badge. E5-W-1440-sang (0801): price shows "—" and there is no Về tay line; the panel goes straight from the status badge to "Xác nhận với chủ nhà". E5-X-360-sang: at 360 wide the Về tay line wraps onto 2 lines with "mức cũ" below it, no cut-off text or horizontal clipping. Every frame matches the expected "Mọi khung khớp".
  network_observed: n-a (driver)

- eval: E6-ui
  run_id: minted-lich-su-muc-thue-phi-E6-ui-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-06T20:51:03Z
  screenshot: evidence/E6-ui-step1.png
  observed: |
    E6-A-1440-sang (light, 1440): Thuế phí page shows 3 khoản, 2 đang tính vào giá bao phí; "Lệ phí trước bạ" toggled off with "Đã đổi · [Tên] ANHM14404 · 07/12/2026"; footer "Giá chào 3 tỷ bao phí → về tay 2,91 tỷ"; "Các mức đã áp" lists 3 mức (Từ 07/12/2026 with badge Đang áp; 07/12/2026 – 07/12/2026; Từ trước – 07/12/2026 with Lệ phí trước bạ 0,5%). E6-A-1440-toi (dark): same content and layout, readable contrast, green Đang áp badge. E6-A-360-sang (mobile 360): stacked rows, same Lệ phí trước bạ toggle off, same 2,91 tỷ summary, 3 mức, bottom tab bar, no overflow. E6-C-1440-sang (company C): 3 khoản · 3 đang tính, all toggles on, summary "về tay 2,895 tỷ", "Các mức đã áp" shows "Sàn chưa đổi mức lần nào". All four frames are consistent with each other and with expected "Mọi khung khớp".
  network_observed: n-a (driver)

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-lich-su-muc-thue-phi-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-06T20:51:03Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lich-su-muc-thue-phi-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-06T20:51:03Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh trên cả HEAD lẫn baseline, chứng minh harness chứ chưa chứng minh feature): E6-khuon (regression-guard bước chấm khuôn; xác nhận là guard có chủ ý hoặc viết lại để assert hành vi mới).

Nhận xét về các eval đỏ (quan sát, chưa kết luận nguyên nhân gốc):
- E2, E3, E7, E9-db đỏ cùng một kiểu: migrate.sh báo «already exists» (saved_view, schema identity, company_labels, hàm member_roles_ok) ở bước dựng thế giới thử của file tests/db/lich-su-muc-thue-phi.db.test.ts. Bốn lệnh khởi động cùng một giây (03:51:41-42) và các ca khác trong cùng file vẫn xanh; dấu hiệu là các lệnh chạy chồng lên nhau trên cùng một Postgres, cần chạy lại từng lệnh riêng để xác nhận.
- E4 (và E5-db cùng lệnh) đỏ vì bước dọn cuối của bộ ký-nhập phát hiện bộ test ghi 4 tệp vào _acceptance/ (E6-ui-step1..4.png); các ca ở 1440 xanh, 15 ca bị bỏ qua.

### Baseline khong do

- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E1: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E2: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E3: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E4: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E5: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E6: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E7: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E8: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9-db: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E10: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f9998fe882b3af011e4e2dedc13aa69d180088bd — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform (mọi eval chạy một lần, deterministic).

## Iterations

Round 3: E4, E5-db, E4-ui bị từ chối (ghi trong commit ad34515b); commit a220b35d chạy E4 riêng trên Postgres của lane và đo hai phát hiện của round 3.
Round 4: E2, E3, E4, E5-db, E7, E9-db đỏ. E2, E3, E7, E9-db: migrate.sh báo «already exists» ở bước dựng thế giới thử (các lệnh khởi động cùng giây trên cùng một Postgres). E4 và E5-db: bước dọn cuối báo bộ test ghi 4 tệp vào _acceptance/. Chưa có thông tin về round 1 và 2 trong đầu vào của vòng này. Trả về phần thực thi; theo yêu cầu của người dùng, E4 chạy riêng.
