---
schema_version: 2
feature_slug: adopt-app-frame-and-plugs
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: de95eac40775e7ba64435a97f76212ed05779b31
human_signoff: Phan Le Manh 2026-12-17
---

# Evidence Report: adopt-app-frame-and-plugs

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-2 | script | PASS |

## Evidence

- eval: E1
  run_id: b2he8ea8r
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-17T07:40:36Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E2
  run_id: minted-adopt-app-frame-and-plugs-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T07:40:36Z
  output: |
    frame: src/app/(app)/layout.tsx draws AppShell with every slot the page requires

- eval: E3
  run_id: minted-adopt-app-frame-and-plugs-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T07:40:36Z
  output: |
    plugs: 3 plug rows name their plug, each kept by Phan Le Manh in a marked answer

- eval: E4
  run_id: minted-adopt-app-frame-and-plugs-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T07:40:36Z
  output: |
    rules: 2 chosen plugs each name their skill (design:ux-copy, axe-core)

- eval: E5
  run_id: minted-adopt-app-frame-and-plugs-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T07:40:36Z
  output: |
    audit: P3 of design-assembly 0.140.2 names no src/components/templates/app-shell.tsx

- eval: E6
  run_id: minted-adopt-app-frame-and-plugs-E6-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.test.proof_gate
  verified_at: 2026-12-17T07:40:36Z
  output: |
    (no output tail captured; the proof_gate suite finished clean)

- eval: E7
  run_id: minted-adopt-app-frame-and-plugs-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T07:40:36Z
  output: |
    shape now: the commit under test differs from origin/main by 32 files, none under src/, and the same 3 rows

- eval: E8
  run_id: minted-adopt-app-frame-and-plugs-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/adopt-app-frame-and-plugs/rang/chay.sh
  verified_at: 2026-12-17T07:40:36Z
  output: |
    duration_ms 72461.64425

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-adopt-app-frame-and-plugs-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-17T07:40:36Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-adopt-app-frame-and-plugs-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-17T07:40:36Z

## Known limits

## Ngoài hợp đồng

## Analyst

Non-discriminating (green on both HEAD and baseline): E6 (`npx vitest run tools/proof_gate`). It is a regression guard for the proof_gate suite, not a measure of the new behaviour. Keep it as an intended guard.

Baseline khong do:
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- bash _acceptance/adopt-app-frame-and-plugs/rang/chay.sh frame: bo qua baseline: tep _acceptance/adopt-app-frame-and-plugs/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/adopt-app-frame-and-plugs/rang/chay.sh plugs: bo qua baseline: tep _acceptance/adopt-app-frame-and-plugs/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/adopt-app-frame-and-plugs/rang/chay.sh rules: bo qua baseline: tep _acceptance/adopt-app-frame-and-plugs/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/adopt-app-frame-and-plugs/rang/chay.sh audit: bo qua baseline: tep _acceptance/adopt-app-frame-and-plugs/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/adopt-app-frame-and-plugs/rang/chay.sh shape: bo qua baseline: tep _acceptance/adopt-app-frame-and-plugs/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/adopt-app-frame-and-plugs/rang/chay.sh two-way: bo qua baseline: tep _acceptance/adopt-app-frame-and-plugs/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 89a903b2f909046ea81bbd3023e97a9917dd0d55 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: the e2e suite command failed on the first run; returned to implementation (REJECT).
Round 2: E1 (make check) failed on tools/deploy/dat-khoa.test.ts, a file outside the declared paths; the measures also had gaps. Returned to implementation (REJECT).
Round 3: every eval and both suite commands passed on commit f08d89617f151cad6f6b8f48e12d9821ad23e44c; verdict PASS.

### Re-pin lần 1 — 2026-12-17, do gộp main eea04149c (PR 340 xoá dữ liệu liên hệ chạm src và tests)
run_id: repin-20261217T111231Z-36035
sha: de95eac40775e7ba64435a97f76212ed05779b31 · suites: 3 lệnh exit 0 · evals: 8/8 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ f08d896 (paths không giao phần đổi, không chạy lại): E2←minted-adopt-app-frame-and-plugs-E2-r3, E3←minted-adopt-app-frame-and-plugs-E3-r3, E4←minted-adopt-app-frame-and-plugs-E4-r3, E5←minted-adopt-app-frame-and-plugs-E5-r3, E6←minted-adopt-app-frame-and-plugs-E6-r3, E8←minted-adopt-app-frame-and-plugs-E8-r3 · chạy lại theo phần đổi: E1 (lệnh trùng một suite chung — suite luôn chạy), E7 (vùng bị chạm: src/app/(app)/contacts/page.tsx)
