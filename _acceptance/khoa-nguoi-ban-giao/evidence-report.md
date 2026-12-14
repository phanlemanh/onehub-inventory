---
schema_version: 2
feature_slug: khoa-nguoi-ban-giao
verdict: BLOCKED
failed_evals: ["E4"]
reason: |
  16 lệnh eval không chạy được vì môi trường thiếu DB_LANE và DB_PORT của lane riêng (tests/support/lane.ts không có mặc định; cần make db-up rồi chạy lại). Không phải công cụ giết lệnh, không phải kết quả nghiệp vụ.
  - E1, E3, E5, E7, E8, E10, E11, E13: bài kiểm DB dừng ngay lúc khởi tạo vì DB_PORT chưa đặt.
  - E2, E6, E7b, E9, E10b, E12, E16: Playwright dừng khi nạp playwright.db.config.ts vì DB_PORT chưa đặt.
  - E14: 28 ca hỏng lúc khởi tạo cùng nguyên nhân; chỉ 1 ca qua.
  - E4: cùng nguyên nhân thiếu lane (3 ca hỏng, 1 ca qua), được ghi là eval hỏng theo kết quả máy.
  Verifier không tự đặt DB_LANE/DB_PORT, không sửa code, không đổi branch, không chạy lại.
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 9e4489990f31bf97ac9012ac200334be01d5e012
human_signoff:
---

# Evidence Report: khoa-nguoi-ban-giao

Bộ test không chạy: eval do E4 (suite_after_evals bỏ qua make check, npm run build, DATABASE_URL= make e2e).

Lệnh hỏng không gắn eval: không có (E4 gắn eval E4).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | BLOCKED (không chạy được: thiếu lane DB) |
| E2 | AC-1 | script | BLOCKED (không chạy được: thiếu lane DB) |
| E3 | AC-2 | script | BLOCKED (không chạy được: thiếu lane DB) |
| E4 | AC-3 | script | FAIL |
| E5 | AC-4 | script | BLOCKED (không chạy được: thiếu lane DB) |
| E6 | AC-4 | script | BLOCKED (không chạy được: thiếu lane DB) |
| E7 | AC-5 | script | BLOCKED (không chạy được: thiếu lane DB) |
| E7b | AC-5 | script | BLOCKED (không chạy được: thiếu lane DB) |
| E8 | AC-6 | script | BLOCKED (không chạy được: thiếu lane DB) |
| E9 | AC-6 | script | BLOCKED (không chạy được: thiếu lane DB) |
| E10 | AC-7 | script | BLOCKED (không chạy được: thiếu lane DB) |
| E10b | AC-7 | script | BLOCKED (không chạy được: thiếu lane DB) |
| E11 | AC-8 | script | BLOCKED (không chạy được: thiếu lane DB) |
| E12 | AC-8 | script | BLOCKED (không chạy được: thiếu lane DB) |
| E13 | AC-9 | script | BLOCKED (không chạy được: thiếu lane DB) |
| E14 | AC-10 | script | BLOCKED (không chạy được: thiếu lane DB) |
| E15 | AC-6 | ui-check | PASS |
| E16 | AC-6 | script | BLOCKED (không chạy được: thiếu lane DB) |
| E17 | AC-6 | script | PASS |
| E18 | AC-6 | script | PASS |
| E19 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-khoa-nguoi-ban-giao-E1-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    Test Files  1 failed (1)
    Tests  1 failed | 16 skipped (17)

- eval: E2
  run_id: minted-khoa-nguoi-ban-giao-E2-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    Error: tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    tại playwright.db.config.ts:38 qua tests/support/lane.ts:9

- eval: E3
  run_id: minted-khoa-nguoi-ban-giao-E3-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    Test Files  2 failed (2)
    Tests  2 failed | 22 skipped (24)

- eval: E4
  run_id: minted-khoa-nguoi-ban-giao-E4-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    Test Files  2 failed (2)
    Tests  3 failed | 1 passed | 20 skipped (24)

- eval: E5
  run_id: minted-khoa-nguoi-ban-giao-E5-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    Test Files  2 failed (2)
    Tests  2 failed | 22 skipped (24)

- eval: E6
  run_id: minted-khoa-nguoi-ban-giao-E6-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    Error: tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    dừng khi nạp playwright.db.config.ts

- eval: E7
  run_id: minted-khoa-nguoi-ban-giao-E7-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    Test Files  1 failed (1)
    Tests  1 failed | 16 skipped (17)

