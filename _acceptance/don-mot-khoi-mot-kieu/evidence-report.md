---
schema_version: 2
feature_slug: don-mot-khoi-mot-kieu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ff012afb9c002daa6d774534a2af0696bf52548e
human_signoff: Manh Phan 2026-12-27
---

# Evidence Report: don-mot-khoi-mot-kieu

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1, AC-2, AC-3 | test | PASS |
| E3 | AC-4 | test | PASS |
| E4 | AC-5 | test | PASS |
| E5 | AC-6 | test | PASS |
| E6 | AC-7 | test | PASS |
| E7 | AC-8 | test | PASS |
| E8 | AC-9 | test | PASS |
| E9 | AC-10, AC-11 | test | PASS |
| E10 | AC-1, AC-4, AC-6, AC-9, AC-10, AC-11 | test | PASS |
| E17 | AC-1, AC-4, AC-6, AC-9, AC-10, AC-11 | test | PASS |
| E11 | AC-1 | script | PASS |
| E12 | AC-1, AC-2, AC-3, AC-4, AC-5 | ui-check | PASS |
| E13 | AC-1 | script | PASS |
| E14 | AC-3 | script | PASS |
| E15 | AC-4 | script | PASS |
| E16 | AC-9 | script | PASS |

Lưu ý cho người ký về E12: lời mong đợi có câu «không chữ nào bị cắt hay chồng». Phần `observed` của E12 ghi vài chỗ chữ bị rút bằng «…» hoặc bị che (email dài, tên dự án, tiêu đề ngăn hồ sơ ở 360 sau lớp mờ, cột lưới dưới ngăn hồ sơ), và ảnh `pending-1440` của bộ chụp được lấy lúc màn đang tải nên phải xem thêm khung từ trace. Nên đọc trọn phần ấy trước khi ký.

Mốc `verified_at` ở mọi khối là mốc mở vòng chấm (lấy từ tên lượt 20261226163703); dữ liệu được giao không có mốc giờ riêng cho từng lệnh.

## Evidence

- eval: E1
  run_id: minted-don-mot-khoi-mot-kieu-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T16:37:03Z
  output: |
    __EXIT=0

- eval: E2
  run_id: r1-l2-1-20261226163703
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T16:37:03Z
  output: |
    gac-hydration: 0 canh bao

    __EXIT=0

- eval: E3
  run_id: minted-don-mot-khoi-mot-kieu-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T16:37:03Z
  output: |
    __EXIT=0

- eval: E4
  run_id: minted-don-mot-khoi-mot-kieu-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T16:37:03Z
  output: |
    gac-hydration: 0 canh bao

    __EXIT=0

- eval: E5
  run_id: minted-don-mot-khoi-mot-kieu-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T16:37:03Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

    __EXIT=0

- eval: E6
  run_id: r1-l6-1-20261226163703
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T16:37:03Z
  output: |
    gac-hydration: 0 canh bao

    __EXIT=0

- eval: E7
  run_id: minted-don-mot-khoi-mot-kieu-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T16:37:03Z
  output: |
    __EXIT=0

- eval: E8
  run_id: minted-don-mot-khoi-mot-kieu-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T16:37:03Z
  output: |
    __EXIT=0

- eval: E9
  run_id: minted-don-mot-khoi-mot-kieu-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T16:37:03Z
  output: |
    gac-hydration: 0 canh bao

    __EXIT=0

- eval: E10
  run_id: minted-don-mot-khoi-mot-kieu-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T16:37:03Z
  output: |
    old: all 2 parts are green

    __EXIT=0

- eval: E17
  run_id: minted-don-mot-khoi-mot-kieu-E17-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T16:37:03Z
  output: |
    old-db: all 3 parts are green

    __EXIT=0

- eval: E11
  run_id: minted-don-mot-khoi-mot-kieu-E11-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-26T16:37:03Z
  output: |
    __EXIT=0

