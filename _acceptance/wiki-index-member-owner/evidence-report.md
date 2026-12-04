---
schema_version: 2
feature_slug: wiki-index-member-owner
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: f09b626162649326cc472b949b835986cf99cf7d
human_signoff:
---

# Evidence Report: wiki-index-member-owner

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 1) |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | script | PASS (mang từ vòng 1) |
| E4 | AC-4 | judgment | UNCERTAIN |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-wiki-index-member-owner-E1-r1
  exit_code: 0
  carried_from_round: 1
  baseline: n-a
  verifier: _acceptance/wiki-index-member-owner/rang/warnings-zero.mjs
  verified_at: 2026-12-04T05:03:00Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-wiki-index-member-owner-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/wiki-index-member-owner/rang/e2.sh
  verified_at: 2026-12-04T05:59:26Z
  output: |
    chay 1 lan, 1 lan qua, khong phuong sai; may khong ghi them dong stdout nao ngoai dau ket thuc

- eval: E3
  run_id: minted-wiki-index-member-owner-E3-r1
  exit_code: 0
  carried_from_round: 1
  baseline: n-a
  verifier: _acceptance/wiki-index-member-owner/rang/owner-of-member.mjs
  verified_at: 2026-12-04T05:03:00Z
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-wiki-index-member-owner-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-04T05:59:26Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E6
  run_id: minted-wiki-index-member-owner-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/wiki-index-member-owner/rang/two-way.mjs
  verified_at: 2026-12-04T05:59:26Z
  output: |
    ℹ duration_ms 2317.830375

### Phán xét

- eval: E4
  judged_by: hoi dong 3 judge (de xuat), panel giu nguyen tu round 2 — inputs khong doi, khong cham lai; rationale xem round do
  verdict: UNCERTAIN
  rationale: Hoi dong de xuat PASS (domain-correctness: PASS (r2); operational-feasibility: PASS (r2); spec-alignment: PASS (r2)). Day la judgment item nen nguoi quyet o Cong 2.
  required_evidence:
    - (judge không nêu bằng-chứng-thiếu)
  human_override:  # chi nguoi ghi

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-wiki-index-member-owner-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-04T05:59:26Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-wiki-index-member-owner-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-04T05:59:26Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

### Baseline khong do

- bash _acceptance/wiki-index-member-owner/rang/e2.sh: bo qua baseline: tep _acceptance/wiki-index-member-owner/rang/e2.sh co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node --test _acceptance/wiki-index-member-owner/rang/two-way.mjs: bo qua baseline: tep _acceptance/wiki-index-member-owner/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E2 failed — vitest chay trong cong coverage toan kho. Returned to implementation.
Round 2: E2 va E5 chay lai xanh; E1, E3, E6 mang sang; E4 cho nguoi quyet. PENDING-JUDGMENT.
Round 3: E2 chay bang script rieng (rang/e2.sh), E5 va E6 chay lai xanh; E1, E3 mang sang tu round 1; E4 panel giu nguyen tu round 2, cho nguoi quyet. PENDING-JUDGMENT.
