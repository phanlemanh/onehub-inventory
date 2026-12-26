---
schema_version: 2
feature_slug: canh-mot-khoi-mot-kieu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 4abbe13a2f03238ab4eb0540e516b7241f66c7d2
human_signoff: Phan Le Manh 2026-12-27
---

# Evidence Report: canh-mot-khoi-mot-kieu

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-1 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | test | PASS |
| E11 | AC-2 | ui-check | PASS |
| E12 | AC-4 | test | PASS |
| E13 | AC-1 | script | PASS |
| E14 | AC-2 | script | PASS |
| E15 | AC-11 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-canh-mot-khoi-mot-kieu-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T12:04:21Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh price
    __EXIT=0

- eval: E2
  run_id: minted-canh-mot-khoi-mot-kieu-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T12:04:21Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh owner
    __EXIT=0

- eval: E3
  run_id: minted-canh-mot-khoi-mot-kieu-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T12:04:21Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh message
    __EXIT=0

- eval: E4
  run_id: r4-l4-1-20261226120421
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T12:04:21Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh e2e
      28 passed (3.3m)
    __EXIT=0

- eval: E5
  run_id: minted-canh-mot-khoi-mot-kieu-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T12:04:21Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh typed
    __EXIT=0

- eval: E6
  run_id: minted-canh-mot-khoi-mot-kieu-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T12:04:21Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh locked
    __EXIT=0

- eval: E7
  run_id: minted-canh-mot-khoi-mot-kieu-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T12:04:21Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh header
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E9
  run_id: minted-canh-mot-khoi-mot-kieu-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T12:04:21Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh dates
    __EXIT=0

- eval: E10
  run_id: minted-canh-mot-khoi-mot-kieu-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T12:04:21Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh debt
    __EXIT=0

- eval: E11
  run_id: minted-canh-mot-khoi-mot-kieu-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-26T12:04:21Z
  screenshot: evidence/E11-step1.png
  observed: |
    E11-step1.png (360, sáng, vai Đầu chủ): nền mờ, phía dưới là tờ «Đổi giá» còn ô giá đã gõ; đúng một hộp «Bỏ thay đổi?» nằm trên, có câu giải thích đủ chữ, nút «Ở lại» và «Bỏ thay đổi», không chữ nào trong hộp bị cắt. Khớp expected (ảnh 1).
    E11-step2.png (1440, sáng): nền mờ, hồ sơ 0503 · S1.05 bên phải, ô tên còn «[Tên]» ở phần Chủ nhà; đúng một hộp «Bỏ thay đổi?» giữa màn, trên hồ sơ, có «Bỏ thay đổi» và «Ở lại», không chữ bị cắt. Khớp expected (ảnh 2).
    E11-step3.png (sau khi bấm «Ở lại»): không còn hộp; hồ sơ 0503 · S1.05 còn mở; ô «Tên chủ nhà» còn «[Tên]» và đang được focus. Khớp expected (ảnh 3).
    E11-step4.png (1440, tối, vai Đầu khách): nền tối mờ, hồ sơ đã đóng, ngăn «Gửi cho khách · 1 căn» ở bên phải, lời nhắn đã sửa còn ở ô dưới, dải «1 căn đã chọn» có «Bỏ chọn»; đúng một hộp «Bỏ thay đổi?» nằm trên, có «Bỏ thay đổi» và «Ở lại», không chữ bị cắt. Khớp expected (ảnh 4).
  network_observed: no-app-traffic
  output: |
    ui-check:E11 — bốn ảnh đã lưu (E11-step1.png tới E11-step4.png); chỉ có yêu cầu tải trang, không có fetch/XHR, không lỗi console, không yêu cầu lỗi (evidence/E11-network.txt).
    Hai lần chạy script đầu hỏng do bộ chọn của script; đã sửa script và chạy lại trọn cả ba bước. Ảnh và log là của lần chạy cuối.

- eval: E12
  run_id: minted-canh-mot-khoi-mot-kieu-E12-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T12:04:21Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh old
      42 passed (6.2m)
    __EXIT=0

