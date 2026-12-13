---
schema_version: 2
feature_slug: ghi-cuoc-goi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5804c1c69c1b2c102d15f6a69e08e704b73df16b
human_signoff: Phan Le Manh 2026-12-12
---

# Evidence Report: ghi-cuoc-goi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 1) |
| E1U | AC-1 | ui-check | PASS |
| E1K | AC-1 | script | PASS (mang từ vòng 1) |
| E1P | AC-1 | script | PASS |
| E2 | AC-2 | test | PASS |
| E2A | AC-2 | test | PASS |
| E2U | AC-2 | ui-check | PASS |
| E2F | AC-2 | script | PASS (mang từ vòng 1) |
| E3 | AC-3 | test | PASS (mang từ vòng 1) |
| E3U | AC-3 | ui-check | PASS |
| E4 | AC-4 | test | PASS (mang từ vòng 1) |
| E4b | AC-4 | test | PASS (mang từ vòng 1) |
| E5 | AC-5 | test | PASS (mang từ vòng 1) |
| E6 | AC-6 | test | PASS (mang từ vòng 1) |
| E7 | AC-7 | test | PASS (mang từ vòng 1) |
| E7b | AC-7 | test | PASS |
| E7U | AC-7 | ui-check | PASS |
| E8 | AC-8 | test | PASS (mang từ vòng 1) |
| E8b | AC-8 | script | PASS (mang từ vòng 1) |
| E8c | AC-8 | test | PASS (mang từ vòng 1) |
| E8d | AC-8 | script | PASS (mang từ vòng 1) |
| E9 | AC-9 | test | PASS (mang từ vòng 1) |
| E9U | AC-9 | ui-check | PASS |
| E10 | AC-10 | test | PASS (mang từ vòng 1) |
| E10b | AC-10 | test | PASS (mang từ vòng 1) |
| E10c | AC-10 | test | PASS (mang từ vòng 1) |
| E11 | AC-1 | script | PASS (mang từ vòng 1) |

## Evidence

Round 2 chay lai: E1P, E2, E2A, E7b, E1U, E2U, E3U, E7U, E9U va ba lenh suite. Cac eval con lai mang tu round 1.

- eval: E1P
  run_id: minted-ghi-cuoc-goi-E1P-r2
  exit_code: 0
  baseline: red
  verifier: config:executors.test.proof_gate
  verified_at: 2026-12-12T05:38:42Z
  output: |
    npx vitest run tools/proof_gate --coverage.enabled=false --reporter=verbose
    __EXIT=0

- eval: E2
  run_id: minted-ghi-cuoc-goi-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T05:38:42Z
  output: |
    bash _acceptance/ghi-cuoc-goi/rang/chay.sh e2e
    11 passed (24.6s)
    __EXIT=0

- eval: E2A
  run_id: minted-ghi-cuoc-goi-E2A-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T05:38:42Z
  output: |
    bash _acceptance/ghi-cuoc-goi/rang/chay.sh axe
    3 passed (50.4s)
    __EXIT=0

- eval: E7b
  run_id: minted-ghi-cuoc-goi-E7b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T05:38:42Z
  output: |
    bash _acceptance/ghi-cuoc-goi/rang/chay.sh e2e-db
    6 passed (40.4s)
    __EXIT=0

