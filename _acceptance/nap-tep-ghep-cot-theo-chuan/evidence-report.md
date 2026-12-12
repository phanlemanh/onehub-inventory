---
schema_version: 2
feature_slug: nap-tep-ghep-cot-theo-chuan
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2d77d7900dea79eb21831e45d58b8dfc67dd6824
human_signoff:
---

# Evidence Report: nap-tep-ghep-cot-theo-chuan

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-1 | test | PASS |
| E3 | AC-8 | test | PASS |
| E4 | AC-4 | script | PASS |
| E11 | AC-3 | script | PASS |
| E12 | AC-5 | script | PASS |
| E13 | AC-6 | script | PASS |
| E14 | AC-7 | script | PASS |
| E6 | AC-9 | script | PASS |
| E7 | AC-1 | script | PASS |
| E8 | AC-1 | ui-check | PASS |
| E9 | AC-1 | script | PASS |
| E10 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T11:24:47Z
  output: |
    chay.sh E1 hoàn tất, mã thoát 0 (ma trận 20 ca của tests/nhap-tep-ghep-cot.test.ts xanh).

- eval: E2
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T11:24:47Z
  output: |
    chay.sh E2 hoàn tất, mã thoát 0 (tests/nhap-tep-ghep-cot-man.test.tsx xanh).

- eval: E3
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T11:24:47Z
  output: |
    chay.sh E3 hoàn tất, mã thoát 0 (bảng số mỗi tệp đạt ngưỡng đã ký).

- eval: E4
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T11:24:47Z
  output: |
    chay.sh E4 hoàn tất, mã thoát 0 (ca trường riêng và ghép mẫu một phần chủ nhà, Postgres dãy p).

- eval: E11
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T11:24:47Z
  output: |
    Cùng lệnh chay.sh E4 (chạy một lần), phần (e) tên mượn từ trang cùng dạng xanh.

- eval: E12
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T11:24:47Z
  output: |
    Cùng lệnh chay.sh E4 (chạy một lần), phần (b) mã ghép toà, tầng, căn xanh.

- eval: E13
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T11:24:47Z
  output: |
    Cùng lệnh chay.sh E4 (chạy một lần), phần (c) nạp lại tệp đổi tên cột xanh.

- eval: E14
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E14-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T11:24:47Z
  output: |
    Cùng lệnh chay.sh E4 (chạy một lần), phần (d) cột chủ nhà bị chặn owner-column xanh.

- eval: E6
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T11:24:47Z
  output: |
    chay.sh E6 hoàn tất, mã thoát 0 (bộ tệp thử qua cửa xem trước, mọi ô là giá trị hoặc được giữ chữ gốc).

- eval: E7
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T11:24:47Z
  output: |
    2 passed (4.1m)

- eval: E8
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-12T11:24:47Z
  screenshot: evidence/E8-step1.png
  observed: |
    Frames saved: E8-step1.png (1440 light), E8-step1b.png (1024 dark), E8-step2.png (1440 light, folded rows open), all opened with Read. The four column heads read "Sản phẩm cần biết", "Lấy từ cột", "Ví dụ trong tệp", "Máy đoán thế nào"; badge "Còn 1 câu"; nine rows (Căn, Diện tích, Loại hình, Giá chào, Điều kiện phí, Trạng thái, Pháp lý, Khu, mã dây), each with a column choice and three examples.
    Seven rows carry the blue "Máy sửa" mark with a source ("nguồn: từ điển" or "nguồn: đọc giá trị"); Giá chào and Khu add "tên lấy từ trang Trang tính2". Exactly one yellow row, Trạng thái, "Cần người", with buttons "Đúng" and "Không phải", matching yellowRows = 1 in dap-an.json and "Còn 1 câu".
    Three folded rows (11 thông tin khác tệp không có; 5 cột giữ làm trường riêng; 4 cột hồ sơ chủ nhà · 1 cột số thứ tự) match dap-an.json counts 11, 5, 4, 1; opened rows list them. Legible on light and dark, no overlapping or clipped text.
  network_observed: n-a (driver)
  output: |
    Sáu điểm của ui-check đều đạt trên ba khung E8-step1.png, E8-step1b.png, E8-step2.png; không mở máy chủ dev, chỉ đọc ảnh.

- eval: E9
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-12T11:24:47Z
  output: |
    2 tệp giao diện ngoài bản đồ (không có dòng «lệch:» cho nhóm luong-nhieu-buoc)

- eval: E10
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-12T11:24:47Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ghep-cot-theo-chuan-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-12T11:24:47Z

- cmd: npm run build
  run_id: minted-nap-tep-ghep-cot-theo-chuan-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-12T11:24:47Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay (evals.yaml khong doi tu lan baseline cuoi). Moi eval ghi baseline n-a.

Eval không phân biệt (xanh cả trên HEAD lẫn baseline), chứng minh khung chạy chứ không phải tính năng; xác nhận là regression-guard có chủ ý hoặc viết lại để khẳng định hành vi mới:
- E9 (`node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`)

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E8 failed (S4 reject on E8 and the per-batch re-guess finding). Returned to implementation.
Round 2: all 13 evals passed on commit 2d77d7900dea79eb21831e45d58b8dfc67dd6824; no judgment item pending.
