---
schema_version: 2
feature_slug: the-can-va-anh-chu-gui
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: f811a7ada5e3c481ce68fe1c408d808169bb13d4
human_signoff: Manh Phan 2026-12-30
---

# Evidence Report: the-can-va-anh-chu-gui

Lượt chấm để lại 3 mục trong hợp đồng cho người quyết. Chủ kho nhận cả ba làm hạn chế ở Cổng Bằng chứng ngày 30/12/2026, sửa ở ZL-8 (sổ quyết định, dòng 143).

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
| E9U | AC-9 | ui-check | PASS |
| E11 | AC-9 | script | PASS |
| E12 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-the-can-va-anh-chu-gui-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/the-can-va-anh-chu-gui/rang/chay.sh
  verified_at: 2026-12-29T10:54:38Z
  output: |
    1 passed (55.8s)
    __EXIT=0

- eval: E2
  run_id: r1-l2-1-20261229105438
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/the-can-va-anh-chu-gui/rang/chay.sh
  verified_at: 2026-12-29T10:54:38Z
  output: |
    3 passed (1.6m)
    __EXIT=0

- eval: E3
  run_id: minted-the-can-va-anh-chu-gui-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/the-can-va-anh-chu-gui/rang/chay.sh
  verified_at: 2026-12-29T10:54:38Z
  output: |
    2 passed (57.2s)
    __EXIT=0

- eval: E4
  run_id: minted-the-can-va-anh-chu-gui-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/the-can-va-anh-chu-gui/rang/chay.sh
  verified_at: 2026-12-29T10:54:38Z
  output: |
    1 passed (43.8s)
    __EXIT=0

- eval: E5
  run_id: bcp6aeecd
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/the-can-va-anh-chu-gui/rang/chay.sh
  verified_at: 2026-12-29T10:54:38Z
  output: |
    1 passed (38.9s)
    __EXIT=0

- eval: E6
  run_id: r1-l6-1-20261229105438
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/the-can-va-anh-chu-gui/rang/chay.sh
  verified_at: 2026-12-29T10:54:38Z
  output: |
    2 passed (57.6s)
    __EXIT=0

- eval: E7
  run_id: minted-the-can-va-anh-chu-gui-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/the-can-va-anh-chu-gui/rang/chay.sh
  verified_at: 2026-12-29T10:54:38Z
  output: |
    1 passed (45.4s)
    __EXIT=0

- eval: E8
  run_id: minted-the-can-va-anh-chu-gui-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/the-can-va-anh-chu-gui/rang/chay.sh
  verified_at: 2026-12-29T10:54:38Z
  output: |
    3 passed (1.5m)
    __EXIT=0

- eval: E9
  run_id: minted-the-can-va-anh-chu-gui-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/the-can-va-anh-chu-gui/rang/chay.sh
  verified_at: 2026-12-29T10:54:38Z
  output: |
    10/10 breaks behaved as written
    __EXIT=0

- eval: E9U
  run_id: minted-the-can-va-anh-chu-gui-E9U-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-29T10:54:38Z
  screenshot: evidence/E9U-step1.png
  observed: |
    step1 (card-ready 1440 sáng): 3 ô ảnh xám bên trái, chú thích "Phòng khách nhà chị", nút "Thêm 3 ảnh vào căn…"; trên ô viết có thẻ "SA5 12.08 · Mã căn không gửi đi / Giá chào 3,25 tỷ", có nút đóng, Gửi xanh đậm. Khớp dáng the-chu-soan.
    step2 (card-ready 360): cùng thẻ và nút, không chữ đè; dải chip căn khuất mép phải (cuộn được).
    step3 (card-ready 1440 tối): cùng bố cục, đọc rõ, Gửi xanh sáng.
    step4 (card-ready 360 tối): như step2 ở nền tối.
    step5 (photos 1440): 3 ảnh, chú thích, nút thêm, không có thẻ, Gửi nhạt.
    step6 (photos 360 tối): như trên, không chữ bị cắt.
    step7 (photos-pick 360): menu "Căn của chủ nhà này" có SA5 12.08 · 3,25 tỷ và S2 03.11 · 4,1 tỷ; chỉ chữ nằm dưới menu bị che.
    step8 (photos-added 360): 3 ảnh có ✓, dòng "Đã vào ảnh của căn SA5 12.08" sát mép trái, gạch chân mã; không còn nút thêm.
    step9 (photos-partly 360): ảnh 1 và 3 có ✓, ô giữa "Chưa tải được ảnh."; "2/3 ảnh đã vào căn SA5 12.08" và "Đã vào 2/3 ảnh. Thử lại".
    step10 (photo-bad 360): ô giữa báo "Ảnh này không đọc được. Nhờ chủ nhà gửi lại." đủ chữ; nút "Thêm 3 ảnh vào căn SA5 12.08".
    step11 (hộp xoá 360): "2 ảnh Nội bộ: xoá hẳn", "1 ảnh Gửi được: giữ lại, vì căn đang dùng", liên kết "Mở ảnh ở căn SA5 12.08" (xuống 2 dòng), hai nút Xoá tên và số, Thôi.
    step12 (photo-large 1440 tối): "Ảnh 1/3 chủ nhà gửi lúc 16:57", ảnh trọn trên nền xám, nút Ảnh trước/Ảnh sau có mũi tên, "Thêm ảnh này vào căn…" dạng viền.
    step13 (card-menu-locked 360): menu "Chỉ gửi phần gửi được cho khách", SA5 12.08 chọn được, S2 03.11 và S1 21.05 có khoá kèm lý do; chữ trong menu không bị cắt.
    Tất cả phù hợp Expected: mỗi điều trả lời đều là có.
  network_observed: n-a (driver)
  output: |
    g) Ảnh thử là ô xám trơn (photo-large-* là ô nhỏ giữa nền), nên không đánh giá được xén/méo trên nội dung ảnh thật.
    Evidence đã lưu (bản chép của khung đã chụp trước vòng; không dùng capture.ui vì steps cấm mở server/trình duyệt), trong _acceptance/the-can-va-anh-chu-gui/evidence/: E9U-step1=card-ready-1440, 2=card-ready-360, 3=card-ready-1440-dark, 4=card-ready-360-dark, 5=photos-1440, 6=photos-360-dark, 7=photos-pick-360, 8=photos-added-360, 9=photos-partly-360, 10=photo-bad-360, 11=contacts-erase-photos-360, 12=photo-large-1440-dark, 13=card-menu-locked-360.

