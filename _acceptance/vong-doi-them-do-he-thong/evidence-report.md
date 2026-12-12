---
schema_version: 2
feature_slug: vong-doi-them-do-he-thong
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e4f49a5c783adea58807ed5e3f5c3a8ef47be76a
human_signoff: Manh Phan 2026-12-13
---

# Evidence Report: vong-doi-them-do-he-thong

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-vong-doi-them-do-he-thong-E1-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.test.vong_doi
  verified_at: 2026-12-12T16:51:08Z
  output: |
    npx vitest run tests/vong-doi-thao-tac.test.ts --coverage.enabled=false --reporter=verbose
    Duration  135.67s (tests 100%)

- eval: E2
  run_id: minted-vong-doi-them-do-he-thong-E2-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.test.vong_doi
  verified_at: 2026-12-12T16:51:08Z
  output: |
    npx vitest run tests/vong-doi-thao-tac.test.ts --coverage.enabled=false --reporter=verbose
    Duration  135.67s (tests 100%)

- eval: E3
  run_id: minted-vong-doi-them-do-he-thong-E3-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.test.vong_doi
  verified_at: 2026-12-12T16:51:08Z
  output: |
    npx vitest run tests/vong-doi-thao-tac.test.ts --coverage.enabled=false --reporter=verbose
    Duration  135.67s (tests 100%)

- eval: E4
  run_id: minted-vong-doi-them-do-he-thong-E4-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.test.vong_doi
  verified_at: 2026-12-12T16:51:08Z
  output: |
    npx vitest run tests/vong-doi-thao-tac.test.ts --coverage.enabled=false --reporter=verbose
    Duration  135.67s (tests 100%)

- eval: E5
  run_id: minted-vong-doi-them-do-he-thong-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/vong-doi-them-do-he-thong/rang/khong-doi.sh
  verified_at: 2026-12-12T16:51:08Z
  output: |
    bash _acceptance/vong-doi-them-do-he-thong/rang/khong-doi.sh b7d1124b7ff5e2af1de2cacbfbc50cf62027dcf0
    khong-doi: pha do dung cau

- eval: E6
  run_id: minted-vong-doi-them-do-he-thong-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-12T16:51:08Z
  output: |
    make check
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-vong-doi-them-do-he-thong-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-12T16:51:08Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào xanh trên cả hai phía; E1 đến E4 đỏ trên baseline (có phân biệt), E5 và E6 không đo được baseline (lý do ở dưới).

Baseline khong do
- bash _acceptance/vong-doi-them-do-he-thong/rang/khong-doi.sh b7d1124b7ff5e2af1de2cacbfbc50cf62027dcf0: bo qua baseline: tep _acceptance/vong-doi-them-do-he-thong/rang/khong-doi.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — mọi eval đều chạy một lần, xác định, không có eval nhiều lượt.

## Iterations

Round 1: E1, E2, E3, E4, E5, E6 đều đạt; không eval nào hỏng.

## Bộ trình duyệt — chạy ngoài lượt chấm

Lệnh suite `DATABASE_URL= make e2e` KHÔNG chạy trong lượt chấm này: lượt đầu (cùng round 1) bị chặn vì lệnh này vượt trần 600 giây của công cụ và bị ngắt khi tác tử chấm kết thúc. Theo quyết định của giám sát đợt (G-1212-51b), dãy chạy lệnh ấy trong shell của mình dưới bộ giữ nhịp, trên đúng commit được chấm, và ghi nhật ký vào hồ sơ; các phần còn lại đi qua lượt chấm.

- cmd: DATABASE_URL= make e2e
  commit: e4f49a5c783adea58807ed5e3f5c3a8ef47be76a
  exit_code: 0
  started_at: 2026-12-12T16:50:50Z
  finished_at: 2026-12-12T17:18:31Z
  output: |
    2414 skipped
    2294 passed (27.7m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
  log: _acceptance/vong-doi-them-do-he-thong/evidence/e2e-r2/e2e.log.gz (meta.txt cùng thư mục)
