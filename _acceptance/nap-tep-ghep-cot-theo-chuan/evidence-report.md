---
schema_version: 2
feature_slug: nap-tep-ghep-cot-theo-chuan
verdict: REJECT
failed_evals: ["E8"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 13c2bee40e97b0f079c3306376f1c4fdcc0cd3aa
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
| E8 | AC-1 | ui-check | REJECT |
| E9 | AC-1 | script | PASS |
| E10 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T09:08:01Z
  output: |
    bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E1
    đã chạy xong, không có dòng lỗi

- eval: E2
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T09:08:01Z
  output: |
    bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E2
    đã chạy xong, không có dòng lỗi

- eval: E3
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T09:08:01Z
  output: |
    bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E3
    đã chạy xong, không có dòng lỗi

- eval: E4
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T09:08:01Z
  output: |
    bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E4
    một lần chạy chung cho E4, E11, E12, E13, E14; đã xong, không có dòng lỗi

- eval: E11
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T09:08:01Z
  output: |
    cùng lệnh với E4 (phần e của ca trường riêng và ghép mẫu một phần chủ nhà)

- eval: E12
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T09:08:01Z
  output: |
    cùng lệnh với E4 (phần b của ca trường riêng và ghép mẫu một phần chủ nhà)

- eval: E13
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T09:08:01Z
  output: |
    cùng lệnh với E4 (phần c của ca trường riêng và ghép mẫu một phần chủ nhà)

- eval: E14
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E14-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T09:08:01Z
  output: |
    cùng lệnh với E4 (phần d của ca trường riêng và ghép mẫu một phần chủ nhà)

- eval: E6
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T09:08:01Z
  output: |
    bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E6
    đã chạy xong, không có dòng lỗi

- eval: E7
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T09:08:01Z
  output: |
    2 passed (3.9m)

- eval: E8
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E8-r1
  exit_code: 1
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-12T09:08:01Z
  screenshot: evidence/E8-step1.png
  observed: |
    1440-sang: bảng bốn cột đọc rõ (Sản phẩm cần biết / Lấy từ cột / Ví dụ trong tệp / Máy đoán thế nào). Chín dòng: Căn, Diện tích, Loại hình, Giá chào, Điều kiện phí, Trạng thái, Pháp lý, Khu, mã dây; mỗi dòng có cột chọn và ba ví dụ. Dòng đã đoán có dấu «Máy sửa» kèm nguồn (từ điển / đọc giá trị). Đúng một dòng vàng «Trạng thái» có nhãn «Cần người» và hai nút «Đúng» và «Không phải». Huy hiệu «Còn 1 câu» khớp một dòng vàng. Ba dòng gập: «11 thông tin khác tệp không có», «5 cột giữ làm trường riêng của sàn», «4 cột hồ sơ chủ nhà · 1 cột số thứ tự». Khớp dap-an.json (yellowRows 1, missing 11, custom 5, owner 4, sequence 1; hai cột mượn từ Trang tính2 có ghi nguồn trang). Không chữ đè nhau, không ô cắt chữ. mo-goi-1440-sang: mở gói thấy 11 dòng «Tệp không có cột này», 5 trường riêng (Giữ nguyên / Bỏ cột), phần chủ nhà và số thứ tự; chữ rõ. 1024-toi: nền tối đọc được, màu vàng thành nâu, nhưng ô chọn cột bị CẮT CHỮ: dòng Trạng thái hiện «Tình trạng» (đủ là «Tình trạng căn»), dòng Pháp lý hiện «LÀM SỐ C» (đủ là «LÀM SỐ CHƯA»). Ví dụ cũng ngắt giữa mã: «TĐ3–/01», «LK–/XK».
  network_observed: n-a (driver)
  output: |
    Frames lưu: E8-step1.png (1440 sáng), E8-step1b.png (1024 tối), E8-step2.png (1440 sáng mở gói), E8-network.txt.
    Đạt: bốn đầu cột đúng và đọc được; mỗi dòng có thứ cần biết, cột, ví dụ, dấu Máy sửa hoặc dòng vàng Cần người; «Còn 1 câu» khớp một dòng vàng; ba dòng gập khớp dap-an.json; ở 1440 sáng không chữ đè, không ô cắt chữ.
    Không đạt: ở 1024 tối ô chọn cột cắt chữ («Tình trạng căn» thành «Tình trạng», «LÀM SỐ CHƯA» thành «LÀM SỐ C»), vi phạm «không ô cắt chữ».
    Ghi chú: không bật dev server vì bước chỉ đọc ảnh có sẵn.

- eval: E9
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E9-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-12T09:08:01Z
  output: |
    2 tệp giao diện ngoài bản đồ

- eval: E10
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E10-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-12T09:08:01Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ghep-cot-theo-chuan-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-12T09:08:01Z

- cmd: npm run build
  run_id: minted-nap-tep-ghep-cot-theo-chuan-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-12T09:08:01Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên bản mới lẫn bản cũ): E9 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`). Đây là bước chấm khuôn, cần viết lại để khẳng định hành vi mới hoặc xác nhận là chốt hồi quy có chủ ý.

Lệnh fail không gắn eval: `ui-check:E8` thuộc eval E8 (đã liệt kê trong failed_evals).

Baseline không đo:
- bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1a747c18335692d3a4023806b7bcb82b0749b546 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1a747c18335692d3a4023806b7bcb82b0749b546 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1a747c18335692d3a4023806b7bcb82b0749b546 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1a747c18335692d3a4023806b7bcb82b0749b546 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1a747c18335692d3a4023806b7bcb82b0749b546 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1a747c18335692d3a4023806b7bcb82b0749b546 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E8 failed — ở khổ 1024 nền tối, ô chọn cột cắt chữ («Tình trạng căn» hiện «Tình trạng», «LÀM SỐ CHƯA» hiện «LÀM SỐ C») và ví dụ ngắt giữa mã. Returned to implementation.
