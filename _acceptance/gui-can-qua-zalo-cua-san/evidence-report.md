---
schema_version: 2
feature_slug: gui-can-qua-zalo-cua-san
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: aa5a75bdb80e6f2ec3330a86f0d090d9a4c14470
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
  run_id: minted-gui-can-qua-zalo-cua-san-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T03:00:22Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E2
  run_id: minted-gui-can-qua-zalo-cua-san-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T03:00:22Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E3
  run_id: r1-l3-1-20261230030022
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T03:00:22Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E4
  run_id: minted-gui-can-qua-zalo-cua-san-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T03:00:22Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E5
  run_id: minted-gui-can-qua-zalo-cua-san-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T03:00:22Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E6
  run_id: minted-gui-can-qua-zalo-cua-san-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T03:00:22Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E7
  run_id: r1-l7-1-20261230030022
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T03:00:22Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E8
  run_id: bdd8tjcsl
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T03:00:22Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E9
  run_id: minted-gui-can-qua-zalo-cua-san-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T03:00:22Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E10
  run_id: minted-gui-can-qua-zalo-cua-san-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T03:00:22Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E9U
  run_id: 20261230030022
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-30T03:00:22Z
  screenshot: evidence/E9U-step1.png
  observed: |
    Tôi đã mở bằng Read từng frame E9U-step1 đến step13 và so với ảnh đã duyệt.

    - step1 (ngăn sẵn sàng, 1440, sáng): tiêu đề «Gửi cho khách · 3 căn», rồi «Gửi qua» (Zalo của sàn | Chép hoặc chia sẻ), «Gửi cho ai», nút «Lưu khách mới», thẻ khách «Đã là bạn với Zalo của sàn.», «Lời nhắn», «Khách sẽ nhận» (ghi «Một tin. Mã căn không gửi đi.», ba thẻ căn, một khối tin). Chân ngăn có câu «Gửi từ Zalo của sàn...» và nút «Gửi 3 căn cho [Tên] M». Thứ tự và chỗ khớp ngan-san-sang-1440.
    - step2 (360, sáng): cùng thứ tự, «Gửi» ghim đáy, câu chân xuống dòng đủ chữ, khối tin cuộn trong ngăn. Khớp ngan-san-sang-360.
    - step3, step4 (tối, 1440 và 360): cùng bố cục như bản sáng, đọc được; khớp các ảnh -toi.
    - step5 (Lưu khách mới, 1440): khối nằm ngay dưới ô «Gửi cho ai», thứ tự tên, số, Người mua/Người thuê, Lưu/Thôi; dưới là Lời nhắn, Khách sẽ nhận; chân ngăn «Chọn khách để gửi.». Khớp ảnh đã duyệt về thứ tự.
    - step6 (Lưu khách mới, 360): cùng thứ tự; không chữ nào bị cắt trong khối nhập; thẻ căn phía dưới nằm khuất trong vùng cuộn.
    - step7 (Đã gửi, 1440): sáu cột Khách, Kết quả, Khách trả lời, Gửi lúc, Số căn, Người gửi đúng thứ tự, thêm cột «#» và hàng lọc của lưới dùng chung. Tên khách mẫu dài được rút bằng dấu ba chấm.
    - step8 (mở một dòng, 1440, 10 căn): ngăn bên phải có sáu trường, rồi «Tin đã gửi» và nguyên văn tin; phần mã căn và nút nằm dưới nếp cuộn.
    - step13 (dòng «Chưa đi», 1440): sáu trường, «Chưa đi: căn 1303 vừa đổi.» + «Soạn lại», «Tin chưa đi», rồi «Căn 1: 1101», «Căn 2: 1303», rồi «Mở cuộc trò chuyện». Thứ tự tin, căn, lối vào trò chuyện khớp da-gui-mo-1440.
    - step9 (Đã gửi, 360): bảng cuộn ngang trong lưới, thấy «#», Khách và một phần Kết quả.
    - step10 (mở dòng, 360): ngăn đầy màn, sáu trường rồi tin, chữ xuống dòng đủ.
    - step11, step12 (Đầu chủ, 1440 và 360): ngăn «Căn sẽ gửi (1)», «Chép chữ», «Chép tất cả»; không có «Gửi qua» và không có lối Zalo.

    Khác ảnh đã duyệt, không đổi thứ tự các phần, tôi không tính là trượt nhưng người ký nên biết:
    (a) Phần mã căn ở Đã gửi không có tiêu đề «Căn trong tin»; chỉ là các liên kết gạch chân.
    (b) «Mở cuộc trò chuyện» là nút viền nhỏ nằm sau danh sách căn, không phải nút xanh ghim đáy như ảnh duyệt; với tin 10 căn phải cuộn mới thấy.
    (c) Đầu hồ sơ là sáu trường thay cho một dòng tóm tắt; tiêu đề tin là «Tin đã gửi», ảnh duyệt ghi «Khách đã nhận».
    (d) Mã căn hiện «1101», ảnh duyệt ghi «S1.03-0703» (có toà).
    (e) Đã gửi ở 360 là bảng cuộn ngang, ảnh da-gui-360 đã duyệt là danh sách thẻ; ảnh này không nằm trong inputs của E9U.
    (f) «Người thuê» xuống dòng ở 360 trong khối Lưu khách mới; ngăn sẵn sàng có thêm nút «Lưu khách mới» so với ảnh duyệt.
    (g) Chữ rút gọn thấy trong lưới Bảng hàng và thanh bên phía sau ngăn («Chứa.», «Vinhomes Ocean P...») là của màn nền, không thuộc ngăn.
  network_observed: n-a (driver)
  output: |
    Frame đã lưu trong _acceptance/gui-can-qua-zalo-cua-san/evidence/:
    E9U-step1 = ready-1440; step2 = ready-360; step3 = ready-1440-dark; step4 = ready-360-dark; step5 = save-1440; step6 = save-360; step7 = sent-ready-1440; step8 = sent-record-1440; step9 = sent-ready-360; step10 = sent-record-360; step11 = a-list-agent-1440; step12 = a-list-agent-360; step13 = sent-record «một căn đổi» 1440 (đều .png).