- eval: E7b
  run_id: minted-khoa-nguoi-ban-giao-E7b-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    Error: tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    dừng khi nạp playwright.db.config.ts

- eval: E8
  run_id: minted-khoa-nguoi-ban-giao-E8-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    Test Files  2 failed (2)
    Tests  2 failed | 22 skipped (24)

- eval: E9
  run_id: minted-khoa-nguoi-ban-giao-E9-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    Error: tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    dừng khi nạp playwright.db.config.ts

- eval: E10
  run_id: minted-khoa-nguoi-ban-giao-E10-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    Test Files  1 failed (1)
    Tests  2 failed | 15 skipped (17)

- eval: E10b
  run_id: minted-khoa-nguoi-ban-giao-E10b-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    Error: tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    dừng khi nạp playwright.db.config.ts

- eval: E11
  run_id: minted-khoa-nguoi-ban-giao-E11-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    Test Files  2 failed (2)
    Tests  2 failed | 22 skipped (24)

- eval: E12
  run_id: minted-khoa-nguoi-ban-giao-E12-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    Error: tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    dừng khi nạp playwright.db.config.ts

- eval: E13
  run_id: minted-khoa-nguoi-ban-giao-E13-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    Test Files  1 failed (1)
    Tests  1 failed | 16 skipped (17)

- eval: E14
  run_id: minted-khoa-nguoi-ban-giao-E14-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    Test Files  2 failed (2)
    Tests  28 failed | 1 passed (29)

- eval: E15
  run_id: 20261214043012
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-14T04:30:12Z
  screenshot: evidence/E15-step1-members-1440.png
  observed: |
    Mười ba khung E15 (members 1440, thành viên khoá, bàn giao 1440 sáng/tối, handover, bàn giao xong, 360 sáng/tối, rỗng, Không đủ quyền): màn Thành viên và Bàn giao cùng khuôn khung có tên và số đếm, mỗi người một dòng, việc ở cuối dòng.
    Chip «Đã khoá» cùng kiểu chip vai; hộp Bàn giao có hai ô chọn, dòng xem trước «Sẽ chuyển 3 căn cho [Tên] LC và 4 khách cho [Tên] BA.» và nút «Bàn giao». Ở 360 phần chính lên dòng riêng, không tràn ngang; sáng và tối đều đọc được; rỗng và Không đủ quyền dùng khuôn của kho.
    Ghi chú nhẹ: các khung thanh-vien-khoa-* chụp lúc hộp Khoá mở nên dòng «Đã khoá» bị làm mờ, dòng thấy rõ ở members-* và ban-giao-xong-*.
  network_observed: n-a (driver)

- eval: E16
  run_id: minted-khoa-nguoi-ban-giao-E16-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    Error: tests: DB_PORT is not set — set DB_LANE and DB_PORT of your own lane (make db-up); there is no default lane
    dừng khi nạp playwright.db.config.ts

- eval: E17
  run_id: minted-khoa-nguoi-ban-giao-E17-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-14T04:30:12Z
  output: |
    18 tệp giao diện ngoài bản đồ

- eval: E18
  run_id: minted-khoa-nguoi-ban-giao-E18-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-14T04:30:12Z
  output: |
    (không có dòng lỗi)

- eval: E19
  run_id: minted-khoa-nguoi-ban-giao-E19-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T04:30:12Z
  output: |
    E19: đạt

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline, chứng minh harness chứ không phải feature):
- E17: chạy lệnh design-floor-khuon --kiem, xanh trên baseline.
- E18: chạy lệnh design-floor-s4, xanh trên baseline.
Cả hai nên được xác nhận là regression-guard có chủ ý hoặc viết lại để assert hành vi mới.

Baseline không đo:
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E1: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E2: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E3: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E4: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E5: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E6: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E7: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E7b: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E8: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E9: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E10: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E10b: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E11: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E12: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E13: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E14: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E16: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/khoa-nguoi-ban-giao/rang/chay.sh E19: bo qua baseline: tep _acceptance/khoa-nguoi-ban-giao/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9f3314033b36bfa10812787bb79b7cf71f308bd1 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1-E14 và E16 không chạy được vì thiếu DB_LANE/DB_PORT (cần make db-up rồi chạy lại); E4 ghi hỏng theo kết quả máy; E15, E17, E18, E19 xanh. Verdict BLOCKED, chờ dựng lane DB và chạy lại.