- eval: E1U
  run_id: 20261212053842
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T05:38:42Z
  screenshot: evidence/E1U-step2-1440-light.png
  observed: |
    I opened these frames with Read. Frame list: E1U-step1-1024-light, E1U-step2-1440-light, E1U-step2-1024-dark, E1U-step3-1440-dark, E1U-step4. Light and dark versions of steps 1 to 3 at 1024 and 1440 were also saved, and I checked those combinations through the measurements.
    - E1U-step1-1024-light: Bảng hàng with 60 rows, no record open, no panel.
    - E1U-step2-1440-light: the record 0503 · S1.05 is pinned as a column on the right, in call mode. The table stays readable to its left. No sliding sheet and no overlay. The call group shows four buttons (Hạ giá, Giữ giá, Đã cọc / bán, Không nghe máy). Below it are the tabs Tính giá, Còn thiếu (badge 1) and Lịch sử. The note field "Ghi chú cuộc gọi 0/500" sits at the bottom. The foot has exactly two buttons, «Thôi» and «Lưu cuộc gọi».
    - E1U-step2-1024-dark: the same layout in dark mode. The table is visible to the left of the panel. The foot again has «Thôi» and «Lưu cuộc gọi».
    - E1U-step3-1440-dark: after typing a note and pressing «Thôi», a dialog appears. Title «Bỏ thay đổi?», text "Chữ bạn vừa gõ chưa được lưu; bỏ thì mất, ở lại thì còn nguyên.", buttons «Bỏ thay đổi» and «Ở lại».
    - E1U-step4 (414): no call mode. A sheet «Kết quả cuộc gọi · S1.05 · 0503» opens with the four result buttons and «Thôi» / «Lưu». This is the row 14 result panel.
    Measurements for all four combinations match Expected (details in outputTail).
  network_observed: clean

- eval: E2U
  run_id: 20261212053842
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T05:38:42Z
  screenshot: evidence/E2U-1440-col2gap-light-tab1.png
  observed: |
    I opened with Read: 1440-col2gap-light-tab1, 1440-col2gap-dark-tab2, 1440-col2mo-light-tab1, 1440-col2mo-dark-tab3, 1024-col2gap-light-tab1, 1024-col2gap-dark-tab3, step4-light-truoc-cot2mo and step4-dark-sau-cot2gap. The other 14 frames I did not open; for them I rely on E2U-metrics.json, where the layout numbers are identical for the same width and tab.

    - 1440-col2gap-light-tab1 (panel 767): the header «0503 · S1.05» is followed by the summary block, then «Kết quả cuộc gọi» with four buttons in one row (Hạ giá H, Giữ giá G, Đã cọc / bán B, Không nghe máy K). The tab row «Tính giá | Còn thiếu 1 | Lịch sử» comes under the group, with Tính giá selected. The tab body has Bao phí / Không bao phí and the fields. The «Ghi chú cuộc gọi 0/500» box is at the bottom, with «Thôi» and «Lưu cuộc» under it. No horizontal scrollbar.
    - 1440-col2gap-dark-tab2: same layout in dark. The Còn thiếu tab is selected and shows the Tài chính item with its answer chips. Text is readable on the dark surface. The note and the two buttons are still at the bottom.
    - 1440-col2mo-light-tab1 (panel 590): the sidebar of the second column is open, and the Result group is 2 rows of 2 buttons. The tab row and the note box are still there.
    - 1440-col2mo-dark-tab3: Lịch sử is selected and shows «Chưa có việc nào được ghi cho căn này.» (empty, no error). 2x2 buttons, note at the bottom.
    - 1024-col2gap-light-tab1 (panel 399): 2x2 buttons, the tab row with the Còn thiếu count 1, the note box at the bottom with «Thôi» and «Lưu cuộc». No text is cut off. The tab body scrolls inside the panel.
    - 1024-col2gap-dark-tab3: dark, Lịch sử shows the empty line. 2x2 buttons, note at the bottom. Readable.
    - step4-light-truoc-cot2mo (590): 2x2 buttons with column 2 open. step4-dark-sau-cot2gap (767): after folding column 2, one row of 4 buttons, still in call mode, with the note at the bottom.
    All of this matches Expected.
  network_observed: clean