- eval: E11
  run_id: minted-gui-can-qua-zalo-cua-san-E11-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-30T03:00:22Z
  output: |
    88 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E12
  run_id: minted-gui-can-qua-zalo-cua-san-E12-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-30T03:00:22Z
  output: |
    88 tệp giao diện ngoài bản đồ
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-gui-can-qua-zalo-cua-san-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-30T03:00:22Z

- cmd: npm run build
  run_id: minted-gui-can-qua-zalo-cua-san-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-30T03:00:22Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-gui-can-qua-zalo-cua-san-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-30T03:00:22Z

## Known limits

## Ngoài hợp đồng

Có 7 mục ngoài hợp đồng chờ người quyết, ghi ở review-findings.md.

## Analyst

Eval không phân biệt (xanh cả trên nhánh lẫn trên baseline):

- E11, E12 (`design-floor-khuon.mjs --kiem`): xác nhận đây là canh hồi quy có chủ ý, hoặc viết lại để đo hành vi mới.

Ghi chú về E3: đầu ra của lệnh có nhiều dòng AssertionError và «red with». Đã đọc `rang/chay.sh` và `rang/pha.mjs`: đó là phần chiều đỏ, `pha.mjs` chỉ thoát sạch khi mọi chỗ phá làm bài đỏ đúng câu đã ghim; `chay.sh` bật `set -euo pipefail` và nối `grade` với `red` bằng dấu chấm phẩy. Đây là đọc mã, không phải chạy lại.

Phép đo xanh nhưng không phủ hết lời hứa (chi tiết ở review-findings.md): E3 giả lập một lý do mà máy chủ thật không trả cho tin gửi khách; E9 không đi việc nào của ngăn gửi bằng bàn phím và không đo vị trí nút «Gửi».

### Baseline khong do

- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E1: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43d4633fbddf469a4197557ddc11c9c12f23b7e6 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E2: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43d4633fbddf469a4197557ddc11c9c12f23b7e6 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E3: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43d4633fbddf469a4197557ddc11c9c12f23b7e6 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E4: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43d4633fbddf469a4197557ddc11c9c12f23b7e6 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E5: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43d4633fbddf469a4197557ddc11c9c12f23b7e6 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E6: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43d4633fbddf469a4197557ddc11c9c12f23b7e6 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E7: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43d4633fbddf469a4197557ddc11c9c12f23b7e6 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E8: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43d4633fbddf469a4197557ddc11c9c12f23b7e6 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E9: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43d4633fbddf469a4197557ddc11c9c12f23b7e6 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh E10: bo qua baseline: tep _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 43d4633fbddf469a4197557ddc11c9c12f23b7e6 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: 13 eval và 3 lệnh suite đều xanh, nhưng kết luận REJECT vì rà soát tìm 4 mục trong hợp đồng: ngăn gửi không nêu được căn nào làm tin không đi (AC-3); bản mô tả thẻ căn trong ontology thiếu và trái hành vi mới (AC-9); không phép đo nào đi việc của ngăn gửi bằng bàn phím (AC-9); không phép đo nào kiểm «Gửi» nằm trong khung nhìn (AC-9). Trả về bước làm.

Mốc `verified_at` lấy theo dấu giờ trong mã lượt chạy của vòng này.

### Ghi thêm sau vòng một

Phần này do phiên điều hành vòng viết, không phải người chấm.

- **Hai lỗi sản phẩm tìm ra ngoài vòng, trong lúc vòng đang chạy.** Các bước rà soát của vòng không nêu hai lỗi này.
  - Tin bị từ chối trong lúc ngăn đang ở thẻ «Chép hoặc chia sẻ»: quay lại thì không câu nào nói tin chưa đi (AC-6).
  - Người dùng bàn phím mất chỗ con trỏ sau khi lưu khách, kết bạn, bỏ căn (cả bốn khổ) và gửi (360, 414). Thấy bằng trình duyệt thật trên đúng commit của vòng. AC-9 không đạt trên commit ấy; vòng một chỉ nêu là thiếu bài đo.
- **Một điểm bước phân loại bỏ ra ngoài vật:** hàng chưa có mục nào ở `wiki/log/`.
- **Tệp đệm trong cây chấm:** từ 10:11 tới 10:20 ngày 30/12, vitest của hai phiên khác ghi thêm 1.834 tệp vào `node_modules/.vitest-cache` của cây chấm. Mã nguồn không đổi, `git status` sạch. Từ 10:11 tới 10:24 lệnh duy nhất của vòng đang chạy là `make e2e`, ở Mini M6. Không phép nào phải chạy lại. Vòng hai dùng cây khác.
