---
schema_version: 2
feature_slug: gui-can-qua-zalo-cua-san
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ab0c1bbc7de715179e2b137bba866ede47004fbd
human_signoff:
---

# Evidence Report: gui-can-qua-zalo-cua-san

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
| E10 | AC-10 | script | PASS |
| E9U | AC-9 | ui-check | PASS |
| E11 | AC-9 | script | PASS |
| E12 | AC-9 | script | PASS |

Bảng này chỉ ghi kết quả của phép đo. Kết luận chung là REJECT vì bước rà soát tìm ra lỗi nằm trong hợp đồng mà phép đo không bắt được (xem Iterations và review-findings.md).

## Evidence

- eval: E1
  run_id: minted-gui-can-qua-zalo-cua-san-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T11:11:12Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E2
  run_id: minted-gui-can-qua-zalo-cua-san-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T11:11:12Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E3
  run_id: r2-l3-1-20261230111112
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T11:11:12Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E4
  run_id: minted-gui-can-qua-zalo-cua-san-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T11:11:12Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E5
  run_id: r2-l5-1-20261230111112
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T11:11:12Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E6
  run_id: minted-gui-can-qua-zalo-cua-san-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T11:11:12Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E7
  run_id: bonrmvt08
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T11:11:12Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E8
  run_id: minted-gui-can-qua-zalo-cua-san-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T11:11:12Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E9
  run_id: minted-gui-can-qua-zalo-cua-san-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T11:11:12Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E10
  run_id: minted-gui-can-qua-zalo-cua-san-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T11:11:12Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E9U
  run_id: 20261230111112
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-30T11:11:12Z
  screenshot: /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/zl8-cham-2/.acceptance-runs/gui-can-qua-zalo-cua-san/s4-ui/20261230111112/E9U-step1.png
  observed: |
    step1/step2 (1440 sáng): Bảng hàng phía sau, ngăn bên phải «Gửi cho khách · 3 căn»; Gửi qua (Zalo của sàn | Chép hoặc chia sẻ), Gửi cho ai «[Tên] M», nút «Lưu khách mới», khối người «Đã là bạn với Zalo của sàn.», Lời nhắn, Khách sẽ nhận «Một tin. Mã căn không gửi đi.» với ba chip 1101/0703/0901 và một khối tin; chân ngăn có câu «khách không thấy tên bạn» và nút «Gửi 3 căn cho [Tên] M». Cùng thứ tự và chỗ với ảnh duyệt ngan-san-sang-1440.
    step2-360 (sáng): cùng thứ tự, ngăn phủ cả màn, «Gửi» ghim ở đáy; khối tin chạy dưới chân ngăn vì là vùng cuộn; không nhãn hay nút nào bị cắt.
    step2-1440-dark và step2-360-dark: cùng bố cục ở nền tối, chữ đọc được, khớp chỗ với hai ảnh -toi đã duyệt.
    step3 (1440): khung «Lưu khách mới» giữa ô «Gõ tên hoặc ba số cuối» và Lời nhắn; Tên liên hệ, Số liên hệ (0900 000 021), Loại liên hệ (Người mua đang chọn, Người thuê), Lưu, Thôi; chân ghi «Chọn khách để gửi.». Cùng chỗ với ảnh duyệt.
    step3-360: cùng khung; hai lựa chọn loại liên hệ nằm hai hàng; không chữ bị cắt.
    step4 (1440): lưới «Đã gửi» 14 dòng, đủ sáu cột đúng thứ tự như ảnh duyệt da-gui-1440, có thêm cột số dòng và ô lọc; một tên khách rất dài được rút bằng dấu ba chấm.
    step4-360: lưới, thấy #, Khách và phần đầu cột Kết quả, các cột sau phải cuộn ngang trong lưới; khác dạng thẻ của da-gui-360.
    step4-mo (1440): hồ sơ [Tên] Khách 05 với sáu trường, «Tin đã gửi», một khối chữ liền đánh số từng căn, nút «Mở cuộc trò chuyện» ở chân; 10 căn nên «Căn trong tin» ở dưới mép cuộn. Đã mở thêm ảnh ST-sent-record-một-căn-đổi-1440: «Căn trong tin» đứng ngay sau tin, có «Căn 1: 1101», «Căn 2: 1303», đúng thứ tự như da-gui-mo-1440.
    step4-mo-360: cùng hồ sơ phủ cả màn, nút ở đáy, tin cuộn được.
    step5 (1440) và step5-360: ngăn «Gửi cho khách · 1 căn» kiểu cũ: «Căn sẽ gửi (1)», hộp «Khách sẽ nhận», «Chép chữ», Lời nhắn, «Chép tất cả»; không có «Gửi qua», không có lối Zalo.
  network_observed: n-a (driver)
  output: |
    Frame đã lưu trong .acceptance-runs/gui-can-qua-zalo-cua-san/s4-ui/20261230111112/: E9U-step1.png, E9U-step2.png, E9U-step2-360.png, E9U-step2-1440-dark.png, E9U-step2-360-dark.png, E9U-step3.png, E9U-step3-360.png, E9U-step4.png, E9U-step4-360.png, E9U-step4-mo.png, E9U-step4-mo-360.png, E9U-step5.png, E9U-step5-360.png; nhật ký E9U-anh.log.
    Khác ảnh đã duyệt (không tính đỏ, người ký nên biết): (1) Đã gửi ở 360 là lưới cuộn ngang, cột Kết quả nằm một phần ngoài mép, còn ảnh duyệt da-gui-360 (không thuộc inputs của eval) vẽ dạng thẻ; hợp đồng có ghi bề rộng cột của lưới ở 360. (2) Hồ sơ lần gửi: sáu dòng trường thay cho một dòng tóm tắt, đầu đề «Tin đã gửi» thay «Khách đã nhận»; với tin 10 căn, «Căn trong tin» phải cuộn mới thấy. (3) Ngăn có thêm nút «Lưu khách mới» dưới ô chọn khách; khối nhập có nhãn cột; ở 360 «Người mua»/«Người thuê» rớt thành hai hàng; chip căn chỉ ghi số căn, không kèm mã toà.
    ⚠ khung chua vao evidence/ cua ho so — con o cho tam /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/zl8-cham-2/.acceptance-runs/gui-can-qua-zalo-cua-san/s4-ui/20261230111112

