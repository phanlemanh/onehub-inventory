---
schema_version: 2
feature_slug: pin-reui-source
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1c587e69621949616bacea128db245f4a4a991d5
human_signoff:
---

# Evidence Report: pin-reui-source

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 1) |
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
  verifier: config:executors.script.check
  verified_at: 2026-12-01T18:23:54Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-pin-reui-source-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/gate-line.mjs
  verified_at: 2026-12-01T18:43:56Z
  output: |
    gate: HEAD and origin/main print the same design-assembly line: design-assembly: 27 decisions held by 42 checks, each seen failing on a changed copy (at 1c587e696219)

- eval: E3
  run_id: minted-pin-reui-source-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/two-way.mjs
  verified_at: 2026-12-01T18:43:56Z
  output: |
    held: gate-line when the gate prints no line at HEAD (red)

- eval: E4
  run_id: minted-pin-reui-source-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/find.mjs
  verified_at: 2026-12-01T18:43:56Z
  output: |
    find: the plugin is 0.109.0, as the repository's tool stamp; for «application frame», which the starter kit (AppFrame) and ReUI both answer, find gives app-shell-10 from sources/reui first and intake --dry-run offers it first; its install

- eval: E5
  run_id: minted-pin-reui-source-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/two-way.mjs
  verified_at: 2026-12-01T18:43:56Z
  output: |
    held: find with the plugin at another version (red)

- eval: E6
  run_id: minted-pin-reui-source-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/source-row.mjs
  verified_at: 2026-12-01T18:43:56Z
  output: |
    source: reui reads, 1969 items from design/reui-catalog.json, its two snapshot files match their pinned hashes (at 1c587e696219)

- eval: E7
  run_id: minted-pin-reui-source-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/two-way.mjs
  verified_at: 2026-12-01T18:43:56Z
  output: |
    held: source-row with one byte of the snapshot changed (red)

- eval: E8
  run_id: minted-pin-reui-source-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/plugs.mjs
  verified_at: 2026-12-01T18:43:56Z
  output: |
    plugs: reui is in this repository and pinned as the source reui: it stands on rung 2 of intake at the components socket. (at 1c587e696219)

- eval: E9
  run_id: minted-pin-reui-source-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/two-way.mjs
  verified_at: 2026-12-01T18:43:56Z
  output: |
    held: plugs without the source row (red)

- eval: E10
  run_id: minted-pin-reui-source-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/change-list.mjs
  verified_at: 2026-12-01T18:43:56Z
  output: |
    changes: the pin commit changes its 7 files; the branch changes nothing beyond them and this record (at 1c587e696219)

- eval: E11
  run_id: minted-pin-reui-source-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/pin-reui-source/rang/two-way.mjs
  verified_at: 2026-12-01T18:43:56Z
  output: |
    held: change-list once merged (green)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-pin-reui-source-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-01T18:43:56Z

- cmd: npm run build
  run_id: minted-pin-reui-source-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-01T18:43:56Z

- cmd: DATABASE_URL= make e2e
  run_id: b48fel4lh
  exit_code: 0
  verified_at: 2026-12-01T18:43:56Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do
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

Round 1: ba phat hien trong hop dong (gate-line xanh khi hai ben khong in dong cong; find.mjs bo qua kiem tra dong cai @reui khi khong doc duoc tien to; tien to dong cai lay tu dong so nguon thay vi dau ra cua plugin) — da sua o commit 1c587e69.
Round 2: E2-E11 chay lai va xanh, E1 carry-forward tu round 1; make check, npm run build, make e2e xanh. Verdict PASS.
