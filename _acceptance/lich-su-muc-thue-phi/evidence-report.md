---
schema_version: 2
feature_slug: lich-su-muc-thue-phi
verdict: REJECT
failed_evals: ["E2","E4","E5-db","E7","E9-db","E4-ui"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 9246306b1d0ffa96de849443bb61d863e916b51e
human_signoff:
---

# Evidence Report: lich-su-muc-thue-phi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | script | FAIL |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | test | FAIL |
| E4-ui | AC-4 | ui-check | FAIL |
| E5 | AC-5 | test | PASS |
| E5-db | AC-5 | test | FAIL |
| E5-ui | AC-5 | ui-check | PASS |
| E6 | AC-6 | test | PASS |
| E6-ui | AC-6 | ui-check | PASS |
| E6-khuon | AC-6 | script | PASS |
| E7 | AC-7 | script | FAIL |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | test | PASS |
| E9-db | AC-9 | script | FAIL |
| E10 | AC-10 | test | PASS |
| E10-check | AC-10 | script | PASS |

Mọi lệnh thất bại đều gắn với eval đã khai (E2; E4 cùng E5-db; E7; E9-db; E4-ui). Không có lệnh thất bại nào nằm ngoài eval. Các lỗi E2, E4, E5-db, E7, E9-db đều là lỗi kết nối Postgres ("Connection terminated unexpectedly" hoặc "terminating connection due to administrator command"), không phải sai khung hay sai giá trị. Đây là dấu hiệu hạ tầng cơ sở dữ liệu dãy V không ổn định trong lần chạy, nhưng vẫn tính là eval chưa đạt.

## Evidence

- eval: E1
  run_id: minted-lich-su-muc-thue-phi-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T02:36:21Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E2
  run_id: minted-lich-su-muc-thue-phi-E2-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T02:36:21Z
  output: |
    scratchDb tests/db/helpers.ts:135:3 gọi db/scripts/migrate.sh và lệnh này thoát lỗi
    lua-ghi-10-o: error: terminating connection due to administrator command
    Test Files  1 failed (1)
    Tests  1 failed | 3 passed | 10 skipped (14)

- eval: E3
  run_id: minted-lich-su-muc-thue-phi-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T02:36:21Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E4
  run_id: minted-lich-su-muc-thue-phi-E4-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T02:36:21Z
  output: |
    Error: Connection terminated unexpectedly (node_modules/pg/lib/client.js:204:73)
    ve-tay-giu-sau-doi-muc lỗi ở khổ 1024 và 1440; 8 skipped, 10 did not run, 4 passed (4.1m)
    gac-hydration: 0 canh bao

- eval: E5-db
  run_id: minted-lich-su-muc-thue-phi-E5-db-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T02:36:21Z
  output: |
    Cùng lệnh với E4. Ca dong-ve-tay-tren-db bị bỏ qua (skipped) vì ca đứng trước nó
    ve-tay-giu-sau-doi-muc lỗi kết nối Postgres, nên ca này chưa chạy được.

- eval: E5
  run_id: minted-lich-su-muc-thue-phi-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T02:36:21Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E6
  run_id: minted-lich-su-muc-thue-phi-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T02:36:21Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E7
  run_id: minted-lich-su-muc-thue-phi-E7-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T02:36:21Z
  output: |
    Unhandled Errors: error: terminating connection due to administrator command (code 57P01)
    Test Files  1 failed (1)
    Tests  1 failed | 2 passed | 11 skipped (14)
    Errors  1 error

- eval: E8
  run_id: minted-lich-su-muc-thue-phi-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T02:36:21Z
  output: |
    cach-ly: 45 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E9-db
  run_id: minted-lich-su-muc-thue-phi-E9-db-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T02:36:21Z
  output: |
    Uncaught Exception: Error: Connection terminated unexpectedly (3 lần)
    Ca cuối chạy: luu-song-song: lúc bắt đầu tăng theo thứ tự ghi, mức mới nhất bằng trọn mức đang áp
    Test Files  1 failed (1)
    Tests  2 failed | 6 passed | 6 skipped (14)
    Errors  3 errors

- eval: E9
  run_id: minted-lich-su-muc-thue-phi-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T02:36:21Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E10
  run_id: minted-lich-su-muc-thue-phi-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-11-30T02:36:21Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E10-check
  run_id: minted-lich-su-muc-thue-phi-E10-check-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-11-30T02:36:21Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E6-khuon
  run_id: minted-lich-su-muc-thue-phi-E6-khuon-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-11-30T02:36:21Z
  output: |
    13 tệp giao diện ngoài bản đồ

- eval: E4-ui
  run_id: minted-lich-su-muc-thue-phi-E4-ui-r1
  exit_code: 1
  baseline: n-a
  verifier: ui-check:E4-ui
  verified_at: 2026-11-30T02:36:21Z
  screenshot: evidence/E4-truoc-1440.png
  observed: |
    E4-truoc-1440 và E4-sau-1440 trông giống hệt nhau ở mọi dòng nhìn thấy: dòng 0601 vẫn Giá chào 3,36 tỷ, Về tay 3,24 tỷ; dòng 0602 vẫn 3 tỷ và 2,88 tỷ, nghĩa là không thấy đổi sau khi đổi mức.
    Chỉ khung E4-dat-lai-1440 khác (0601 và 0602 cùng Về tay 2,91 tỷ). Khung 360 sạch, không tràn, khớp giá trị "trước", nhưng lấy từ lần chạy khác với các khung 1440, nên không khẳng định được "Mọi khung khớp".
  network_observed: n-a (driver)
  output: |
    Dev server http://127.0.0.1:3470 chưa có tiến trình lắng nghe trước lần chạy; Postgres dãy V cổng 5570 đang chạy.
    Spec chạy hai lần với LSMTP_ANH=1; cả hai lần đều thất bại ở ve-tay-giu-sau-doi-muc với lỗi kết nối Postgres.
    Lần 1: 5 passed (đều ở khổ 360), 3 failed (414, 1024, 1440), 15 did not run. Lần 2: 6 passed (đều ở khổ 1440), 3 failed (360, 414, 1024).
    Khổ 414 và 1024 không đạt lần nào; 360 và 1440 mỗi khổ đạt một lần, hỏng một lần.

- eval: E5-ui
  run_id: minted-lich-su-muc-thue-phi-E5-ui-r1
  exit_code: 0
  baseline: n-a
  verifier: ui-check:E5-ui
  verified_at: 2026-11-30T02:36:21Z
  screenshot: evidence/E5-ui-step1.png
  observed: |
    Bảy khung khớp nhau và khớp kỳ vọng. X 1440 sáng: căn 0602 có dòng "Về tay 2,88 tỷ · theo mức từ 30/11/2026: Thuế thu nhập cá nhân 2% · Phí môi giới 2%" kèm nhãn cam "mức cũ"; X 1440 tối giống hệt trong nền tối.
    Y (0601) Về tay 2,91 tỷ, phí môi giới 1%, không nhãn. V (1101) "theo mức từ trước" kèm "mức cũ". Z (1202) "Về tay bằng Giá chào (Không bao phí)". W (0801) không có dòng Về tay. X 360 dạng thẻ, cùng dòng X, không bị cắt.
  network_observed: n-a (driver)
  output: |
    Bảy khung đã lưu, chép thành E5-ui-step1.png đến E5-ui-step7.png theo đúng thứ tự.
    Driver là Playwright, không đọc được mạng, nên không có E5-ui-network.txt.

- eval: E6-ui
  run_id: minted-lich-su-muc-thue-phi-E6-ui-r1
  exit_code: 0
  baseline: n-a
  verifier: ui-check:E6-ui
  verified_at: 2026-11-30T02:36:21Z
  screenshot: evidence/E6-ui-step1.png
  observed: |
    E6-A-1440-sang: trang Thuế phí, thẻ có 3 khoản, 2 đang tính vào giá bao phí; lệ phí trước bạ tắt; Giá chào 3 tỷ bao phí cho Về tay 2,91 tỷ; thẻ "Các mức đã áp" có 3 mức, dòng đầu "Từ 30/11/2026" kèm nhãn Đang áp. Bản tối cùng nội dung, nhãn xanh đọc rõ.
    E6-A-360-sang xếp dọc, cùng 3 khoản và 3 mức. E6-C-1440-sang: 3 khoản đang tính, 2,895 tỷ, lịch sử ghi "Sàn chưa đổi mức lần nào". Các khung nhất quán sáng/tối/360.
  network_observed: n-a (driver)
  output: |
    Bước 1: chay.sh E4 với LSMTP_ANH=1 thoát sạch (Playwright 15 passed, 9 skipped; gac-hydration 0 canh bao).
    Bước 2: bốn khung đã mở bằng Read. Các khung chép thành E6-ui-step1.png đến E6-ui-step4.png.
    Phép tính: 3 - 2% - 1% = 2,91 và 3 - 2% - 0,5% - 1% = 2,895 đều đúng.

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-lich-su-muc-thue-phi-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-11-30T02:36:21Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lich-su-muc-thue-phi-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-11-30T02:36:21Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline):
- E6-khuon (bước chấm khuôn danh-sach-khung): xanh cả hai phía, chứng minh bộ kiểm khuôn chứ không chứng minh tính năng. Viết lại để assert hành vi mới hoặc xác nhận đây là lưới hồi quy có chủ ý.

Baseline khong do:
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E1: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E2: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E3: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E4: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E5: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E6: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E7: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E8: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9-db: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E10: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E2, E4, E5-db, E7, E9-db, E4-ui failed — cả năm eval Postgres đều lỗi kết nối cơ sở dữ liệu dãy V giữa chừng (bị ngắt kết nối), và E4-ui không khẳng định được vì spec ve-tay-giu-sau-doi-muc hỏng ở ít nhất ba khổ mỗi lần; các khổ 360 và 1440 lúc đạt lúc hỏng giữa hai lần chạy (không ổn định, cần tìm nguyên nhân gốc). Returned to implementation.
