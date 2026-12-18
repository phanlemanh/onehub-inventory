---
schema_version: 2
feature_slug: bang-hang-ma-can-tron
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: f2b548c475754cc87876fd7107709772b6ae9b96
human_signoff:
---

# Evidence Report: bang-hang-ma-can-tron

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 6 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

Round 2. Mọi eval máy đều chạy xanh. Verdict là PENDING-JUDGMENT vì còn mục ngoài hợp đồng cần người quyết ở Cổng 2 (xem review-findings.md). Không có judge panel nào trong round này; không có eval ngẫu nhiên.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E1b | AC-2 | script | PASS |
| E1c | AC-3 | script | PASS |
| E2 | AC-8 | script | PASS |
| E3 | AC-4 | test | PASS |
| E4 | AC-6 | test | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-7 | script | PASS |
| E7 | AC-9 | ui-check | PASS |
| E8 | AC-9 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-ma-can-tron-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T15:38:10Z
  output: |
    bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E1 chạy 1 lần, 1 lần đạt; lệnh kết thúc với mã 0.
    Phần AC-1 (ca «ma tron» trên Postgres dãy Q) xanh.

- eval: E1b
  run_id: minted-bang-hang-ma-can-tron-E1b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T15:38:10Z
  output: |
    Cùng lệnh chay.sh E1 (phần AC-2, ca «mot kieu, cap that»): 1 lần chạy, 1 lần đạt; lệnh kết thúc với mã 0.

- eval: E1c
  run_id: minted-bang-hang-ma-can-tron-E1c-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T15:38:10Z
  output: |
    Cùng lệnh chay.sh E1 (phần AC-3, mã riêng «A-0501» và mã gốc đi kèm): 1 lần chạy, 1 lần đạt; lệnh kết thúc với mã 0.

- eval: E2
  run_id: minted-bang-hang-ma-can-tron-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T15:38:10Z
  output: |
    bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E2: 1 lần chạy, 1 lần đạt; lệnh kết thúc với mã 0.

- eval: E3
  run_id: minted-bang-hang-ma-can-tron-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T15:38:10Z
  output: |
    bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E3: 1 lần chạy, 1 lần đạt; lệnh kết thúc với mã 0.

- eval: E4
  run_id: minted-bang-hang-ma-can-tron-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T15:38:10Z
  output: |
    bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E4: 1 lần chạy, 1 lần đạt; lệnh kết thúc với mã 0.

- eval: E5
  run_id: minted-bang-hang-ma-can-tron-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T15:38:10Z
  output: |
    2 passed (26.7s)
    Lệnh kết thúc với mã 0.

- eval: E6
  run_id: minted-bang-hang-ma-can-tron-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T15:38:10Z
  output: |
    1 passed (16.8s)
    Lệnh kết thúc với mã 0.

- eval: E7
  run_id: minted-bang-hang-ma-can-tron-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-18T15:38:10Z
  screenshot: evidence/E7-ma-tron-1440-sang.png
  observed: |
    Đã mở từng frame bằng Read. 1440 nền sáng: cột Căn hiện trọn mã (LK01-01, LK01-02, S1.01-0501 … S1.02-1204), không «…» ở cột Căn; «…» chỉ ở cột Dự án. Ô lọc và chip mang «LK01-01», bảng còn 1/64 dòng; ⌘K gõ «LK01» ra 3 mục, mỗi mã một mục.
    360 nền tối: thẻ đọc mã trọn rồi dự án, không lặp dãy mã, chữ sáng rõ, không đè. Tựa ngăn hồ sơ chỉ là «LK01-01»; có thêm chip «Dự án: [MAU] Khu thấp tầng» do mở từ dự án. Khớp Expected.
  network_observed: n-a (driver)

- eval: E8
  run_id: minted-bang-hang-ma-can-tron-E8-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-18T15:38:10Z
  output: |
    5 tệp giao diện ngoài bản đồ
    Bước chấm khuôn không in dòng «lệch:» nào; lệnh kết thúc với mã 0.

- eval: E9
  run_id: minted-bang-hang-ma-can-tron-E9-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-18T15:38:10Z
  output: |
    Sàn thiết kế không thấy mã màu thô nào trên tệp giao diện hàng này chạm; lệnh kết thúc với mã 0.

- eval: E10
  run_id: minted-bang-hang-ma-can-tron-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-ma-can-tron/rang/chay.sh
  verified_at: 2026-12-18T15:38:10Z
  output: |
    bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E10: 1 lần chạy, 1 lần đạt; lệnh kết thúc với mã 0.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bang-hang-ma-can-tron-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-18T15:38:10Z

- cmd: npm run build
  run_id: minted-bang-hang-ma-can-tron-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-18T15:38:10Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bang-hang-ma-can-tron-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-18T15:38:10Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn baseline, chứng minh khung chứ không phải tính năng; đây là regression-guard có chủ ý của sàn thiết kế, cần người xác nhận):
- E8: config:executors.design.khuon
- E9: config:executors.design.floor

Baseline khong do
- bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E1: bo qua baseline: tep _acceptance/bang-hang-ma-can-tron/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b848e5c0a28ef62945303f6f0ea3fda021a19e9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E2: bo qua baseline: tep _acceptance/bang-hang-ma-can-tron/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b848e5c0a28ef62945303f6f0ea3fda021a19e9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E3: bo qua baseline: tep _acceptance/bang-hang-ma-can-tron/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b848e5c0a28ef62945303f6f0ea3fda021a19e9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E4: bo qua baseline: tep _acceptance/bang-hang-ma-can-tron/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b848e5c0a28ef62945303f6f0ea3fda021a19e9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E5: bo qua baseline: tep _acceptance/bang-hang-ma-can-tron/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b848e5c0a28ef62945303f6f0ea3fda021a19e9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E6: bo qua baseline: tep _acceptance/bang-hang-ma-can-tron/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b848e5c0a28ef62945303f6f0ea3fda021a19e9 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-ma-can-tron/rang/chay.sh E10: bo qua baseline: tep _acceptance/bang-hang-ma-can-tron/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b848e5c0a28ef62945303f6f0ea3fda021a19e9 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần và đạt đều; không có eval ngẫu nhiên hay flaky.

## Iterations

Round 1: lịch sử round trước không được truyền xuống round này; xem run-log.jsonl và các nhật ký evidence/do-truoc-khi-sua*.txt.
Round 2: 12 eval và 3 lệnh suite đều xanh; còn 6 lỗi trong hợp đồng (độ phủ của phép đo, chỉ mục) và 4 mục ngoài hợp đồng chờ người quyết, ghi ở review-findings.md. Verdict PENDING-JUDGMENT.
