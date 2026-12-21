---
schema_version: 2
feature_slug: du-an-cho-khop
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 04db5bb1cc241a459b7d4658adf33a4a48f6d505
human_signoff: Manh Phan 2026-12-21
---

# Evidence Report: du-an-cho-khop

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 3) |
| E2 | AC-1 | script | PASS (mang từ vòng 3) |
| E3 | AC-2 | test | PASS (mang từ vòng 3) |
| E4 | AC-2 | test | PASS (mang từ vòng 3) |
| E5 | AC-3 | test | PASS (mang từ vòng 3) |
| E6 | AC-4 | script | PASS (mang từ vòng 3) |
| E7 | AC-5 | script | PASS (mang từ vòng 3) |
| E8 | AC-5 | test | PASS (mang từ vòng 3) |
| E9 | AC-6 | test | PASS (mang từ vòng 3) |
| E10 | AC-7 | test | PASS (mang từ vòng 3) |
| E11 | AC-8 | test | PASS (mang từ vòng 3) |
| E12 | AC-9 | script | PASS |
| E13 | AC-4 | ui-check | PASS (mang từ vòng 3) |
| E14 | AC-9 | script | PASS (mang từ vòng 3) |
| E15 | AC-9 | script | PASS (mang từ vòng 3) |
| E16 | AC-1 | test | PASS (mang từ vòng 3) |

## Evidence

