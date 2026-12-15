---
schema_version: 2
feature_slug: sua-go-xoa-du-lieu
verdict: REJECT
failed_evals: [E13, E10U]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 925ccb1ae648d881aeced228bc7364ebd4734b68
human_signoff:
---

# Evidence Report: sua-go-xoa-du-lieu

Bộ test không chạy: eval do E13.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E10U | AC-10 | ui-check | FAIL |
| E11 | AC-10 | script | PASS |
| E14 | AC-10 | script | PASS |
| E12 | AC-4 | script | PASS |
| E13 | AC-9 | script | FAIL |

## Evidence

- eval: E1
  run_id: minted-sua-go-xoa-du-lieu-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T02:24:21Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-sua-go-xoa-du-lieu-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T02:24:21Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-sua-go-xoa-du-lieu-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T02:24:21Z
  output: |
    (lệnh không in dòng tóm tắt nào ngoài mã thoát bằng 0)

- eval: E4
  run_id: minted-sua-go-xoa-du-lieu-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T02:24:21Z
  output: |
    (lệnh không in dòng tóm tắt nào ngoài mã thoát bằng 0)

- eval: E5
  run_id: minted-sua-go-xoa-du-lieu-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T02:24:21Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-sua-go-xoa-du-lieu-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T02:24:21Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-sua-go-xoa-du-lieu-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T02:24:21Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-sua-go-xoa-du-lieu-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T02:24:21Z
  output: |
    gac-hydration: 0 canh bao

- eval: E9
  run_id: minted-sua-go-xoa-du-lieu-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T02:24:21Z
  output: |
    (lệnh không in dòng tóm tắt nào ngoài mã thoát bằng 0)

- eval: E10
  run_id: minted-sua-go-xoa-du-lieu-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T02:24:21Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E11
  run_id: minted-sua-go-xoa-du-lieu-E11-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-15T02:24:21Z
  output: |
    28 tệp giao diện ngoài bản đồ

- eval: E14
  run_id: minted-sua-go-xoa-du-lieu-E14-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-15T02:24:21Z
  output: |
    28 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: minted-sua-go-xoa-du-lieu-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T02:24:21Z
  output: |
    (lệnh không in dòng tóm tắt nào ngoài mã thoát bằng 0)

- eval: E13
  run_id: minted-sua-go-xoa-du-lieu-E13-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T02:24:21Z
  output: |
    tests/vai-man-nut-sinh.test.ts:149 expect(r.status).toBe(0) nhận 1
    tests/vai-man-nut-sinh.test.ts «bang-du-muc > the generated file: 20 sections, 4 columns, 4 role rows each»:
      expected 20 sections, got 18 (dòng 193)
    Test Files  1 failed | 4 passed (5)
    Tests  3 failed | 112 passed (115)

- eval: E10U
  run_id: minted-sua-go-xoa-du-lieu-E10U-r1
  exit_code: 1
  verifier: ui-check:E10U
  verified_at: 2026-12-15T02:24:21Z
  observed: |
    Không có khung ảnh nào được lưu nên không mở được khung nào. Bài chụp ảnh cổng chết ở trang Liên hệ trước trạng thái đầu tiên (hop-xoa-ten-so); kỳ vọng «đủ các điều ở hai khổ» không đạt.
  network_observed: n-a (driver)
  output: |
    SHOTS_DIR=.acceptance-runs/sua-go-xoa-du-lieu/e10u npx playwright test tests/e2e/sua-go-xoa-du-lieu.spec.ts --grep "ảnh cổng"
    Chạy ba lần (lần ba --workers=1), cùng kết quả: 2 lỗi (khổ 360 và 1440), 2 bỏ qua (414 và 1024).
    Lỗi mỗi lần: locator.evaluateAll "Execution context was destroyed, most likely because of a navigation"
    ném ở regionReady (tests/e2e/phone-list.ts:23), từ openContacts (spec dòng 107), gọi ở spec dòng 601.
    Không có thư mục khung ảnh; không có bản HTML dự phòng.
    gac-hydration 0 cảnh báo, gac-bien-dich 0 dòng.

Lệnh fail không gắn eval: không có.

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh ở cả code mới lẫn baseline): E11, E14 (cùng một lệnh chấm khuôn). Đây là bước kiểm khuôn giao diện; cần xác nhận là regression-guard có chủ ý hoặc viết lại để khẳng định hành vi mới.

Baseline không đo:
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E1: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E2: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E3: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E4: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E5: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E6: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E7: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E8: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E9: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E10: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E12: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E13: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E13 và E10U không đạt. E13: tests/vai-man-nut-sinh.test.ts lệch (bảng đủ mức có 18 mục thay vì 20, kiểm tra --check của bộ sinh trả mã khác 0). E10U: bài chụp ảnh cổng chết ở regionReady khi mở trang Liên hệ (ngữ cảnh bị huỷ do điều hướng), không lưu được khung nào. Trả về bước cài đặt.
