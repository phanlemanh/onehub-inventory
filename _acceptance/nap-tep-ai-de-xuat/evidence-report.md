---
schema_version: 2
feature_slug: nap-tep-ai-de-xuat
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 246c6c7355869b72e215cfb64144f4823c251cf1
human_signoff:
---

# Evidence Report: nap-tep-ai-de-xuat

Vòng 7. Mọi eval máy đều xanh; verdict REJECT vì review tìm ra 4 finding trong hợp đồng (AC-1, AC-2, AC-4, AC-5), xem review-findings.md.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-7 | script | PASS |
| E5 | AC-8 | test | PASS |
| E7 | AC-3 | ui-check | PASS |
| E8 | AC-8 | judgment | đề xuất PASS, chờ người chốt |
| E9 | AC-3 | script | PASS |
| E10 | AC-1 | script | PASS (mang từ vòng 1) |
| E11 | AC-4 | script | PASS (mang từ vòng 1) |
| E12 | AC-5 | script | PASS |
| E13 | AC-3 | script | PASS |

không chạy theo hồ sơ: E6

## Evidence

- eval: E1
  run_id: minted-nap-tep-ai-de-xuat-E1-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T21:46:56Z
  output: |
    Chạy 1 lần, qua 1 lần, không phương sai. tests/nap-tep-ai-de-xuat.test.ts xanh.

- eval: E2
  run_id: minted-nap-tep-ai-de-xuat-E2-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T21:46:56Z
  output: |
    Chạy 1 lần, qua 1 lần, không phương sai. Bộ kiểm rò rỉ tests/nap-tep-ai-ro-ri.test.ts xanh.

- eval: E3
  run_id: minted-nap-tep-ai-de-xuat-E3-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T21:46:56Z
  output: |
    Chạy 1 lần, qua 1 lần, không phương sai. tests/nap-tep-ai-man.test.tsx xanh.

- eval: E4
  run_id: minted-nap-tep-ai-de-xuat-E4-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T21:46:56Z
  output: |
    Chạy 1 lần (chung với E12), qua 1 lần, không phương sai. tests/db/nap-tep-ai-de-xuat.db.test.ts xanh trên Postgres của dãy.

- eval: E12
  run_id: minted-nap-tep-ai-de-xuat-E12-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T21:46:56Z
  output: |
    Cùng lần chạy với E4 (khối c, d): lỗi, quá giờ, sai khuôn, không khoá đều trả danh sách rỗng, nhật ký không mang chữ của tệp.

- eval: E5
  run_id: minted-nap-tep-ai-de-xuat-E5-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-15T21:46:56Z
  output: |
    Chạy 1 lần, qua 1 lần, không phương sai. Bài dò một cửa vào lớp llm xanh.

- eval: E9
  run_id: minted-nap-tep-ai-de-xuat-E9-r7
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-15T21:46:56Z
  output: |
    3 tệp giao diện ngoài bản đồ

