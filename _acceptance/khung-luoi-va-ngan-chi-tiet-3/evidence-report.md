---
schema_version: 2
feature_slug: khung-luoi-va-ngan-chi-tiet-3
verdict: REJECT
failed_evals: ["E11"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: cb0bc6e472317916d869b49d27379dbb8a1f9497
human_signoff:
---

# Evidence Report: khung-luoi-va-ngan-chi-tiet-3

Round 3. Nội dung này thay toàn bộ báo cáo các round cũ; lịch sử nằm ở mục Iterations.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 2) |
| E2 | AC-2 | script | PASS (mang từ vòng 2) |
| E3 | AC-3 | script | PASS (mang từ vòng 2) |
| E4 | AC-4 | script | PASS (mang từ vòng 2) |
| E5 | AC-5 | script | PASS (mang từ vòng 2) |
| E6 | AC-5 | script | PASS (mang từ vòng 2) |
| E7 | AC-6 | script | PASS (mang từ vòng 2) |
| E8 | AC-7 | script | PASS (mang từ vòng 2) |
| E9 | AC-8 | script | PASS (mang từ vòng 2) |
| E10 | AC-9 | script | PASS (mang từ vòng 2) |
| E11 | AC-1 | ui-check | FAIL |
| E12 | AC-1 | script | PASS (mang từ vòng 1) |
| E13 | AC-3 | script | PASS (mang từ vòng 1) |

Lệnh fail không gắn eval: không có. Lệnh `ui-check:E11` đã gắn với E11 (xem khối bên dưới).

## Evidence

- eval: E11
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E11-r3
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-13T08:26:24Z
  screenshot: evidence/E11-step1.png
  observed: |
    sau/bang-hang-1440-sang: một khung duy nhất, không tiêu đề, thanh tab, hàng công cụ: trái "Nhóm theo Toà","Cột", phải "Góc nhìn" rồi icon toàn màn hình; lưới 16 dòng, rãnh cuộn ngang riêng dưới dòng cuối, cột phải mờ dần; chân "60 dòng". Khớp Expected + design-pass sau-vong 1440 sáng (design-pass có huy hiệu Bản mẫu VP10-3).
    sau/bang-hang-1440-toi: như trên ở nền tối, chữ đọc được, badge màu rõ. Khớp design-pass dark.
    sau/bang-hang-1024-sang: ngăn đóng, Góc nhìn chỉ icon, thumb rãnh cuộn ở đầu (không ở giữa), thanh tab bị cuộn cắt "ất cả hàng" -> lệch Expected "cuộn ngang ở giữa". E11-step14 giống hệt.
    sau/bang-hang-1440-ngan-ghim: ngăn chi tiết 0905 ghim mở bên phải, toolbar thu thành icon, chân "60 dòng" + "1 ô đã chọn · Ctrl+C để chép"; truoc/ còn tiêu đề "Hàng" và số 2 lần.
    sau/the-dien-thoai-320-sang: thẻ không ô xám, "0905 [Đang giao dịch] 5,71 tỷ", dòng 2 "S1.01 · Vinhomes Ocean Park 1" một dòng, vừa 320, không tràn. truoc/: ô xám "S1.01" + dòng 2 bị cắt + badge xuống bên phải.
    sau/the-dien-thoai-360-sang và 414-toi: tương tự, sáng và tối đọc được; truoc/ có ô xám.
    sau/goc-nhin-doi-360-sang: hai nút "Lưu thay đổi" (xanh) và "Lưu thành mới" trên hàng riêng dưới thanh công cụ; thẻ không ô xám, checkbox gọn; truoc/: nút lưu icon chen trong toolbar, ô xám "[MẪU] Toà C1". Có tooltip "Lọc" đè lên thanh tab (nhất thời).
    sau/cac-lan-chao-414-sang: mỗi lần một dòng nhưng "Lần 3 ... 5,71 tỷ · 01/10/..." bị cắt; truoc/: lần đang xem xuống hai dòng (đúng mô tả Trước).
    sau/cac-lan-chao-320-sang: hai dòng mỗi lần, giống truoc/ (đúng Expected hai dòng ở 320).
    sau/cac-lan-chao-1440-toi: ngăn ghim, các lần chào một dòng đầy đủ ngày, tối đọc được, khớp truoc về phần này.
    sau/da-gui-1440-sang và lien-he-1440-toi: khuôn lưới một lớp khung, không tiêu đề, toolbar "Cột" + icon toàn màn hình, chân "14 dòng"/"50 dòng"; truoc/ có tiêu đề "Link đã gửi"/"Liên hệ", số 2 lần, "Toàn màn hình" có chữ.
  network_observed: n-a (driver)
  note: |
    Chấm bằng cách đọc khung đã lưu, không khởi động server. Hai điểm lệch với Expected:
    A8: khung bang-hang-1024-sang (và E11-step14) đòi "cuộn ngang ở giữa" nhưng ảnh cho thấy thumb rãnh cuộn ở đầu, các cột đầu (Dự án, Trạng thái, Giá chào) vẫn ở vị trí gốc; chỉ thanh tab bị cuộn. Hàm middle() trong zz-chup-e11.spec.ts.txt chọn phần tử cuộn đầu tiên trong data-region, tức thanh tab, không phải lưới; ảnh truoc/ cùng lỗi nên so sánh không cho thấy bảng cuộn giữa.
    A9: khung cac-lan-chao-414-sang: "một dòng mỗi lần" đúng nhưng dòng Lần 3 bị cắt ngày ("5,71 tỷ · 01/10/..."); frame 360 (E11-step12) cũng cắt "5,71 tỷ · ..." và lần 1 bị huy hiệu dev che. Các lần chào 320 hai dòng đúng kỳ vọng.
    Các mục A1-A7 đạt. Ghi chú nhỏ: huy hiệu dev Next.js còn hiện ở khung design-pass và step12/step14; tooltip "Lọc" đè thanh tab ở goc-nhin-doi-360.

- eval: E1
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

- eval: E2
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

- eval: E3
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

- eval: E4
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

- eval: E5
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

- eval: E6
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

- eval: E7
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

- eval: E8
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

- eval: E9
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

- eval: E10
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khung-luoi-va-ngan-chi-tiet-3/rang/chay.sh
  verified_at: 2026-12-13T03:29:13Z
  carried_from_round: 2
  note: carry-forward từ round 2 — delta không chạm paths của eval

- eval: E12
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-13T00:08:51Z
  carried_from_round: 1
  note: carry-forward từ round 1 — delta không chạm paths của eval

- eval: E13
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-13T00:08:51Z
  carried_from_round: 1
  note: carry-forward từ round 1 — delta không chạm paths của eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-13T08:26:24Z

- cmd: npm run build
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-13T08:26:24Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-khung-luoi-va-ngan-chi-tiet-3-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-13T08:26:24Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều red trên baseline (có phân biệt)

## Variance

none — mọi eval nhiều lần chạy đều đồng đều

## Iterations

Round 1: E12, E13 chạy xanh; các eval khác chưa chấm xong.
Round 2: E1–E10 chạy xanh; E11 bị chặn vì thiếu bộ khung ảnh.
Round 3: E11 bị loại — khung bang-hang-1024-sang không cuộn lưới ở giữa (A8) và ngày bị cắt ở các lần chào 414/360 (A9). Quay lại bước thực hiện.
