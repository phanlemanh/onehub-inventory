---
schema_version: 2
feature_slug: bang-hang-cot-trai-gap
verdict: REJECT
failed_evals: [E8]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: dc161e126c11e0fb26187bd387d4d71e3ea5562b
human_signoff:
---

# Evidence Report: bang-hang-cot-trai-gap

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 1. Bo test khong chay: eval do E8 (make check, npm run build, DATABASE_URL= make e2e).

Lenh fail khong gan eval: khong co. Lenh fail duy nhat la `bash _acceptance/bang-hang-cot-trai-gap/rang/chay.sh E8`, va no gan voi E8.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | REJECT |
| E9 | AC-9 | script | PASS |
| E10 | AC-9 | script | PASS |
| E11 | AC-2 | ui-check | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-cot-trai-gap-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T07:12:55Z
  output: |
    1 passed (12.3s)

- eval: E2
  run_id: minted-bang-hang-cot-trai-gap-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T07:12:55Z
  output: |
    2 passed (14.6s)

- eval: E3
  run_id: minted-bang-hang-cot-trai-gap-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T07:12:55Z
  output: |
    1 passed (12.3s)

- eval: E4
  run_id: minted-bang-hang-cot-trai-gap-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T07:12:55Z
  output: |
    1 passed (17.4s)

- eval: E5
  run_id: minted-bang-hang-cot-trai-gap-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T07:12:55Z
  output: |
    1 passed (17.5s)

- eval: E6
  run_id: minted-bang-hang-cot-trai-gap-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T07:12:55Z
  output: |
    18 passed (43.9s)

- eval: E7
  run_id: minted-bang-hang-cot-trai-gap-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T07:12:55Z
  output: |
    2 passed (14.2s)

- eval: E8
  run_id: minted-bang-hang-cot-trai-gap-E8-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T07:12:55Z
  output: |
    78 skipped
    56 passed (2.9m)

- eval: E9
  run_id: minted-bang-hang-cot-trai-gap-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-cot-trai-gap/rang/chay.sh
  verified_at: 2026-12-18T07:12:55Z
  output: |
    6 passed (21.9s)

- eval: E10
  run_id: minted-bang-hang-cot-trai-gap-E10-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-18T07:12:55Z
  output: |
    6 tệp giao diện ngoài bản đồ

- eval: E11
  run_id: minted-bang-hang-cot-trai-gap-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-18T07:12:55Z
  screenshot: /Users/manhphan/dev/onehub-inventory/.claude/worktrees/release-commit-search-depth-dcf03f/.acceptance-runs/bang-hang-cot-trai-gap/s4-ui/20261218071255/E11-step1-sau-mo-trang-1440-sang.png
  observed: |
    Reference E11-ref.jpg: group «Bảng hàng» with «Tất cả hàng» on top, label «Dự án», one project per row with a building icon and a chevron right of the name; projects start folded, opening one shows complexes and buildings, a row path leaves its branch open with the row lit.
    SAU frames: step 1 light shows «Tất cả hàng» lit and 3 folded project rows with right chevrons, no counts, no search box; step 2 dark has the first project and «The Sapphire 1» open with S1.01..S1.05, good contrast; step 3 chevrons of project and complex sit in one column, buildings have none; step 4 (row path D25.07) opens Dự án 2 and Phân khu 2.5 with D25.07 lit and «Tất cả hàng» not lit; step 5 column dragged to about 357px, not folded, long names cut with an ellipsis before the chevron; step 6 phone drawer 360 has the same rows and a close X; step 7 empty floor keeps the «Bảng hàng» group, the «Dự án» label and the text "Chưa có căn nào trên Bảng hàng.".
    TRUOC frames: every project, complex and building listed flat with a «Tất cả» row each, no chevrons or icons. The sau frames match expected and the reference; no contradiction found.
  network_observed: n-a (driver)

## Known limits

## Ngoài hợp đồng

## Analyst

Eval khong-phan-biet (xanh tren ca HEAD lan baseline, chung minh harness chu khong phai feature; viet lai de assert hanh vi moi hoac xac nhan la regression-guard co chu y):
- E10: `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .` — xanh ca tren code cu, la regression-guard cua khuon app-frame.

Baseline khong do:
- bash _acceptance/bang-hang-cot-trai-gap/rang/chay.sh E1: bo qua baseline: tep _acceptance/bang-hang-cot-trai-gap/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-cot-trai-gap/rang/chay.sh E2: bo qua baseline: tep _acceptance/bang-hang-cot-trai-gap/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-cot-trai-gap/rang/chay.sh E3: bo qua baseline: tep _acceptance/bang-hang-cot-trai-gap/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-cot-trai-gap/rang/chay.sh E4: bo qua baseline: tep _acceptance/bang-hang-cot-trai-gap/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-cot-trai-gap/rang/chay.sh E5: bo qua baseline: tep _acceptance/bang-hang-cot-trai-gap/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-cot-trai-gap/rang/chay.sh E6: bo qua baseline: tep _acceptance/bang-hang-cot-trai-gap/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-cot-trai-gap/rang/chay.sh E7: bo qua baseline: tep _acceptance/bang-hang-cot-trai-gap/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-cot-trai-gap/rang/chay.sh E8: bo qua baseline: tep _acceptance/bang-hang-cot-trai-gap/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-cot-trai-gap/rang/chay.sh E9: bo qua baseline: tep _acceptance/bang-hang-cot-trai-gap/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 40b7a75f6bb0805738035591e44d9aac0ff3b293 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — moi eval chay mot lan, deu on dinh (khong co eval nhieu lan, khong co eval flaky).

## Iterations

Round 1: E8 failed — bai bao cu tren Postgres cua day H co 56 ca xanh, 78 ca bo qua va lenh tra ve ma loi; duoi log khong cho thay ca nao do nen nguyen nhan chua ro, can doc log day du cua chay.sh E8. Returned to implementation.
