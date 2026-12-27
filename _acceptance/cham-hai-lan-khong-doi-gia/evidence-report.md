---
schema_version: 2
feature_slug: cham-hai-lan-khong-doi-gia
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 291e927edc4702988ba06bb9c3f95b0a9f64e46d
human_signoff:
---

# Evidence Report: cham-hai-lan-khong-doi-gia

Mọi phép đo máy của vòng này đều đạt. Kết luận REJECT đến từ một lỗi trong hợp đồng (AC-3, mức high) do bước soát mã tìm ra, mà các phép đo hiện có không chạm tới: ở bảng «Kết quả cuộc gọi», gõ Enter một lần trong ô «Giá mới» với giá lệch quá 20% vừa mở câu hỏi vừa bấm luôn «Thôi», bật hộp «Bỏ thay đổi?». Chi tiết ở review-findings.md.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-7 | script | PASS |
| E3 | AC-6 | test | PASS |
| E4 | AC-5 | script | PASS |
| E5 | AC-4 | ui-check | PASS |
| E6 | AC-5 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-cham-hai-lan-khong-doi-gia-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh
  verified_at: 2026-12-27T08:12:11Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E2
  run_id: minted-cham-hai-lan-khong-doi-gia-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh
  verified_at: 2026-12-27T08:12:11Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E3
  run_id: minted-cham-hai-lan-khong-doi-gia-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh
  verified_at: 2026-12-27T08:12:11Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E4
  run_id: minted-cham-hai-lan-khong-doi-gia-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh
  verified_at: 2026-12-27T08:12:11Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E5
  run_id: 20261227081211
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-27T08:12:11Z
  screenshot: evidence/E5-step1.png
  observed: |
    Đã mở bằng Read 10 frame E5-step1..10 (bản sao các ảnh evidence/sau-*.png), cùng 16 ảnh chụp lại trên bản đang chạy qua hai tấm ghép E5-live-sheet-phone.png và E5-live-sheet-wide.png.
    step1 (Đổi giá 360 sáng): câu hỏi «Giá đổi -63% — đổi chứ?», dòng «2,71 tỷ → 1 tỷ»; «Thôi» và «Đổi giá» ở mép trái, chữ đủ; viền tiêu điểm trên «Thôi»; hai nút sát đáy màn, nên cạnh dưới của viền tiêu điểm nằm ngoài khung.
    step2 (Đổi giá 360 tối): bố cục như step1, đọc rõ, viền trên «Thôi».
    step3 (Kết quả cuộc gọi 360 sáng): câu «Giá đổi −80,4% — quá 20%. Đúng giá này chứ?»; «Đúng, lưu giá này» ở trên, «Thôi» ở dưới, cả hai ở mép trái, không cắt chữ; viền trên «Thôi».
    step4 (cuộc gọi 360 tối): như step3.
    step5 (cuộc gọi 1440 sáng): bảng bên phải, hai nút xếp dọc ở mép trái của bảng, viền trên «Thôi».
    step6 (cuộc gọi 1440 tối): như step5.
    step7 (Đã bán 360 sáng): hộp «Đổi sang Đã bán», giá chốt 2.710.000.000, ngày bán 27/12/2026 điền sẵn; hai nút rộng hết hộp; viền trên «Thôi».
    step8 (Đã bán 360 tối): như step7.
    step9 (Đã bán 1440 sáng): hộp giữa lưới, giá và ngày điền sẵn, viền trên «Thôi».
    step10 (Đã bán 1440 tối): như step9.
    Ảnh chụp lại (360, 414, 1440, sáng và tối) khớp nội dung và bố cục với các ảnh trên. Bảng «Đổi giá» chỉ có ở điện thoại nên không có khổ 1440. Không frame nào mâu thuẫn Expected.
  network_observed: no-app-traffic

- eval: E6
  run_id: minted-cham-hai-lan-khong-doi-gia-E6-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-27T08:12:11Z
  output: |
    1 tệp giao diện ngoài bản đồ

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-cham-hai-lan-khong-doi-gia-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-27T08:12:11Z

- cmd: npm run build
  run_id: minted-cham-hai-lan-khong-doi-gia-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-27T08:12:11Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-cham-hai-lan-khong-doi-gia-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-27T08:12:11Z

## Known limits

## Ngoài hợp đồng

Năm mục chờ người quyết ở Gate 2, ghi đầy đủ trong review-findings.md:

- gridKeys chép lại cách trả tiêu điểm về lưới đã có ở data-region.tsx.
- Bài đo «kết quả cuộc gọi không phải Hạ giá» thiếu nhánh sold-here.
- Ca «the keyboard goes between two taps» của bảng gọi không chứng minh lần chạm đầu đã mở câu hỏi.
- Ca «sold · tapped twice» chỉ kiểm không đổi gì, không có đối chứng dương.

## Analyst

Eval không phân biệt (đạt trên cả nhánh này lẫn baseline):

- E6: bước chấm khuôn chỉ canh bố cục của hồ sơ căn, không phải bằng chứng cho hành vi; giữ làm phép canh hồi quy có chủ ý theo Expected của eval.

Baseline khong do

- bash _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh E1: bo qua baseline: tep _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 888fbeecc8cd566704799659b0d4767bc2a31961 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh E2: bo qua baseline: tep _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 888fbeecc8cd566704799659b0d4767bc2a31961 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh E3: bo qua baseline: tep _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 888fbeecc8cd566704799659b0d4767bc2a31961 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh E4: bo qua baseline: tep _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 888fbeecc8cd566704799659b0d4767bc2a31961 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval máy và ba lệnh suite đạt; REJECT vì một lỗi trong hợp đồng ở AC-3 (Enter trong ô giá của bảng «Kết quả cuộc gọi» vừa mở câu hỏi vừa bấm «Thôi»). Returned to implementation. Mốc verified_at lấy theo run_id của E5; kết quả các lệnh máy không mang giờ riêng.
