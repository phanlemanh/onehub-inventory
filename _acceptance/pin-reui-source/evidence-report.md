---
schema_version: 2
feature_slug: pin-reui-source
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: c2b43980ddee93592d75d3e43ea3fa1b16dde4b2
human_signoff:
---

# Evidence Report: pin-reui-source

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-1 | script | PASS |
| E4 | AC-2 | script | PASS |
| E5 | AC-2 | script | PASS |
| E6 | AC-3 | script | PASS |
| E7 | AC-3 | script | PASS |
| E8 | AC-4 | script | PASS |
| E9 | AC-4 | script | PASS |
| E10 | AC-5 | script | PASS |
| E11 | AC-5 | script | PASS |

## Evidence

- eval: E1
  run_id: r1-l1-1-20261201182354
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-01T18:23:54Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E2
  run_id: r1-l2-1-20261201182354
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/gate-line.mjs
  verified_at: 2026-12-01T18:23:54Z
  output: |
    gate: HEAD and origin/main print the same design-assembly line: design-assembly: 27 decisions held by 42 checks, each seen failing on a changed copy (at c2b43980ddee)

- eval: E3
  run_id: minted-pin-reui-source-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/two-way.mjs
  verified_at: 2026-12-01T18:23:54Z
  output: |
    held: gate-line without one check of color-contrast (red)

- eval: E4
  run_id: minted-pin-reui-source-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/find.mjs
  verified_at: 2026-12-01T18:23:54Z
  output: |
    find: the plugin is 0.109.0, as the repository's tool stamp; for «application frame», which the starter kit (AppFrame) and ReUI both answer, find gives app-shell-10 from sources/reui first and intake --dry-run offers it first; its install

- eval: E5
  run_id: minted-pin-reui-source-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/two-way.mjs
  verified_at: 2026-12-01T18:23:54Z
  output: |
    held: find with the plugin at another version (red)

- eval: E6
  run_id: minted-pin-reui-source-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/source-row.mjs
  verified_at: 2026-12-01T18:23:54Z
  output: |
    source: reui reads, 1969 items from design/reui-catalog.json, its two snapshot files match their pinned hashes (at c2b43980ddee)

- eval: E7
  run_id: minted-pin-reui-source-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/two-way.mjs
  verified_at: 2026-12-01T18:23:54Z
  output: |
    held: source-row with one byte of the snapshot changed (red)

- eval: E8
  run_id: minted-pin-reui-source-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/plugs.mjs
  verified_at: 2026-12-01T18:23:54Z
  output: |
    plugs: reui is in this repository and pinned as the source reui: it stands on rung 2 of intake at the components socket. (at c2b43980ddee)

- eval: E9
  run_id: minted-pin-reui-source-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/two-way.mjs
  verified_at: 2026-12-01T18:23:54Z
  output: |
    held: plugs without the source row (red)

- eval: E10
  run_id: minted-pin-reui-source-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/change-list.mjs
  verified_at: 2026-12-01T18:23:54Z
  output: |
    changes: the pin commit changes its 7 files; the branch changes nothing beyond them and this record (at c2b43980ddee)

- eval: E11
  run_id: r1-l11-1-20261201182354
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/two-way.mjs
  verified_at: 2026-12-01T18:23:54Z
  output: |
    held: change-list once merged (green)

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-pin-reui-source-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-01T18:23:54Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-pin-reui-source-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-01T18:23:54Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet) không đo được: baseline của mọi eval là n-a, nên không eval nào được xếp vào nhóm không-phân-biệt.

Baseline khong do:
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/pin-reui-source/rang/gate-line.mjs: bo qua baseline: tep _acceptance/pin-reui-source/rang/gate-line.mjs co o cay dang kiem nhung chua co o merge-base 5f7fc488cc3290458aa25867be11ee85c5e75706 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/pin-reui-source/rang/two-way.mjs --only gate-line: bo qua baseline: tep _acceptance/pin-reui-source/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 5f7fc488cc3290458aa25867be11ee85c5e75706 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/pin-reui-source/rang/find.mjs: bo qua baseline: tep _acceptance/pin-reui-source/rang/find.mjs co o cay dang kiem nhung chua co o merge-base 5f7fc488cc3290458aa25867be11ee85c5e75706 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/pin-reui-source/rang/two-way.mjs --only find: bo qua baseline: tep _acceptance/pin-reui-source/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 5f7fc488cc3290458aa25867be11ee85c5e75706 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/pin-reui-source/rang/source-row.mjs: bo qua baseline: tep _acceptance/pin-reui-source/rang/source-row.mjs co o cay dang kiem nhung chua co o merge-base 5f7fc488cc3290458aa25867be11ee85c5e75706 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/pin-reui-source/rang/two-way.mjs --only source-row: bo qua baseline: tep _acceptance/pin-reui-source/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 5f7fc488cc3290458aa25867be11ee85c5e75706 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/pin-reui-source/rang/plugs.mjs: bo qua baseline: tep _acceptance/pin-reui-source/rang/plugs.mjs co o cay dang kiem nhung chua co o merge-base 5f7fc488cc3290458aa25867be11ee85c5e75706 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/pin-reui-source/rang/two-way.mjs --only plugs: bo qua baseline: tep _acceptance/pin-reui-source/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 5f7fc488cc3290458aa25867be11ee85c5e75706 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/pin-reui-source/rang/change-list.mjs: bo qua baseline: tep _acceptance/pin-reui-source/rang/change-list.mjs co o cay dang kiem nhung chua co o merge-base 5f7fc488cc3290458aa25867be11ee85c5e75706 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/pin-reui-source/rang/two-way.mjs --only change-list: bo qua baseline: tep _acceptance/pin-reui-source/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 5f7fc488cc3290458aa25867be11ee85c5e75706 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: all 11 evals passed on c2b43980ddee; verdict PASS.
