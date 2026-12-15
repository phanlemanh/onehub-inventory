---
schema_version: 2
feature_slug: sua-go-xoa-du-lieu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2e4b3d5195a17d3809871478469a35ce0ee55cec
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
| E6 | AC-6 | script | PASS (mang từ vòng 3) |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS (mang từ vòng 3) |
| E10U | AC-10 | ui-check | PASS |
| E11 | AC-10 | script | PASS (mang từ vòng 1) |
| E12 | AC-4 | script | PASS |
| E13 | AC-9 | script | PASS (mang từ vòng 2) |
| E14 | AC-10 | script | PASS (mang từ vòng 2) |
| E15 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-sua-go-xoa-du-lieu-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T10:55:33Z
  output: |
    cmd: bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E1
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-sua-go-xoa-du-lieu-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T10:55:33Z
  output: |
    cmd: bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E2
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-sua-go-xoa-du-lieu-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T10:55:33Z
  output: |
    cmd: bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E3
    (no output lines before the summary)

- eval: E4
  run_id: minted-sua-go-xoa-du-lieu-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T10:55:33Z
  output: |
    cmd: bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E4
    (no output lines before the summary)

- eval: E5
  run_id: minted-sua-go-xoa-du-lieu-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T10:55:33Z
  output: |
    cmd: bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E5
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-sua-go-xoa-du-lieu-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T10:55:33Z
  output: |
    cmd: bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E7
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-sua-go-xoa-du-lieu-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T10:55:33Z
  output: |
    cmd: bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E8
    gac-hydration: 0 canh bao

- eval: E9
  run_id: minted-sua-go-xoa-du-lieu-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T10:55:33Z
  output: |
    cmd: bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E9
    (no output lines before the summary)

- eval: E12
  run_id: minted-sua-go-xoa-du-lieu-E12-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T10:55:33Z
  output: |
    cmd: bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E12
    (no output lines before the summary)

- eval: E15
  run_id: r4-l10-1-20261215105533
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-15T10:55:33Z
  output: |
    cmd: DATABASE_URL= make e2e
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E10U
  run_id: minted-sua-go-xoa-du-lieu-E10U-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-15T10:55:33Z
  screenshot: evidence/E10U-hop-xoa-ten-so-1440.png
  observed: |
    I opened all 18 frames (9 states x 360/1440) from the temp folder .acceptance-runs/sua-go-xoa-du-lieu/s4-ui/20261215105533/.
    - hop-xoa-ten-so 1440 and 360 (light): the dialog "Xoá tên và số theo yêu cầu?" names "[Tên] Người mua 02 · MAU (•••• ••• 042)", so the name and the last three digits are there. It says "Việc này không hoàn tác được." The call-notes reminder "Ghi chú cuộc gọi ở các căn người này làm chủ không tự xoá theo: bạn mở từng căn để kiểm…" is there. The field "Ngày nhận yêu cầu" shows 15/12/2026. The confirm button reads exactly "Xoá tên và số", with "Thôi" next to it. Nothing overflows or is cut mid-word.
    - hop-xoa-ten-so-toi 1440 and 360 (dark): same content. The body text, the field label and the blue button are all legible on the dark ground.
    - loi-ngay and loi-ngay-toi, 1440 and 360: the red text "Ngày nhận yêu cầu không được sau hôm nay." sits right under the date field (16/12/2026). It wraps without breaking a word and reads clearly in light and dark.
    - menu-ho-so-mo and menu-ho-so-mo-toi, 1440 and 360: the "…" at the head of record 0503 · S1.05 is open with "Gắn sang căn khác", "Thêm căn khác", a divider, then "Xoá căn" last and in red. The head has no other delete button, only "…", link, pin, prev, next and close. Red and body text are legible in the dark frames. At 360 the title shows "0503 · …" with an ellipsis, not cut mid-word.
    - hop-xoa-can 1440 and 360: "Bạn chắc muốn xoá căn?" with "0503 rời Bảng hàng; sàn vẫn ghi ai xoá và lúc nào." The red "Xoá căn" confirm and "Thôi" are both there. At 360 the box sits over the record and is not cut off.
    - chu-nha-da-xoa 1440 and 360: in the "Chủ nhà của căn" part of record 1301, the erased owner row reads "Xoá theo yêu cầu · Chủ bán", with no phone number, no "Hiện số" button and no "…" on that row.
    - hop-sua-chu-nha 1440 and 360: the owner edit shows "Tên chủ nhà" and "Số chủ nhà" with label on the left and input on the right, then "Thêm số", "Thôi" and "Lưu" at the foot, fully inside the viewport. Compared with the contacts edit frame of lien-he-tren-luoi (E9U-ho-so-sua-1440.png), it keeps the label-left, input-right layout. The buttons are smaller and sit under the form instead of a fixed foot bar.
    - One minor point: at 360 a long test name is cut with an ellipsis at "[Tên] [Tên] [Tên] [Tên] Chủ bán 40 …". That is deliberate ellipsis truncation, not a cut mid-word.
  network_observed: n-a (driver)
  output: |
    Dark: red text and secondary text legible on the dark ground: yes (loi-ngay-toi-1440 and 360, menu-ho-so-mo-toi-1440 and 360, hop-xoa-ten-so-toi-1440 and 360). The spec saves no dark frame for hop-xoa-can, chu-nha-da-xoa or hop-sua-chu-nha.
    No text overflowing or cut mid-word: yes in every frame; only deliberate ellipsis truncation appears.
    Result: every assertion passed.

### Carry-forward (eval không bị delta chạm paths — không chạy lại ở round 4)

- eval: E6
  run_id: minted-sua-go-xoa-du-lieu-E6-r3
  exit_code: 0
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T07:07:34Z
  carried_from_round: 3
  # carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-sua-go-xoa-du-lieu-E10-r3
  exit_code: 0
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T07:07:34Z
  carried_from_round: 3
  # carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-sua-go-xoa-du-lieu-E11-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-15T02:24:21Z
  carried_from_round: 1
  # carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E14
  run_id: minted-sua-go-xoa-du-lieu-E14-r2
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-15T05:05:09Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-sua-go-xoa-du-lieu-E13-r2
  exit_code: 0
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-15T05:05:09Z
  carried_from_round: 2
  # carry-forward tu round 2 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-sua-go-xoa-du-lieu-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-15T10:55:33Z

- cmd: npm run build
  run_id: minted-sua-go-xoa-du-lieu-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-15T10:55:33Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature chạy được trên baseline đều red (E15 có phân biệt); các eval còn lại không đo được baseline (xem bên dưới), không phải non-discriminating.

Baseline khong do:
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E1: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E2: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E3: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E4: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E5: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E7: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E8: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E9: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E12: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 088f0cd3690979a5cafdda346fee4d5fc553f604 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1-E5, E7-E9, E11-E13 run; E11 carried forward since (see run-log.jsonl).
Round 2: E1-E5, E7-E9, E12-E14 run; E13 and E14 carried forward since.
Round 3: E1-E10, E12 run; E6 and E10 carried forward since.
Round 4: E1-E5, E7-E9, E12, E15, E10U and suite commands run, all passed; E6, E10, E11, E13, E14 carried forward. Verdict PASS.
