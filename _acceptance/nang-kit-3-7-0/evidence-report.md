---
schema_version: 2
feature_slug: nang-kit-3-7-0
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ef0b75dbf1861bd28c7bad8d6ac06a290f3be408
human_signoff: Manh Phan 2026-12-10
---

# Evidence Report: nang-kit-3-7-0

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
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E12 | AC-11 | script | PASS |
| E13 | AC-11 | script | PASS |
| E14 | AC-11 | script | PASS |

không chạy theo hồ sơ: E11

## Evidence

- eval: E1
  run_id: minted-nang-kit-3-7-0-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-7-0/rang/settings.mjs
  verified_at: 2026-12-09T21:42:39Z
  output: |
    settings: marketplace delivery-loop (phanlemanh/delivery-loop) at ref v3.7.0; the only line changed from origin/main; 6 plugins on, equal to the kit v3.7.0 marketplace

- eval: E2
  run_id: minted-nang-kit-3-7-0-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-7-0/rang/tag.mjs
  verified_at: 2026-12-09T21:42:39Z
  output: |
    tag: v3.7.0 on phanlemanh/delivery-loop peels to b80a7fe3; 6 plugin versions as in the matrix (5 at 3.7.0)

- eval: E3
  run_id: minted-nang-kit-3-7-0-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-7-0/rang/ci-line.mjs
  verified_at: 2026-12-09T21:42:39Z
  output: |
    ci-line: ci.yml differs from origin/main only in KIT_TAG of the gate job, v3.6.0 -> v3.7.0; ci-kit-tag.patch applied to the base gives HEAD

- eval: E4
  run_id: minted-nang-kit-3-7-0-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-7-0/rang/kiem-ban-cai.mjs
  verified_at: 2026-12-09T21:42:39Z
  output: |
    kiem-ban-cai: kiem-ban-cai.mjs of v3.7.0 --ref v3.7.0 exit 0: TỔNG KẾT: ĐẠT 8/8 — v3.7.0 (b80a7fe3) cài đúng tag

- eval: E5
  run_id: minted-nang-kit-3-7-0-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-7-0/rang/kit-diff.mjs
  verified_at: 2026-12-09T21:42:39Z
  output: |
    kit-diff: 4 kit executors (script.product_map, design.floor, design.khuon, design.ui_check) run files under acceptance-gate/scripts or lib, all present in v3.7.0

- eval: E6
  run_id: r2-l6-1-20261209214239
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-7-0/rang/gate-control.mjs
  verified_at: 2026-12-09T21:42:39Z
  output: |
    gate-control: on HEAD against origin/main both kits print the same 147 verdict lines

- eval: E7
  run_id: minted-nang-kit-3-7-0-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-7-0/rang/signed-cards.mjs
  verified_at: 2026-12-09T21:42:39Z
  output: |
    signed-cards: 146 records signed-off or machine-cleared at 4a94bd2e (merge-base); gate cards of kit v3.6.0 and v3.7.0 byte-identical for all 146

- eval: E8
  run_id: r2-l8-1-20261209214239
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-7-0/rang/gate-branch.mjs
  verified_at: 2026-12-09T21:42:39Z
  output: |
    gate-branch: kit v3.7.0 (KIT_TAG of ci.yml) ran 4 rules on HEAD against origin/main; 1 VIOLATION lines, all naming nang-kit-3-7-0

- eval: E9
  run_id: r2-l9-1-20261209214239
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-09T21:42:39Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E10
  run_id: minted-nang-kit-3-7-0-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-7-0/rang/two-way.mjs
  verified_at: 2026-12-09T21:42:39Z
  output: |
    ℹ duration_ms 754356.141666

- eval: E12
  run_id: minted-nang-kit-3-7-0-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-7-0/rang/keys-kiem.mjs
  verified_at: 2026-12-09T21:42:39Z
  output: |
    keys-kiem: so-khoa.cjs --kiem of v3.6.0 (74 keys) and v3.7.0 (76): 0 red, 0 yellow, route_out_of_contract, merge_on_signoff, red_on_base «bật» in both; v3.7.0 adds only pre_push_premerge, repin_scope, both «vắng»; the 5 opt-in keys

- eval: E13
  run_id: minted-nang-kit-3-7-0-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-7-0/rang/key-reads.mjs
  verified_at: 2026-12-09T21:42:39Z
  output: |
    key-reads: the 2 opt-in keys of v3.7.0 and the 5 of 3.6.0 and 3.5.0 read absent; scripts/doc-ci-trang-thai.cjs reads suites_from_ci as off, scripts/truoc-khi-day.mjs reads pre_push_premerge as off, scripts/lib/lan-khoa.mjs reads repin_scope