- eval: E11
  run_id: minted-the-can-va-anh-chu-gui-E11-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-29T10:54:38Z
  output: |
    96 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E12
  run_id: minted-the-can-va-anh-chu-gui-E12-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-29T10:54:38Z
  output: |
    96 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E10
  run_id: minted-the-can-va-anh-chu-gui-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/the-can-va-anh-chu-gui/rang/chay.sh
  verified_at: 2026-12-29T10:54:38Z
  output: |
    the trial is whole: photo-then-words-sent, photo-shown, words-shown, three-photos-sent, three-photos-shown, large-photo-shown, photo-added, card-sent, card-received-once, card-words-match
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: bg9ijqr2v
  exit_code: 0
  verified_at: 2026-12-29T10:54:38Z

- cmd: npm run build
  run_id: minted-the-can-va-anh-chu-gui-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-29T10:54:38Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-the-can-va-anh-chu-gui-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-29T10:54:38Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả bản đang chấm lẫn baseline, chứng minh harness chứ không phải tính năng; nên viết lại để khẳng định hành vi mới, hoặc xác nhận là lính canh hồi quy có chủ ý):

- E11, E12: bước chấm khuôn thiết kế (config:executors.design.khuon).

### Baseline khong do

- bash _acceptance/the-can-va-anh-chu-gui/rang/chay.sh E1: bo qua baseline: tep _acceptance/the-can-va-anh-chu-gui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a2ef351173416e2ffe6bf3bdf18cefb49c2496cb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/the-can-va-anh-chu-gui/rang/chay.sh E2: bo qua baseline: tep _acceptance/the-can-va-anh-chu-gui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a2ef351173416e2ffe6bf3bdf18cefb49c2496cb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/the-can-va-anh-chu-gui/rang/chay.sh E3: bo qua baseline: tep _acceptance/the-can-va-anh-chu-gui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a2ef351173416e2ffe6bf3bdf18cefb49c2496cb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/the-can-va-anh-chu-gui/rang/chay.sh E4: bo qua baseline: tep _acceptance/the-can-va-anh-chu-gui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a2ef351173416e2ffe6bf3bdf18cefb49c2496cb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/the-can-va-anh-chu-gui/rang/chay.sh E5: bo qua baseline: tep _acceptance/the-can-va-anh-chu-gui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a2ef351173416e2ffe6bf3bdf18cefb49c2496cb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/the-can-va-anh-chu-gui/rang/chay.sh E6: bo qua baseline: tep _acceptance/the-can-va-anh-chu-gui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a2ef351173416e2ffe6bf3bdf18cefb49c2496cb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/the-can-va-anh-chu-gui/rang/chay.sh E7: bo qua baseline: tep _acceptance/the-can-va-anh-chu-gui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a2ef351173416e2ffe6bf3bdf18cefb49c2496cb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/the-can-va-anh-chu-gui/rang/chay.sh E8: bo qua baseline: tep _acceptance/the-can-va-anh-chu-gui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a2ef351173416e2ffe6bf3bdf18cefb49c2496cb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/the-can-va-anh-chu-gui/rang/chay.sh E9: bo qua baseline: tep _acceptance/the-can-va-anh-chu-gui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a2ef351173416e2ffe6bf3bdf18cefb49c2496cb — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/the-can-va-anh-chu-gui/rang/chay.sh E10: bo qua baseline: tep _acceptance/the-can-va-anh-chu-gui/rang/chay.sh co o cay dang kiem nhung chua co o merge-base a2ef351173416e2ffe6bf3bdf18cefb49c2496cb — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: không eval nào đỏ, ba lệnh suite xanh; kết luận vòng là PENDING-JUDGMENT, chờ người quyết ở Cổng 2. Giờ ghi ở verified_at là mốc của vòng lấy từ run_id, không phải giờ xong của từng eval. E9U đọc bản chép của các khung đã chụp trước vòng, không chụp lại trong vòng.
