---
schema_version: 2
feature_slug: don-mot-khoi-mot-kieu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5a411dd3c1f47231a0828cec136cee099cfd8af6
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

### Xem lại E12 — 2026-12-27, sau khi gộp hàng đợi

Làn ghim lại không chạy được E12, vì đây là phép xem màn, mà ba tệp màn Thành viên trong vùng của nó đã đổi. Bộ ảnh được chụp lại ở `e83b309a9` và xem hai lần. Lời chấm và chữ ký ở trên giữ nguyên.

- **Chụp:** `bash _acceptance/don-mot-khoi-mot-kieu/rang/chay.sh shots`, mã 0, 18 ảnh. Ảnh Căn chờ khớp ở 1440 của bộ này là khung trắng, chụp trước khi dữ liệu tới, như ở lượt chấm. Vì vậy chạy thêm ca «pending · the quick filter» có ghi hình, mã 0, và xem khung đã tải (`evidence/E12-xem-lai-pending-1440.jpeg`).
- **Lần xem 1, phiên làm hàng này:** các vế của E12 còn đúng. So điểm ảnh với `evidence/E12-frame-*`: 8 ảnh không có điểm nào khác quá 12/255; 10 ảnh khác ở địa chỉ thư thử, giờ gửi, số ngày của căn mẫu và thanh cuộn.
- **Lần xem 2, một tác tử chấm mới (`feature-loop:cham-ui`), chỉ nhận đề bài và hai bộ ảnh:** đạt cả năm vế. Nó nêu hai chỗ không chắc:
  - Menu «Tình trạng» có chữ lờ mờ xuyên qua. Đó là khung lúc menu đang hiện dần; ở khung hiện hẳn, menu đục. Phiên làm hàng này kiểm, tác tử ấy chưa xem khung sau.
  - Thanh cuộn ngang ở Căn chờ khớp, 360, dài khác bản lúc ký. Mã của lưới và của màn này không đổi giữa `ff012afb9` và `e83b309a9` (mã sản phẩm chỉ đổi ở Thành viên và module `identity`), nên khác biệt không do lần gộp. Nhiều khả năng do lúc chụp; chưa chụp lại để chứng minh.
- **Chỗ bị cắt:** thư điện tử dài ở Thành viên, tên dự án ở cột trái («Vinhomes Ocean P…» ở cả ba dự án), tiêu đề ngăn hồ sơ ở 360. Đều có sẵn ở bản lúc ký.
- **Bản ghim là `5a411dd3c`:** so với `e83b309a9`, ngoài thư mục hồ sơ chỉ đổi `design/release-notes.md`, nên các ảnh trên vẫn là ảnh của bản được ghim.

### Các lượt trước lần ghim này — 2026-12-27

- **Làn 1, `e83b309a9`, đỏ:** `make e2e` mã 2, 2.955 ca đạt, một ca đỏ, `[360] tests/e2e/mot-khoi-mot-kieu.spec.ts:310` (bài của hàng NQ-B). Lời gọi đọc lại `/inventory` chờ hơn 5 giây mà máy chủ thử chưa trả byte nào; ngay trước đó cùng trang mất 0,27 giây. Chạy riêng ca ấy sau đó: 10/10 đạt, lúc máy nhẹ hơn. **Nguyên nhân máy chủ thử đứng: chưa tìm ra.**
- **Làn 2, `8f4bb30b2`, bỏ sau 2,9 phút:** dừng vì `design/release-notes.md` thiếu mục của luật `one-answer-one-look`; mục ấy vào ở `5a411dd3c`. Không có kết quả.
- **Làn 3, `5a411dd3c`, đỏ:** `make check` mã 2 hai lần, một ca quá hạn 20 giây, `tools/proof_gate/proof-gate-0023.test.ts:1200` (35,6 rồi 23,3 giây). Máy có việc của hàng khác chạy cùng.
- **Làn 4, `5a411dd3c`, đỏ:** `make check` mã 2, hai ca quá hạn, ca trên (23,8 giây) và một ca của `tools/proof_gate/proof-gate.test.ts` (23,1 giây); 18.776 ca đạt.
- **Vì sao hai ca ấy quá hạn:** mỗi ca chép trọn `_acceptance` (12.937 tệp, 736 MB). Chép mất khoảng 2 giây khi các tệp đã nằm trong bộ đệm đĩa, 12,6 và 19,8 giây khi chưa. Trên GitHub ca đầu mất 1,65 giây.
- **Ba lượt thử cách chạy, không ghim:** `make test` với `VITEST_MAX_WORKERS=6` xanh, nhưng ngay sau đó chạy riêng một tệp vẫn có ca 31,2 giây, nên ít luồng một mình không đủ. Thêm một vòng nền chỉ đọc `_acceptance` mỗi 30 giây thì trọn `make check` xanh, rồi `make test` xanh với hai ca còn 3,25 và 3,16 giây.
- **Lần ghim này chạy đúng cách ấy:** 6 luồng vitest cho cả làn; vòng đọc sống tới hết `make check`, tắt trước `make e2e`. Không sửa bài, không nới hạn. Một máy chủ thử không thuộc hàng này, giữ 4–5 GB, đã được tắt trước đó, lúc 08:04, khi chủ kho đồng ý. Đây là kết quả của một cách chạy có chuẩn bị, không phải bằng chứng hai ca ấy chịu được máy bận; sửa hai bài là việc của một hàng riêng.
- **Lần đẩy không được móc xét:** `8f4bb30b2` lên nhánh PR lúc 07:09 mà móc trước-khi-đẩy không xét, vì lệnh để đường dẫn trong biến và móc không giải biến. Hồ sơ lúc ấy đang cũ, nên nếu xét thì móc đã chặn. Báo về kit.

### Re-pin lần 1 — 2026-12-27, do main với các hàng 454, 438, 456 đã vào nhánh trước khi gộp PR 452; các làn trước đỏ
run_id: repin-20261227T011801Z-86480
sha: 5a411dd3c1f47231a0828cec136cee099cfd8af6 · suites: 3 lệnh exit 0 · evals: 16/16 eval máy đạt kỳ vọng · ngoài làn máy: E12 · diff chạm vật đo ngoài làn máy: E12 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ ff012af (paths không giao phần đổi, không chạy lại): E3←minted-don-mot-khoi-mot-kieu-E3-r1, E4←minted-don-mot-khoi-mot-kieu-E4-r1, E5←minted-don-mot-khoi-mot-kieu-E5-r1, E6←r1-l6-1-20261226163703 · chạy lại theo phần đổi: E1 (vùng bị chạm: src/app/(app)/settings/members/member-dialogs.tsx), E2 (vùng bị chạm: src/app/(app)/settings/members/copy.ts), E7 (vùng bị chạm: src/app/(app)/settings/members/copy.ts), E8 (vùng bị chạm: src/app/(app)/settings/members/copy.ts), E9 (vùng bị chạm: src/app/(app)/settings/members/member-dialogs.tsx), E10 (vùng bị chạm: src/modules/company-config/ui/fee-part.test.tsx), E17 (vùng bị chạm: ontology/entities/FeeItem.yaml), E11 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E13 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E14 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E15 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E16 (lệnh mang biến shell — không biết lệnh đọc tệp nào)
