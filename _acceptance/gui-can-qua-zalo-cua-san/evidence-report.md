---
schema_version: 2
feature_slug: gui-can-qua-zalo-cua-san
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 56a87022554e37bc5fdd631d3c41df1c2d422aaf
human_signoff:
---

# Evidence Report: gui-can-qua-zalo-cua-san

còn 2 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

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
| E11 | AC-9 | script | PASS (mang từ vòng 2) |
| E12 | AC-9 | script | PASS (mang từ vòng 2) |

Bảng này chỉ ghi kết quả của phép đo. Kết luận chung là PENDING-JUDGMENT, người quyết ở Cổng 2. Rà soát còn 2 mục trong hợp đồng (AC-9, cùng một gốc) mà phép đo không bắt được: sổ màn «Đã gửi» (`design/screens/sent.yaml`) chưa khai đủ trạng thái của bảng đã duyệt, và bài kiểm tương ứng chỉ đọc các dòng của màn Bảng hàng. Chi tiết ở review-findings.md.

## Evidence

- eval: E1
  run_id: r3-l1-1-20261230200505
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T20:05:05Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E2
  run_id: minted-gui-can-qua-zalo-cua-san-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T20:05:05Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E3
  run_id: minted-gui-can-qua-zalo-cua-san-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T20:05:05Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E4
  run_id: r3-l4-1-20261230200505
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T20:05:05Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E5
  run_id: bmmd20n2i
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T20:05:05Z
  output: |
    Tests  35 passed (35)
    Tests  10 passed (10)
    2 passed (27.0s)
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0
  note: các dòng «E5 ...: red with «...»» trong nhật ký là kết quả của các phép phá cố ý (chiều đỏ của phép đo), đã mở nhật ký r3-l5-1-20261230200505.log để đối chiếu.

- eval: E6
  run_id: minted-gui-can-qua-zalo-cua-san-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T20:05:05Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E7
  run_id: r3-l7-1-20261230200505
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T20:05:05Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E8
  run_id: r3-l8-1-20261230200505
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T20:05:05Z
  output: |
    Tests  248 passed (248)
    Tests  313 passed (313)
    3 passed (53.7s)
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0
  note: các dòng AssertionError ở đuôi nhật ký thuộc những dòng «E8 ...: red with «...»», tức kết quả của các phép phá cố ý (chiều đỏ của phép đo), đã mở nhật ký r3-l8-1-20261230200505.log để đối chiếu.

- eval: E9
  run_id: r3-l9-1-20261230200505
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T20:05:05Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E10
  run_id: minted-gui-can-qua-zalo-cua-san-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-can-qua-zalo-cua-san/rang/chay.sh
  verified_at: 2026-12-30T20:05:05Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E9U
  run_id: 20261230200505
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-30T20:05:05Z
  screenshot: evidence/E9U-step1.png
  observed: |
    Đã mở bằng Read cả 27 frame vừa chụp (commit 56a870225) và các ảnh duyệt để đối chiếu.

    step1 và step2-1440 (sáng): ngăn «Gửi cho khách · 3 căn», thứ tự là Gửi qua (Zalo của sàn đang chọn | Chép hoặc chia sẻ), Gửi cho ai [Tên] M, nút «Lưu khách mới», thẻ người «Đã là bạn với Zalo của sàn.», Lời nhắn, «Khách sẽ nhận» (dòng «Một tin. Mã căn không gửi đi.», ba nhãn 1101, 0703, 0901, một khối tin đánh số 1, 2...). Chân ngăn có câu «Gửi từ Zalo của sàn, khách không thấy tên bạn. Tin này chưa có ảnh.» và nút xanh «Gửi 3 căn cho [Tên] M». Khớp ảnh ngan-san-sang-1440 về thứ tự và chỗ. Khác: có thêm nút «Lưu khách mới»; nhãn căn không kèm toà.
    step2-1440-dark: cùng bố cục, nền tối, chữ đọc được, khớp ảnh -toi.
    step2-360 và step2-360-dark: ngăn chiếm trọn màn, cùng thứ tự, «Gửi» ghim đáy trong khung nhìn; khối tin cuộn dưới chân ngăn, không chữ nào bị cắt ngang khung. Người xem thấy rõ đây là một tin.

    step3-1440, -360 và hai bản tối: khối «Lưu khách mới» nằm ngay dưới ô «Gửi cho ai», trên «Lời nhắn», gồm tên, số, Người mua hay Người thuê, «Lưu», «Thôi»; chân ngăn «Chọn khách để gửi.». Cùng thứ tự với ảnh ngan-luu-khach. Khác: có nhãn trường «Tên liên hệ», «Số liên hệ», «Loại liên hệ»; ở 360 «Người thuê» xuống dòng dưới «Người mua» (không bị cắt).

    step4-ready-1440 (sáng, tối): lưới đủ sáu cột Khách, Kết quả, Khách trả lời, Gửi lúc, Số căn, Người gửi, thêm cột «#»; thứ tự cột khớp ảnh da-gui-1440.
    step4-ready-360 (sáng, tối): lưới cuộn ngang, chỉ thấy #, Khách, một phần Kết quả (nhãn «Đã chuyển» nằm ở mép cuộn); tên dài có dấu ba chấm. Ảnh da-gui-360 đã duyệt vẽ dạng thẻ; ảnh này không nằm trong inputs của eval.
    step4-record-1440 và -360 (sáng, tối, Khách 05, 10 căn): ngăn hồ sơ có sáu trường, «Tin đã gửi» nguyên văn, nút «Mở cuộc trò chuyện» ở chân; phần căn nằm dưới nếp cuộn.
    record một-căn-đổi (1440, 360): «Chưa đi: căn 1303 vừa đổi.» + «Soạn lại», «Tin chưa đi», rồi «Căn trong tin» với Căn 1: 1101, Căn 2: 1303, rồi nút ở chân.
    record không-rõ (1440, 360): câu «Chưa rõ tin đã đi chưa...», tin, «Căn trong tin» (ở 1440 thấy đầu phần này, ở 360 nằm dưới nếp cuộn).
    record Zalo-từ-chối (1440, 360): «Chưa đi: Zalo từ chối tin này.», tin, nút ở chân.
    Thứ tự tin, căn, nút khớp ảnh da-gui-mo-1440; phần đầu hồ sơ là danh sách trường thay cho một dòng tóm tắt.

    step5 (Đầu chủ, 1440 và 360, sáng và tối): ngăn «Gửi cho khách · 1 căn» chỉ có «Căn sẽ gửi (1)», thẻ căn, «Chép chữ», Lời nhắn, «Chép tất cả». Không có «Gửi qua», không có lối Zalo, không có «Gửi cho ai».
  network_observed: n-a (driver)
  output: |
    Dev server 127.0.0.1:3470: không start, vì steps dùng ảnh do chay.sh anh tạo (Playwright tự dựng server riêng); không có server nào ở 3470. Không đọc được network (driver chụp bằng Playwright script).
    Đăng nhập: các bước «Đăng nhập Đầu khách/Đầu chủ» được thực hiện bằng ?role= trên sàn mẫu, đúng như step 1 chỉ định xem trên các ảnh ấy.
    Frames đã lưu (thư mục .acceptance-runs/gui-can-qua-zalo-cua-san/s4-ui/20261230200505/): E9U-step1.png; E9U-step2-{1440,360}[-dark].png; E9U-step3-{1440,360}[-dark].png; E9U-step4-ready-{1440,360}[-dark].png; E9U-step4-record-{1440,360}[-dark].png; E9U-step4-record-{một-căn-đổi,không-rõ,Zalo-từ-chối}-{1440,360}.png; E9U-step5-{1440,360}[-dark].png; log E9U-anh-run.log. git status sạch sau lượt chạy.

