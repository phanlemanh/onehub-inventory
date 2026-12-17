---
schema_version: 2
feature_slug: thap-tang-danh-muc-bang-hang
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 3ef6ada197c3b0dc180cfe0215d9240163ba150a
human_signoff:
---

# Evidence Report: thap-tang-danh-muc-bang-hang

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-4 | test | PASS |
| E3 | AC-1 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-5 | script | PASS |
| E11 | AC-5 | ui-check | PASS |
| E12 | AC-6 | ui-check | PASS |
| E13 | AC-5 | script | PASS |
| E14 | AC-5 | script | PASS |

Mọi eval máy đều qua. Phán quyết tổng là REJECT vì vòng review có hai phát hiện mức cao nằm trong hợp đồng (AC-7), xem `review-findings.md` mục «Trong hợp đồng».

## Evidence

- eval: E1
  run_id: minted-thap-tang-danh-muc-bang-hang-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T02:03:27Z
  output: |
    (lệnh không in thêm dòng nào ngoài dấu kết thúc thành công)

- eval: E2
  run_id: minted-thap-tang-danh-muc-bang-hang-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T02:03:27Z
  output: |
    (lệnh không in thêm dòng nào ngoài dấu kết thúc thành công)

- eval: E3
  run_id: r1-l3-1-20261217020327
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T02:03:27Z
  output: |
    (lệnh không in thêm dòng nào ngoài dấu kết thúc thành công)

- eval: E4
  run_id: minted-thap-tang-danh-muc-bang-hang-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T02:03:27Z
  output: |
    (lệnh không in thêm dòng nào ngoài dấu kết thúc thành công)

- eval: E5
  run_id: minted-thap-tang-danh-muc-bang-hang-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T02:03:27Z
  output: |
    (lệnh không in thêm dòng nào ngoài dấu kết thúc thành công)

- eval: E6
  run_id: r1-l6-1-20261217020327
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T02:03:27Z
  output: |
    (lệnh không in thêm dòng nào ngoài dấu kết thúc thành công)

- eval: E7
  run_id: minted-thap-tang-danh-muc-bang-hang-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T02:03:27Z
  output: |
    (lệnh không in thêm dòng nào ngoài dấu kết thúc thành công)

- eval: E8
  run_id: minted-thap-tang-danh-muc-bang-hang-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T02:03:27Z
  output: |
    (lệnh không in thêm dòng nào ngoài dấu kết thúc thành công)

- eval: E9
  run_id: minted-thap-tang-danh-muc-bang-hang-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T02:03:27Z
  output: |
    ontology content: ok

- eval: E10
  run_id: r1-l10-1-20261217020327
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-17T02:03:27Z
  output: |
    gac-hydration: 0 canh bao

- eval: E11
  run_id: minted-thap-tang-danh-muc-bang-hang-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-17T02:03:27Z
  screenshot: evidence/E11-step1.png
  observed: |
    E11-step1 (1440, light): grid filtered to the sample; column order Căn, Toà, Dự án, Phân khu, Trạng thái, Giá chào, Về tay, Diện tích. Toà filter reads "LK01", Phân khu filter reads "phân khu a", two chips shown, 4 rows all LK01 / Phân khu A, footer "4 / 7 dòng". E11-step1b (360, dark): "Lọc (2)" button, two chips plus "Xoá tất cả", 4 row cards, readable, no overlap or clipping. E11-step2 (1440, light): place tree shows project > Phân khu A / B > dãy (three levels); grid filtered, 5 rows, footer "5 / 7 dòng". Matches Expected.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-thap-tang-danh-muc-bang-hang-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-17T02:03:27Z
  screenshot: evidence/E12-step1.png
  observed: |
    E12-step1 (1440, light): bar "2 căn đã chọn" with a "Gán dự án" button; centred dialog "Gán dự án" with a picker listing four catalog projects, dark text on white, clear. E12-step2 (360, dark): same dialog, white text on dark, no overlap, nothing cut off. E12-step3 (1440, light): the pending-units screen keeps two rows (LK01-03, LK01-04) with project "[MAU] Khu thấp tầng" and status "Đã khớp", footer "2 dòng", toast "Đã khớp 2 căn, còn chờ 0". Only gap: "only catalog projects" cannot be proven from a picture.
  network_observed: n-a (driver)

- eval: E13
  run_id: r1-l11-1-20261217020327
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-17T02:03:27Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E14
  run_id: minted-thap-tang-danh-muc-bang-hang-E14-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-17T02:03:27Z
  output: |
    10 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-thap-tang-danh-muc-bang-hang-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-17T02:03:27Z

- cmd: npm run build
  run_id: minted-thap-tang-danh-muc-bang-hang-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-17T02:03:27Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh cả trên code mới lẫn baseline):
- E14 (`design-floor-khuon.mjs --kiem`): xanh cả hai phía, là regression-guard có chủ ý cho nhóm luoi và ho-so-can.

### Baseline khong do

- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E1: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 34b98826156ed2c37f8c9e60efe9fb88eabd5881 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E2: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 34b98826156ed2c37f8c9e60efe9fb88eabd5881 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E3: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 34b98826156ed2c37f8c9e60efe9fb88eabd5881 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E4: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 34b98826156ed2c37f8c9e60efe9fb88eabd5881 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E5: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 34b98826156ed2c37f8c9e60efe9fb88eabd5881 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E6: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 34b98826156ed2c37f8c9e60efe9fb88eabd5881 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E7: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 34b98826156ed2c37f8c9e60efe9fb88eabd5881 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E8: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 34b98826156ed2c37f8c9e60efe9fb88eabd5881 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E9: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 34b98826156ed2c37f8c9e60efe9fb88eabd5881 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh E10: bo qua baseline: tep _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 34b98826156ed2c37f8c9e60efe9fb88eabd5881 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval máy qua, nhưng review có hai phát hiện mức cao trong hợp đồng AC-7 (lượt khớp sau nạp danh mục chọn cả Quản trị sàn đã bị khoá). Returned to implementation.
