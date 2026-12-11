---
schema_version: 2
feature_slug: nap-tep-doc-dung-hinh-dang
verdict: BLOCKED
failed_evals: []
reason: "lenh chay qua 30 phut chua xong — khai long_running: 30 cho make e2e (khong co dong __EXIT trong tep dau ra; khong phai bi cong cu giet). Lenh da duoc chuyen sang nen (task blrqm8qx2), khong khoi dong lai."
blocked: [{"cmd":"DATABASE_URL= make e2e","reason":"lenh chay qua 30 phut chua xong — khai long_running: 30 cho make e2e (khong co dong __EXIT trong tep dau ra; khong phai bi cong cu giet). Lenh da duoc chuyen sang nen (task blrqm8qx2), khong khoi dong lai."}]
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 9a06f0847ff927791a05da90cfc2cb6e517c9056
human_signoff:
---

# Evidence Report: nap-tep-doc-dung-hinh-dang

Round 4. Bốn eval chạy lại (E1, E2, E5, E9) và hai lệnh suite (make check, npm run build) đều xanh. Lệnh suite `DATABASE_URL= make e2e` chưa trả dòng thoát sau khoảng 30 phút nên không có kết luận. Lệnh đã chuyển sang nền (task blrqm8qx2) và không khởi động lại. Năm eval còn lại (E3, E4, E6, E7, E8) được mang từ các vòng trước vì delta không chạm paths của chúng.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-8 | test | PASS |
| E2 | AC-5 | test | PASS |
| E3 | AC-7 | test | PASS (mang từ vòng 2) |
| E4 | AC-7 | script | PASS (mang từ vòng 2) |
| E5 | AC-1 | script | PASS |
| E6 | AC-1 | ui-check | PASS (mang từ vòng 1) |
| E7 | AC-5 | script | PASS (mang từ vòng 3) |
| E8 | AC-2 | script | PASS (mang từ vòng 2) |
| E9 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-doc-dung-hinh-dang-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T23:52:03Z
  output: |
    bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E1
    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-doc-dung-hinh-dang-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T23:52:03Z
  output: |
    bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E2
    __EXIT=0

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
  run_id: minted-nap-tep-doc-dung-hinh-dang-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T23:52:03Z
  output: |
    2 passed (22.1s)
    __EXIT=0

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
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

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
  run_id: minted-nap-tep-doc-dung-hinh-dang-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T23:52:03Z
  output: |
    bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E9
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-doc-dung-hinh-dang-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-10T23:52:03Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- cmd: npm run build
  run_id: minted-nap-tep-doc-dung-hinh-dang-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-10T23:52:03Z

- cmd: DATABASE_URL= make e2e
  run_id: blrqm8qx2
  exit_code: n-a (không có dòng thoát — lệnh chưa xong)
  verified_at: 2026-12-10T23:52:03Z
  status: BLOCKED
  reason: lệnh chạy quá 30 phút chưa xong (khai long_running 30); không có dòng __EXIT trong tệp đầu ra; không phải bị công cụ giết. Đã chuyển sang nền (task blrqm8qx2), không khởi động lại, không suy ra xanh hay đỏ.

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay.

Baseline khong do: mọi eval (E1–E9) ghi baseline n-a vì vòng này không đo lại baseline (evals.yaml không đổi từ lần baseline cuối, round 2).

Eval không-phân-biệt (xanh cả trên HEAD lẫn baseline): E7 (lệnh chấm khuôn `design-floor-khuon.mjs --kiem`). Nên viết lại để khẳng định hành vi mới, hoặc xác nhận là regression-guard có chủ ý.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E7 failed — khuôn chấm báo lệch cho tệp nhóm luong-nhieu-buoc. Returned to implementation.
Round 2: E1, E3, E4, E7, E8, E9 chạy lại; E2, E5, E6 mang từ round 1; lệnh e2e của suite không cho kết quả.
Round 3: E7 chạy lại.
Round 4: E1, E2, E5, E9, make check, npm run build xanh; E3, E4, E8 mang từ round 2, E6 từ round 1, E7 từ round 3. `DATABASE_URL= make e2e` quá 30 phút chưa xong, chuyển sang nền, verdict BLOCKED. Cách xử lý: chạy lại với timeout dài hơn hoặc đợi task blrqm8qx2 trả kết quả, không phải sửa mã.
