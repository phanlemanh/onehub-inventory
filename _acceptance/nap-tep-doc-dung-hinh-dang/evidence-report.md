---
schema_version: 2
feature_slug: nap-tep-doc-dung-hinh-dang
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b842e489da194076e21fe666042223eca2f2b79a
human_signoff: Manh Phan 2026-12-11
---

# Evidence Report: nap-tep-doc-dung-hinh-dang

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-8 | test | PASS |
| E2 | AC-5 | test | PASS |
| E3 | AC-7 | test | PASS (mang từ vòng 2) |
| E4 | AC-7 | script | PASS (mang từ vòng 2) |
| E5 | AC-1 | script | PASS |
| E6 | AC-1 | ui-check | PASS |
| E7 | AC-5 | script | PASS |
| E8 | AC-2 | script | PASS (mang từ vòng 2) |
| E9 | AC-8 | script | PASS |
| E10 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-doc-dung-hinh-dang-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-11T02:14:16Z
  output: |
    bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E1 — 1 lan chay, 1 lan dat, khong phuong sai.

- eval: E2
  run_id: minted-nap-tep-doc-dung-hinh-dang-E2-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-11T02:14:16Z
  output: |
    bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E2 — 1 lan chay, 1 lan dat, khong phuong sai.

- eval: E3
  run_id: minted-nap-tep-doc-dung-hinh-dang-E3-r2
  exit_code: 0
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:55:50Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-nap-tep-doc-dung-hinh-dang-E4-r2
  exit_code: 0
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:55:50Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-nap-tep-doc-dung-hinh-dang-E5-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-11T02:14:16Z
  output: |
    2 passed (19.2s)

- eval: E6
  run_id: minted-nap-tep-doc-dung-hinh-dang-E6-r5
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-11T02:14:16Z
  screenshot: evidence/E6-step1.png
  observed: |
    E6-step1 (1440, light, nhieu-trang.xlsx 1.500 dòng): five-step bar across the full width, «5 Xong» flush right with even spacing. Under the dropzone, «Đọc từ tệp» with three sheet buttons, «Quỹ hàng · 1.500 dòng» highlighted. Sentence «Trang «Đã bán T11» cùng tiêu đề với trang này.» and button «Gộp 2 trang · 1.540 dòng». Preview of 10 rows, row 4 with badge «Dòng tiêu đề», rows 1 and 3 dimmed. All text is legible.
    E6-step2 (1024, dark): same layout, the bar fits and step 5 is at the right edge. The active button is dark blue, the badge is readable, row 4 is cut with «…», no overlap.
    E6-step3 (1440, light, sheet Đã bán T11 chosen, 40 dòng): that sheet's button is highlighted. Sentence «Trang «Quỹ hàng» cùng tiêu đề với trang này.» and button «Gộp 2 trang · 1.540 dòng». Preview shows Q-2001… rows with the badge on row 4.
    E6-step4 (1440, light, o-loi.csv): bar with steps 1-4 filled, 5 pale at the right edge. Chips Giữ nguyên 6, Máy sửa 0, Cần người 0, Chặn 0. Line «2 ô lỗi trong tệp — để trống, giữ chữ gốc». The two error cells in the table are blank. Button «Áp 2 dòng · 3 ô giữ chữ gốc».
  network_observed: n-a (driver)

- eval: E7
  run_id: minted-nap-tep-doc-dung-hinh-dang-E7-r5
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-11T02:14:16Z
  output: |
    2 tệp giao diện ngoài bản đồ

- eval: E8
  run_id: minted-nap-tep-doc-dung-hinh-dang-E8-r2
  exit_code: 0
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-10T17:55:50Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-nap-tep-doc-dung-hinh-dang-E9-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh
  verified_at: 2026-12-11T02:14:16Z
  output: |
    bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E9 — 1 lan chay, 1 lan dat, khong phuong sai.

- eval: E10
  run_id: minted-nap-tep-doc-dung-hinh-dang-E10-r5
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-11T02:14:16Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-doc-dung-hinh-dang-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-11T02:14:16Z

- cmd: npm run build
  run_id: minted-nap-tep-doc-dung-hinh-dang-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-11T02:14:16Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh cả trên code cũ lẫn HEAD):
- E7 (AC-5): lệnh `design-floor-khuon.mjs --kiem` xanh cả hai phía — là lưới hồi quy có chủ ý, không chứng minh tính năng mới.