- eval: E11
  run_id: minted-gui-can-qua-zalo-cua-san-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-30T11:11:12Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-gui-can-qua-zalo-cua-san-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-30T11:11:12Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-gui-can-qua-zalo-cua-san-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-30T20:05:05Z

- cmd: npm run build
  run_id: minted-gui-can-qua-zalo-cua-san-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-30T20:05:05Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-gui-can-qua-zalo-cua-san-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-30T20:05:05Z

## Known limits

## Ngoài hợp đồng

Có 18 mục ngoài hợp đồng chờ người quyết (6 mục của vòng này, 12 mục mang từ vòng trước), ghi ở review-findings.md.

## Analyst

carried tu round 2 — baseline khong do lai round nay

Eval không phân biệt (xanh cả trên nhánh lẫn trên baseline, theo lần đo ở round 2):

- E11, E12 (`design-floor-khuon.mjs --kiem`): xác nhận đây là canh hồi quy có chủ ý, hoặc viết lại để đo hành vi mới.

Baseline khong do: mọi khối eval ghi n-a vì vòng này không đo lại (evals.yaml không đổi từ lần đo ở round 2). Ở round 2, E1 đến E10 không có baseline vì `rang/chay.sh` chưa có ở merge-base.

Phép đo xanh nhưng không phủ hết lời hứa (chi tiết ở review-findings.md): bài «every state of the table is declared by its screen» bỏ các dòng của màn «Đã gửi» (AC-9).

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: 13 eval và 3 lệnh suite đều xanh, nhưng kết luận REJECT vì rà soát tìm 4 mục trong hợp đồng: ngăn gửi không nêu được căn nào làm tin không đi (AC-3); bản mô tả thẻ căn trong ontology thiếu và trái hành vi mới (AC-9); không phép đo nào đi việc của ngăn gửi bằng bàn phím (AC-9); không phép đo nào kiểm «Gửi» nằm trong khung nhìn (AC-9). Phiên điều hành còn tìm thêm hai lỗi sản phẩm ngoài vòng (AC-6, AC-9). Trả về bước làm.

Round 2: 13 eval và 3 lệnh suite đều xanh, nhưng kết luận REJECT vì rà soát tìm 2 mục trong hợp đồng: một lần bị từ chối chặn nút «Gửi» suốt phiên kể cả khi khách đã nhắn được trở lại (AC-6); sổ màn không khai thao tác gửi căn và các trạng thái mới của ngăn (AC-9). Trả về bước làm.

Round 3: 11 eval chạy lại và 3 lệnh suite đều xanh, E11 và E12 mang từ round 2. Rà soát còn 2 mục trong hợp đồng cùng một gốc (AC-9: trạng thái của màn «Đã gửi» chưa khai đủ, và bài kiểm không quét các dòng ấy). Đây là vòng thứ ba, kết luận PENDING-JUDGMENT, chờ người quyết.

Mốc `verified_at` lấy theo dấu giờ trong mã lượt chạy của từng vòng.
