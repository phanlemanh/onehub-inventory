---
schema_version: 2
feature_slug: nang-kit-3-3-0
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 260158c4e825359c9ae171a3f63788fbc3dd3f28
human_signoff: Phan Le Manh 2026-11-30
---

# Evidence Report: nang-kit-3-3-0

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E11 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nang-kit-3-3-0-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/settings.mjs
  verified_at: 2026-11-30T02:17:01Z
  output: |
    settings: marketplace delivery-loop (phanlemanh/delivery-loop) at ref v3.3.0; the only line changed from origin/main; 6 plugins on, equal to the kit v3.3.0 marketplace

- eval: E2
  run_id: minted-nang-kit-3-3-0-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/tag.mjs
  verified_at: 2026-11-30T02:17:01Z
  output: |
    tag: v3.3.0 on phanlemanh/delivery-loop peels to c3db0a5c; 6 plugin versions as in the matrix (5 at 3.3.0)

- eval: E3
  run_id: minted-nang-kit-3-3-0-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/ci-line.mjs
  verified_at: 2026-11-30T02:17:01Z
  output: |
    ci-line: ci.yml differs from origin/main only in KIT_TAG of the gate job, v3.1.1 -> v3.3.0; ci-kit-tag.patch applied to the base gives HEAD

- eval: E4
  run_id: r3-l4-1-20261130021701
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/kiem-ban-cai.mjs
  verified_at: 2026-11-30T02:17:01Z
  output: |
    kiem-ban-cai: kiem-ban-cai.mjs of v3.3.0 --ref v3.3.0 passed: TỔNG KẾT: ĐẠT 8/8 — v3.3.0 (c3db0a5c) cài đúng tag

- eval: E5
  run_id: minted-nang-kit-3-3-0-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/kit-diff.mjs
  verified_at: 2026-11-30T02:17:01Z
  output: |
    kit-diff: 4 kit executors (script.product_map, design.floor, design.khuon, design.ui_check) run files under acceptance-gate/scripts or lib, all present in v3.3.0

- eval: E6
  run_id: minted-nang-kit-3-3-0-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/gate-control.mjs
  verified_at: 2026-11-30T02:17:01Z
  output: |
    gate-control: on HEAD against origin/main both kits print the same 95 verdict lines

- eval: E7
  run_id: b1u8ta8ir
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/signed-cards.mjs
  verified_at: 2026-11-30T02:17:01Z
  output: |
    signed-cards: 93 records signed-off or machine-cleared at 7e620f0b; gate cards of kit v3.1.1 and v3.3.0 byte-identical for 92; english-query-words differs only in the machine-check count line and one carried-evals line

- eval: E8
  run_id: b7m5khjx4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/gate-branch.mjs
  verified_at: 2026-11-30T02:17:01Z
  output: |
    gate-branch: kit v3.3.0 (KIT_TAG of ci.yml) ran 4 rules on HEAD against origin/main; 1 VIOLATION lines, all naming nang-kit-3-3-0

- eval: E11
  run_id: 46339887272
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/ci-run.mjs
  verified_at: 2026-11-30T02:17:01Z
  output: |
    ci-run: gate job of run 46339887272 on 260158c4 ran with KIT_TAG v3.3.0; pre-merge-check rules ran=4

- eval: E9
  run_id: minted-nang-kit-3-3-0-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-11-30T02:17:01Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E10
  run_id: minted-nang-kit-3-3-0-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-3-0/rang/two-way.mjs
  verified_at: 2026-11-30T02:17:01Z
  output: |
    ℹ duration_ms 368305.18075

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-nang-kit-3-3-0-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-11-30T02:17:01Z

- cmd: DATABASE_URL= make e2e
  run_id: bfjfbpi1y
  exit_code: 0
  verified_at: 2026-11-30T02:17:01Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào xanh trên cả hai phía; mọi baseline đều n-a (xem bên dưới), nên chưa có eval nào được chứng minh là phân biệt trên code cũ.

Baseline khong do

- node _acceptance/nang-kit-3-3-0/rang/settings.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/settings.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-3-0/rang/tag.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/tag.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-3-0/rang/ci-line.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/ci-line.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-3-0/rang/kiem-ban-cai.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/kiem-ban-cai.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-3-0/rang/kit-diff.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/kit-diff.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-3-0/rang/gate-control.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/gate-control.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-3-0/rang/signed-cards.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/signed-cards.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-3-0/rang/gate-branch.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/gate-branch.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-3-0/rang/ci-run.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/ci-run.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node --test _acceptance/nang-kit-3-3-0/rang/two-way.mjs: bo qua baseline: tep _acceptance/nang-kit-3-3-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 8f71564f544c2d6272de18b08403678637c01fd9 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 3: tất cả 11 eval (E1–E11) và hai lệnh suite chạy xanh trên 260158c4; không eval nào đỏ, không có mục cần người chấm. Lịch sử các round trước nằm trong run-log.jsonl.
