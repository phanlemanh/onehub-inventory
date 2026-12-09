---
schema_version: 2
feature_slug: nang-kit-3-6-0
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 03eccc275998dbb2445914bed4529ae89549a152
human_signoff: Phan Le Manh 2026-12-06
---

# Evidence Report: nang-kit-3-6-0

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
| E12 | AC-11 | script | PASS |
| E13 | AC-11 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nang-kit-3-6-0-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-6-0/rang/settings.mjs
  verified_at: 2026-12-06T03:11:47Z
  output: |
    settings: marketplace delivery-loop (phanlemanh/delivery-loop) at ref v3.6.0; the only line changed from origin/main; 6 plugins on, equal to the kit v3.6.0 marketplace

- eval: E2
  run_id: minted-nang-kit-3-6-0-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-6-0/rang/tag.mjs
  verified_at: 2026-12-06T03:11:47Z
  output: |
    tag: v3.6.0 on phanlemanh/delivery-loop peels to d3c1dc91; 6 plugin versions as in the matrix (5 at 3.6.0)

- eval: E3
  run_id: minted-nang-kit-3-6-0-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-6-0/rang/ci-line.mjs
  verified_at: 2026-12-06T03:11:47Z
  output: |
    ci-line: ci.yml differs from origin/main only in KIT_TAG of the gate job, v3.5.0 -> v3.6.0; ci-kit-tag.patch applied to the base gives HEAD

- eval: E4
  run_id: r1-l4-1-20261206031147
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-6-0/rang/kiem-ban-cai.mjs
  verified_at: 2026-12-06T03:11:47Z
  output: |
    kiem-ban-cai: kiem-ban-cai.mjs of v3.6.0 --ref v3.6.0 exit 0: TỔNG KẾT: ĐẠT 8/8 — v3.6.0 (d3c1dc91) cài đúng tag

- eval: E5
  run_id: minted-nang-kit-3-6-0-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-6-0/rang/kit-diff.mjs
  verified_at: 2026-12-06T03:11:47Z
  output: |
    kit-diff: 4 kit executors (script.product_map, design.floor, design.khuon, design.ui_check) run files under acceptance-gate/scripts or lib, all present in v3.6.0

- eval: E6
  run_id: minted-nang-kit-3-6-0-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-6-0/rang/gate-control.mjs
  verified_at: 2026-12-06T03:11:47Z
  output: |
    gate-control: on HEAD against origin/main both kits print the same 124 verdict lines

- eval: E7
  run_id: minted-nang-kit-3-6-0-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-6-0/rang/signed-cards.mjs
  verified_at: 2026-12-06T03:11:47Z
  output: |
    signed-cards: 123 records signed-off or machine-cleared at 9142054e (merge-base); gate cards of kit v3.5.0 and v3.6.0 byte-identical for all 123

- eval: E8
  run_id: minted-nang-kit-3-6-0-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-6-0/rang/gate-branch.mjs
  verified_at: 2026-12-06T03:11:47Z
  output: |
    gate-branch: kit v3.6.0 (KIT_TAG of ci.yml) ran 4 rules on HEAD against origin/main; 1 VIOLATION lines, all naming nang-kit-3-6-0

- eval: E11
  run_id: 47601227626
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-6-0/rang/ci-run.mjs
  verified_at: 2026-12-06T03:11:47Z
  output: |
    ci-run: gate job of run 47601227626 on d37c2bdd ran with KIT_TAG v3.6.0; pre-merge-check rules ran=4

- eval: E9
  run_id: minted-nang-kit-3-6-0-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-06T03:11:47Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E10
  run_id: minted-nang-kit-3-6-0-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-6-0/rang/two-way.mjs
  verified_at: 2026-12-06T03:11:47Z
  output: |
    ℹ duration_ms 858604.52675

- eval: E12
  run_id: minted-nang-kit-3-6-0-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-6-0/rang/keys-kiem.mjs
  verified_at: 2026-12-06T03:11:47Z
  output: |
    keys-kiem: so-khoa.cjs --kiem of v3.5.0 (72 keys) and v3.6.0 (74): 0 red, 0 yellow, route_out_of_contract, merge_on_signoff, red_on_base «bật» in both; v3.6.0 adds only suites_from_ci, suites_from_ci_workflow, both «vắng»; the 3 opt

