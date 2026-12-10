---
schema_version: 2
feature_slug: nap-tep-doc-dung-hinh-dang
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: fedf4fb4df2c52c4365bfac48fa9900e353f2677
human_signoff:
---

# Evidence Report: nap-tep-doc-dung-hinh-dang

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-8 | test | PASS (mang từ vòng 2) |
| E2 | AC-5 | test | PASS (mang từ vòng 1) |
| E3 | AC-7 | test | PASS (mang từ vòng 2) |
| E4 | AC-7 | script | PASS (mang từ vòng 2) |
| E5 | AC-1 | script | PASS (mang từ vòng 1) |
| E6 | AC-1 | ui-check | PASS (mang từ vòng 1) |
| E7 | AC-5 | script | PASS |
| E8 | AC-2 | script | PASS (mang từ vòng 2) |
| E9 | AC-8 | script | PASS (mang từ vòng 2) |

## Evidence

- eval: E1
  run_id: minted-nap-tep-doc-dung-hinh-dang-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:55:50Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-nap-tep-doc-dung-hinh-dang-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:36:54Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-nap-tep-doc-dung-hinh-dang-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:55:50Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-nap-tep-doc-dung-hinh-dang-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:55:50Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-nap-tep-doc-dung-hinh-dang-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:36:54Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-nap-tep-doc-dung-hinh-dang-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-10T17:36:54Z
  carried_from_round: 1
  screenshot: evidence/E6-step1.png
  observed: |
    step1 (1440 light, nhieu-trang.xlsx 1.500 dòng): the five-step bar spans the full width with "5 Xong" at the right edge. Under the drop zone is "Đọc từ tệp" with three sheet buttons, "Quỹ hàng · 1.500 dòng" highlighted; merge sentence for «Đã bán T11» next to the button "Gộp 2 trang · 1.540 dòng". Preview shows 10 rows, rows 1 and 3 grey, row 4 carries the blue badge "Dòng tiêu đề".
    step2 (1024 dark): same layout and texts, readable on dark; nothing overlaps. step3 (1440 light, sheet Đã bán T11 · 40 dòng chosen): sheet button highlighted, merge sentence names «Quỹ hàng», rows above header dimmed.
    step4 (preview step of o-loi.csv): the line "2 ô lỗi trong tệp — để trống, giữ chữ gốc" shows under the counters, button reads "Áp 2 dòng · 3 ô giữ chữ gốc". Correction after review (11/12, P, on G's reading of E6-step4.png): the formula-error cells (Giá of row 1, DT of row 2) are drawn plain empty, with no visible mark; the mark is only the cell's hover title (import-wizard.tsx 729–733). The small dot near "70" in the image is not a cell mark. A person on a phone, with no hover, sees no sign on the cell itself — only the line above the table.
  network_observed: n-a (driver)
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-nap-tep-doc-dung-hinh-dang-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-10T19:09:48Z
  output: |
    2 tệp giao diện ngoài bản đồ

- eval: E8
  run_id: minted-nap-tep-doc-dung-hinh-dang-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:55:50Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-nap-tep-doc-dung-hinh-dang-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:55:50Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-doc-dung-hinh-dang-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-10T19:09:48Z

- cmd: npm run build
  run_id: minted-nap-tep-doc-dung-hinh-dang-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-10T19:09:48Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-doc-dung-hinh-dang-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-10T19:09:48Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay.

Eval khong phan biet (xanh ca tren HEAD lan baseline round 2, chung minh harness chu khong phai feature; nen viet lai de assert hanh vi moi hoac xac nhan la regression-guard co chu y): E7.

Lenh suite xanh o ca hai phia la regression-guard binh thuong, khong liet ke.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1 (commit 2b7e5090): REJECT — E7 đỏ vì read-from-file.tsx lệch khuôn ImportWizard; E1–E6 xanh; ba lệnh suite không chạy (chuỗi suite mở sau eval). Bằng chứng ghi ở commit 11bac488.
Round 2 (commit 73fe5d12): REJECT — chín eval xanh (E8, E9 mới thêm), nhưng `DATABASE_URL= make e2e` đỏ đúng một ca ngoài vùng NT-A: tests/e2e/gui-link.spec.ts:177 «gui-link · Inventory on the sample company › trang thai · bang hang», khổ 1440, axe color-contrast trên `button[data-button="true"]` ở «inventory-open light» (1 đỏ, 2216 xanh, 27,4 phút). Chạy riêng ca ấy ba lần liền tại máy (--repeat-each=3, khổ 1440) đều xanh; bài không bị sửa hay nới. Nhật ký đầy đủ của lần chạy riêng ấy KHÔNG được lưu: chỉ còn dòng tổng kết «3 passed (1.1m)» trong phiên P, nên đây là lời, chưa phải bằng chứng có tệp. Bằng chứng ghi ở commit fedf4fb4.
Round 3: E7 va ba lenh suite chay lai tren commit fedf4fb4, xanh; E1 den E6, E8, E9 mang sang tu round truoc vi delta khong cham paths cua chung. Verdict PASS.
