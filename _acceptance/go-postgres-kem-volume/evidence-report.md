---
schema_version: 2
feature_slug: go-postgres-kem-volume
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 130e22b8e84979518c85472350a5ced66b16cead
human_signoff: Phan Le Manh 2026-12-24
---

# Evidence Report: go-postgres-kem-volume

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-5 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-go-postgres-kem-volume-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-postgres-kem-volume/rang/chay.sh
  verified_at: 2026-12-24T06:07:44Z
  output: |
    go-vol: 6/6 chỗ gỡ luôn ổ, đủ sáu chỗ của hồ sơ

    __EXIT=0

- eval: E2
  run_id: minted-go-postgres-kem-volume-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-postgres-kem-volume/rang/chay.sh
  verified_at: 2026-12-24T06:07:44Z
  output: |
    go-vol: db-down khi không có container: cả hai thoát 0

    __EXIT=0

- eval: E3
  run_id: minted-go-postgres-kem-volume-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-postgres-kem-volume/rang/chay.sh
  verified_at: 2026-12-24T06:07:44Z
  output: |
    go-vol: chiều đỏ: xoá ổ có tên thì báo «HONG: ổ có tên không còn»

    __EXIT=0

- eval: E4
  run_id: minted-go-postgres-kem-volume-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-postgres-kem-volume/rang/chay.sh
  verified_at: 2026-12-24T06:07:44Z
  output: |
    __EXIT=0

- eval: E5
  run_id: minted-go-postgres-kem-volume-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-postgres-kem-volume/rang/chay.sh
  verified_at: 2026-12-24T06:07:44Z
  output: |
    __EXIT=0

- eval: E6
  run_id: minted-go-postgres-kem-volume-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/go-postgres-kem-volume/rang/chay.sh
  verified_at: 2026-12-24T06:07:44Z
  output: |
    pha-diff: 9 chiều đỏ đều đỏ đúng

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-go-postgres-kem-volume-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-24T06:07:44Z

- cmd: npm run build
  run_id: minted-go-postgres-kem-volume-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-24T06:07:44Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-go-postgres-kem-volume-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-24T06:07:44Z

## Known limits

## Ngoài hợp đồng

- E2 và E6 (cùng E3) chưa khai bộ đọc lệnh gỡ trong `paths` (mức low).
- Ca đỏ «mất một trong sáu chỗ» chưa đo trường hợp mất một trong hai chỗ của cùng một tệp (mức medium).
- Bài quét không bắt danh sách đối số để trong biến hay đối số rời (mức low).

Chi tiết và đề xuất nằm trong review-findings.md.

## Analyst

Non-discriminating evals: none — không eval nào được ghi nhận xanh trên cả HEAD lẫn baseline. Baseline không được đo cho eval nào (xem dưới), nên lượt này không có bằng chứng A/B rằng các eval đỏ trên mã cũ.

Baseline khong do

- bash _acceptance/go-postgres-kem-volume/rang/chay.sh E1: bo qua baseline: tep _acceptance/go-postgres-kem-volume/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7b63049f429e34afda35fb2631330b813d3117f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-postgres-kem-volume/rang/chay.sh E2: bo qua baseline: tep _acceptance/go-postgres-kem-volume/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7b63049f429e34afda35fb2631330b813d3117f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-postgres-kem-volume/rang/chay.sh E3: bo qua baseline: tep _acceptance/go-postgres-kem-volume/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7b63049f429e34afda35fb2631330b813d3117f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-postgres-kem-volume/rang/chay.sh E4: bo qua baseline: tep _acceptance/go-postgres-kem-volume/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7b63049f429e34afda35fb2631330b813d3117f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-postgres-kem-volume/rang/chay.sh E5: bo qua baseline: tep _acceptance/go-postgres-kem-volume/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7b63049f429e34afda35fb2631330b813d3117f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/go-postgres-kem-volume/rang/chay.sh E6: bo qua baseline: tep _acceptance/go-postgres-kem-volume/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c7b63049f429e34afda35fb2631330b813d3117f — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1 đến E6 và ba lệnh suite đều đạt trên commit 130e22b8e.