- eval: E13
  run_id: minted-nap-tep-ai-de-xuat-E13-r7
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-15T21:46:56Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E7
  run_id: minted-nap-tep-ai-de-xuat-E7-r7
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-15T21:46:56Z
  screenshot: evidence/E7-may-doan-1440-light.png
  observed: |
    E7-may-doan-1440-light.png (Ghép cột, light): header «Còn 2 câu». Row Giá chào (Cần người) has an outlined neutral «Máy đoán» badge, the reason «Diện tích — Số từ 38 đến 52 có phần lẻ, giống diện tích m2», and two buttons named after the fields, «Là Diện tích» first and «Là Giá chào» second. Row Pháp lý (hint question on a close name; machine guess matches the question): badge, reason, and «Đúng» and «Không phải». Custom-field rows: Hg shows badge, «Hướng — Đông, Tây, Nam là hướng của căn», «Đúng» and «Không phải»; Phí QL shows badge, «Trường riêng «Phí quản lý» · Số — …», «Đúng» and «Không phải»; Ghi chú has no mark. Text is readable. E7-may-doan-1024-dark.png: same content in dark, row order identical, layout reflowed to narrow width, no overflow, all text readable with good contrast. E7-dung-1440-light.png: after the press on the tie row, «Còn 1 câu»; Diện tích now maps to Cột 2 (source: người chốt, «Người chọn»), Giá chào set to «Tệp không có»; Pháp lý still marked; on the custom row Phí QL after «Đúng» the mark is gone and it reads «Số · lưu tên «Phí quản lý»»; Hg still has the mark. The sticky header sits mid-page, an artifact of the full-page capture, not a product defect. E7-dung-1024-dark.png: same state in dark, «Còn 1 câu», Phí QL without the mark, readable (sticky header artifact again). E7-cua-loi-1440-light.png and E7-cua-loi-1024-light.png: with the guess door failing, the Ghép cột step is the three-tier one: «Còn 2 câu», Giá chào with «Đúng» and «Là Diện tích», Pháp lý with «Đúng» and «Không phải», no «Máy đoán» badge, no alert banner, no custom-field marks. Design-pass dung-canh--1440--light.png: reasons and buttons sit in the same positions; the one difference is the badge, neutral outlined here versus magenta there, per the recorded owner decision. All consistent with Expected.
  network_observed: n-a (driver)

- eval: E10
  run_id: minted-nap-tep-ai-de-xuat-E10-r1
  exit_code: 0
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-nap-tep-ai-de-xuat-E11-r1
  exit_code: 0
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-14T23:29:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Judgment

- eval: E8
  judged_by: judge panel (fresh context)
  proposal: PASS
  rationale: Ba thẩm phán cùng thấy năm tệp nói một luật mới; hai câu cũ trong 0055 có ghi chú «Đã được thay (hàng NT-E)» trỏ về 0082.
  votes:
    - domain-correctness: PASS — Cả năm tệp nói cùng một luật: AI chỉ được gọi qua suggest.ts, chỉ để đề xuất cho người bấm, chỉ gửi tên cột và ví dụ đã che. Hai câu cũ trong 0055 (dòng 40 và dòng 52) có ghi chú «Đã được thay (hàng NT-E)» trỏ tới 0082. Mô tả imports trong modules.yaml đã đổi. Trang 0082 nói luật «không AI» của hồ sơ nhap-excel được giữ làm sử liệu và nay do hàng NT-E thay.
    - operational-feasibility: PASS — Cả năm tệp cùng nói một luật mới; modules.yaml đã bỏ «AI-assisted planning call» và có chú thích «Row NT-E (decision 0082)». import-template.md và hợp đồng trỏ về NT-E hay 0082. Hai dòng dài của hợp đồng (33 và 38) bị lược khỏi kết quả tìm kiếm nên thẩm phán chưa đọc được.
    - spec-alignment: PASS — 0082 và modules.yaml nói chỉ suggest.ts gọi src/ai. Hai chỗ của 0055 còn nhắc «không AI» đều có ghi chú trỏ về 0082. Câu «lần nạp sau cùng dạng không gọi AI» trong import-template.md nói về lần nạp đã có mẫu nhập, không phải luật cấm AI.
  human_override:  # chi nguoi ghi

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ai-de-xuat-SUITE-make_check-r7
  exit_code: 0
  verified_at: 2026-12-15T21:46:56Z

- cmd: npm run build
  run_id: minted-nap-tep-ai-de-xuat-SUITE-build-r7
  exit_code: 0
  verified_at: 2026-12-15T21:46:56Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline): E9 (lệnh design-floor-khuon.mjs --kiem --root .). Đây là bước chấm khuôn, giữ làm regression-guard có chủ ý; hình của bước ghép cột do E7 đo.

Baseline khong do:
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 7: không eval máy nào đỏ; REJECT vì 4 finding trong hợp đồng (AC-1 lời gọi lẫn tệp khi mở bước 2 lúc đang đọc tệp thứ hai; AC-5, AC-4, AC-2 ba bài đo không bắt được lỗi đã gieo thử). Quay lại bước thực hiện. Lịch sử các vòng trước nằm trong run-log.jsonl.
