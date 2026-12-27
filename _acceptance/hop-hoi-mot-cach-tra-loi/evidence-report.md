---
schema_version: 2
feature_slug: hop-hoi-mot-cach-tra-loi
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: c31da863279dc2b39cc649f8bf44dab68b28c01a
human_signoff:
---

# Evidence Report: hop-hoi-mot-cach-tra-loi

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | test | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-3 | test | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-5 | test | PASS |
| E7 | AC-6 | test | PASS |
| E8 | AC-7 | test | PASS |
| E9 | AC-8 | test | PASS |
| E10 | AC-9 | test | PASS |
| E12 | AC-11 | test | PASS |
| E13 | AC-8 | test | PASS |
| E14 | AC-1 | script | PASS |
| E15 | AC-1 | script | PASS |
| E16 | AC-1 | script | PASS |
| E17 | AC-1 | ui-check | PASS |
| E18 | AC-11 | test | PASS |
| E19 | AC-12 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-hop-hoi-mot-cach-tra-loi-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh
  verified_at: 2026-12-27T17:27:00Z
  output: |
    59 of 59 faults red with their own sentence

- eval: E2
  run_id: minted-hop-hoi-mot-cach-tra-loi-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh
  verified_at: 2026-12-27T17:27:00Z
  output: |
    1 of 1 faults red with their own sentence

- eval: E3
  run_id: minted-hop-hoi-mot-cach-tra-loi-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh
  verified_at: 2026-12-27T17:27:00Z
  output: |
    9 of 9 faults red with their own sentence

- eval: E4
  run_id: minted-hop-hoi-mot-cach-tra-loi-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh
  verified_at: 2026-12-27T17:27:00Z
  output: |
    3 of 3 faults red with their own sentence

- eval: E5
  run_id: minted-hop-hoi-mot-cach-tra-loi-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh
  verified_at: 2026-12-27T17:27:00Z
  output: |
    4 of 4 faults red with their own sentence

- eval: E6
  run_id: minted-hop-hoi-mot-cach-tra-loi-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh
  verified_at: 2026-12-27T17:27:00Z
  output: |
    11 of 11 faults red with their own sentence

- eval: E7
  run_id: minted-hop-hoi-mot-cach-tra-loi-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh
  verified_at: 2026-12-27T17:27:00Z
  output: |
    5 of 5 faults red with their own sentence

- eval: E8
  run_id: minted-hop-hoi-mot-cach-tra-loi-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh
  verified_at: 2026-12-27T17:27:00Z
  output: |
    8 of 8 faults red with their own sentence

- eval: E9
  run_id: minted-hop-hoi-mot-cach-tra-loi-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh
  verified_at: 2026-12-27T17:27:00Z
  output: |
    2 of 2 faults red with their own sentence

- eval: E10
  run_id: minted-hop-hoi-mot-cach-tra-loi-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh
  verified_at: 2026-12-27T17:27:00Z
  output: |
    4 of 4 faults red with their own sentence

- eval: E12
  run_id: minted-hop-hoi-mot-cach-tra-loi-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh
  verified_at: 2026-12-27T17:27:00Z
  output: |
    5 of 5 faults red with their own sentence

- eval: E13
  run_id: minted-hop-hoi-mot-cach-tra-loi-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh
  verified_at: 2026-12-27T17:27:00Z
  output: |
    gac-hydration: 0 canh bao

- eval: E14
  run_id: minted-hop-hoi-mot-cach-tra-loi-E14-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-27T17:27:00Z
  output: |
    43 tệp giao diện ngoài bản đồ

- eval: E15
  run_id: minted-hop-hoi-mot-cach-tra-loi-E15-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-27T17:27:00Z
  output: |
    43 tệp giao diện ngoài bản đồ

- eval: E16
  run_id: minted-hop-hoi-mot-cach-tra-loi-E16-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-27T17:27:00Z
  output: |
    (lệnh không in dòng nào ngoài mã kết thúc)

- eval: E17
  run_id: 20261227172700
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh
  verified_at: 2026-12-27T17:27:00Z
  screenshot: evidence/E17-step1.png
  observed: |
    Đã mở cả 12 ảnh bằng Read.
    step1 (Nhãn riêng, 1440 sáng): lời báo góc phải dưới ghi «Khối một: Máy chủ chưa làm được. Thử lại sau.», nút «Mở lại» nền đen chữ trắng và dấu × đọc rõ; không có hộp nào đang mở. Lời báo gọi tên thứ vừa lưu (Khối một) nhưng không có chữ «chưa lưu».
    step2 (1440 sáng): hộp «Thêm nhãn riêng» mở lại, Khái niệm «Toà», chữ «Khối một» còn nguyên; câu lỗi đỏ «Chưa lưu được... Bạn bấm «Thử lại» sau ít phút.» nằm trong hộp; «Thôi» và «Thử lại» đủ, không lời báo nào che.
    step3 (360 tối): lời báo nằm trên thanh dưới, đủ chữ, «Mở lại» và × rõ.
    step4 (360 tối): hộp mở lại đủ tiêu đề, mô tả, hai ô, câu lỗi bốn dòng trong hộp, nút «Thử lại» và «Thôi»; không cắt, không chồng.
    step5 (Đổi vai, 1440 sáng): dải đầu màn «Chưa đổi được vai của [Tên] Nhận một — máy chủ báo lỗi. Thử lại sau ít phút.» kèm nút «Mở lại» đọc được.
    step6: hộp «Đổi vai · [Tên] Nhận một» mở lại với Đầu chủ và Đầu khách đã tích, câu lỗi trong hộp, đủ hai nút.
    step7 (360 tối): dải đầu màn xuống hai dòng, đủ chữ, «Mở lại» ở dòng riêng; email trong danh sách rút bằng dấu ba chấm.
    step8 (360 tối): hộp Đổi vai đủ chữ, câu lỗi trong hộp, hai nút xếp dọc.
    step9 (hai lần hỏng, 1440): dải nêu «Nhận một», lời báo góc nêu «Nhận hai», mỗi cái có «Mở lại»; lời báo góc che một phần hàng dưới cùng của danh sách (không có hộp nào mở).
    step10 (360 tối): dải và lời báo góc đủ chữ, lời báo nằm trên thanh dưới, che tạm hàng «Nhận một» của danh sách.
    step11 (hồ sơ đang sửa, 360 sáng): ô Giá chào có «chữ đang gõ dở»; lời báo «Chưa đổi được người giữ S1.05-0503. Bạn thử lại sau.» với «Mở lại» và ×; «Thôi» và «Lưu» không bị che; lời báo nằm đè lên ô và dòng chữ phụ dưới «Loại hình» (dòng «Không bắt buộc» bị khuất một phần). Tiêu đề hồ sơ rút thành «S1.05-0...» (phần đầu ngăn hồ sơ, diff của nhánh không đổi chỗ này).
    step12: câu hỏi «Bỏ thay đổi?» đủ chữ, hai nút «Ở lại» và «Bỏ thay đổi»; lời báo không hiện khi câu hỏi đang mở.
  network_observed: n-a (driver)