- eval: E3U
  run_id: 20261212053842
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T05:38:42Z
  screenshot: evidence/E3U-step1.png
  observed: |
    E3U-step1.png (1440): ngan ho so mo o trang thai Goi cho can 0904 Toa C1. Dau ngan co tieu de «[MAU] Toà C1 · 0904» va luoi nam du kien: Gia chao «4,86 tỷ · Không bao phí»; Len bang «40 ngày»; Doi gia «23 ngày trước»; Xac nhan «chưa»; Muc du thong tin «3/5 · thiếu Nội thất, Hiện trạng». Ngay duoi la dong xam «Gọi lần trước · 3 ngày trước · Giữ giá · «[Tên] hẹn xem nhà chiều thứ bảy»». Tiep theo la nhom «Kết quả cuộc gọi» va cac tab Tinh gia, Con thieu (2), Lich su. E3U-step2.png (cat rieng dau ngan): cung noi dung, doc ro. Khop Expected. Nhan «Xác nhận / chưa» doc nhu «chưa xác nhận».
  network_observed: clean

- eval: E7U
  run_id: 20261212053842
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T05:38:42Z
  screenshot: evidence/E7U-step1.png
  observed: |
    Đã mở và đọc cả 4 frame (1440x900). E7U-step1: trước khi gọi, hồ sơ căn 1404 ở chế độ Xem, mức đủ thông tin 2/5, thiếu Nội thất, Tài chính, Hiện trạng, nút «Ghi cuộc gọi». E7U-step2: chế độ Gọi, bấm G nên «Giữ giá» được chọn, tab «Còn thiếu» mở, mục Nội thất đã trả lời bằng phím số, ô ghi chú có «[Tên] hẹn gọi lại tuần sau» (26/500). E7U-step3: sau «Lưu cuộc gọi» hồ sơ về Xem (không còn chế độ Gọi), có thông báo «Đã lưu cuộc gọi của [MAU] Toà E1 · 1404.», mức đủ tăng 2/5 thành 3/5, còn thiếu Tài chính, Hiện trạng, xác nhận với chủ nhà «hôm nay». E7U-step4: «LỊCH SỬ» có dòng đầu «Gọi chủ nhà · Giữ giá · Lần chào 2», kèm ghi chú «[Tên] hẹn gọi lại tuần sau», «Bạn · 12:58 12/12/2026», đứng trên «Đổi thông tin · Đã đổi: Nội thất» và «Xác nhận với chủ nhà» của cùng lần lưu. Khớp expected.
  network_observed: n-a (driver)

- eval: E9U
  run_id: 20261212053842
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T05:38:42Z
  screenshot: evidence/E9U-step1.png
  observed: |
    E9U-step1.png (offline, after pressing «Lưu cuộc gọi», 1440x900): the record panel is still in call mode. «Hạ giá» is highlighted. «Giá mới» still shows 3.638.000.000 and the note box still holds «[Tên] hẹn xem nhà chiều thứ bảy» (31/500). In red above the buttons: «Chưa lưu — mất kết nối mạng. Lựa chọn vẫn giữ nguyên; có mạng lại thì bấm lưu lại.» A banner at the top of the page says «Mất kết nối mạng. Thiết bị đang không có mạng nên thay đổi mới chưa lưu được...». «Lịch sử» has no new call and the panel text has no «Đã lưu». E9U-step2.png (network back on, pressed again): the panel is back to reading mode. «Lịch sử» has exactly one call line, «Gọi chủ nhà · Hạ giá», with the note «[Tên] hẹn xem nhà chiều thứ bảy», and below it the price-change line «Đổi giá 3,83 tỷ → 3,64 tỷ». A faint «Đã lưu cuộc gọi...» toast is visible only after the online save. Both frames match Expected.
  network_observed: clean

### Eval mang tu round 1