- eval: E13
  run_id: minted-canh-mot-khoi-mot-kieu-E13-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-26T12:04:21Z
  output: |
    design-floor-s4 --root .
    __EXIT=0

- eval: E14
  run_id: minted-canh-mot-khoi-mot-kieu-E14-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-26T12:04:21Z
  output: |
    design-floor-khuon --kiem --root .
    104 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E15
  run_id: minted-canh-mot-khoi-mot-kieu-E15-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-26T12:04:21Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh repaired
      2 passed (31.8s)
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-canh-mot-khoi-mot-kieu-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-26T12:04:21Z

- cmd: npm run build
  run_id: minted-canh-mot-khoi-mot-kieu-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-26T12:04:21Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-canh-mot-khoi-mot-kieu-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-26T12:04:21Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (đạt cả trên nhánh lẫn baseline):

- E13: lưới chung của kho (không có mã màu thô); là phép canh hồi quy có chủ ý, không phải bằng chứng cho AC-1.
- E14: bước chấm khuôn; là phép canh hồi quy.

Baseline không đo:

- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh price: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 18fae2ca4e9a5956734a71ac90ba40512d547844 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh owner: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 18fae2ca4e9a5956734a71ac90ba40512d547844 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh message: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 18fae2ca4e9a5956734a71ac90ba40512d547844 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh e2e: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 18fae2ca4e9a5956734a71ac90ba40512d547844 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh typed: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 18fae2ca4e9a5956734a71ac90ba40512d547844 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh locked: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 18fae2ca4e9a5956734a71ac90ba40512d547844 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh header: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 18fae2ca4e9a5956734a71ac90ba40512d547844 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh dates: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 18fae2ca4e9a5956734a71ac90ba40512d547844 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh debt: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 18fae2ca4e9a5956734a71ac90ba40512d547844 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh repaired: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 18fae2ca4e9a5956734a71ac90ba40512d547844 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh old: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 18fae2ca4e9a5956734a71ac90ba40512d547844 — eval moi, chay tren code cu khong phan biet gi

Ghi chú về giờ: kết quả máy của round này không ghi giờ từng lệnh. Mọi dòng verified_at dùng chung một mốc, lấy từ mã lượt chạy của E4 (20261226120421).

## Variance

none — không eval nào chạy nhiều lần, không eval nào báo phương sai ở round này.

## Ghi chú của người chạy

Mục này do phiên chấm thêm tay sau khi máy soạn báo cáo; phần còn lại giữ nguyên chữ máy.

- **Chạy mới trọn vòng:** 14 phép và ba bộ chung chạy ở 1d9dd5d80, từ 19:05 đến 20:18 ngày 26/12 (giờ Việt Nam). Không phép nào mang sang, không phép
  nào chạy lại. E8 để trống có chủ ý, như hợp đồng ghi.
- **Số ca đọc được:** E1 163, E5 74, E4 28, E7 1, E15 5 (1 bỏ qua) + 2; `make e2e` 2.923 đạt, 3.141 bỏ qua, 0 đỏ; E12 196 bài đơn vị, 104 và 42 ca
  trình duyệt, 61 tệp bài cũ đã đổi mà không tệp nào mất ca hay câu khẳng định.
- **Máy không yên suốt vòng:** có lúc bài của các dãy khác chạy cùng, từ 19:05 đến 19:13 và từ 19:40 đến 19:54. Không phép nào đỏ vì quá giờ.
- **Phát hiện:** vòng này có 9 phát hiện mới, cả 9 ngoài hợp đồng; 12 phát hiện mang từ vòng 3 còn đủ trong `review-findings.md`.
- **`verified_at` là mốc mở vòng,** không phải giờ xong của từng phép.

### Giới hạn đã biết, ghi thêm tay

1. Bài thêm căn theo vị trí ở khổ 360 đỏ một lần trong lượt thử: bài điền chữ đúng lúc con trỏ đang dời sang ô «Căn». Tái hiện được trên `main` khi ép
   bước dời con trỏ đến muộn; nhánh lặp 46 lần không đỏ. Người gõ thật không dính. Sửa bài sau 31/12.
