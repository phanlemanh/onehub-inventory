---
schema_version: 2
feature_slug: du-lieu-thu
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b7a731bfca155db02c04c3d3c144fa32694f9339
human_signoff:
---

# Evidence Report: du-lieu-thu

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-5 | test | PASS |
| E7 | AC-6 | test | PASS |
| E8 | AC-7 | test | PASS |
| E9 | AC-8 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-10 | script | PASS |
| E12 | AC-10 | judgment | PENDING-JUDGMENT |
| E13 | AC-11 | script | PASS |
| E14 | AC-7 | script | PASS |

## Evidence

- eval: E1
  cmd: bash _acceptance/du-lieu-thu/rang/chay.sh kho
  run_id: minted-du-lieu-thu-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T05:49:42Z
  output: |
    kho: eight counts twice, address masked, no database

- eval: E2
  cmd: bash _acceptance/du-lieu-thu/rang/chay.sh nap
  run_id: minted-du-lieu-thu-E2-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T05:49:42Z
  output: |
    nap: read back from the database; every writing step of the guide, then a load that runs or refuses before writing

- eval: E3
  cmd: bash _acceptance/du-lieu-thu/rang/chay.sh cach-ly
  run_id: minted-du-lieu-thu-E3-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T05:49:42Z
  output: |
    Duration  13.78s (tests 99%, transform 1%, import 1%)

- eval: E4
  cmd: bash _acceptance/du-lieu-thu/rang/chay.sh ke-hoach
  run_id: minted-du-lieu-thu-E4-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T05:49:42Z
  output: |
    Duration  290ms (transform 45%, import 40%, tests 13%, worker 1%)

- eval: E5
  cmd: bash _acceptance/du-lieu-thu/rang/chay.sh ca-nhan
  run_id: minted-du-lieu-thu-E5-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T05:49:42Z
  output: |
    ca-nhan: the plan and every text the load left in the database keep to the placeholders

- eval: E6
  cmd: bash _acceptance/du-lieu-thu/rang/chay.sh moi-vao
  run_id: minted-du-lieu-thu-E6-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T05:49:42Z
  output: |
    moi-vao: newly invited members read the guide's numbers, and the guide's numbers are the plan's

- eval: E7
  cmd: bash _acceptance/du-lieu-thu/rang/chay.sh chu-kho
  run_id: minted-du-lieu-thu-E7-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T05:49:42Z
  output: |
    Duration  298ms (import 59%, transform 38%, tests 2%, worker 2%)

- eval: E8
  cmd: bash _acceptance/du-lieu-thu/rang/chay.sh mau-cu
  run_id: minted-du-lieu-thu-E8-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T05:49:42Z
  output: |
    Duration  11.37s (tests 99%, transform 1%, import 1%)

- eval: E9
  cmd: bash _acceptance/du-lieu-thu/rang/chay.sh cach-dung
  run_id: minted-du-lieu-thu-E9-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T05:49:42Z
  output: |
    cach-dung: all four refused before connecting, by script and make; so did tin-rao-doc-lai naming both; the control run connected

- eval: E10
  cmd: bash _acceptance/du-lieu-thu/rang/chay.sh chi-ban-thu
  run_id: minted-du-lieu-thu-E10-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T05:49:42Z
  output: |
    chi-ban-thu: another project refused before connecting

- eval: E11
  cmd: bash _acceptance/du-lieu-thu/rang/chay.sh huong-dan
  run_id: minted-du-lieu-thu-E11-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T05:49:42Z
  output: |
    huong-dan: fifteen sections whole, 14b and 18a on their real screens, 18b waits for #316, sign-in as chosen

- eval: E13
  cmd: bash _acceptance/du-lieu-thu/rang/chay.sh ma-ngau-nhien
  run_id: minted-du-lieu-thu-E13-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-lieu-thu/rang/chay.sh
  verified_at: 2026-12-15T05:49:42Z
  output: |
    ma-ngau-nhien: every link code random

- eval: E14
  cmd: DATABASE_URL= make e2e
  run_id: minted-du-lieu-thu-E14-r5
  exit_code: 0
  baseline: red
  verifier: không có nguồn
  verified_at: 2026-12-15T05:49:42Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Judgment

- eval: E12
  judged_by: judge panel (fresh context), đề xuất PASS
  verdict: PASS
  rationale: |
    Panel đề xuất PASS, ba lens; người quyết ở Cổng 2.
    - domain-correctness: PASS — bốn vai, sáu trạng thái hàng, sáu kết quả cuộc gọi khớp `pref` trong labels.yaml; bảng «Số đếm của một lần nạp» (11/90/50/60/6/14/3/3) khớp bảng «Dữ liệu ra» của design.md; các «Kỳ vọng» khớp AC-5; trang chỉ dùng `[Tên]`, `0900 000 0xx`, `@example.test`, `ten+dau-chu@…` và `c***@ten-mien`.
    - operational-feasibility: PASS — nhãn và số khớp như trên, không có dữ liệu cá nhân thật. Lưu ý nhỏ ngoài ba vế đã hỏi: «Gửi cho khách», «Chép tất cả», «So giá» và «Đã gỡ» không có `pref:` trong labels.yaml theo grep của lens này.
    - spec-alignment: PASS — bốn vai, sáu trạng thái, sáu kết quả cuộc gọi đúng `pref`; số đếm (60 hàng hiện tại chia 24+8+7+7+7+7) khớp design.md; «Kỳ vọng» khớp AC-5; không có dữ liệu cá nhân thật.
  required_evidence:
    - (judge không nêu bằng-chứng-thiếu)
  human_override:  # chi nguoi ghi

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-du-lieu-thu-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-15T05:49:42Z

- cmd: npm run build
  run_id: minted-du-lieu-thu-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-15T05:49:42Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều red trên baseline (có phân biệt) không áp dụng cho các eval mới: không có eval nào xanh ở cả hai phía. Chỉ E14 đo được baseline (red, có phân biệt); các eval còn lại không đo baseline vì là eval mới.

Baseline khong do:
- bash _acceptance/du-lieu-thu/rang/chay.sh kho: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh nap: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh cach-ly: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh ke-hoach: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh ca-nhan: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh moi-vao: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh chu-kho: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh mau-cu: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh cach-dung: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh chi-ban-thu: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh huong-dan: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/du-lieu-thu/rang/chay.sh ma-ngau-nhien: bo qua baseline: tep _acceptance/du-lieu-thu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval nhiều lần chạy đều đồng đều (không có eval nào chạy hơn một lần).

## Iterations

Round 5: mọi eval máy xanh, hai lệnh suite xanh; E12 (judgment, panel đề xuất PASS) chờ người quyết ở Cổng 2 nên verdict là PENDING-JUDGMENT. Lịch sử các vòng 2-4 nằm trong phần «Chiều đỏ đã chạy» của từng eval.