Baseline khong do:
- bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8ba67b486e84df1623ab3de6626a27f53b443e18 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8ba67b486e84df1623ab3de6626a27f53b443e18 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8ba67b486e84df1623ab3de6626a27f53b443e18 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-doc-dung-hinh-dang/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8ba67b486e84df1623ab3de6626a27f53b443e18 — eval moi, chay tren code cu khong phan biet gi

Không có mục judgment nào trong hợp đồng này nên không có hội đồng chấm.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1 (commit 2b7e5090): REJECT — E7 đỏ vì read-from-file.tsx lệch khuôn ImportWizard; E1–E6 xanh; ba lệnh suite không chạy (chuỗi suite mở sau eval). Bằng chứng ghi ở commit 11bac488.
Round 2 (commit 73fe5d12): REJECT — chín eval xanh (E8, E9 mới thêm), nhưng `DATABASE_URL= make e2e` đỏ đúng một ca ngoài vùng NT-A: tests/e2e/gui-link.spec.ts:177 «gui-link · Inventory on the sample company › trang thai · bang hang», khổ 1440, axe color-contrast trên `button[data-button="true"]` ở «inventory-open light» (1 đỏ, 2216 xanh, 27,4 phút). Chạy riêng ca ấy ba lần liền tại máy (--repeat-each=3, khổ 1440) đều xanh; bài không bị sửa hay nới. Nhật ký đầy đủ của lần chạy riêng ấy KHÔNG được lưu: chỉ còn dòng tổng kết «3 passed (1.1m)» trong phiên P, nên đây là lời, chưa phải bằng chứng có tệp. Bằng chứng ghi ở commit fedf4fb4.
Round 3 (commit fedf4fb4): PASS — E7 và ba lệnh suite chạy lại, xanh; E1–E6, E8, E9 mang sang. Ở Cổng Bằng chứng (11/12) chủ kho chọn «Gộp trang lệch cột: sửa trong NT-A, chấm lượt 4»; sửa ở 3abd9899, lấy main 8ba67b48 vào nhánh ở 9a06f084.
Round 4 (commit 9a06f084, 11/12): lần chạy đầu (từ 06:52) đứt vì mất kết nối tới dịch vụ mô hình (07:07–08:25, cả đợt) — không tính là một lượt, không ghi vào hồ sơ. Chạy lại trọn từ 08:27: BLOCKED — mọi eval xanh nhưng `DATABASE_URL= make e2e` quá 30 phút chờ của bước chấm chưa có mã thoát (lệnh không khai thời lượng). Soát mã xác nhận hai lỗi TRONG hợp đồng: (t2, AC-3/AC-1) nút trang đang chọn và nút «Gộp N trang · M dòng» đếm dòng từ dòng tiêu đề máy tìm, không từ dòng người chọn; (t3, AC-1) trang đầu quá 50.000 dòng làm cả tệp bị từ chối dù trang sau hợp lệ. Ngoài hợp đồng: bản xem trước về muộn của trang cũ đè trang mới (t1 — giám sát xếp vào AC-1 vì là sai dữ liệu); đối chứng dương của (16b) chưa chạm luật bỏ cột trống ở cuối (t4). Ghi ở 81a56fd6.
Sửa trước round 5 (commit b842e489): t2, t1, t4 sửa, mỗi nhát có ca đỏ trên mã cũ (evidence/do-truoc-khi-sua.txt, mục «Lượt 5»); quét gốc mọi chỗ đọc dòng tiêu đề, khoá cột, số dòng ở evidence/quet-goc-dong-tieu-de.md; t3 KHÔNG sửa — chờ chủ kho quyết (dòng sổ d-20261211T020830Z-37); THÊM E10 sau Cổng Phạm vi (E1–E9 không đổi) chỉ để khai bộ trình duyệt được chạy tới 60 phút.
Round 5 (commit b842e489, 11/12): lần chạy đầu (từ 09:14) đứt lúc ~09:22 vì mất kết nối tới dịch vụ mô hình (ECONNREFUSED) — tác tử chạy `make e2e` chết, kéo lệnh dừng ở ca 1953/4624; các kết quả khác giữ. Nối lại cùng commit từ 09:44 (chỉ chạy lại `make e2e` và các bước sau): PASS — `make e2e` 2240 xanh, 0 đỏ, 27,6 phút; E3, E4, E8 mang sang từ round 2. Các ca ✘ ở khổ 360/414 thấy trong nhật ký lần đứt (khi một dãy khác chạy bộ bài đơn vị cùng máy) đều xanh ở lần nối lại, nên không có ca nào phải chạy riêng.