- eval: E1
  run_id: minted-ghi-cuoc-goi-E1-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E1K
  run_id: minted-ghi-cuoc-goi-E1K-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2F
  run_id: minted-ghi-cuoc-goi-E2F-r1
  exit_code: 0
  verifier: config:executors.design.floor
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-ghi-cuoc-goi-E3-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-ghi-cuoc-goi-E4-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4b
  run_id: minted-ghi-cuoc-goi-E4b-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-ghi-cuoc-goi-E5-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-ghi-cuoc-goi-E6-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-ghi-cuoc-goi-E7-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-ghi-cuoc-goi-E8-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8b
  run_id: minted-ghi-cuoc-goi-E8b-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8c
  run_id: minted-ghi-cuoc-goi-E8c-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8d
  run_id: minted-ghi-cuoc-goi-E8d-r1
  exit_code: 0
  verifier: config:executors.test.mot_cua
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-ghi-cuoc-goi-E9-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-ghi-cuoc-goi-E10-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E10b
  run_id: minted-ghi-cuoc-goi-E10b-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E10c
  run_id: minted-ghi-cuoc-goi-E10c-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-ghi-cuoc-goi-E11-r1
  exit_code: 0
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ghi-cuoc-goi-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-12T05:38:42Z

- cmd: npm run build
  run_id: minted-ghi-cuoc-goi-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-12T05:38:42Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ghi-cuoc-goi-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-12T05:38:42Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet), tru cac eval khong do duoc baseline duoi day.

Baseline khong do:
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh e2e: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh axe: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh e2e-db: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: moi eval chay va xanh (E1, E1K, E2F, E3 den E11 va cac eval con lai); cac eval nay duoc mang sang round 2 vi delta khong cham paths cua chung.
Round 2: chay lai E1P, E2, E2A, E7b, E1U, E2U, E3U, E7U, E9U cung ba lenh suite; tat ca xanh, verdict PASS.

### Re-pin lần 1 — 2026-12-12, do Đổi sau chữ ký: ô quyền recordOwnerCall (035), nhãn Ghi cuộc gọi, hàng cấu trúc, nhãn đọc từ bảng, phép đo AC-1; gộp main 5b7c0926
run_id: repin-20261212T113900Z-14013
sha: 5804c1c69c1b2c102d15f6a69e08e704b73df16b · suites: 3 lệnh exit 0 · evals: 22/22 eval máy đạt kỳ vọng · ngoài làn máy: E1U, E2U, E3U, E7U, E9U · diff chạm vật đo ngoài làn máy: E1U, E7U — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ 820416b (paths không giao phần đổi, không chạy lại): E1P←minted-ghi-cuoc-goi-E1P-r2, E4←minted-ghi-cuoc-goi-E4-r1, E4b←minted-ghi-cuoc-goi-E4b-r1, E5←minted-ghi-cuoc-goi-E5-r1, E6←minted-ghi-cuoc-goi-E6-r1, E7←minted-ghi-cuoc-goi-E7-r1, E8←minted-ghi-cuoc-goi-E8-r1, E8b←minted-ghi-cuoc-goi-E8b-r1, E8d←minted-ghi-cuoc-goi-E8d-r1, E9←minted-ghi-cuoc-goi-E9-r1, E10b←minted-ghi-cuoc-goi-E10b-r1 · chạy lại theo phần đổi: E1 (vùng bị chạm: tests/ghi-cuoc-goi-luat.test.ts), E1K (bản ghi eval đổi so pin cũ), E2 (vùng bị chạm: tests/e2e/ghi-cuoc-goi.spec.ts), E2A (vùng bị chạm: tests/e2e/ghi-cuoc-goi.spec.ts), E2F (lệnh mang biến shell — không biết lệnh đọc tệp nào), E3 (vùng bị chạm: tests/ghi-cuoc-goi-luat.test.ts), E7b (vùng bị chạm: src/modules/listings/ui/record-parts/call-footer.tsx), E8c (vùng bị chạm: ontology/entities/OwnerCall.yaml), E10 (vùng bị chạm: src/modules/listings/ui/record-parts/call-footer.tsx), E10c (vùng bị chạm: src/modules/listings/index.ts), E11 (vùng bị chạm: tests/ghi-cuoc-goi-luat.test.ts)
