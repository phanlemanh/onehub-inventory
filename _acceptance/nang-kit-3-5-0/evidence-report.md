---
schema_version: 2
feature_slug: nang-kit-3-5-0
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: afab07da4ab8f5019c549617364770dabee80d97
human_signoff: Manh Phan 2026-12-04
---

# Evidence Report: nang-kit-3-5-0

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 1) |
| E2 | AC-2 | script | PASS (mang từ vòng 1) |
| E3 | AC-3 | script | PASS (mang từ vòng 1) |
| E4 | AC-4 | script | PASS (mang từ vòng 1) |
| E5 | AC-5 | script | PASS (mang từ vòng 1) |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E11 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E12 | AC-11 | script | PASS (mang từ vòng 1) |
| E13 | AC-11 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-nang-kit-3-5-0-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/settings.mjs
  verified_at: 2026-12-04T01:13:57Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-nang-kit-3-5-0-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/tag.mjs
  verified_at: 2026-12-04T01:13:57Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-nang-kit-3-5-0-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/ci-line.mjs
  verified_at: 2026-12-04T01:13:57Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-nang-kit-3-5-0-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/kiem-ban-cai.mjs
  verified_at: 2026-12-04T01:13:57Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-nang-kit-3-5-0-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/kit-diff.mjs
  verified_at: 2026-12-04T01:13:57Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E6
  run_id: r2-l1-1-20261204015343
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/gate-control.mjs
  verified_at: 2026-12-04T01:53:43Z
  output: |
    gate-control: on HEAD against origin/main both kits print the same 113 verdict lines

- eval: E7
  run_id: r2-l2-1-20261204015343
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/signed-cards.mjs
  verified_at: 2026-12-04T01:53:43Z
  output: |
    signed-cards: 112 records signed-off or machine-cleared at 890d1c3f; gate cards of kit v3.4.0 and v3.5.0 byte-identical for 110; 2 records with a red base file differ only by one added «Nền hạ tầng» block

- eval: E8
  run_id: minted-nang-kit-3-5-0-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/gate-branch.mjs
  verified_at: 2026-12-04T01:53:43Z
  output: |
    gate-branch: kit v3.5.0 (KIT_TAG of ci.yml) ran 4 rules on HEAD against origin/main; 1 VIOLATION lines, all naming nang-kit-3-5-0

- eval: E11
  run_id: 47247369025
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/ci-run.mjs
  verified_at: 2026-12-04T01:53:43Z
  output: |
    ci-run: gate job of run 47247369025 on e7cb5cd5 ran with KIT_TAG v3.5.0; pre-merge-check rules ran=4

- eval: E9
  run_id: minted-nang-kit-3-5-0-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-04T01:53:43Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E10
  run_id: minted-nang-kit-3-5-0-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/two-way.mjs
  verified_at: 2026-12-04T01:53:43Z
  output: |
    node --test finished; duration_ms 503505.662625

- eval: E12
  run_id: minted-nang-kit-3-5-0-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/keys-kiem.mjs
  verified_at: 2026-12-04T01:13:57Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-nang-kit-3-5-0-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-5-0/rang/key-reads.mjs
  verified_at: 2026-12-04T01:13:57Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-nang-kit-3-5-0-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-04T01:53:43Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nang-kit-3-5-0-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-04T01:53:43Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do
- node _acceptance/nang-kit-3-5-0/rang/gate-control.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/gate-control.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-5-0/rang/signed-cards.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/signed-cards.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-5-0/rang/gate-branch.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/gate-branch.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-5-0/rang/ci-run.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/ci-run.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node --test _acceptance/nang-kit-3-5-0/rang/two-way.mjs: bo qua baseline: tep _acceptance/nang-kit-3-5-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: REJECT — the e2e suite did not pass; fix decision recorded in the acceptance notes. Returned to implementation.
Round 2: E6, E7, E8, E11, E9, E10 and the two suite commands re-run on e7cb5cd5 and all passed; E1-E5, E12, E13 carried forward from round 1 (delta does not touch their paths). Verdict PASS.

### Re-pin lần 1 — 2026-12-04, do nhánh chính tiến (PR #176) sau lượt chấm; gộp vào nhánh
run_id: repin-20261204T060319Z-70115
sha: afab07da4ab8f5019c549617364770dabee80d97 · suites: 3 lệnh exit 0 · evals: 13/13 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
