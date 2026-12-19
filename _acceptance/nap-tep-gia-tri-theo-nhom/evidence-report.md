---
schema_version: 2
feature_slug: nap-tep-gia-tri-theo-nhom
verdict: REJECT
failed_evals: [E4]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 4b56bbb00dedd01c7058d04cadf6dd8146c9cbba
human_signoff:
---

# Evidence Report: nap-tep-gia-tri-theo-nhom

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 2. Bo test khong chay: eval do E4 (make check, npm run build) — khong co khoi suite, khong co run_id cho hai lenh nay.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-7 | script | FAIL |
| E5 | AC-2 | script | PASS |
| E6 | AC-2 | ui-check | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-2 | script | PASS |
| E9 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-gia-tri-theo-nhom-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-gia-tri-theo-nhom/rang/chay.sh
  verified_at: 2026-12-19T12:34:15Z
  output: |
    Duration  793ms (transform 58%, import 34%, tests 6%, worker 2%)
    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-gia-tri-theo-nhom-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-gia-tri-theo-nhom/rang/chay.sh
  verified_at: 2026-12-19T12:34:15Z
  output: |
    Duration  9.06s (import 36%, transform 34%, tests 15%, environment 14%, worker 1%)
    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-gia-tri-theo-nhom-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-gia-tri-theo-nhom/rang/chay.sh
  verified_at: 2026-12-19T12:34:15Z
  output: |
    Duration  106.29s (tests 97%, transform 2%, import 1%)
    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-gia-tri-theo-nhom-E4-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nap-tep-gia-tri-theo-nhom/rang/chay.sh
  verified_at: 2026-12-19T12:34:15Z
  output: |
    "a choice field made from the file (E4)": 2 cases passed (30889ms, 14565ms).
    "group thresholds (E4) > meets every threshold of the contract on the real-shaped file and the hand-typed one": timed out in 60000ms.
    stderr: [cua-thao-tac] lỗi máy chủ: Cannot use a pool after calling end on the pool
    Test Files  1 failed (1); Tests  1 failed | 2 passed | 7 skipped (10)
    Duration  109.44s
    __EXIT=1

- eval: E5
  run_id: minted-nap-tep-gia-tri-theo-nhom-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-gia-tri-theo-nhom/rang/chay.sh
  verified_at: 2026-12-19T12:34:15Z
  output: |
    2 passed (3.0m)
    __EXIT=0

- eval: E6
  run_id: minted-nap-tep-gia-tri-theo-nhom-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-19T12:34:15Z
  screenshot: evidence/E6-step1.png
  observed: |
    Frame E6-step1.png (nhom-1440-sang, light, 1440 wide): step 3 «Giá trị và mã» of Nạp tệp for phap-ly-hoan-thien.xlsx, 53 dòng, company «[Sàn thử gia-tri-nhom 1440 B]». Nine group questions, each readable and uncut, as «lead» ở cột Hoàn thiện · N ô with the line «Máy chưa hiểu chữ này — gõ cách viết đúng» and the buttons Thô / Hoàn thiện mặt ngoài / Hoàn thiện cơ bản / Hoàn thiện / Giữ chữ gốc. Counts: Bàn giao thô 4, HT mặt ngoài 4, HTMN 2, Xây thô hoàn thiện mặt ngoài 2, HTCB 4, HT cơ bản 2, Cơ bản 2, HT 4, Full 2. In the first question «Giữ chữ gốc» is pressed, with a pale blue fill that clearly differs from the white unpressed buttons; the other eight have none pressed. The footer reads «Giữ nguyên mã, thành căn chờ khớp: GN-001... · 53 ô», and «Tiếp (10)» is visible. Text is dark on a light background and clear. Frame E6-step2.png (nhom-1024-toi, dark, 1024 wide): same nine questions with the same counts (4,4,2,2,4,2,2,4,2) and the same buttons. The pressed «Giữ chữ gốc» of the first question has a dark navy fill with a blue edge and stands out from the dark grey unpressed buttons. White text on dark is legible, no question is cut, the footer wraps onto two lines (53 ô) without being cut, and «Xong» in the stepper is fully visible. Counts compared with dap-an.json and nguon.csv (column Hoàn thiện, 53 rows): all nine match the screen, and companyB.firstQuestions = 9 matches the nine questions shown. Only the lead spelling is printed in each title; the other spellings of the group are not listed, but the cell count of the whole group is.
    Caveat: the lenh anh was not re-run, so the PNGs are not proven to come from the graded commit (files dated 19/12 11:23-11:24).
  network_observed: n-a (driver)

- eval: E7
  run_id: minted-nap-tep-gia-tri-theo-nhom-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-gia-tri-theo-nhom/rang/chay.sh
  verified_at: 2026-12-19T12:34:15Z
  output: |
    Duration  42.98s (tests 71%, import 15%, transform 7%, environment 6%)
    __EXIT=0

- eval: E8
  run_id: minted-nap-tep-gia-tri-theo-nhom-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-19T12:34:15Z
  output: |
    (no «lệch:» line printed)
    __EXIT=0

- eval: E9
  run_id: minted-nap-tep-gia-tri-theo-nhom-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-19T12:34:15Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay.

Eval khong-phan-biet (green tren ca HEAD lan baseline): E8 — chay buoc cham khuon, chung minh harness chu khong phai hanh vi moi cua feature; nen viet lai de assert hanh vi moi hoac xac nhan day la regression-guard co chu y.

Lenh fail khong gan eval: khong co (lenh fail duy nhat, `bash _acceptance/nap-tep-gia-tri-theo-nhom/rang/chay.sh E4`, gan voi E4).

Judge panels: khong co panel nao round nay; khong co judgment item.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: findings fixed in commits e1a4d5e0a and b36e7bc50 (spellings remembered as written, personal cells never grouped). Returned to implementation.
Round 2: E4 failed — ca «group thresholds» het han 60000ms (stderr: Cannot use a pool after calling end on the pool); hai ca «a choice field made from the file» xanh. Returned to implementation.