2. Bấm cạnh menu để đóng nó rồi bấm nhanh một nút thì nút ấy nhận: ca trình duyệt ở 360 và 1440 xác nhận hành vi, nhưng gỡ dòng luật thì ca ấy vẫn
   xanh. Dòng luật do bài đơn vị `layer-press` canh.
3. Trên điện thoại, dưới nút × của hồ sơ là nút tìm căn ở đầu trang. Bấm đúp × có thể mở ô tìm; theo tên nút thì không ghi hay gửi gì. Chưa đo bấm
   đúp thật.
4. Đang gõ mà danh sách đọc lại bị hỏng, hoặc đồng nghiệp vừa gỡ đúng căn hay liên hệ ấy, thì chữ chưa lưu có thể mất. Có sẵn trên `main`; dữ liệu đã
   lưu không mất. Chủ kho quyết ngày 26/12 lúc 18:22:57: sửa sau 31/12, ở hàng `doc-lai-loi-giu-dong-cu`.
5. Hộp Đổi vai trên cây chung (sau khi gộp hàng Đổi vai) khác bản đã chấm ở hai điểm, theo cách của hàng ấy; mới đọc mã, chưa chạy:
   - Mất mạng sau khi đã đóng hộp thì dải trên màn chỉ nói «Mất kết nối mạng», không nói vai của ai chưa lưu.
   - Mở lại hộp trước khi có câu trả lời mà lần lưu ấy hỏng thì «Thử lại» báo «Đã đổi vai» dù không đổi gì. Đã ghi ở giới hạn của thẻ Đổi vai; sửa
     sau 31/12.

## Iterations

Round 1: E4, E12 failed — ca trình duyệt mở ra màn đăng nhập vì hai lệnh đo không đặt `DATABASE_URL` trống trong thư mục chấm có tệp cấu hình riêng của máy (lỗi bàn đo). Returned to implementation.

Round 2: không eval nào đỏ — E4, E12 và `npm run build` chạy lại trên cùng commit a78baeddc4f0b6be2c2d4c462ec2d618d83b7f88, phần còn lại mang sang từ round 1. Còn một finding trong hợp đồng (AC-5) và các mục ngoài hợp đồng, nên chờ người quyết.

Round 3: trên commit 4477a819dede741de9898bd1f06b3c45cae5c3f1, mọi eval và ba lệnh suite đều đạt; không còn finding trong hợp đồng.

Round 4: trên commit 1d9dd5d806728b09c005a9a821dbaa9d2e54eb8d (mã đã đổi sau round 3), mọi eval, gồm E15 cho AC-11, và ba lệnh suite đều đạt. Phần soát mã không có finding trong hợp đồng; các mục ngoài hợp đồng ở review-findings.md.

### Re-pin lần 1 — 2026-12-26, do ghép NQ-B lên Thuế phí, Gõ chữ, Đổi vai và ZL-4 trước khi vào main
run_id: repin-20261226T153603Z-38706
sha: 4abbe13a2f03238ab4eb0540e516b7241f66c7d2 · suites: 3 lệnh exit 0 · evals: 13/13 eval máy đạt kỳ vọng · ngoài làn máy: E11 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ 1d9dd5d (paths không giao phần đổi, không chạy lại): E4←r4-l4-1-20261226120421, E12←minted-canh-mot-khoi-mot-kieu-E12-r4 · chạy lại theo phần đổi: E1 (vùng bị chạm: tests/mot-khoi-mot-kieu/declared.ts), E2 (vùng bị chạm: tests/mot-khoi-mot-kieu/declared.ts), E3 (vùng bị chạm: tests/mot-khoi-mot-kieu/declared.ts), E5 (vùng bị chạm: src/app/(app)/settings/members/copy.ts), E6 (vùng bị chạm: src/app/(app)/settings/members/copy.ts), E7 (vùng bị chạm: src/app/(app)/settings/members/copy.ts), E9 (vùng bị chạm: src/app/(app)/settings/members/copy.ts), E10 (vùng bị chạm: src/app/(app)/settings/members/copy.ts), E15 (vùng bị chạm: src/app/(app)/settings/members/copy.ts), E13 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E14 (lệnh mang biến shell — không biết lệnh đọc tệp nào)