- eval: E14
  run_id: minted-nang-kit-3-7-0-E14-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-7-0/rang/dot-and-scope.mjs
  verified_at: 2026-12-09T21:42:39Z
  output: |
    dot-and-scope: scripts/vung-phu-kho.cjs of v3.7.0 --base 4a94bd2e (merge-base) exit 0 with the rule on (risk_tiers.stale_scope: paths): vung-phu-kho: 147 hồ sơ · 0 eval mới phủ cả kho (so 4a94bd2e)

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-nang-kit-3-7-0-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-09T21:42:39Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nang-kit-3-7-0-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-09T21:42:39Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do

- node _acceptance/nang-kit-3-7-0/rang/settings.mjs: bo qua baseline: tep _acceptance/nang-kit-3-7-0/rang/settings.mjs co o cay dang kiem nhung chua co o merge-base 4a94bd2eeef30f247614974c248a7618da812002 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-7-0/rang/tag.mjs: bo qua baseline: tep _acceptance/nang-kit-3-7-0/rang/tag.mjs co o cay dang kiem nhung chua co o merge-base 4a94bd2eeef30f247614974c248a7618da812002 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-7-0/rang/ci-line.mjs: bo qua baseline: tep _acceptance/nang-kit-3-7-0/rang/ci-line.mjs co o cay dang kiem nhung chua co o merge-base 4a94bd2eeef30f247614974c248a7618da812002 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-7-0/rang/kiem-ban-cai.mjs: bo qua baseline: tep _acceptance/nang-kit-3-7-0/rang/kiem-ban-cai.mjs co o cay dang kiem nhung chua co o merge-base 4a94bd2eeef30f247614974c248a7618da812002 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-7-0/rang/kit-diff.mjs: bo qua baseline: tep _acceptance/nang-kit-3-7-0/rang/kit-diff.mjs co o cay dang kiem nhung chua co o merge-base 4a94bd2eeef30f247614974c248a7618da812002 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-7-0/rang/gate-control.mjs: bo qua baseline: tep _acceptance/nang-kit-3-7-0/rang/gate-control.mjs co o cay dang kiem nhung chua co o merge-base 4a94bd2eeef30f247614974c248a7618da812002 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-7-0/rang/signed-cards.mjs: bo qua baseline: tep _acceptance/nang-kit-3-7-0/rang/signed-cards.mjs co o cay dang kiem nhung chua co o merge-base 4a94bd2eeef30f247614974c248a7618da812002 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-7-0/rang/gate-branch.mjs: bo qua baseline: tep _acceptance/nang-kit-3-7-0/rang/gate-branch.mjs co o cay dang kiem nhung chua co o merge-base 4a94bd2eeef30f247614974c248a7618da812002 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node --test _acceptance/nang-kit-3-7-0/rang/two-way.mjs: bo qua baseline: tep _acceptance/nang-kit-3-7-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 4a94bd2eeef30f247614974c248a7618da812002 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-7-0/rang/keys-kiem.mjs: bo qua baseline: tep _acceptance/nang-kit-3-7-0/rang/keys-kiem.mjs co o cay dang kiem nhung chua co o merge-base 4a94bd2eeef30f247614974c248a7618da812002 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-7-0/rang/key-reads.mjs: bo qua baseline: tep _acceptance/nang-kit-3-7-0/rang/key-reads.mjs co o cay dang kiem nhung chua co o merge-base 4a94bd2eeef30f247614974c248a7618da812002 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-7-0/rang/dot-and-scope.mjs: bo qua baseline: tep _acceptance/nang-kit-3-7-0/rang/dot-and-scope.mjs co o cay dang kiem nhung chua co o merge-base 4a94bd2eeef30f247614974c248a7618da812002 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: có mục trong hợp đồng ở lượt đầu; chủ kho sửa E13 và E14 để có chiều đỏ thật, ghi trong lịch sử commit của hồ sơ.
Round 2: mọi eval máy xanh, E11 không chạy theo hồ sơ; verdict PASS.

### Re-pin lần 1 — 2026-12-10, do gộp main (c45f8ae9) vào nhánh sau chữ ký Cổng 2 — PR #265
run_id: repin-20261210T014115Z-27747
sha: ef0b75dbf1861bd28c7bad8d6ac06a290f3be408 · suites: 3 lệnh exit 0 · evals: 13/13 eval máy đạt kỳ vọng · không chạy theo hồ sơ: E11 · chập chờn (đỏ lần đầu, đạt khi chạy lại): suite 3/3 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
