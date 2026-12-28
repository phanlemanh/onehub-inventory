---
schema_version: 2
feature_slug: cham-hai-lan-khong-doi-gia
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: f4865ef9059139a5ca4afd508e8924c4de45d66a
human_signoff: Phan Le Manh 2026-12-27
---

# Evidence Report: cham-hai-lan-khong-doi-gia

Vòng 2: cả bảy phép đo và ba lệnh suite đều đạt, không còn lỗi nào trong hợp đồng. Có các mục ngoài hợp đồng chờ người quyết ở Gate 2, trong đó một mục nói hộp «Đã bán» có chặn bấm theo thời gian, trái với OOS-5 của hợp đồng (mục «Ngoài hợp đồng» bên dưới).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-7 | script | PASS |
| E3 | AC-6 | test | PASS |
| E4 | AC-5 | script | PASS |
| E5 | AC-4 | ui-check | PASS |
| E6 | AC-5 | script | PASS |
| E7 | AC-5 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-cham-hai-lan-khong-doi-gia-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh
  verified_at: 2026-12-27T13:11:24Z
  output: |
    E1: HEAD xanh, 12 phép phá đỏ đúng chỗ, đúng lời

    __EXIT=0

- eval: E2
  run_id: r2-l2-1-20261227131124
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh
  verified_at: 2026-12-27T13:11:24Z
  output: |
    E2: HEAD xanh, 6 phép phá đỏ đúng chỗ, đúng lời

    __EXIT=0

- eval: E3
  run_id: minted-cham-hai-lan-khong-doi-gia-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh
  verified_at: 2026-12-27T13:11:24Z
  output: |
    E3: HEAD xanh, 9 phép phá đỏ đúng chỗ, đúng lời

    __EXIT=0

- eval: E4
  run_id: r2-l4-1-20261227131124
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh
  verified_at: 2026-12-27T13:11:24Z
  output: |
      86 passed (4.0m)

    __EXIT=0

- eval: E5
  run_id: minted-cham-hai-lan-khong-doi-gia-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-27T13:11:24Z
  screenshot: evidence/E5-step1.png
  observed: |
    Đã mở cả mười khung bằng Read.
    step1 (Đổi giá, 360 sáng): bảng «Đổi giá», ô giá "1 tỷ", câu "Giá đổi -63% — đổi chứ?" và "2,71 tỷ → 1 tỷ"; «Thôi» và «Đổi giá» ở mép trái (từ x=16), «Thôi» có viền tiêu điểm, chữ đọc rõ, không cắt. Hai nút sát đáy khung 360x800 nên cạnh dưới của viền tiêu điểm nằm ngoài ảnh.
    step2 (Đổi giá, 360 tối): cùng bố cục, đọc rõ, viền tiêu điểm trên «Thôi» (nhạt hơn bản sáng nhưng thấy được), cạnh dưới viền cũng ngoài ảnh.
    step3 (bảng gọi, 360 sáng): "Kết quả cuộc gọi · [MAU] Toà E1 · 1404", «Hạ giá» được chọn, giá mới "1 tỷ", câu đỏ "Giá đổi −80,4% — quá 20%. Đúng giá này chứ?"; «Đúng, lưu giá này» ở trên, «Thôi» ở dưới, cả hai ở mép trái; viền tiêu điểm trên «Thôi»; không chữ bị cắt.
    step4 (bảng gọi, 360 tối): như step3, đọc rõ, tiêu điểm trên «Thôi».
    step5 (bảng gọi, 1440 sáng): bảng bên phải, cùng câu hỏi; hai nút ở mép trái của bảng (x≈1074), tiêu điểm trên «Thôi».
    step6 (bảng gọi, 1440 tối): như step5.
    step7 (Đã bán, 360 sáng): hộp "Đổi sang Đã bán", «Giá chốt» điền sẵn 2.710.000.000, «Ngày bán» điền sẵn 27/12/2026; «Đổi trạng thái» ở trên, «Thôi» ở dưới có viền tiêu điểm; không cắt chữ.
    step8 (Đã bán, 360 tối): như step7.
    step9 (Đã bán, 1440 sáng): hộp giữa màn lưới, giá chốt và ngày bán điền sẵn; tiêu điểm trên «Thôi», đứng trái «Đổi trạng thái» ở chân hộp.
    step10 (Đã bán, 1440 tối): như step9.
  network_observed: n-a (driver)

- eval: E6
  run_id: minted-cham-hai-lan-khong-doi-gia-E6-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-27T13:11:24Z
  output: |
    1 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E7
  run_id: minted-cham-hai-lan-khong-doi-gia-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh
  verified_at: 2026-12-27T13:11:24Z
  output: |
    onehub-inventory-db-cchl

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cham-hai-lan-khong-doi-gia-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-27T13:11:24Z

- cmd: npm run build
  run_id: minted-cham-hai-lan-khong-doi-gia-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-27T13:11:24Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-cham-hai-lan-khong-doi-gia-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-27T13:11:24Z

