---
schema_version: 2
feature_slug: do-hydrate-khong-theo-tran
verdict: PASS
failed_evals: []
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1b71cf42caf4ef62e09491aa331a091a5c8051e5
human_signoff:
---

# Evidence Report: do-hydrate-khong-theo-tran

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E10 | AC-1 | script | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | script | PASS (mang từ vòng 1) |
| E4 | AC-3 | script | PASS (mang từ vòng 1) |
| E5 | AC-4 | script | PASS |
| E6 | AC-4 | script | PASS |
| E7 | AC-5 | script | PASS |
| E8 | AC-5 | script | PASS (mang từ vòng 1) |
| E9 | AC-6 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-do-hydrate-khong-theo-tran-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hydrate-khong-theo-tran/rang/linux-four.sh
  verified_at: 2026-12-02T06:20:51Z
  output: |
    linux-four: HEAD exit 0

- eval: E10
  run_id: minted-do-hydrate-khong-theo-tran-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hydrate-khong-theo-tran/rang/linux-probe-users.sh
  verified_at: 2026-12-02T06:20:51Z
  output: |
    linux-probe-users: exit 0

- eval: E2
  run_id: minted-do-hydrate-khong-theo-tran-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hydrate-khong-theo-tran/rang/linux-four-red.sh
  verified_at: 2026-12-02T06:20:51Z
  output: |
    linux-four-red: 47a61c12 fails 4 tests with Received: "-1", as before the fix

- eval: E3
  run_id: minted-do-hydrate-khong-theo-tran-E3-r1
  exit_code: 0
  verifier: _acceptance/do-hydrate-khong-theo-tran/rang/chay.sh
  verified_at: 2026-12-02T05:37:06Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: r1-l5-1-20261202053706
  exit_code: 0
  verifier: _acceptance/do-hydrate-khong-theo-tran/rang/chay.sh
  verified_at: 2026-12-02T05:37:06Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-do-hydrate-khong-theo-tran-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hydrate-khong-theo-tran/rang/diff-guard.mjs
  verified_at: 2026-12-02T06:20:51Z
  output: |
    diff-guard: no assertion removed under tests/ besides the old scroll-area probe (6 lines)

- eval: E6
  run_id: minted-do-hydrate-khong-theo-tran-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hydrate-khong-theo-tran/rang/two-way.mjs
  verified_at: 2026-12-02T06:20:51Z
  output: |
    two-way: escape-row green on the whole input, red on the broken copy: escape-row: no row of 2026-12-02 for the hydrate probe in design/escapes.md

- eval: E7
  run_id: minted-do-hydrate-khong-theo-tran-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-02T06:20:51Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E8
  run_id: minted-do-hydrate-khong-theo-tran-E8-r1
  exit_code: 0
  verifier: config:executors.script.e2e
  verified_at: 2026-12-02T05:37:06Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-do-hydrate-khong-theo-tran-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hydrate-khong-theo-tran/rang/escape-row.mjs
  verified_at: 2026-12-02T06:20:51Z
  output: |
    escape-row: one row of 2026-12-02 names the Mac-green, Linux-red escape of #161

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-do-hydrate-khong-theo-tran-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-02T06:20:51Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-do-hydrate-khong-theo-tran-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-02T06:20:51Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do
- bash _acceptance/do-hydrate-khong-theo-tran/rang/linux-four.sh HEAD: bo qua baseline: tep _acceptance/do-hydrate-khong-theo-tran/rang/linux-four.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-hydrate-khong-theo-tran/rang/linux-probe-users.sh: bo qua baseline: tep _acceptance/do-hydrate-khong-theo-tran/rang/linux-probe-users.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-hydrate-khong-theo-tran/rang/linux-four-red.sh: bo qua baseline: tep _acceptance/do-hydrate-khong-theo-tran/rang/linux-four-red.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/do-hydrate-khong-theo-tran/rang/diff-guard.mjs: bo qua baseline: tep _acceptance/do-hydrate-khong-theo-tran/rang/diff-guard.mjs co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/do-hydrate-khong-theo-tran/rang/two-way.mjs: bo qua baseline: tep _acceptance/do-hydrate-khong-theo-tran/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/do-hydrate-khong-theo-tran/rang/escape-row.mjs: bo qua baseline: tep _acceptance/do-hydrate-khong-theo-tran/rang/escape-row.mjs co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1 và E2 chưa đo được (vượt thời lượng khai báo của công cụ), E10 đỏ do tranh chấp Docker giữa các lượt chạy. Quay lại triển khai: thêm khoá Docker và chọn bài theo tên.
Round 2: E1, E10, E2, E5, E6, E7, E9 chạy lại và đạt; E3, E4, E8 carry-forward từ round 1 vì delta không chạm paths của chúng. Verdict PASS.

### Re-pin lần 1 — 2026-12-02, do lấy main sau khi #162 gộp
run_id: repin-20261202T064536Z-97608
sha: 338e970549ad7facaa30165cce6a86d0684ae8a4 · suites: 3 lệnh exit 0 · evals: 10/10 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 2 — 2026-12-02, do lấy main sau khi #163 gộp
run_id: repin-20261202T073218Z-38125
sha: 3349597c3c718bf163d2cb6151c9c206fcb53468 · suites: 3 lệnh exit 0 · evals: 10/10 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 3 — 2026-12-02, do lấy main sau khi #164 gộp
run_id: repin-20261202T090424Z-51941
sha: 1b71cf42caf4ef62e09491aa331a091a5c8051e5 · suites: 3 lệnh exit 0 · evals: 10/10 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