- eval: E12
  run_id: minted-don-mot-khoi-mot-kieu-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-26T16:37:03Z
  screenshot: evidence/E12-step1.png
  observed: |
    Đã mở bằng Read 18 ảnh của lượt shots, ảnh pending-1440 của lượt chụp lại và 3 khung trace.

    LƯU Ý VỀ BỘ CHỤP: pending-1440.png (cả hai lượt shots) chỉ có «Cài đặt > Căn chờ khớp», nút «Khớp với danh mục», câu mô tả và một khung viền RỖNG, không thanh công cụ, không dòng nào. Đây là ảnh chụp lúc đang tải: rang shots chụp trước khi dữ liệu tới. Ảnh này không chứng minh được màn. Để xem màn đã tải, tôi chạy thêm bài «pending · the quick filter» có sẵn với --trace on. Khung a cũng là khung rỗng ấy. Khung b và c (1440 sáng) có đủ 4 dòng, nút «Tình trạng», cột Tình trạng với 3 nhãn cam «Chờ khớp» và 1 nhãn xanh «Đã khớp». Menu lọc hiện Mọi tình trạng 4 (có ✓), Chờ khớp 3, Đã khớp 1. Dòng có mã «Đã khớp» là chữ thường của mã thử, nhãn của nó vẫn là «Chờ khớp».

    deal-1440 sáng và tối: hồ sơ S1.05-0503. «Đã cọc / bán», «1. Đã cọc», «Bao phí» có nền xanh nhạt (tối: xanh sẫm) và ✓. Nền «1. Đã cọc» sẫm hơn một chút so với hai mục kia, có thể do con trỏ đang đứng trên nó. Chỉ «Lưu cuộc gọi» đậm màu chính, «Thôi» viền.

    deal-360 sáng và tối: ngăn «Kết quả cuộc gọi · S1.05-0503», «Đã cọc / bán» và «1. Đã cọc» nhạt có ✓, chỉ «Lưu» đậm. Chữ không chồng.

    call-1440 sáng/tối và call-360 sáng/tối: chưa chọn gì ở nhóm kết quả, không nút nào đậm ngoài nút lưu. Ở 1440 «Bao phí» nhạt có ✓.

    members-1440: nội dung bắt đầu thẳng với «Cài đặt > Thành viên», nút «Mời người» chỉ có chữ, 10 người. members-360: tương tự.

    profile-1440 và 360: khối Tên và Email bắt đầu thẳng mép với tên trang, rộng hết vùng, không bị cắt.

    pending-360: 4 dòng, nút «Tình trạng», «Hiển thị». Cột Tình trạng nằm ngoài khung cuộn ngang nên ảnh này không thấy nhãn màu.

    fees-1440 và 360: «Thêm khoản» chỉ có chữ, ba khoản, nội dung thẳng mép tên trang.

    sent-empty-1440: khung trống «Chưa có dữ liệu ở đây», «Bạn chưa gửi link nào cho khách.», «Chọn căn rồi bấm «Gửi cho khách» ở Bảng hàng.» với «Bảng hàng» gạch chân. Trong khung không có nút. «Gửi căn» ở đầu màn là nút có từ trước.

    sent-link-1440: ngăn «[Tên] khách» có đủ sáu dòng (Người nhận, Lượt mở, Quan tâm, Mở gần nhất, Gửi lúc 23:39 26/12/2026, Số căn) và «Căn trong link».

    Các chỗ cắt hoặc khuất đã thấy:
    - Email dài ở Thành viên (1440 và 360) kết bằng «…».
    - Tên dự án ở cột trái Bảng hàng là «Vinhomes Ocean P…».
    - Ở 1440, cột «Phâ…/The…» bị ngăn hồ sơ che, vì ngăn đè lên lưới.
    - Phần dưới hồ sơ («Giá chủ báo», «Về tay») phải cuộn.
    - Ở 360, hàng cuối của Thành viên và mục «Các mức đã áp» của Thuế phí nằm dưới thanh đáy, phải cuộn.
    - Ở 360, cột Dự án của Căn chờ khớp phải cuộn ngang.
    - Ở 360, tiêu đề ngăn hồ sơ «S1.05-0…» bị cắt «…» phía sau lớp mờ. Lớp truncate này nằm ở record-panel.tsx và không nằm trong phần diff tiêu đề mà tôi đã xem. Step 5 không liệt kê chỗ này.

    Không thấy chữ nào chồng lên nhau.
  network_observed: n-a (driver)
  output: |
    E12-frame-{members,profile,pending,fees}-{1440,360}.png
    E12-frame-pending-1440-rerun.png
    E12-frame-sent-empty-1440.png, E12-frame-sent-link-1440.png