- eval: E13
  run_id: minted-nang-kit-3-6-0-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-6-0/rang/key-reads.mjs
  verified_at: 2026-12-06T03:11:47Z
  output: |
    key-reads: the 2 opt-in keys of v3.6.0 and the 3 of v3.5.0 read absent; scripts/doc-ci-trang-thai.cjs of v3.6.0 reads suites_from_ci as off; no evals.yaml declares carry_inputs

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-nang-kit-3-6-0-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-06T03:11:47Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nang-kit-3-6-0-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-06T03:11:47Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

### Baseline khong do

- node _acceptance/nang-kit-3-6-0/rang/settings.mjs: bo qua baseline: tep _acceptance/nang-kit-3-6-0/rang/settings.mjs co o cay dang kiem nhung chua co o merge-base 9142054e1531577d661ff02c2e46886e5495a61f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-6-0/rang/tag.mjs: bo qua baseline: tep _acceptance/nang-kit-3-6-0/rang/tag.mjs co o cay dang kiem nhung chua co o merge-base 9142054e1531577d661ff02c2e46886e5495a61f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-6-0/rang/ci-line.mjs: bo qua baseline: tep _acceptance/nang-kit-3-6-0/rang/ci-line.mjs co o cay dang kiem nhung chua co o merge-base 9142054e1531577d661ff02c2e46886e5495a61f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-6-0/rang/kiem-ban-cai.mjs: bo qua baseline: tep _acceptance/nang-kit-3-6-0/rang/kiem-ban-cai.mjs co o cay dang kiem nhung chua co o merge-base 9142054e1531577d661ff02c2e46886e5495a61f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-6-0/rang/kit-diff.mjs: bo qua baseline: tep _acceptance/nang-kit-3-6-0/rang/kit-diff.mjs co o cay dang kiem nhung chua co o merge-base 9142054e1531577d661ff02c2e46886e5495a61f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-6-0/rang/gate-control.mjs: bo qua baseline: tep _acceptance/nang-kit-3-6-0/rang/gate-control.mjs co o cay dang kiem nhung chua co o merge-base 9142054e1531577d661ff02c2e46886e5495a61f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-6-0/rang/signed-cards.mjs: bo qua baseline: tep _acceptance/nang-kit-3-6-0/rang/signed-cards.mjs co o cay dang kiem nhung chua co o merge-base 9142054e1531577d661ff02c2e46886e5495a61f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-6-0/rang/gate-branch.mjs: bo qua baseline: tep _acceptance/nang-kit-3-6-0/rang/gate-branch.mjs co o cay dang kiem nhung chua co o merge-base 9142054e1531577d661ff02c2e46886e5495a61f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-6-0/rang/ci-run.mjs: bo qua baseline: tep _acceptance/nang-kit-3-6-0/rang/ci-run.mjs co o cay dang kiem nhung chua co o merge-base 9142054e1531577d661ff02c2e46886e5495a61f — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node --test _acceptance/nang-kit-3-6-0/rang/two-way.mjs: bo qua baseline: tep _acceptance/nang-kit-3-6-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 9142054e1531577d661ff02c2e46886e5495a61f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-6-0/rang/keys-kiem.mjs: bo qua baseline: tep _acceptance/nang-kit-3-6-0/rang/keys-kiem.mjs co o cay dang kiem nhung chua co o merge-base 9142054e1531577d661ff02c2e46886e5495a61f — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-6-0/rang/key-reads.mjs: bo qua baseline: tep _acceptance/nang-kit-3-6-0/rang/key-reads.mjs co o cay dang kiem nhung chua co o merge-base 9142054e1531577d661ff02c2e46886e5495a61f — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: all 13 evals passed; no failed eval, no judgment item, no mixed pass_rate.

### Re-pin lần 1 — 2026-12-06, do nhánh chính tiến (PR #190, #193) sau lượt chấm; gộp vào nhánh
run_id: repin-20261206T041406Z-47233
sha: 03eccc275998dbb2445914bed4529ae89549a152 · suites: 3 lệnh exit 0 · evals: 13/13 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
