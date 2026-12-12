---
schema_version: 2
feature_slug: bo-chip-cho-nha-dia-chi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e32e3f9644ff2cce5ce9fff8d26b1c5cc37f2a6b
human_signoff: Manh Phan 2026-12-13
---

# Evidence Report: bo-chip-cho-nha-dia-chi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-4 | test | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | script | PASS |
| E6 | AC-3 | script | PASS |
| E4 | AC-1 | script | PASS |
| E5 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bo-chip-cho-nha-dia-chi-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh
  verified_at: 2026-12-12T14:14:22Z
  output: |
    bash _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh E1
    (ma tran 14 hang cua tests/dang-nhap-giu-du-bo-loc.test.ts, khong co dong loi)

- eval: E2
  run_id: minted-bo-chip-cho-nha-dia-chi-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh
  verified_at: 2026-12-12T14:14:22Z
  output: |
    5 passed (33.1s)

- eval: E3
  run_id: minted-bo-chip-cho-nha-dia-chi-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh
  verified_at: 2026-12-12T14:14:22Z
  output: |
    3 passed (24.7s)

- eval: E6
  run_id: minted-bo-chip-cho-nha-dia-chi-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh
  verified_at: 2026-12-12T14:14:22Z
  output: |
    3 passed (24.7s)

- eval: E4
  run_id: minted-bo-chip-cho-nha-dia-chi-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh
  verified_at: 2026-12-12T14:14:22Z
  output: |
    10 passed (54.4s)

- eval: E5
  run_id: minted-bo-chip-cho-nha-dia-chi-E5-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-12T14:14:22Z
  output: |
    design-floor-s4: khong co ma mau tho tren tep giao dien vong cham

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bo-chip-cho-nha-dia-chi-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-12T14:14:22Z

- cmd: npm run build
  run_id: minted-bo-chip-cho-nha-dia-chi-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-12T14:14:22Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bo-chip-cho-nha-dia-chi-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-12T14:14:22Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên code mới lẫn baseline): E5 (config:executors.design.floor). Đây là lưới bắt buộc của kho cho mọi vòng chạm thư mục giao diện, là regression-guard có chủ ý, không phải bằng chứng cho AC-1.

Baseline không đo
- bash _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh E1: bo qua baseline: tep _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh E2: bo qua baseline: tep _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh E3: bo qua baseline: tep _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh E6: bo qua baseline: tep _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh E4: bo qua baseline: tep _acceptance/bo-chip-cho-nha-dia-chi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: lịch sử round cũ không được truyền vào bước này.
Round 2: tất cả eval và lệnh suite xanh; không có mục cần người chốt.
