---
schema_version: 2
feature_slug: nang-kit-3-9-0
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 4bbe2e3608613c19c8865a65417eb0d6a14f7f14
human_signoff: Manh Phan 2026-12-17
---

# Evidence Report: nang-kit-3-9-0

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
| E11 | AC-8 | script | PASS |
| E12 | AC-11 | script | PASS |
| E13 | AC-11 | script | PASS |
| E14 | AC-11 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nang-kit-3-9-0-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/settings.mjs
  verified_at: 2026-12-16T15:16:40Z
  output: |
    settings: marketplace delivery-loop (phanlemanh/delivery-loop) at ref v3.9.0; the only line changed from origin/main; 6 plugins on, equal to the kit v3.9.0 marketplace

- eval: E2
  run_id: minted-nang-kit-3-9-0-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/tag.mjs
  verified_at: 2026-12-16T15:16:40Z
  output: |
    tag: v3.9.0 on phanlemanh/delivery-loop peels to ed50752f; 6 plugin versions as in the matrix (5 at 3.9.0)

- eval: E3
  run_id: minted-nang-kit-3-9-0-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/ci-line.mjs
  verified_at: 2026-12-16T15:16:40Z
  output: |
    ci-line: ci.yml differs from origin/main only in KIT_TAG of the gate job, v3.7.0 -> v3.9.0; ci-kit-tag.patch applied to the base gives HEAD

- eval: E4
  run_id: minted-nang-kit-3-9-0-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/kiem-ban-cai.mjs
  verified_at: 2026-12-16T15:16:40Z
  output: |
    kiem-ban-cai: kiem-ban-cai.mjs of v3.9.0 --ref v3.9.0 exit 0: TỔNG KẾT: ĐẠT 8/8 — v3.9.0 (ed50752f) cài đúng tag

- eval: E5
  run_id: minted-nang-kit-3-9-0-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/kit-diff.mjs
  verified_at: 2026-12-16T15:16:40Z
  output: |
    kit-diff: 4 kit executors (script.product_map, design.floor, design.khuon, design.ui_check) run files under acceptance-gate/scripts or lib, all present in v3.9.0

- eval: E6
  run_id: minted-nang-kit-3-9-0-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/gate-control.mjs
  verified_at: 2026-12-16T15:16:40Z
  output: |
    gate-control: on HEAD against origin/main both kits print the same 179 verdict lines

- eval: E7
  run_id: r2-l7-1-20261216151640
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/signed-cards.mjs
  verified_at: 2026-12-16T15:16:40Z
  output: |
    signed-cards: 178 records signed-off or machine-cleared at 83c53424 (merge-base); gate cards of kit v3.7.0 and v3.9.0 byte-identical for 166, and for the 12 pinned identical outside the new blocks (bang-dieu-kien 9, trong-hop-dong 3)

- eval: E8
  run_id: minted-nang-kit-3-9-0-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/gate-branch.mjs
  verified_at: 2026-12-16T15:16:40Z
  output: |
    gate-branch: kit v3.9.0 (KIT_TAG of ci.yml) ran 4 rules on HEAD against origin/main; 1 VIOLATION lines, all naming nang-kit-3-9-0

- eval: E9
  run_id: r2-l10-1-20261216151640
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-16T15:16:40Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E10
  run_id: r2-l11-1-20261216151640
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/two-way.mjs
  verified_at: 2026-12-16T15:16:40Z
  output: |
    ℹ duration_ms 631429.004417

- eval: E11
  run_id: 49830697118
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/ci-run.mjs
  verified_at: 2026-12-16T15:16:40Z
  output: |
    ci-run: gate job of run 49830697118 on 4bbe2e36 ran with KIT_TAG v3.9.0; pre-merge-check rules ran=4

- eval: E12
  run_id: minted-nang-kit-3-9-0-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/keys-kiem.mjs
  verified_at: 2026-12-16T15:16:40Z
  output: |
    keys-kiem: so-khoa.cjs --kiem of v3.7.0 (76 keys) and v3.9.0 (80): 0 red, 0 yellow, route_out_of_contract, merge_on_signoff, red_on_base, suites_after_evals, pre_push_premerge «bật» and repin_scope «diff» in both; v3.9.0 adds only dev

- eval: E13
  run_id: minted-nang-kit-3-9-0-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/key-reads.mjs
  verified_at: 2026-12-16T15:16:40Z
  output: |
    key-reads: the 4 config keys of 3.8.0 and 3.9.0 and the 4 of 3.6.0 and 3.5.0 read absent; scripts/doc-ci-trang-thai.cjs reads suites_from_ci as off; scripts/truoc-khi-day.mjs reads pre_push_premerge as on and scripts/lib/lan-khoa.mjs reads

- eval: E14
  run_id: minted-nang-kit-3-9-0-E14-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nang-kit-3-9-0/rang/dot-and-scope.mjs
  verified_at: 2026-12-16T15:16:40Z
  output: |
    dot-and-scope: scripts/vung-phu-kho.cjs of v3.9.0 --base 83c53424 (merge-base) exit 0 with the rule on (risk_tiers.stale_scope: paths): vung-phu-kho: 179 hồ sơ · 0 eval mới phủ cả kho (so 83c53424)

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-nang-kit-3-9-0-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-16T15:16:40Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nang-kit-3-9-0-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-16T15:16:40Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

### Baseline khong do

- node _acceptance/nang-kit-3-9-0/rang/settings.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/settings.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/tag.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/tag.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/ci-line.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/ci-line.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/kiem-ban-cai.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/kiem-ban-cai.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/kit-diff.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/kit-diff.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/gate-control.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/gate-control.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/signed-cards.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/signed-cards.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/gate-branch.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/gate-branch.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/ci-run.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/ci-run.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node --test _acceptance/nang-kit-3-9-0/rang/two-way.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/keys-kiem.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/keys-kiem.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/key-reads.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/key-reads.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nang-kit-3-9-0/rang/dot-and-scope.mjs: bo qua baseline: tep _acceptance/nang-kit-3-9-0/rang/dot-and-scope.mjs co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: bi chan (BLOCKED) vi ha tang — bo dem kit dung chung bi hong khi cac phep do chay song song; da sua bang cach dung bo dem ben le (commit 4bbe2e360).
Round 2: tat ca eval E1-E14 va hai lenh suite deu xanh tren dung commit 4bbe2e3608613c19c8865a65417eb0d6a14f7f14.