- eval: E18
  run_id: minted-hop-hoi-mot-cach-tra-loi-E18-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh
  verified_at: 2026-12-27T17:27:00Z
  output: |
    [exited with code 0]

- eval: E19
  run_id: r1-l12-1-20261227172700
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh
  verified_at: 2026-12-27T17:27:00Z
  output: |
    5 of 5 faults red with their own sentence

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-hop-hoi-mot-cach-tra-loi-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-27T17:27:00Z

- cmd: npm run build
  run_id: minted-hop-hoi-mot-cach-tra-loi-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-27T17:27:00Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-hop-hoi-mot-cach-tra-loi-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-27T17:27:00Z

## Known limits

- E17, ảnh step1: lời báo gọi tên thứ vừa lưu (Khối một) nhưng không có chữ «chưa lưu». AC-1 đòi nêu tên và có nút «Mở lại»; câu mong đợi của E17 viết «nói rõ việc nào chưa lưu». Người ký xem ảnh và quyết câu ấy đã đủ rõ chưa.
- E17, ảnh step11 (360): lời báo nổi che một phần dòng «Không bắt buộc» của hồ sơ đang sửa cho tới khi gạt đi; tiêu đề hồ sơ rút thành «S1.05-0...».

## Ngoài hợp đồng

Có phát hiện ngoài hợp đồng chờ người quyết ở Gate 2; danh sách nằm ở review-findings.md.

## Analyst

Eval không phân biệt (xanh ở cả HEAD lẫn baseline):

- E14, E15 (`config:executors.design.khuon`) và E16 (`config:executors.design.floor`): các bước này chứng minh bộ chạy và nền thiết kế, không chứng minh hành vi mới. Cần xác nhận đây là lưới giữ hồi quy có chủ ý, hoặc viết lại để khẳng định hành vi mới.

### Baseline khong do

- bash _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh mo-lai: bo qua baseline: tep _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b2fa5ee9c02d58593544f6a284d029bb564421f1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh that: bo qua baseline: tep _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b2fa5ee9c02d58593544f6a284d029bb564421f1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh khong-mo-lai: bo qua baseline: tep _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b2fa5ee9c02d58593544f6a284d029bb564421f1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh luu-xong: bo qua baseline: tep _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b2fa5ee9c02d58593544f6a284d029bb564421f1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh dang-go: bo qua baseline: tep _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b2fa5ee9c02d58593544f6a284d029bb564421f1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh ban-ghi-doi: bo qua baseline: tep _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b2fa5ee9c02d58593544f6a284d029bb564421f1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh bo-nho: bo qua baseline: tep _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b2fa5ee9c02d58593544f6a284d029bb564421f1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh cu-hai: bo qua baseline: tep _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b2fa5ee9c02d58593544f6a284d029bb564421f1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh cu-that: bo qua baseline: tep _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b2fa5ee9c02d58593544f6a284d029bb564421f1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh canh: bo qua baseline: tep _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b2fa5ee9c02d58593544f6a284d029bb564421f1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh hai-lan-bam: bo qua baseline: tep _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b2fa5ee9c02d58593544f6a284d029bb564421f1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh cho-dung: bo qua baseline: tep _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b2fa5ee9c02d58593544f6a284d029bb564421f1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh cho-qua-sat: bo qua baseline: tep _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b2fa5ee9c02d58593544f6a284d029bb564421f1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh bai-cu: bo qua baseline: tep _acceptance/hop-hoi-mot-cach-tra-loi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base b2fa5ee9c02d58593544f6a284d029bb564421f1 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval máy đạt trên c31da8632; chờ người quyết ở Gate 2. Đọc review-findings.md trước khi ký, trong đó có mục «Trong hợp đồng» chưa sửa.
Trước lượt này, theo sổ quyết định (d-20261227T154135Z-21 tới -23 và d-20261227T171233Z-24): một lượt chấm sớm hơn dẫn tới các bản sửa sản phẩm và phép đo, và một lượt kế dừng giữa chừng để nới hạn chạy của hai ca 450 căn.