Round 4 chạy lại E12 (bài cũ của thêm căn, gán, khớp căn, nạp tệp đổi sau khi gộp #390). Các eval còn lại mang từ round 3 vì delta không chạm paths của chúng.

- eval: E12
  run_id: minted-du-an-cho-khop-E12-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T14:01:47Z
  output: |
    4 passed (32.0s)

- eval: E1
  run_id: minted-du-an-cho-khop-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-du-an-cho-khop-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E3
  run_id: r3-l3-1-20261221121226
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-du-an-cho-khop-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-du-an-cho-khop-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-du-an-cho-khop-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-du-an-cho-khop-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-du-an-cho-khop-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E9
  run_id: r3-l9-1-20261221121226
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-du-an-cho-khop-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-du-an-cho-khop-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-du-an-cho-khop-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-21T12:12:26Z
  carried_from_round: 3
  screenshot: evidence/E13-step1-o-du-an-chon-360-sang.png
  observed: |
    Opened each frame with Read; each line below is what I saw.
    step1 chon 360 sáng: the Dự án input holds "khu rach"; the dropdown lists "Khu Rạch Mẫu · Sàn tự tạo" first and "Tạo dự án «khu rach»" second. Light theme, 360 wide, no cut text.
    step2 chon 1440 sáng: the same field inside the Căn mới panel next to the grid, the same two rows in the same order. The tree "[MAU] Đồng Lúa Xa…" is cut (declared).
    step3 chon 1440 tối: same content, readable on the dark background.
    step4 chon 360 tối: same, readable.
    step5 gần giống 360 sáng: the input holds "Khu Rách Mẫi". The popup shows the heading "Có phải dự án này?", then "Khu Rạch Mẫu · Sàn tự tạo", then "Không phải — tạo dự án «Khu Rách Mẫi»", wrapped onto 2 lines with nothing cut.
    step6 gần giống 1440 sáng: the same, with each row on a single line.
    step7 and step8 gần giống tối: the same, readable.
    step9 tạo 360 sáng: the input holds "Phố Biển Mới". The popup shows "Chưa có dự án «Phố Biển Mới»" (wrapped) and the create row "Tạo dự án «Phố Biển Mới»" below it.
    step10 tạo 1440 sáng: the same, on 2 lines.
    step11 and step12 tạo tối: readable.
    step13 hồ sơ xem 360 sáng: the LK05-12 record shows "Dự án: Khu Rạch Mẫu" with "Sàn tự tạo" as a small muted line under it; "Khu Rạch Mẫu" is also under the status; no cut text.
    step14 hồ sơ xem 1440 sáng: the same, the panel sits next to the grid with row LK05-12 selected, and the project cell in the grid reads "Khu Rạch Mẫu".
    step15 and step16 hồ sơ xem tối: readable, the same content.
    step17 hồ sơ sửa 360 sáng: the Dự án input holds "Khu Rạch Mẫu", with a Thôi/Lưu bar at the bottom; no horizontal scroll.
    step18 hồ sơ sửa 1440 sáng: the same input, placed after Hướng.
    step19 and step20 hồ sơ sửa tối: readable.
    step21 bảng hàng 1440 sáng: the grid has a Dự án column with "[MAU] Đồng Lúa Xanh" and "Khu Rạch Mẫu"; the tree has the two projects, and the longer name is cut with "…" (declared). The header "Diệ" at the right edge is the grid's own horizontal scroll area.
    step22 bảng hàng tối: the same, readable.
    step23 gán nhiều căn 360 sáng: the "Gán dự án" dialog shows "3 căn đã chọn sẽ thuộc dự án này." and a Dự án input holding "khu"; the dropdown lists "Khu Rạch Mẫu · Sàn tự tạo" (wrapped onto 2 lines) and "Tạo dự án «khu»". The buttons behind the popup are covered by it.
    step24 gán nhiều căn 1440 sáng: the same field and rows on a single line each.
    step25 and step26 gán nhiều căn tối: readable.
    step28 main-vs-DT5 tree cut: side by side, the same "[MAU] Đồng Lúa Xa…" cut at the same letter in both, as declared.
    The references (phac/o-du-an.jpg and phac/so-voi-o-dang-co.jpg) match what I saw: the existing project is on top, the create row is last, the heading "Có phải dự án này?" shows, and the field has the same style as Mã căn.
  network_observed: n-a (driver)
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E14
  run_id: minted-du-an-cho-khop-E14-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-21T12:12:26Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E15
  run_id: minted-du-an-cho-khop-E15-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-21T12:12:26Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E16
  run_id: r3-l3-1-20261221121226
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/du-an-cho-khop/rang/chay.sh
  verified_at: 2026-12-21T12:12:26Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-du-an-cho-khop-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-21T14:01:47Z

- cmd: npm run build
  run_id: minted-du-an-cho-khop-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-21T14:01:47Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-du-an-cho-khop-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-21T14:01:47Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 3 — baseline khong do lai round nay.

Non-discriminating (xanh ca tren code moi lan baseline, chung minh harness hon la tinh nang; xac nhan la regression-guard co chu y hoac viet lai de assert hanh vi moi):

- E14 — lenh design-floor-khuon.mjs --kiem --root .
- E15 — lenh design-floor-s4.mjs --root .

Baseline khong do: moi eval ghi baseline n-a vi round nay khong do lai (evals.yaml khong doi tu round 3).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1-2: ghi trong run-log.jsonl cua tinh nang; hai vong dau da tra ve de sua.
Round 3: bai cu cua thao tac thêm căn do khi gop #390 — bang bai cu cua gốc phải khai lại; tra ve de sua.
Round 4: E12 chay lai xanh (4 bai), ba lenh suite xanh, cac eval con lai mang tu round 3. Verdict PASS.

### Re-pin lần 1 — 2026-12-21, do gộp main 4102bc80 (#389, BH-6 Bảng hàng) vào nhánh DT-5
run_id: repin-20261221T153611Z-34954
sha: 9a12f1370f64099ebca17a1c466e4fad3b36e4bd · suites: 3 lệnh exit 0 · evals: 15/15 eval máy đạt kỳ vọng · ngoài làn máy: E13 · diff chạm vật đo ngoài làn máy: E13 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E6 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E7 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E8 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E9 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E10 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E11 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E12 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E14 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E15 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E16 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh)
E13 không chạy máy; ảnh chụp lại trên 9a12f137 khớp vòng 4 ở phần của DT-5; khác do cột Đầu chủ của BH-6 và tên sàn thử (G-1912-290). Ảnh: `.acceptance-runs/du-an-cho-khop/anh-9a12f137/canh/` (trái vòng 4, phải 9a12f137, 24 tệp), ảnh mới `.acceptance-runs/du-an-cho-khop/anh-9a12f137/moi/`.

### Re-pin lần 2 — 2026-12-21, do gộp main 51ea28c0 (#391, NT-C3 Nạp tệp) vào nhánh DT-5
run_id: repin-20261221T174204Z-17106
sha: 04db5bb1cc241a459b7d4658adf33a4a48f6d505 · suites: 3 lệnh exit 0 · evals: 15/15 eval máy đạt kỳ vọng · ngoài làn máy: E13 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E6 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E7 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E8 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E9 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E10 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E11 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E12 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E14 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E15 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh), E16 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/du-an-cho-khop/rang/chay.sh)
