---
schema_version: 2
feature_slug: roi-ho-so-doc-mot-lan
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: f1271c1851e4cf696275278c714a922c319f00b8
human_signoff:
---

# Evidence Report: roi-ho-so-doc-mot-lan

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | script | PASS |

## Evidence

Phần đầu ra giữ lại của mỗi lệnh chỉ gồm dòng xuất xứ máy và mã thoát. Các dòng tổng kết của từng phép đo (số lượt, câu «đạt») không có trong kết quả này.

- eval: E1
  run_id: minted-roi-ho-so-doc-mot-lan-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/roi-ho-so-doc-mot-lan/rang/chay.sh
  verified_at: 2026-12-25T01:27:22Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E2
  run_id: minted-roi-ho-so-doc-mot-lan-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/roi-ho-so-doc-mot-lan/rang/chay.sh
  verified_at: 2026-12-25T01:27:22Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E3
  run_id: minted-roi-ho-so-doc-mot-lan-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/roi-ho-so-doc-mot-lan/rang/chay.sh
  verified_at: 2026-12-25T01:27:22Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-roi-ho-so-doc-mot-lan-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-25T01:27:22Z

- cmd: npm run build
  run_id: minted-roi-ho-so-doc-mot-lan-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-25T01:27:22Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-roi-ho-so-doc-mot-lan-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-25T01:27:22Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được liệt là xanh ở cả HEAD lẫn baseline. Baseline không đo được cho E1, E2, E3, nên lượt này chưa cho biết các eval ấy có đỏ trên code cũ hay không.

Baseline không đo:

- bash _acceptance/roi-ho-so-doc-mot-lan/rang/chay.sh E1: bo qua baseline: tep _acceptance/roi-ho-so-doc-mot-lan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 910d3a40cf15f9d696710beed6480fefa2547e52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/roi-ho-so-doc-mot-lan/rang/chay.sh E2: bo qua baseline: tep _acceptance/roi-ho-so-doc-mot-lan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 910d3a40cf15f9d696710beed6480fefa2547e52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/roi-ho-so-doc-mot-lan/rang/chay.sh E3: bo qua baseline: tep _acceptance/roi-ho-so-doc-mot-lan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 910d3a40cf15f9d696710beed6480fefa2547e52 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1, E2, E3 đạt; make check, npm run build và DATABASE_URL= make e2e đạt. Verdict PASS.
