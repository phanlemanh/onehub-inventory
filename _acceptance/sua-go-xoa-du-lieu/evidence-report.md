---
schema_version: 2
feature_slug: sua-go-xoa-du-lieu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: c748cb89973a706267e98bc92be1090f3d508f19
human_signoff:
---

# Evidence Report: sua-go-xoa-du-lieu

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
| E10U | AC-10 | ui-check | PASS |
| E11 | AC-10 | script | PASS |
| E12 | AC-4 | script | PASS |
| E13 | AC-9 | script | PASS |
| E14 | AC-10 | script | PASS (mang từ vòng 2) |
| E15 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-sua-go-xoa-du-lieu-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T21:01:28Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-sua-go-xoa-du-lieu-E2-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T21:01:28Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-sua-go-xoa-du-lieu-E3-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T21:01:28Z
  output: |
    (không in dòng nào ngoài kết quả đạt)

- eval: E4
  run_id: minted-sua-go-xoa-du-lieu-E4-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T21:01:28Z
  output: |
    (không in dòng nào ngoài kết quả đạt)

- eval: E5
  run_id: minted-sua-go-xoa-du-lieu-E5-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T21:01:28Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-sua-go-xoa-du-lieu-E6-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T21:01:28Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-sua-go-xoa-du-lieu-E7-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T21:01:28Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-sua-go-xoa-du-lieu-E8-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T21:01:28Z
  output: |
    gac-hydration: 0 canh bao

- eval: E9
  run_id: minted-sua-go-xoa-du-lieu-E9-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T21:01:28Z
  output: |
    (không in dòng nào ngoài kết quả đạt)

- eval: E10
  run_id: minted-sua-go-xoa-du-lieu-E10-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T21:01:28Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E10U
  run_id: 20261215210128
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-15T21:01:28Z
  screenshot: evidence/E10U-step1.png
  observed: |
    Frames opened with Read. hop-xoa-ten-so-360 and -1440: dialog «Xoá tên và số theo yêu cầu?» with «[Tên] Người mua 02 · MAU (•••• ••• 042)», «Việc này không hoàn tác được.», the call-notes reminder, the field «Ngày nhận yêu cầu» with 16/12/2026, a blue «Xoá tên và số» button and «Thôi»; the 360 frame stacks the buttons, the 1440 frame puts them side by side. loi-ngay-360 and -1440: the date 17/12/2026 is focused and the red message «Ngày nhận yêu cầu không được sau hôm nay.» sits directly under the field. menu-ho-so-mo-360 and -1440: the «…» menu open with «Gắn sang căn khác», «Thêm căn khác», a divider and red «Xoá căn» last; the head holds only …, link, (pin at 1440), previous, next and close. hop-xoa-can-360 and -1440: «Bạn chắc muốn xoá căn?» with «0503 rời Bảng hàng; sàn vẫn ghi ai xoá và lúc nào.», «Xoá căn» and «Thôi». chu-nha-da-xoa-360 and -1440: the Owner section shows «[Tên] Chủ bán 16 · MAU Chủ bán •••• ••• 016» and «Xoá theo yêu cầu Chủ bán» with no number and no «Hiện số». hop-sua-chu-nha-360 and -1440: the fields «Tên chủ nhà» and «Số chủ nhà» (0900 000 013) with «Thêm số», «Thôi» and «Lưu» right under, inside the section «CHỦ NHÀ CỦA CĂN»; at 360 the long name of the second owner ends with an ellipsis after a whole word. Dark frames (-toi): same structure and text with clear contrast, the red «Xoá căn», the red date error and the grey text all legible. hop-sua-lien-he-360 is the Contacts edit screen, kept for comparison only.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-sua-go-xoa-du-lieu-E11-r5
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-15T21:01:28Z
  output: |
    26 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: minted-sua-go-xoa-du-lieu-E12-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T21:01:28Z
  output: |
    (không in dòng nào ngoài kết quả đạt)

- eval: E13
  run_id: minted-sua-go-xoa-du-lieu-E13-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T21:01:28Z
  output: |
    (không in dòng nào ngoài kết quả đạt)

- eval: E14
  run_id: minted-sua-go-xoa-du-lieu-E14-r2
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-15T05:05:09Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E15
  run_id: minted-sua-go-xoa-du-lieu-E15-r5
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-15T21:01:28Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-sua-go-xoa-du-lieu-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-15T21:01:28Z

- cmd: npm run build
  run_id: minted-sua-go-xoa-du-lieu-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-15T21:01:28Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả ở HEAD lẫn baseline):

- E11: lệnh `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .` — chấm khuôn xanh cả trên code cũ; giữ lại như regression-guard có chủ ý.

Baseline khong do:

- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E1: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E2: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E3: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E4: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E5: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E6: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E7: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E8: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E9: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E10: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E12: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E13: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d6a708b56d43861a27a90c2d321ffb881efcb660 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E13 and E10U failed in the first pass. Returned to implementation.
Round 2: E15 and E10U failed. Returned to implementation.
Rounds 3-4: see run-log.jsonl.
Round 5: all machine evals and both suite commands passed; E14 carried forward from round 2.
