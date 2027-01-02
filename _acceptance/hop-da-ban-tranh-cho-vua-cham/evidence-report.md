---
schema_version: 2
feature_slug: hop-da-ban-tranh-cho-vua-cham
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: f2fa64915add21de5a959afc03e64e31cdc2aba1
human_signoff: Manh Phan 2027-01-01
---

# Evidence Report: hop-da-ban-tranh-cho-vua-cham

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-6 | script | PASS |
| E3 | AC-5 | script | PASS |
| E4 | AC-5 | script | PASS |
| E5 | AC-4 | ui-check | PASS |
| E6 | AC-5 | script | PASS |

## Evidence

Giờ `verified_at` (UTC) của E1, E2, E3, E4 và `make e2e` lấy từ mốc bắt đầu chạy ghi trong `.acceptance-runs/`. E5, E6, `make check` và `npm run build` không có mốc riêng nên ghi mốc của vòng chấm.

- eval: E1
  run_id: r1-l1-1-20270101001401
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-da-ban-tranh-cho-vua-cham/rang/chay.sh
  verified_at: 2027-01-01T00:14:01Z
  output: |
    đạt  HEAD: 39 ca chạy (cần 39), 0 đỏ
    đạt  3 phép phá đã chạy
    E1: HEAD xanh, 3 phép phá đỏ đúng chỗ, đúng lời
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E2
  run_id: minted-hop-da-ban-tranh-cho-vua-cham-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-da-ban-tranh-cho-vua-cham/rang/chay.sh
  verified_at: 2027-01-01T00:14:01Z
  output: |
    head.json của lần chạy: numTotalTests 10, numPassedTests 10, numFailedTests 0
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E3
  run_id: minted-hop-da-ban-tranh-cho-vua-cham-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh
  verified_at: 2027-01-01T00:14:01Z
  output: |
    đạt  HEAD: 58 ca chạy (cần 58), 0 đỏ
    đạt  6 phép phá đã chạy
    E2: HEAD xanh, 6 phép phá đỏ đúng chỗ, đúng lời
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E4
  run_id: minted-hop-da-ban-tranh-cho-vua-cham-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-da-ban-tranh-cho-vua-cham/rang/chay.sh
  verified_at: 2027-01-01T00:14:01Z
  output: |
    Test Files  56 passed (56)
         Tests  2474 passed | 1 skipped (2475)
    55 passed (2.3m)
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E5
  run_id: minted-hop-da-ban-tranh-cho-vua-cham-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2027-01-01T00:14:01Z
  screenshot: evidence/E5-step1.png
  observed: |
    Tôi đã mở bằng Read cả tám ảnh đã commit trong _acceptance/.../evidence/ và tám frame chụp lại E5-step1..8; hai bộ cho cùng nội dung.

    - step1 (360 sáng, mở bằng chạm hay chuột): hộp «Đổi sang Đã bán» nằm trọn trong màn 360x616, khoảng y 209–519. Có tiêu đề và nút X; câu «Đã bán là nấc cuối: không hoàn tác được. Tính là vừa xác nhận với chủ nhà.»; Giá chốt 2.710.000.000 kèm «Hiểu là: 2.710.000.000 ₫ (2,71 tỷ)»; Ngày bán 01/01/2027; nút «Đổi trạng thái» và «Thôi» xếp chồng. Không chữ nào trong hộp bị cắt, không có viền tiêu điểm, nền sau mờ.
    - step2 (360 tối, chạm hay chuột): cùng bố cục và nội dung ở nền tối, đủ hai nút, không viền tiêu điểm, nền mờ, chữ đọc được.
    - step3 (360 sáng, mở bằng phím): hộp ở giữa màn (khoảng y 153–463), đủ tiêu đề, giá, ngày và hai nút; viền tiêu điểm xanh bao quanh «Thôi»; nền mờ.
    - step4 (360 tối, phím): hộp ở giữa màn, viền tiêu điểm ở «Thôi», đủ nội dung, nền mờ.
    - step5 (1440 sáng, chạm hay chuột, cửa sổ 1700x642): hộp nằm trọn trong màn (khoảng y 227–496), có tiêu đề, X, câu cảnh báo, Giá chốt 4.280.000.000 kèm «Hiểu là ... (4,28 tỷ)», Ngày bán 01/01/2027, «Thôi» và «Đổi trạng thái» cạnh nhau. Không viền tiêu điểm; bảng phía sau mờ.
    - step6 (1440 tối, chạm hay chuột): giống step5 ở nền tối, đủ hai nút, không viền, nền mờ.
    - step7 (1440 sáng, phím): hộp ở giữa màn (khoảng y 186–455), viền tiêu điểm rõ quanh «Thôi», đủ nội dung, nền mờ.
    - step8 (1440 tối, phím): hộp ở giữa màn, viền tiêu điểm ở «Thôi», đủ nội dung, nền mờ.

    Chữ nằm sau hộp bị nhoè và một số chỗ bị cắt bớt (tiêu đề hồ sơ «1101 · S...») là nội dung của trang nền, không thuộc hộp.
  network_observed: n-a (driver)
  output: |
    E5-step1=360-sang, E5-step2=360-toi, E5-step3=360-phim-sang, E5-step4=360-phim-toi, E5-step5=1440-sang, E5-step6=1440-toi, E5-step7=1440-phim-sang, E5-step8=1440-phim-toi (đều .png).
    Ghi chú: frame là ảnh chụp lại bằng spec playwright, không dùng capture.ui, vì cần thao tác mở hộp. Không khởi động server ở cổng 3470; playwright tự bật và tắt server riêng. Không đọc network trên trình duyệt. Log: .acceptance-runs/hop-da-ban-tranh-cho-vua-cham/s4-ui/20270101001401-chay/anh.log.

