---
schema_version: 2
feature_slug: khung-luoi-va-ngan-chi-tiet-3
verdict: BLOCKED
failed_evals: []
reason: "E11 (ui-check) cannot run: it needs three frame sets that are not in this checkout. (1) `_acceptance/khung-luoi-va-ngan-chi-tiet-3/evidence/sau/` is missing, so none of the 13 named frames exist. (2) `evidence/truoc/` is missing, so there are no before frames from main f1a80b3e. (3) `_acceptance/khung-luoi-va-ngan-chi-tiet-3/cong-pham-vi/` (the clickable build the owner approved at the scope gate) is missing and not tracked in git. No spec or script in the repo writes frames to `evidence/sau/` or `evidence/truoc/`. Steps 2, 3 and 4 were not done and nothing was judged against Expected. No server was started."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: be7b3ac23389663727854318a4aafa3b415eca7f
human_signoff:
---

# Evidence Report: khung-luoi-va-ngan-chi-tiet-3

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 2) |
| E2 | AC-2 | script | PASS (mang từ vòng 2) |
| E3 | AC-3 | script | PASS (mang từ vòng 2) |
| E4 | AC-4 | script | PASS (mang từ vòng 2) |
| E5 | AC-5 | script | PASS |
| E6 | AC-5 | script | PASS |
| E7 | AC-6 | script | PASS (mang từ vòng 2) |
| E8 | AC-7 | script | PASS (mang từ vòng 2) |
| E9 | AC-8 | script | PASS (mang từ vòng 2) |
| E10 | AC-9 | script | PASS |
| E11 | AC-1 | ui-check | BLOCKED |
| E12 | AC-1 | script | PASS (mang từ vòng 1) |
| E13 | AC-3 | script | PASS |

## Evidence

- eval: E5
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T07:30:01Z
  output: |
    2 passed (1.2m)

- eval: E6
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T07:30:01Z
  output: |
    Duration  2.23s (import 39%, environment 25%, transform 19%, tests 16%)

- eval: E10
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T07:30:01Z
  output: |
    90 passed (6.6m)

- eval: E13
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-13T07:30:01Z
  output: |
    design-floor-s4 printed no raw hex line.

- eval: E11
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E11-r3
  baseline: n-a
  verifier: config:executors.ui-check
  network_observed: n-a (driver)
  result: BLOCKED, the verifier could not run. No frame was saved, so there is no screenshot and no observed text.
  output: |
    Setup: the evidence directory `.acceptance-runs/khung-luoi-va-ngan-chi-tiet-3/s4-ui/20261213073001` was created. No frames were saved in it.
    Assertion 1, `evidence/sau/` exists with the 13 named frames: absent.
    Assertion 2, `evidence/truoc/` exists with matching frames: absent.
    Assertion 3, `cong-pham-vi/` of this slug exists: absent from the file system and from `git ls-files`.
    Assertion 4, a spec that generates sau/truoc frames exists: not found. Grep hits for `evidence/sau` belong to other slugs (vp13, khuon-tao-moi, sua-nhanh-tren-dien-thoai).
    No server was running on 127.0.0.1:3470. The numbered steps were not executed, so nothing was judged against Expected.

### Carry-forward (delta does not touch the paths of these evals)

- eval: E1
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-13T00:08:51Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-13T07:30:01Z

- cmd: npm run build
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-13T07:30:01Z

- cmd: DATABASE_URL= make e2e
  run_id: bjrg9bnh3
  exit_code: 0
  verified_at: 2026-12-13T07:30:01Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay

none — no eval was measured against a baseline this round, so none is listed as non-discriminating. Every `baseline:` field above reads n-a.

Failing commands with no eval: none.

## Variance

none — every eval ran once and is deterministic.

## Iterations

Round 1: only E12 was measured in this report's history (design mould check passed). Other evals were not run to a verdict in that round.
Round 2: E1, E2, E3, E4, E7, E8, E9 passed (verified 2026-12-13T03:29:13Z). The S4 browser run was red because the dev-server «Compiling» badge covered the call-save button; the owner chose the dev-indicator fix (commit 362eb5cb).
Round 3: E5, E6, E10, E13 and the three suite commands passed. E11 is BLOCKED because the frame sets `evidence/sau/`, `evidence/truoc/` and `cong-pham-vi/` are missing from this checkout. The remedy is to supply those frames or the spec that writes them, then re-run E11. It is not a code fix.