## Known limits

- Bấm lại cùng chỗ sau hơn 0,6 giây, khi nút «Đổi trạng thái» đang nằm dưới ngón tay hay con trỏ, thì căn vẫn chuyển sang «Đã bán» và không hoàn tác được. Đo ở điện thoại khung cao 580 và 616: 8/8 lượt; ở bảng lưới màn rộng: 4/4 lượt. Bản trên main cũng vậy. Đề nghị dời nút ở một hàng riêng sau 31/12.
- Trước hàng này, ở bảng lưới bấm đúp nhanh cũng bán luôn: 10/10 lượt; nay 0/10.
- Vòng một không thấy nút xác nhận biến mất lúc đang lưu, vì `make e2e` không chạy `tests/e2e-db`. Nay E7 đo riêng chỗ ấy trên Postgres.

## Ngoài hợp đồng

Các mục chờ người quyết ở Gate 2, ghi đầy đủ trong review-findings.md.

Bốn mục mới của vòng 2:

- Lớp chặn 0,6 giây ở hộp «Đã bán» trái với OOS-5 của hợp đồng và mục 4 của design.md. Việc đổi hướng chỉ được ghi ở decisions.jsonl; người ký cần biết.
- Nút xác nhận giá ở mép trái lệch luật commit-place-by-container mà sổ thiết kế chưa ghi ngoại lệ.
- Lời «mọi kết quả gọi khác Hạ giá» của E3 chưa đo các kết quả ghi từ hồ sơ căn.
- Ca «no answer» của bảng gọi chỉ có khẳng định âm, không chứng minh phím tắt đã được nhận.

Ngoài ra có bốn mục mang từ vòng 1, không chấm lại ở vòng này. Đọc lại bài kiểm sau vòng 2: ba trong bốn mục đã được bù từ trước vòng này (nhánh sold-here; lần chạm đầu phải mở câu hỏi khi bàn phím đóng lại; lần chạm đầu phải mở hộp «Đã bán»). Còn lại mục gridKeys.

## Analyst

Eval không phân biệt (đạt trên cả nhánh này lẫn baseline):

- E6: bước chấm khuôn chỉ canh bố cục của hồ sơ căn, không phải bằng chứng cho hành vi; giữ làm phép canh hồi quy có chủ ý theo Expected của eval.

Baseline khong do

- bash _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh E1: bo qua baseline: tep _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5722a0cc99b99997b9ff7ec888709816b31fc7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh E2: bo qua baseline: tep _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5722a0cc99b99997b9ff7ec888709816b31fc7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh E3: bo qua baseline: tep _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5722a0cc99b99997b9ff7ec888709816b31fc7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh E4: bo qua baseline: tep _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5722a0cc99b99997b9ff7ec888709816b31fc7e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh E7: bo qua baseline: tep _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b5722a0cc99b99997b9ff7ec888709816b31fc7e — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval máy và ba lệnh suite đạt; REJECT vì một lỗi trong hợp đồng ở AC-3 (Enter trong ô giá của bảng «Kết quả cuộc gọi» vừa mở câu hỏi vừa bấm «Thôi»). Returned to implementation.

Round 2: E1 đến E7 và ba lệnh suite đạt trên b4e30465c; không còn lỗi trong hợp đồng. Mốc verified_at lấy theo run_id của E2 và E4; các lệnh còn lại không mang giờ riêng.

Phần máy của vòng 2: Studio, 20:30 tới 22:02 ngày 27/12, tải một phút khoảng 5 tới 11. Chạy cạnh E2 (21:38 tới 21:50) có một lệnh `git merge` dưới một phút lúc 21:38:58 và một lượt vitest một luồng khoảng 21:47 tới 21:49; E2 xanh. Buổi thử Zalo của chủ kho mở lần đầu từ 22:00:12 tới 22:01:27, cạnh phút cuối của E7 (xong 22:01:05); E7 xanh. Lần sau, từ 22:07:58, đã ngoài vòng. Không phép nào chạy lại.

### Re-pin lần 1 — 2026-12-27, do ghép main b2fa5ee9c sau chữ ký
run_id: repin-20261227T161546Z-23181
sha: f4865ef9059139a5ca4afd508e8924c4de45d66a · suites: 3 lệnh exit 0 · evals: 6/6 eval máy đạt kỳ vọng · ngoài làn máy: E5 · AC không có chốt máy: AC-4 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ b4e3046 (paths không giao phần đổi, không chạy lại): E1←minted-cham-hai-lan-khong-doi-gia-E1-r2, E4←r2-l4-1-20261227131124 · chạy lại theo phần đổi: E2 (vùng bị chạm: src/components/candidate/form-dialog.tsx), E3 (vùng bị chạm: src/app/(app)/contacts/page.tsx), E6 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E7 (vùng bị chạm: src/components/candidate/form-dialog.tsx)
