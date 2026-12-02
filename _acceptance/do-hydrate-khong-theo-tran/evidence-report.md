---
schema_version: 2
feature_slug: do-hydrate-khong-theo-tran
verdict: BLOCKED
failed_evals: ["E10"]
reason: "vuot thoi luong khai (long_running) — E1 (bash _acceptance/do-hydrate-khong-theo-tran/rang/linux-four.sh HEAD) va E2 (bash _acceptance/do-hydrate-khong-theo-tran/rang/linux-four-red.sh): lenh cho tra __QUA_HAN, chua co dong __EXIT=. Chay lai voi thoi gian cho dai hon, khong phai loi code."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 6cbf81011cedb153d0f849b9b95e38137097a0a4
human_signoff:
---

# Evidence Report: do-hydrate-khong-theo-tran

Round 1.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | BLOCKED |
| E2 | AC-1 | script | BLOCKED |
| E3 | AC-2 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-4 | script | PASS |
| E6 | AC-4 | script | PASS |
| E7 | AC-5 | script | PASS |
| E8 | AC-5 | script | PASS |
| E9 | AC-6 | script | PASS |
| E10 | AC-1 | script | FAIL |

## Evidence

- eval: E1
  run_id: minted-do-hydrate-khong-theo-tran-E1-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/do-hydrate-khong-theo-tran/rang/linux-four.sh
  verified_at: 2026-12-02T05:37:06Z
  output: |
    lenh vuot thoi luong khai (long_running), tool cat truoc dong tom tat; khong co dong __EXIT=
    __QUA_HAN

- eval: E2
  run_id: minted-do-hydrate-khong-theo-tran-E2-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/do-hydrate-khong-theo-tran/rang/linux-four-red.sh
  verified_at: 2026-12-02T05:37:06Z
  output: |
    lenh vuot thoi luong khai (long_running), tool cat truoc dong tom tat; khong co dong __EXIT=
    __QUA_HAN

- eval: E3
  run_id: minted-do-hydrate-khong-theo-tran-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hydrate-khong-theo-tran/rang/chay.sh
  verified_at: 2026-12-02T05:37:06Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E4
  run_id: r1-l5-1-20261202053706
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hydrate-khong-theo-tran/rang/chay.sh
  verified_at: 2026-12-02T05:37:06Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E5
  run_id: minted-do-hydrate-khong-theo-tran-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hydrate-khong-theo-tran/rang/diff-guard.mjs
  verified_at: 2026-12-02T05:37:06Z
  output: |
    diff-guard: no assertion removed under tests/ besides the old scroll-area probe (6 lines)
    __EXIT=0

- eval: E6
  run_id: minted-do-hydrate-khong-theo-tran-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hydrate-khong-theo-tran/rang/two-way.mjs
  verified_at: 2026-12-02T05:37:06Z
  output: |
    two-way: escape-row green on the whole input, red on the broken copy: escape-row: no row of 2026-12-02 for the hydrate probe in design/escapes.md
    __EXIT=0

- eval: E7
  run_id: r1-l8-1-20261202053706
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-02T05:37:06Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance
    __EXIT=0

- eval: E8
  run_id: minted-do-hydrate-khong-theo-tran-E8-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-02T05:37:06Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E9
  run_id: minted-do-hydrate-khong-theo-tran-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/do-hydrate-khong-theo-tran/rang/escape-row.mjs
  verified_at: 2026-12-02T05:37:06Z
  output: |
    escape-row: one row of 2026-12-02 names the Mac-green, Linux-red escape of #161
    __EXIT=0

- eval: E10
  run_id: minted-do-hydrate-khong-theo-tran-E10-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/do-hydrate-khong-theo-tran/rang/linux-probe-users.sh
  verified_at: 2026-12-02T05:37:06Z
  output: |
    linux-probe-users: specs: tests/e2e/ghim-ngan.spec.ts tests/e2e/ho-so-can-khuon.spec.ts tests/e2e/ho-so-can.spec.ts tests/e2e/khung-luoi-nut.spec.ts tests/e2e/screens/sent.spec.ts tests/e2e/sheet.spec.ts tests/e2e/vung-da-hydrate.spec.ts
    4 failed (cac bai "break: ..." trong ho-so-can.spec.ts, khung-luoi-nut.spec.ts, o bon kho 360/414/1024/1440; vd khung-luoi-nut.spec.ts:427 "break: a toolbar with no button shown is caught, not passed on nothing" — Error: expect(locator).toBeVisible() failed)
    253 skipped
    323 passed (7.9m)
    linux-probe-users: exit 1

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-do-hydrate-khong-theo-tran-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-02T05:37:06Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Ghi chu: chi E8 do duoc baseline (red). Cac eval con lai khong do duoc baseline, ly do o muc ngay duoi.

Baseline khong do:
- bash _acceptance/do-hydrate-khong-theo-tran/rang/linux-four.sh HEAD: bo qua baseline: tep _acceptance/do-hydrate-khong-theo-tran/rang/linux-four.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-hydrate-khong-theo-tran/rang/linux-probe-users.sh: bo qua baseline: tep _acceptance/do-hydrate-khong-theo-tran/rang/linux-probe-users.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-hydrate-khong-theo-tran/rang/linux-four-red.sh: bo qua baseline: tep _acceptance/do-hydrate-khong-theo-tran/rang/linux-four-red.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-hydrate-khong-theo-tran/rang/chay.sh E3: bo qua baseline: tep _acceptance/do-hydrate-khong-theo-tran/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/do-hydrate-khong-theo-tran/rang/chay.sh E4: bo qua baseline: tep _acceptance/do-hydrate-khong-theo-tran/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/do-hydrate-khong-theo-tran/rang/diff-guard.mjs: bo qua baseline: tep _acceptance/do-hydrate-khong-theo-tran/rang/diff-guard.mjs co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/do-hydrate-khong-theo-tran/rang/two-way.mjs: bo qua baseline: tep _acceptance/do-hydrate-khong-theo-tran/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/do-hydrate-khong-theo-tran/rang/escape-row.mjs: bo qua baseline: tep _acceptance/do-hydrate-khong-theo-tran/rang/escape-row.mjs co o cay dang kiem nhung chua co o merge-base 6d641be3da2858e386189da4a9679421e4ca9a51 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1 va E2 BLOCKED (lenh vuot thoi luong khai, cho tra __QUA_HAN, chua co dong __EXIT=; can chay lai voi thoi gian cho dai hon); E10 failed — bon bai "break: ..." do o bon kho man hinh khi chay lai tren Linux (linux-probe-users.sh); E3-E9 va lenh suite build dat.