- eval: E11
  run_id: minted-gui-can-qua-zalo-cua-san-E11-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-30T11:11:12Z
  output: |
    90 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E12
  run_id: minted-gui-can-qua-zalo-cua-san-E12-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-30T11:11:12Z
  output: |
    90 tệp giao diện ngoài bản đồ
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-gui-can-qua-zalo-cua-san-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-30T11:11:12Z

- cmd: npm run build
  run_id: minted-gui-can-qua-zalo-cua-san-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-30T11:11:12Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-gui-can-qua-zalo-cua-san-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-30T11:11:12Z

## Known limits

## Ngoài hợp đồng

Có 12 mục ngoài hợp đồng chờ người quyết (5 mục của vòng này, 7 mục mang từ vòng trước), ghi ở review-findings.md.

## Analyst

Eval không phân biệt (xanh cả trên nhánh lẫn trên baseline):

- E11, E12 (`design-floor-khuon.mjs --kiem`): xác nhận đây là canh hồi quy có chủ ý, hoặc viết lại để đo hành vi mới.

Phép đo xanh nhưng không phủ hết lời hứa (chi tiết ở review-findings.md): E4 chỉ đi một phần các kết cục tìm và kết bạn; E9 có một dạng quan hệ («không có Zalo») không đo câu riêng của nó.

### Baseline khong do

- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E1: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base df6e0e00acd0ccec03564046fd10196e2c44e7da — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E2: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base df6e0e00acd0ccec03564046fd10196e2c44e7da — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E3: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base df6e0e00acd0ccec03564046fd10196e2c44e7da — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E4: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base df6e0e00acd0ccec03564046fd10196e2c44e7da — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E5: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base df6e0e00acd0ccec03564046fd10196e2c44e7da — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E6: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base df6e0e00acd0ccec03564046fd10196e2c44e7da — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E7: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base df6e0e00acd0ccec03564046fd10196e2c44e7da — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E8: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base df6e0e00acd0ccec03564046fd10196e2c44e7da — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E9: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base df6e0e00acd0ccec03564046fd10196e2c44e7da — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E10: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base df6e0e00acd0ccec03564046fd10196e2c44e7da — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: 13 eval và 3 lệnh suite đều xanh, nhưng kết luận REJECT vì rà soát tìm 4 mục trong hợp đồng: ngăn gửi không nêu được căn nào làm tin không đi (AC-3); bản mô tả thẻ căn trong ontology thiếu và trái hành vi mới (AC-9); không phép đo nào đi việc của ngăn gửi bằng bàn phím (AC-9); không phép đo nào kiểm «Gửi» nằm trong khung nhìn (AC-9). Phiên điều hành còn tìm thêm hai lỗi sản phẩm ngoài vòng (AC-6, AC-9). Trả về bước làm.

Round 2: 13 eval và 3 lệnh suite đều xanh, nhưng kết luận REJECT vì rà soát tìm 2 mục trong hợp đồng: một lần bị từ chối chặn nút «Gửi» suốt phiên kể cả khi khách đã nhắn được trở lại (AC-6); sổ màn không khai thao tác gửi căn và các trạng thái mới của ngăn (AC-9). Trả về bước làm.

Mốc `verified_at` lấy theo dấu giờ trong mã lượt chạy của vòng này.
