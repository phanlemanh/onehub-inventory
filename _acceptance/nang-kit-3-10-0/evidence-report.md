---
schema_version: 2
feature_slug: nang-kit-3-10-0
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1915d4c7621da9570f32d7c8086a935ee5718835
human_signoff: Phan Le Manh 2026-12-21
---

# Evidence Report: nang-kit-3-10-0

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 2) |
| E2 | AC-2 | script | PASS (mang từ vòng 2) |
| E3 | AC-3 | script | PASS (mang từ vòng 2) |
| E4 | AC-4 | script | PASS (mang từ vòng 2) |
| E5 | AC-5 | script | PASS (mang từ vòng 2) |
| E12 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS (mang từ vòng 2) |
| E7 | AC-7 | script | PASS (mang từ vòng 2) |
| E8 | AC-8 | script | PASS |
| E9 | AC-8 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nang-kit-3-10-0-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/settings.mjs
  verified_at: 2026-12-20T06:25:29Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-nang-kit-3-10-0-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/tag.mjs
  verified_at: 2026-12-20T06:25:29Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-nang-kit-3-10-0-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/ci-line.mjs
  verified_at: 2026-12-20T06:25:29Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E4
  run_id: r2-l4-1-20261220062529
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/kiem-ban-cai.mjs
  verified_at: 2026-12-20T06:25:29Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-nang-kit-3-10-0-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/kit-diff.mjs
  verified_at: 2026-12-20T06:25:29Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-nang-kit-3-10-0-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/gate-closure.mjs
  verified_at: 2026-12-21T12:09:45Z
  output: |
    gate-closure: on HEAD against origin/main, kit v3.9.0 full, v3.10.0 full and v3.10.0 core-only print the same 203 verdict lines (rules ran=4); gate cards of nang-kit-3-10-0 byte-identical

- eval: E6
  run_id: minted-nang-kit-3-10-0-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/s4-args-same.mjs
  verified_at: 2026-12-20T06:25:29Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-nang-kit-3-10-0-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/dot-shape.mjs
  verified_at: 2026-12-20T06:25:29Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-nang-kit-3-10-0-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/gate-branch.mjs
  verified_at: 2026-12-21T12:09:45Z
  output: |
    gate-branch: kit v3.10.0 (KIT_TAG of ci.yml) ran 4 rules on HEAD against origin/main; 1 VIOLATION lines, all naming nang-kit-3-10-0

- eval: E9
  run_id: 50777091638
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/ci-run.mjs
  verified_at: 2026-12-21T12:09:45Z
  output: |
    ci-run: gate job of run 50777091638 on 5a23bbf0 ran with KIT_TAG v3.10.0; pre-merge-check rules ran=4

- eval: E10
  run_id: minted-nang-kit-3-10-0-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-21T12:09:45Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

- eval: E11
  run_id: minted-nang-kit-3-10-0-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-10-0/rang/two-way.mjs
  verified_at: 2026-12-21T12:09:45Z
  output: |
    ℹ duration_ms 595803.467583

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-nang-kit-3-10-0-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-21T12:09:45Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nang-kit-3-10-0-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-21T12:09:45Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet) khong the khang dinh: moi eval deu baseline n-a, khong eval nao duoc do tren code cu.

Baseline khong do
- node _acceptance/nang-kit-3-10-0/rang/gate-closure.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/gate-closure.mjs co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-10-0/rang/gate-branch.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/gate-branch.mjs co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-10-0/rang/ci-run.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/ci-run.mjs co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node --test _acceptance/nang-kit-3-10-0/rang/two-way.mjs: bo qua baseline: tep _acceptance/nang-kit-3-10-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base eb6aa942eae17a1934fa26d97c15f3c8f998e6af — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: BLOCKED — ha tang (khong phai loi code); chu ky chay lai o round sau.
Round 2: BLOCKED — e2e suite bi cong cu cat (timeout); E1-E7 xanh va duoc mang sang round 3.
Round 3: E9 (CI chua xong tren HEAD) va E10 (.next cu tren worktree mini dung chung) do ha tang o lan chay dau; chay lai tren 5a23bbf0 voi CI da xong: E8, E9, E10, E11, E12 va hai lenh suite xanh; E1-E7 mang sang tu round 2.

### Re-pin lần 1 — 2026-12-22, do gộp main d2639df8a (#385) vào nhánh nâng kit
run_id: repin-20261222T014915Z-25424
sha: 1915d4c7621da9570f32d7c8086a935ee5718835 · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ 5a23bbf (paths không giao phần đổi, không chạy lại): E1←minted-nang-kit-3-10-0-E1-r2, E2←minted-nang-kit-3-10-0-E2-r2, E3←minted-nang-kit-3-10-0-E3-r2, E4←r2-l4-1-20261220062529, E5←minted-nang-kit-3-10-0-E5-r2, E7←minted-nang-kit-3-10-0-E7-r2, E9←50777091638 · chạy lại theo phần đổi: E12 (vùng bị chạm: DESIGN.md), E6 (vùng bị chạm: _acceptance/nang-kit-3-10-0/contract.md), E8 (vùng bị chạm: DESIGN.md), E10 (lệnh trùng một suite chung — suite luôn chạy), E11 (vùng bị chạm: _acceptance/nang-kit-3-10-0/card.html)
