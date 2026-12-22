---
schema_version: 2
feature_slug: e2e-cho-tieu-diem-va-dung
verdict: BLOCKED
failed_evals: [E2]
reason: "E5 và E7 chưa có kết quả: lệnh `bash _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh E5` và `... chay.sh E7` bị công cụ dừng (exit 137) vì Claude Code đang tắt, không phải lệnh tự fail; không có dòng __EXIT và không chạy lại, cần người điều phối quyết định có chạy lại hay không. Ngoài ra E2 đã chạy trọn và đỏ."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 748d320e240d8c27776a207214ea7a7f14429fe6
human_signoff:
---

# Evidence Report: e2e-cho-tieu-diem-va-dung

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | FAIL |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | BLOCKED (bị công cụ dừng) |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | BLOCKED (bị công cụ dừng) |
| E8 | AC-8 | script | PASS |

E2: phần quét lớp A và chiều đỏ `--thu` (16 lần phá đều được gọi tên) đã qua. Phần trong trình duyệt không qua: bản sửa bỏ riêng lời chờ trước ArrowDown (`moi-bo-hang2`), dưới `DELAY_RAF=150` ở 1440, lại xanh thay vì đỏ ở bước chờ căn 1202.

E5 và E7: không có kết quả đạt hay trượt.

bộ test không chạy: eval đỏ E2 (`make check`, `npm run build`, `DATABASE_URL= make e2e`).

`verified_at` trong các khối dưới đây là giờ lượt chấm được gọi.

## Evidence

- eval: E1
  run_id: minted-e2e-cho-tieu-diem-va-dung-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh
  verified_at: 2026-12-22T00:24:13Z
  output: |
    moi green: space moi DELAY_RAF=150, 1 passed

    __EXIT=0

- eval: E2
  run_id: minted-e2e-cho-tieu-diem-va-dung-E2-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh
  verified_at: 2026-12-22T00:24:13Z
  output: |
    merge-base class A: 3 places (table 3)
    HEAD class A: 3 places (table 3)
    merge-base class A places without a focus wait (the defect): 290, 312
    class A: every place as the table says
    --thu: all 16 breaks named
    space moi-bo-hang2 DELAY_RAF=150 1440 passed
    space moi-bo-hang2 DELAY_RAF=150: cu did not go red — the injection does not show the race

    __EXIT=1

- eval: E3
  run_id: minted-e2e-cho-tieu-diem-va-dung-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh
  verified_at: 2026-12-22T00:24:13Z
  output: |
    moi green: ac9 moi DELAY_RAF=150, 1 passed

    __EXIT=0

- eval: E4
  run_id: minted-e2e-cho-tieu-diem-va-dung-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh
  verified_at: 2026-12-22T00:24:13Z
  output: |
    --thu: all 16 breaks named

    __EXIT=0

- eval: E5
  run_id: minted-e2e-cho-tieu-diem-va-dung-E5-r1
  exit_code: null
  killed_by_tool: true
  baseline: n-a
  verifier: _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh
  verified_at: 2026-12-22T00:24:13Z
  output: |
    This command was cut off: it was killed while Claude Code was shutting down, so any exit code comes from the kill, not from the command.
    (Không có dòng __EXIT=<n> nào: lệnh bị dừng trước khi khung bọc in dòng kết thúc.)
    Kiểm tra sau đó: không còn tiến trình chay.sh hay E5 nào đang chạy, thư mục scratchpad không có kết quả của lần chạy này.

- eval: E6
  run_id: minted-e2e-cho-tieu-diem-va-dung-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh
  verified_at: 2026-12-22T00:24:13Z
  output: |
    --thu: all 9 breaks named

    __EXIT=0

- eval: E7
  run_id: minted-e2e-cho-tieu-diem-va-dung-E7-r1
  exit_code: null
  killed_by_tool: true
  baseline: n-a
  verifier: _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh
  verified_at: 2026-12-22T00:24:13Z
  output: |
    This command was cut off: it was killed while Claude Code was shutting down, so any exit code comes from the kill, not from the command.
    (Không có dòng __EXIT=<n> nào trong đầu ra: khung bọc lệnh bị cắt trước khi in.)

- eval: E8
  run_id: minted-e2e-cho-tieu-diem-va-dung-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh
  verified_at: 2026-12-22T00:24:13Z
  output: |
    named · outside the row: tools/e2e_templates/settle.ts

    __EXIT=0

## Known limits

## Ngoài hợp đồng

Có mục ngoài hợp đồng chờ người quyết, ghi trong `review-findings.md`.

## Analyst

none — không eval nào được ghi là xanh trên cả HEAD lẫn baseline. Lưu ý: baseline không đo được cho cả 8 eval (xem dưới), nên dòng này không chứng minh eval nào đỏ trên code cũ.

Baseline không đo

- bash _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh E1: bo qua baseline: tep _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh E2: bo qua baseline: tep _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh E3: bo qua baseline: tep _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh E4: bo qua baseline: tep _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh E5: bo qua baseline: tep _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh E6: bo qua baseline: tep _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh E7: bo qua baseline: tep _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh E8: bo qua baseline: tep _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: E2 đỏ — bản bỏ lời chờ trước ArrowDown vẫn xanh dưới `DELAY_RAF=150`, nên phép tiêm không làm lộ lỗi ở chỗ này. E5 và E7 chưa có kết quả vì công cụ dừng lệnh. Lượt chấm kết thúc BLOCKED.
