---
schema_version: 2
feature_slug: autonomy-proof-gate
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: cfca58f7d60c93b5eb29ca25a4932c832d5f78e7
human_signoff: Manh Phan 2026-12-01
---

# Evidence Report: autonomy-proof-gate

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 1) |
| E2 | AC-2 | script | PASS (mang từ vòng 1) |
| E3 | AC-3 | script | PASS (mang từ vòng 1) |
| E4 | AC-4 | script | PASS (mang từ vòng 1) |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |

## Analyst

carried tu round 1 — baseline khong do lai round nay.

Eval green tren ca HEAD lan baseline (khong phan biet): none. Cac lenh suite xanh ca hai phia la regression-guard binh thuong, khong liet ke.

## Evidence

- eval: E1
  run_id: minted-autonomy-proof-gate-E1-r1
  exit_code: 0
  carried_from_round: 1
  baseline: n-a
  verifier: _acceptance/autonomy-proof-gate/rang/tiers.mjs
  verified_at: 2026-12-01T08:24:03Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-autonomy-proof-gate-E2-r1
  exit_code: 0
  carried_from_round: 1
  baseline: n-a
  verifier: _acceptance/autonomy-proof-gate/rang/codeowners.mjs
  verified_at: 2026-12-01T08:24:03Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-autonomy-proof-gate-E3-r1
  exit_code: 0
  carried_from_round: 1
  baseline: n-a
  verifier: _acceptance/autonomy-proof-gate/rang/gate-every-pr.mjs
  verified_at: 2026-12-01T08:24:03Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: r1-l4-1-20261201082403
  exit_code: 0
  carried_from_round: 1
  baseline: n-a
  verifier: _acceptance/autonomy-proof-gate/rang/signoff-still.mjs
  verified_at: 2026-12-01T08:24:03Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-autonomy-proof-gate-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-proof-gate/rang/ruleset.mjs
  verified_at: 2026-12-01T08:42:16Z
  output: |
    ruleset: "repo-setup: protect default branch" is active on the default branch and requires check, secret-scan, conventional-title, conventional-commits, gate; rebase merges are off; production still requires @phanlemanh and keeps its branch

- eval: E6
  run_id: minted-autonomy-proof-gate-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-proof-gate/rang/change-set.mjs
  verified_at: 2026-12-01T08:42:16Z
  output: |
    change-set: 27 files changed: the owner's two policy lines, the one CODEOWNERS line, and only this record, its design doc and wiki log otherwise; the base ranks it high; it merges into origin/main; 7 commits pass the base's rule

- eval: E7
  run_id: bm9t4avmp
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/autonomy-proof-gate/rang/two-way.mjs
  verified_at: 2026-12-01T08:42:16Z
  output: |
    node --test chay xong, khong bai nao do; duration_ms 180155.549333

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-autonomy-proof-gate-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-01T08:42:16Z

- cmd: npm run build
  run_id: minted-autonomy-proof-gate-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-01T08:42:16Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-autonomy-proof-gate-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-01T08:42:16Z

## Known limits

## Ngoài hợp đồng

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: moi eval xanh nhung con mot muc trong hop dong (AC-6): change-set xep bac PR bang luat cua HEAD thay vi luat cua nhanh goc. Tra ve implementation.
Round 2: sua bang commit cfca58f7 (xep bac bang luat cua nhanh goc); E5, E6, E7 va ba lenh suite chay lai va xanh; E1 den E4 mang tu round 1 vi delta khong cham paths cua chung.
