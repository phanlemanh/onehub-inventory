---
schema_version: 2
feature_slug: bang-hang-loc-nguoi-giu
verdict: REJECT
failed_evals: [E6]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 69a476a62ba5b2186d5d28847a0d46bb88f77bd5
human_signoff:
---

# Evidence Report: bang-hang-loc-nguoi-giu

Round 2. Bộ test không chạy: eval do E6 (make check, npm run build).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-4 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-6 | script | PASS |
| E6 | AC-8 | script | REJECT |
| E7 | AC-8 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-1 | script | PASS |
| E10 | AC-1 | ui-check | PASS |
| E11 | AC-10 | script | PASS |
| E12 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-loc-nguoi-giu-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T15:03:49Z
  output: |
    dem-ca: đủ 5 ca, không ca nào bỏ qua

- eval: E2
  run_id: minted-bang-hang-loc-nguoi-giu-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T15:03:49Z
  output: |
    dem-ca: đủ 14 ca, không ca nào bỏ qua

- eval: E3
  run_id: minted-bang-hang-loc-nguoi-giu-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T15:03:49Z
  output: |
    dem-ca: đủ 29 ca, không ca nào bỏ qua

- eval: E4
  run_id: minted-bang-hang-loc-nguoi-giu-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T15:03:49Z
  output: |
    dem-ca: đủ 8 ca, không ca nào bỏ qua

- eval: E5
  run_id: r2-l5-1-20261220150349
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T15:03:49Z
  output: |
    dem-ca: đủ 2 ca, không ca nào bỏ qua

- eval: E6
  run_id: minted-bang-hang-loc-nguoi-giu-E6-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T15:03:49Z
  output: |
    1 failed, 11 passed (1.4m)
    ca bon-kho-sang-toi (khổ 360) dừng ở regionHydrated, tests/e2e/phone-list.ts:57:
    locator [data-slot="phone-filter-button"] khớp 2 phần tử (strict mode violation) nên toBeEnabled không chạy được.
    gac-hydration: 0 canh bao

- eval: E7
  run_id: bhk9m0j1a
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-20T15:03:49Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E8
  run_id: r2-l8-1-20261220150349
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T15:03:49Z
  output: |
    lượt thật từ f8bfc7408 + 28f165ddb, 9 tệp cũ đổi: xanh

- eval: E9
  run_id: minted-bang-hang-loc-nguoi-giu-E9-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T15:03:49Z
  output: |
    16 tệp giao diện ngoài bản đồ

- eval: E11
  run_id: minted-bang-hang-loc-nguoi-giu-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T15:03:49Z
  output: |
    dem-ca: đủ mọi ca, không ca nào bỏ qua

- eval: E12
  run_id: minted-bang-hang-loc-nguoi-giu-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T15:03:49Z
  output: |
    dem-ca: đủ 12 ca, không ca nào bỏ qua

- eval: E10
  run_id: 20261220150349
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-20T15:03:49Z
  screenshot: evidence/E10-1440-light-1-dau-bang.png
  observed: |
    1440 sáng: tiêu đề lưới là # | Căn | Toà | Dự án | Phân khu | Trạng thái | Giá chào | Về tay | Đầu chủ; cột «Đầu chủ» đứng ngay sau Về tay, đọc được. Các dòng: «Chưa ai giữ» hai lần, «[Tên] P», «[Tên] Q»; chân bảng «4 dòng». Danh sách lọc không bị che, ô tìm có tiêu điểm; chọn «Chưa ai giữ» thì dải lọc ghi «Đang lọc: Đầu chủ: Chưa ai giữ», còn 2 căn, chân bảng «2 / 4 dòng».
    360: điện thoại là danh sách thẻ, mỗi thẻ có dòng «Đầu chủ · Chưa ai giữ» hoặc «Đầu chủ · [Tên] P/Q»; bảng lọc xếp Giá chào, Về tay, Đầu chủ; «Lọc (1)» và «2 / 4 dòng» khớp dải lọc. «Chưa ai giữ» là cụm chữ riêng, tách khỏi tên người, và là giá trị duy nhất có số đếm 2. Sáng và tối cùng cấu trúc, độ tương phản đọc được.
  network_observed: n-a (driver)

Bộ test không chạy: eval do E6 (make check, npm run build).

Lệnh fail không gắn eval: không có. Lệnh fail của eval: bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E6 (eval E6).

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả ở HEAD lẫn baseline, chứng minh harness chứ không chứng minh feature; viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E9: lệnh node "$R/scripts/design-floor-khuon.mjs" --kiem --root . (nhóm luoi) xanh trên cả hai phía.

Baseline không đo:
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E1: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2869c89459b4e8d4f66a964eef4f054a8b36aac — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E2: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2869c89459b4e8d4f66a964eef4f054a8b36aac — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E3: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2869c89459b4e8d4f66a964eef4f054a8b36aac — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E4: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2869c89459b4e8d4f66a964eef4f054a8b36aac — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E5: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2869c89459b4e8d4f66a964eef4f054a8b36aac — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E6: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2869c89459b4e8d4f66a964eef4f054a8b36aac — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E8: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2869c89459b4e8d4f66a964eef4f054a8b36aac — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E11: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2869c89459b4e8d4f66a964eef4f054a8b36aac — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E12: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2869c89459b4e8d4f66a964eef4f054a8b36aac — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần, không có eval nhiều lượt chạy; không có pass_rate lẫn.

## Iterations

Round 1: lịch sử vòng 1 không có trong dữ liệu round này (xem bản round cũ).
Round 2: E6 failed — ca bon-kho-sang-toi ở khổ 360 dừng vì bộ chọn phone-filter-button khớp hai phần tử, nên phép đo thẻ và cột không chạy tới. Returned to implementation.
