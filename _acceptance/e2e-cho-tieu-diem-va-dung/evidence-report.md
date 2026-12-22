---
schema_version: 2
feature_slug: e2e-cho-tieu-diem-va-dung
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 69b375b5910abb73641963399134c801dbca88cf
human_signoff: Phan Le Manh 2026-12-22
---

# Evidence Report: e2e-cho-tieu-diem-va-dung

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 3 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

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

Cả 8 eval và 3 lệnh suite đều đạt. Báo cáo ở trạng thái chờ người quyết: các mục soát còn mở nằm trong `review-findings.md`, gồm 3 mục mức thấp trong hợp đồng (AC-4, về độ chặt của phép kiểm tĩnh) và các mục ngoài hợp đồng.

`verified_at` trong các khối dưới đây là giờ lượt chấm được gọi.

## Evidence

- eval: E1
  run_id: minted-e2e-cho-tieu-diem-va-dung-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh
  verified_at: 2026-12-22T00:41:52Z
  output: |
    moi green: space moi DELAY_RAF=1000, 1 passed

    __EXIT=0

- eval: E2
  run_id: minted-e2e-cho-tieu-diem-va-dung-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh
  verified_at: 2026-12-22T00:41:52Z
  output: |
    cu red as expected: /^1202$/ (1440: Error: expect(locator).toHaveAttribute(expected) failed ⏎ Locator: locator('[data-slot="data-region-body"] tbody tr[data-row-id]').filter({ has: locator('[data-)

    __EXIT=0

- eval: E3
  run_id: minted-e2e-cho-tieu-diem-va-dung-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh
  verified_at: 2026-12-22T00:41:52Z
  output: |
    moi green: ac9 moi DELAY_RAF=1000, 1 passed

    __EXIT=0

- eval: E4
  run_id: minted-e2e-cho-tieu-diem-va-dung-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh
  verified_at: 2026-12-22T00:41:52Z
  output: |
    --thu: all 19 breaks named

    __EXIT=0

- eval: E5
  run_id: minted-e2e-cho-tieu-diem-va-dung-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh
  verified_at: 2026-12-22T00:41:52Z
  output: |
    moi green: toast moi SLOW_TOAST, 1 passed

    __EXIT=0

- eval: E6
  run_id: minted-e2e-cho-tieu-diem-va-dung-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh
  verified_at: 2026-12-22T00:41:52Z
  output: |
    --thu: all 9 breaks named

    __EXIT=0

- eval: E7
  run_id: minted-e2e-cho-tieu-diem-va-dung-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh
  verified_at: 2026-12-22T00:41:52Z
  output: |
    toast moi none: 2 passed, 2 skipped by the case, 4 listed — 360:passed 414:skipped 1024:skipped 1440:passed

    __EXIT=0

- eval: E8
  run_id: minted-e2e-cho-tieu-diem-va-dung-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-cho-tieu-diem-va-dung/rang/chay.sh
  verified_at: 2026-12-22T00:41:52Z
  output: |
    named · outside the row: tools/e2e_templates/settle.ts

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-e2e-cho-tieu-diem-va-dung-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-22T00:41:52Z

- cmd: npm run build
  run_id: minted-e2e-cho-tieu-diem-va-dung-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-22T00:41:52Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-e2e-cho-tieu-diem-va-dung-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-22T00:41:52Z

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

Round 2: tại commit eb0001d49 (khung hình trễ 1000 ms, phép kiểm tĩnh đọc trọn câu lời chờ), E1–E8 và ba lệnh suite đều đạt. Còn mục soát chờ người quyết.

### Re-pin lần 1 — 2026-12-22, do gộp nhánh chính có #413 (hàm chờ ngăn mở) và siết phép làm chậm lời báo của E5
run_id: repin-20261222T162805Z-42347
sha: 69b375b5910abb73641963399134c801dbca88cf · suites: 3 lệnh exit 0 · evals: 8/8 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/e2e-cho-tieu-diem-va-dung/rang/doi-chieu.mjs), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/e2e-cho-tieu-diem-va-dung/rang/doi-chieu.mjs), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/e2e-cho-tieu-diem-va-dung/rang/doi-chieu.mjs), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/e2e-cho-tieu-diem-va-dung/rang/doi-chieu.mjs), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/e2e-cho-tieu-diem-va-dung/rang/doi-chieu.mjs), E6 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/e2e-cho-tieu-diem-va-dung/rang/doi-chieu.mjs), E7 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/e2e-cho-tieu-diem-va-dung/rang/doi-chieu.mjs), E8 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/e2e-cho-tieu-diem-va-dung/rang/doi-chieu.mjs)
