---
schema_version: 2
feature_slug: nap-tep-tach-o-nhieu-nghia
verdict: BLOCKED
failed_evals: ["E7"]
reason: "ui-check:E12 — Step 1 needs the frames to come from one run of `bash _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh anh` at the graded commit. chay.sh has no `anh` case: it printed \"unknown eval: anh\" and stopped. The dev server at http://127.0.0.1:3470 gave no response. The only matching frames are the committed ones in evidence/, last changed in commit d026afdc5 (the design-pass pictures), not the graded commit b62b165c7. They cannot be tied to a run at the graded commit, so no PASS or FAIL is given on provenance. This is a fault in how the eval is written or wired, not something the code under test did wrong."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b62b165c7b63bb1dfeffdbdc9089aa5cd0c719e9
human_signoff:
---

# Evidence Report: nap-tep-tach-o-nhieu-nghia

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Bo test khong chay: eval do E7 (make check, npm run build, DATABASE_URL= make e2e).

Lenh fail khong gan eval: khong co. Lenh `bash _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh E7` that bai va gan voi eval E7.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | FAIL |
| E8 | AC-8 | script | PASS |
| E9 | AC-3 | script | PASS |
| E10 | AC-4 | script | PASS |
| E11 | AC-2 | script | PASS |
| E12 | AC-7 | ui-check | BLOCKED |
| E13 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T19:46:51Z
  output: |
    Duration  1.07s (transform 70%, import 22%, tests 8%)

- eval: E2
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T19:46:51Z
  output: |
    Duration  929ms (import 59%, transform 35%, tests 5%, worker 2%)

- eval: E3
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T19:46:51Z
  output: |
    Duration  7.84s (transform 35%, tests 30%, import 23%, environment 11%)

- eval: E4
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T19:46:51Z
  output: |
    Cung lan chay voi E3. Duration  7.84s (transform 35%, tests 30%, import 23%, environment 11%)

- eval: E5
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T19:46:51Z
  output: |
    Duration  48.30s (tests 92%, transform 5%, import 4%)

- eval: E6
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T19:46:51Z
  output: |
    cach-ly: 70 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E7
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E7-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T19:46:51Z
  output: |
    4 passed (1.2m), 8 skipped, 1 error outside any test.
    Error: the signed-in suite wrote into _acceptance/ (1 files): _acceptance/nap-tep-tach-o-nhieu-nghia/thu-truoc-s4.md — write run artefacts under .acceptance-runs/ or test-results/, and into a record only behind its capture flag
    at canh-ho-so.ts:75 (ketThucCanh, called from teardown.ts:20)

- eval: E8
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T19:46:51Z
  output: |
    Duration  99.82s (tests 94%, transform 5%, import 2%)

- eval: E9
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T19:46:51Z
  output: |
    Duration  60.98s (tests 93%, transform 5%, import 3%)

- eval: E10
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T19:46:51Z
  output: |
    Cung lan chay voi E9. Duration  60.98s (tests 93%, transform 5%, import 3%)

- eval: E11
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-20T19:46:51Z
  output: |
    Duration  53.31s (tests 93%, transform 4%, import 3%)

- eval: E12
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E12-r1
  exit_code: 2
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-20T19:46:51Z
  screenshot: evidence/E12-step1.png
  observed: |
    E12-step1.png (1024 light): the "Giá trị và mã" step of o-nhieu-nghia.xlsx, 55 rows. The sale proposal reads "17 dòng ghi đã bán: đổi thành Ngừng hẳn · Chủ bán nơi khác?" with a "Cần người" mark. It lists rows 2, 7, 30, 36, 41, 48 and 49, each saying the Trạng thái column says «Đang bán» while another cell says đã bán, so the machine picks neither side. The buttons "Nhận đề xuất" and "Bỏ đề xuất" are separate. The group heading "Ô máy tách thành nhiều phần" shows "6 ô ghi đã cọc — giữ nguyên chữ trong ghi chú, không thành đề xuất". Cards show each cell split as field and note: «Căn hộ / view sông» 3 ô has Căn hộ to Loại hình and view sông to ghi chú; «Căn hộ, đã cọc» has đã cọc to ghi chú only; «Biệt thự - bán rồi» has bán rồi to the proposal (cần người). Text is readable and not clipped at 1024. The capture is full-page and cut off at the bottom.
    E12-step4.png (1440 dark): the same content on a dark surface, with the same 17 proposals, the same "Cần người" mark, both buttons, "6 ô ghi đã cọc" and the same split cards. Text is clear, contrast is fine, nothing is clipped.
    E12-step2.png (1024 dark) and E12-step3.png (1440 light) were not opened. Counts 17 proposals and 6 đã cọc match dap-an.json. The frames are the committed ones from the design-pass commit d026afdc5, not from a run at the graded commit, so provenance is not established.
  network_observed: n-a (driver)

- eval: E13
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E13-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T19:46:51Z
  output: |
    2 tệp giao diện ngoài bản đồ

## Known limits

## Ngoài hợp đồng

## Analyst

Non-discriminating evals (xanh ca tren HEAD lan baseline):
- E13 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): baseline green, la regression-guard.

Baseline khong do
- bash _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh E8: bo qua baseline: tep _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh E11: bo qua baseline: tep _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E7 failed — the signed-in suite wrote thu-truoc-s4.md into _acceptance/ and the record guard raised an error at teardown (4 passed, 8 skipped). E12 blocked — chay.sh has no `anh` case and the frames cannot be tied to a run at the graded commit. Returned to the person for a decision.
