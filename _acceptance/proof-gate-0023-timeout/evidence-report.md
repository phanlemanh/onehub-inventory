---
schema_version: 2
feature_slug: proof-gate-0023-timeout
verdict: REJECT
failed_evals: ["E2","E3"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5b7ef80e7d4ccd0ea54f8e9dfe833f633bb3472f
human_signoff:
---

# Evidence Report: proof-gate-0023-timeout

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-3 | test | PASS |
| E2 | AC-1, AC-2 | script | FAIL |
| E3 | AC-1, AC-2 | script | FAIL |
| E4 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-proof-gate-0023-timeout-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/proof-gate-0023-timeout/rang/chay.sh
  verified_at: 2026-12-08T09:01:33Z
  output: |
    chay.sh E1 hoàn tất, thoát 0 (bản đo đầy đủ nằm trong run-log).

- eval: E2
  run_id: minted-proof-gate-0023-timeout-E2-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/proof-gate-0023-timeout/rang/chay.sh
  verified_at: 2026-12-08T09:01:33Z
  output: |
    do: changed outside the test file: docs/superpowers/plans/2026-12-08-proof-gate-0023-timeout.md, docs/superpowers/specs/2026-12-08-proof-gate-0023-timeout-design.md

- eval: E3
  run_id: minted-proof-gate-0023-timeout-E3-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/proof-gate-0023-timeout/rang/chay.sh
  verified_at: 2026-12-08T09:01:33Z
  output: |
    SAI intact: changed outside the test file: docs/superpowers/plans/2026-12-08-proof-gate-0023-timeout.md, docs/superpowers/specs/2026-12-08-proof-gate-0023-timeout-design.md
    ok no-budget: the case has no budget of its own: the file is unchanged
    ok other-case: budget on a case other than «sổ của kho thật đọc được»: it("bỏ mục → thieu-tu-quy-hang", () => {
    ok assertion: more than the budget line changed: lines 932, 933
    SAI other-file: changed outside the test file: docs/superpowers/plans/2026-12-08-proof-gate-0023-timeout.md, docs/superpowers/specs/2026-12-08-proof-gate-0023-timeout-design.md, vitest.config.ts

- eval: E4
  run_id: minted-proof-gate-0023-timeout-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/proof-gate-0023-timeout/rang/chay.sh
  verified_at: 2026-12-08T09:01:33Z
  output: |
    e4: base red: Test timed out in 100ms

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-proof-gate-0023-timeout-SUITE-make_check-r1
  exit_code: 2
  verified_at: 2026-12-08T09:01:33Z
  output: |
    Lint dừng giữa chừng: ESLint không mở được tools/proof_gate/proof-gate-0023.e4-base.test.ts (tệp không tồn tại), make dừng ở bước lint.

- cmd: npm run build
  run_id: minted-proof-gate-0023-timeout-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-08T09:01:33Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-proof-gate-0023-timeout-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-08T09:01:33Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Ghi chú: không eval nào có baseline đo được, nên mục trên chỉ nghĩa là không có eval nào được xác định là xanh cả hai phía.

Lệnh fail không gắn eval: make check (lint dừng vì ESLint không mở được tệp tools/proof_gate/proof-gate-0023.e4-base.test.ts; tệp này chỉ do bộ đo E4 dựng tạm rồi xoá, nên bước lint của make check có thể đã bắt gặp nó giữa lúc E4 chạy song song hoặc còn sót).

### Baseline khong do

- bash _acceptance/proof-gate-0023-timeout/rang/chay.sh E1: bo qua baseline: tep _acceptance/proof-gate-0023-timeout/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e10a3a84816f9ce209ee7648da0f8cf47d2954c3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/proof-gate-0023-timeout/rang/chay.sh E2: bo qua baseline: tep _acceptance/proof-gate-0023-timeout/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e10a3a84816f9ce209ee7648da0f8cf47d2954c3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/proof-gate-0023-timeout/rang/chay.sh E3: bo qua baseline: tep _acceptance/proof-gate-0023-timeout/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e10a3a84816f9ce209ee7648da0f8cf47d2954c3 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/proof-gate-0023-timeout/rang/chay.sh E4: bo qua baseline: tep _acceptance/proof-gate-0023-timeout/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e10a3a84816f9ce209ee7648da0f8cf47d2954c3 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — moi eval multi-run deu dong nhat (khong eval nao co runs > 1)

## Iterations

Round 1: E2, E3 failed — phép đo xetTepDoi chỉ miễn tệp kiểm và _acceptance/, nên hai tài liệu docs/superpowers (thiết kế và kế hoạch của chính vòng này) bị tính là tệp đổi trái phép; ca other-file của E3 đỏ theo. make check cũng dừng ở bước lint. Returned to implementation.