- eval: E13
  run_id: minted-don-mot-khoi-mot-kieu-E13-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-26T16:37:03Z
  output: |
    132 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E14
  run_id: minted-don-mot-khoi-mot-kieu-E14-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-26T16:37:03Z
  output: |
    132 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E15
  run_id: minted-don-mot-khoi-mot-kieu-E15-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-26T16:37:03Z
  output: |
    132 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E16
  run_id: minted-don-mot-khoi-mot-kieu-E16-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-26T16:37:03Z
  output: |
    132 tệp giao diện ngoài bản đồ

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-don-mot-khoi-mot-kieu-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-26T16:37:03Z

- cmd: npm run build
  run_id: minted-don-mot-khoi-mot-kieu-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-26T16:37:03Z

- cmd: DATABASE_URL= make e2e
  run_id: b2g16blug
  exit_code: 0
  verified_at: 2026-12-26T16:37:03Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên nhánh lẫn trên bản base, nên chứng minh bộ chạy chứ không chứng minh tính năng; viết lại để đòi hành vi mới, hoặc xác nhận là lưới hồi quy có chủ ý):

- E11 (`design-floor-s4.mjs`): lưới chung về mã màu thô. Lời mong đợi của eval đã ghi đây không phải bằng chứng riêng cho AC-1.
- E13, E14, E15, E16 (`design-floor-khuon.mjs --kiem`): bước chấm khuôn cho bốn nhóm màn, chỉ đòi không có dòng «lệch:».

### Baseline khong do

- bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh choice: bo qua baseline: tep _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1d9dd5d806728b09c005a9a821dbaa9d2e54eb8d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh e2e-look: bo qua baseline: tep _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1d9dd5d806728b09c005a9a821dbaa9d2e54eb8d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh sent: bo qua baseline: tep _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1d9dd5d806728b09c005a9a821dbaa9d2e54eb8d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh pending: bo qua baseline: tep _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1d9dd5d806728b09c005a9a821dbaa9d2e54eb8d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh call: bo qua baseline: tep _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1d9dd5d806728b09c005a9a821dbaa9d2e54eb8d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh draft: bo qua baseline: tep _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1d9dd5d806728b09c005a9a821dbaa9d2e54eb8d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh dates: bo qua baseline: tep _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1d9dd5d806728b09c005a9a821dbaa9d2e54eb8d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh words: bo qua baseline: tep _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1d9dd5d806728b09c005a9a821dbaa9d2e54eb8d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh waiting: bo qua baseline: tep _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1d9dd5d806728b09c005a9a821dbaa9d2e54eb8d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh old: bo qua baseline: tep _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1d9dd5d806728b09c005a9a821dbaa9d2e54eb8d — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh old-db: bo qua baseline: tep _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 1d9dd5d806728b09c005a9a821dbaa9d2e54eb8d — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lượt, không eval nào cho kết quả lẫn lộn.

## Iterations

Round 1: không eval nào đỏ (E1 tới E17 đều đạt, ba lệnh suite xanh). Verdict vòng này là PENDING-JUDGMENT, chờ người ở Cổng Bằng chứng.
