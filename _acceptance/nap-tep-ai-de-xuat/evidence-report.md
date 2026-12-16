---
schema_version: 2
feature_slug: nap-tep-ai-de-xuat
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 391d9f419570dc37fd99a03a3b3083a3964c7b58
human_signoff:
---

# Evidence Report: nap-tep-ai-de-xuat

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-7 | script | PASS |
| E5 | AC-8 | test | PASS |
| E7 | AC-3 | ui-check | PASS |
| E8 | AC-8 | judgment | PASS (đề xuất của hội đồng, chờ người chốt) |
| E9 | AC-3 | script | PASS |
| E10 | AC-1 | script | PASS |
| E11 | AC-4 | script | PASS |
| E12 | AC-5 | script | PASS |
| E13 | AC-3 | script | PASS |
| E14 | AC-10 | test | PASS |

không chạy theo hồ sơ: E6

Verdict PENDING-JUDGMENT: mọi eval máy đều xanh; E8 là mục judgment, hội đồng đề xuất PASS nhưng chưa có human_override của người.

## Evidence

- eval: E1
  run_id: minted-nap-tep-ai-de-xuat-E1-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T06:26:49Z
  output: |
    chay.sh E1 chạy xong, ba tệp bài (tests/nap-tep-ai-de-xuat.test.ts, tests/nap-tep-ai-cho-qua.test.ts, tests/nap-tep-ai-cach-dem.test.ts) xanh.

- eval: E2
  run_id: minted-nap-tep-ai-de-xuat-E2-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T06:26:49Z
  output: |
    chay.sh E2 chạy xong, tests/nap-tep-ai-ro-ri.test.ts xanh.

- eval: E3
  run_id: minted-nap-tep-ai-de-xuat-E3-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T06:26:49Z
  output: |
    chay.sh E3 chạy xong, tests/nap-tep-ai-man.test.tsx xanh.

- eval: E4
  run_id: minted-nap-tep-ai-de-xuat-E4-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T06:26:49Z
  output: |
    chay.sh E4 chạy xong (một lần chạy phủ E4, E10, E11, E12), tests/db/nap-tep-ai-de-xuat.db.test.ts và bảng quyền API xanh.

- eval: E5
  run_id: minted-nap-tep-ai-de-xuat-E5-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T06:26:49Z
  output: |
    chay.sh E5 chạy xong, bài dò một cửa và tests/nap-tep-ai-mot-cua.test.ts xanh.

- eval: E7
  run_id: 20261216062649
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-16T06:26:49Z
  screenshot: evidence/E7-may-doan-1440-light.png
  observed: |
    Đã mở đủ 6 khung (1440 sáng, 1024 tối; trạng thái máy đoán, sau khi bấm, và khi cửa đề xuất trả lỗi) và ảnh thiết kế đã duyệt. Dòng cột hoà «Giá chào» có huy hiệu «Máy đoán» viền trung tính, một câu lý do, hai nút «Là Diện tích» (máy đoán, đứng đầu) và «Là Giá chào»; dòng Pháp lý giữ «Đúng» và «Không phải»; dòng trường riêng hiện tên «Phí quản lý», kiểu Số và hai nút.
    Sau khi bấm «Là Diện tích» và «Đúng» ở Phí QL, bộ đếm xuống từ «Còn 2 câu» còn «Còn 1 câu», dấu «Máy đoán» của Phí QL hết, các dòng không nhảy chỗ. Khung cửa lỗi trông như ba tầng thường: không huy hiệu «Máy đoán», không dải báo. Chữ đọc được ở cả hai chủ đề, không khung nào trái với expected.
  network_observed: n-a (driver)

- eval: E8
  judged_by: judge panel (domain-correctness, operational-feasibility, spec-alignment)
  verdict: PASS
  rationale: Ba lăng kính cùng thấy các câu «không AI» cũ còn lại đều có chú thích đã được thay trỏ về hàng NT-E và trang 0082; modules.yaml bỏ «AI-assisted planning call» và trỏ về 0082; trang mẫu nhập và hợp đồng nói cùng một luật mới.
  votes:
    - domain-correctness: PASS — 0055 giữ hai câu cũ nhưng mỗi câu có chú thích «Đã được thay (hàng NT-E)» trỏ về 0082; 0082 gọi tên luật «không AI» của hồ sơ nhap-excel là đã thay; modules.yaml và hai tài liệu mẫu nhập, hợp đồng nói cùng luật mới.
    - operational-feasibility: PASS — các tệp nói cùng một luật (một cửa suggest.ts, chỉ đề xuất, chỉ gửi tên cột và giá trị đã che hoặc đã biết); modules.yaml trỏ về 0082 và hàng NT-E.
    - spec-alignment: PASS — cả năm tệp nhất quán; hai câu cũ của 0055 có ghi chú thay thế, dòng imports trong modules.yaml đã sửa.
  human_override:  # chi nguoi ghi

- eval: E9
  run_id: minted-nap-tep-ai-de-xuat-E9-r9
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T06:26:49Z
  output: |
    3 tệp giao diện ngoài bản đồ

- eval: E10
  run_id: minted-nap-tep-ai-de-xuat-E10-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T06:26:49Z
  output: |
    Cùng lần chạy của E4 (khối b và h của tests/db/nap-tep-ai-de-xuat.db.test.ts) xanh.

- eval: E11
  run_id: minted-nap-tep-ai-de-xuat-E11-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T06:26:49Z
  output: |
    Cùng lần chạy của E4 (khối f) xanh.

- eval: E12
  run_id: minted-nap-tep-ai-de-xuat-E12-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T06:26:49Z
  output: |
    Cùng lần chạy của E4 (khối c và d) xanh.

- eval: E13
  run_id: minted-nap-tep-ai-de-xuat-E13-r9
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-16T06:26:49Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E14
  run_id: minted-nap-tep-ai-de-xuat-E14-r9
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T06:26:49Z
  output: |
    chay.sh E14 chạy xong, tests/nap-tep-doan-theo-so.test.ts và hai tệp bài của hồ sơ nap-tep-ghep-cot-theo-chuan xanh.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ai-de-xuat-SUITE-make_check-r9
  exit_code: 0
  verified_at: 2026-12-16T06:26:49Z

- cmd: npm run build
  run_id: minted-nap-tep-ai-de-xuat-SUITE-build-r9
  exit_code: 0
  verified_at: 2026-12-16T06:26:49Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh trên cả HEAD lẫn baseline, chứng minh harness chứ không phải tính năng): E9. Đây là bước chấm khuôn giao diện, xanh cả hai phía; xác nhận là regression-guard có chủ ý hoặc viết lại để đo hành vi mới (E7 đang đo hình của bước ghép cột).

Baseline khong do:
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E14: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 9: mọi eval máy xanh, chưa có lệnh fail nào ngoài eval; E8 chờ người chốt ở Gate 2. Lịch sử các round trước nằm trong run-log.jsonl.