- eval: E6
  run_id: minted-hop-da-ban-tranh-cho-vua-cham-E6-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2027-01-01T00:14:01Z
  output: |
    3 tệp giao diện ngoài bản đồ
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-hop-da-ban-tranh-cho-vua-cham-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2027-01-01T00:14:01Z

- cmd: npm run build
  run_id: minted-hop-da-ban-tranh-cho-vua-cham-SUITE-build-r1
  exit_code: 0
  verified_at: 2027-01-01T00:14:01Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-hop-da-ban-tranh-cho-vua-cham-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2027-01-01T00:14:01Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả nhánh lẫn baseline):

- E6: phép chấm khuôn bố cục hồ sơ căn, xanh cả trước khi có thay đổi. Theo `expected` của chính eval, nó chỉ canh bố cục, không phải bằng chứng cho hành vi; là rào chống hồi quy có chủ ý.

Baseline khong do:

- bash _acceptance/hop-da-ban-tranh-cho-vua-cham/rang/chay.sh E1: bo qua baseline: tep _acceptance/hop-da-ban-tranh-cho-vua-cham/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f06082e15ca2a5f50819f70faf30368be7c554de — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hop-da-ban-tranh-cho-vua-cham/rang/chay.sh E2: bo qua baseline: tep _acceptance/hop-da-ban-tranh-cho-vua-cham/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f06082e15ca2a5f50819f70faf30368be7c554de — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/cham-hai-lan-khong-doi-gia/rang/chay.sh E2: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- bash _acceptance/hop-da-ban-tranh-cho-vua-cham/rang/chay.sh E4: bo qua baseline: tep _acceptance/hop-da-ban-tranh-cho-vua-cham/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f06082e15ca2a5f50819f70faf30368be7c554de — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1 tới E6 và ba lệnh suite đều xanh; không eval nào trượt. Verdict PENDING-JUDGMENT, chờ người quyết ở Cổng 2.

### Re-pin lần 1 — 2027-01-02, do Nhánh vừa ghép bản chính cùng hai hàng vào trước (PR 491 và hàng giữ chữ khi hồ sơ dựng lại); đo lại trước khi gộp
run_id: repin-20270101T231316Z-79275
sha: f2fa64915add21de5a959afc03e64e31cdc2aba1 · suites: 3 lệnh exit 0 · evals: 5/5 eval máy đạt kỳ vọng · ngoài làn máy: E5 · diff chạm vật đo ngoài làn máy: E5 — chưa chứng lại, đi vòng S4 delta · AC không có chốt máy: AC-4 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (vùng bị chạm: src/modules/listings/ui/record-parts/quick-edit.tsx), E2 (vùng bị chạm: src/modules/listings/ui/record-parts/quick-edit.tsx), E3 (vùng bị chạm: src/modules/listings/ui/record-parts/quick-edit.tsx), E4 (vùng bị chạm: src/modules/listings/ui/record-parts/quick-edit.tsx), E6 (lệnh mang biến shell — không biết lệnh đọc tệp nào)

E5 sau khi ghép bản chính, ngoài làn máy: chụp lại tám ảnh ở đúng `f2fa64915`, vào thư mục riêng ngoài kho, rồi so từng điểm ảnh với tám ảnh đã ký. Người dùng chỉ thấy khác một chỗ: ô «Ngày bán» tự điền ngày hôm nay, 01/01/2027 thành 02/01/2027. Ngoài ô ấy chỉ còn vài điểm ở mép chữ. Hộp, hai nút, viền tiêu điểm và chỗ đứng không đổi, nên tám ảnh đã ký giữ nguyên. Lượt so do dãy P làm, không có tác tử chấm riêng, theo lời giám sát (d-20270102T011315Z-24 trong sổ).
