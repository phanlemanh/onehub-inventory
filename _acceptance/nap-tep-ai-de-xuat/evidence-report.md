---
schema_version: 2
feature_slug: nap-tep-ai-de-xuat
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e1e7cf9ed6ee2a2bd11163203a67e38aad488291
human_signoff:
---

# Evidence Report: nap-tep-ai-de-xuat

Vòng 8. Mọi lệnh máy đều xanh, nhưng lượt rà tìm thấy 3 lỗi nằm trong hợp đồng (AC-2, che dữ liệu người), xem `review-findings.md`. Vì vậy verdict là REJECT.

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

không chạy theo hồ sơ: E6

## Evidence

- eval: E1
  run_id: minted-nap-tep-ai-de-xuat-E1-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T00:20:19Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1
    runs: 1, passes: 1

- eval: E2
  run_id: minted-nap-tep-ai-de-xuat-E2-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T00:20:19Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2
    runs: 1, passes: 1

- eval: E3
  run_id: minted-nap-tep-ai-de-xuat-E3-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T00:20:19Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3
    runs: 1, passes: 1

- eval: E4
  run_id: minted-nap-tep-ai-de-xuat-E4-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T00:20:19Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E4
    một lần chạy phủ E4, E10, E11, E12

- eval: E10
  run_id: minted-nap-tep-ai-de-xuat-E10-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T00:20:19Z
  output: |
    cùng lần chạy của E4 (khối b)

- eval: E11
  run_id: minted-nap-tep-ai-de-xuat-E11-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T00:20:19Z
  output: |
    cùng lần chạy của E4 (khối f)

- eval: E12
  run_id: minted-nap-tep-ai-de-xuat-E12-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T00:20:19Z
  output: |
    cùng lần chạy của E4 (khối c, d)

- eval: E5
  run_id: minted-nap-tep-ai-de-xuat-E5-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T00:20:19Z
  output: |
    bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5
    runs: 1, passes: 1

- eval: E7
  run_id: 20261216002019
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-16T00:20:19Z
  screenshot: evidence/E7-may-doan-1440-light.png
  observed: |
    Đã mở cả sáu khung bằng Read. Bước «Ghép cột» ở 1440 sáng: dòng «Giá chào» (hoà theo giá trị) có huy hiệu viền trung tính «Máy đoán», một câu lý do, hai nút «Là Diện tích» (máy đoán, đứng đầu) và «Là Giá chào»; dòng «Pháp lý» giữ «Đúng» và «Không phải»; dòng trường riêng «Hg», «Phí QL» có tên, kiểu đoán và hai nút. Ở 1024 tối cùng nội dung, chữ đọc được.
    Sau khi bấm: «Còn 1 câu», dòng «Giá chào» thành «Diện tích» từ «Cột 2» (nguồn: người chốt), dấu của «Phí QL» biến mất, «Hg» còn dấu. Với khách giả lỗi: bước ba tầng thường, không huy hiệu, không dải báo, «Còn 2 câu». Huy hiệu trung tính là khác biệt đã ghi (d-20261214T215042Z-45) so với ảnh thiết kế.
  network_observed: n-a (driver)

- eval: E9
  run_id: minted-nap-tep-ai-de-xuat-E9-r8
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T00:20:19Z
  output: |
    3 tệp giao diện ngoài bản đồ

- eval: E13
  run_id: minted-nap-tep-ai-de-xuat-E13-r8
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-16T00:20:19Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ai-de-xuat-SUITE-make_check-r8
  exit_code: 0
  verified_at: 2026-12-16T00:20:19Z

- cmd: npm run build
  run_id: minted-nap-tep-ai-de-xuat-SUITE-build-r8
  exit_code: 0
  verified_at: 2026-12-16T00:20:19Z

### Hội đồng judgment (đề xuất)

- eval: E8
  judged_by: hội đồng 3 lens, panel giữ nguyên từ round 7 — inputs không đổi, không chấm lại; rationale xem round đó
  proposal: PASS
  votes:
    - domain-correctness: PASS (r7)
    - operational-feasibility: PASS (r7)
    - spec-alignment: PASS (r7)
  human_override:  # chi nguoi ghi

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh khung chứ không phải tính năng):
- E9: lệnh `design-floor-khuon.mjs --kiem --root .` xanh cả hai phía. Đây là bộ chấm tự khai không đo được import-wizard.tsx, hình bước ghép cột do E7 đo; coi là regression-guard có chủ ý.

Baseline không đo:
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 7: REJECT — lượt rà tìm lỗi che dữ liệu; đã sửa ở 7bb1b091d và e1e7cf9ed.
Round 8: mọi eval máy xanh; REJECT vì 3 lỗi trong hợp đồng (AC-2: tên viết tắt hai chữ, xưng hô không dấu, dấu nối có khoảng trắng) còn lọt che. Trả về triển khai.
