---
schema_version: 2
feature_slug: nap-tep-co-khong-giu-chu
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 894b5e6c5e57e7baa0b41b70d96cb3f6fedd008c
human_signoff:
---

# Evidence Report: nap-tep-co-khong-giu-chu

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Vòng này bị bác vì một lệnh suite hồi quy không gắn eval (`DATABASE_URL= make e2e`) chạy đỏ. Cả 12 eval đều đạt.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1b | AC-2 | test | PASS |
| E1c | AC-3 | test | PASS |
| E1d | AC-4 | test | PASS |
| E2 | AC-5 | test | PASS |
| E3 | AC-2 | test | PASS |
| E3b | AC-3 | test | PASS |
| E4b | AC-6 | test | PASS |
| E4 | AC-6 | test | PASS |
| E5 | AC-7 | script | PASS |
| E6 | AC-8 | ui-check | PASS |
| E7 | AC-1 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-co-khong-giu-chu-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T04:08:04Z
  output: |
    Duration  1.29s (transform 57%, import 26%, tests 16%)
    __EXIT=0

- eval: E1b
  run_id: minted-nap-tep-co-khong-giu-chu-E1b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T04:08:04Z
  output: |
    (cùng lần chạy của E1)
    Duration  1.29s (transform 57%, import 26%, tests 16%)
    __EXIT=0

- eval: E1c
  run_id: minted-nap-tep-co-khong-giu-chu-E1c-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T04:08:04Z
  output: |
    (cùng lần chạy của E1)
    Duration  1.29s (transform 57%, import 26%, tests 16%)
    __EXIT=0

- eval: E1d
  run_id: minted-nap-tep-co-khong-giu-chu-E1d-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T04:08:04Z
  output: |
    (cùng lần chạy của E1)
    Duration  1.29s (transform 57%, import 26%, tests 16%)
    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-co-khong-giu-chu-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T04:08:04Z
  output: |
    Duration  1.28s (transform 75%, import 22%, tests 2%)
    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-co-khong-giu-chu-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T04:08:04Z
  output: |
    Duration  42.54s (tests 96%, import 2%, transform 2%)
    __EXIT=0

- eval: E3b
  run_id: minted-nap-tep-co-khong-giu-chu-E3b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T04:08:04Z
  output: |
    (cùng lần chạy của E3)
    Duration  42.54s (tests 96%, import 2%, transform 2%)
    __EXIT=0

- eval: E4b
  run_id: minted-nap-tep-co-khong-giu-chu-E4b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T04:08:04Z
  output: |
    (cùng lần chạy của E3)
    Duration  42.54s (tests 96%, import 2%, transform 2%)
    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-co-khong-giu-chu-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T04:08:04Z
  output: |
    Duration  1.42s (transform 51%, import 40%, tests 9%)
    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-co-khong-giu-chu-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T04:08:04Z
  output: |
    không kiểu nào mất chữ
    __EXIT=0

- eval: E6
  run_id: 20261222040804
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-22T04:08:04Z
  screenshot: evidence/E6-step1.png
  observed: |
    Đã mở bằng Read đủ 24 frame (bản sao trong thư mục tạm của evidence/co-khong-*).

    1) tach, 1024 và 1440, sáng và tối (4 frame): bước 3 «Giá trị và mã» sáng trên thanh bước, tệp co-ghi-chu.csv · 2 dòng. Nhóm «Ô máy tách thành nhiều phần» ghi: «Có, chủ k nghe máy» ở cột Có sổ riêng · 1 ô; «Có» vào Có sổ riêng; «chủ k nghe máy» vào ghi chú. Nút «Tiếp (1)».

    2) xem-truoc, 1024 và 1440, sáng và tối (4 frame): bước 4 «Xem trước». Hàng TO-001 có cột Có sổ riêng in nguyên chữ gốc «Có, chủ k nghe máy», cột Ghi chú để trống. Hàng TO-002 có «có» và «khách đã xem». Chip Giữ nguyên 2, Máy sửa 2, Cần người 2, Chặn 0; nút «Áp 2 dòng». Đúng như Expected (giữ như NT-C3).

    3) hoi, 1024 và 1440, sáng và tối (4 frame): tệp khong-ghi-chu.csv. Khung hỏi «Có, chủ k nghe máy» ở cột Có sổ riêng · 1 ô, dòng «Không đúng kiểu của cột này», ô nhập trống; không có nhóm tách; nút «Tiếp (2)».
    go-tra-loi (4 frame): ô nhập có chữ «Có», đang focus, nút vẫn «Tiếp (2)».
    da-tra-loi (4 frame): khung hỏi đã biến mất, chỉ còn dòng «Giữ nguyên mã… · 2 ô», nút thành «Tiếp (1)», «Quay lại» có viền focus sau phím Tab.

    4) dien-thoai, 360 và 414, sáng và tối (4 frame): tiêu đề «Nạp tệp» và câu «Màn này dùng trên máy tính.», không vẽ bước nào; thanh dưới có Hôm nay, Bảng hàng, Tài khoản.

    Không frame nào mâu thuẫn với Expected. Ghi chú nhỏ, không tính lỗi: ở frame da-tra-loi bản sáng, nút «Tiếp (1)» xanh nhạt hơn bình thường, có thể do chụp giữa lúc chuyển trạng thái nút (suy đoán, chưa kiểm). Huy hiệu «N» của Next dev đè một phần tab «Tài khoản» trên khổ điện thoại, chỉ có ở bản dev.
  network_observed: n-a (driver)
  output: |
    A7 dien-thoai: «Màn này dùng trên máy tính.», không có bước: PASS
    Frame đã lưu trong _acceptance/nap-tep-co-khong-giu-chu/evidence/: E6-step1.png (tach 1440 sáng), E6-step2.png (xem-truoc 1440 sáng), E6-step3.png (hoi 1440 sáng), E6-step4.png (dien-thoai 360 sáng), và 24 bản sao co-khong-{tach,xem-truoc,hoi,go-tra-loi,da-tra-loi}-{1024,1440}-{sang,toi}.png, co-khong-dien-thoai-{360,414}-{sang,toi}.png.

- eval: E7
  run_id: minted-nap-tep-co-khong-giu-chu-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh
  verified_at: 2026-12-22T04:08:04Z
  output: |
    Duration  17.02s (tests 76%, import 13%, transform 11%)
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-co-khong-giu-chu-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-22T04:08:04Z

- cmd: npm run build
  run_id: minted-nap-tep-co-khong-giu-chu-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-22T04:08:04Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-co-khong-giu-chu-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-22T04:08:04Z

Lệnh đỏ không gắn eval nào là `DATABASE_URL= make e2e`, chạy trên Mini M6-01 (phu-2). Kết quả: 1 ca đỏ, 2515 ca đạt, 2828 ca bỏ qua (30,4 phút).

- Ca đỏ: `[360] tests/e2e/app-shell.spec.ts:548:5 › App Shell on a phone › no column takes the screen and nothing scrolls sideways (dark) @cho`.
- Chỗ đỏ: dòng 556, `await expect(page.locator("h1")).toHaveText(s.title)`. Đoạn log còn lại nhắc một `h1` mang chữ «Bảng hàng».
- `gac-hydration` 0 cảnh báo; `gac-bien-dich` 0 dòng biên dịch, 0 dòng tải lại trong pha bài.
- Nguyên nhân chưa được điều tra và ca chưa được chạy lại, nên báo cáo này không kết luận ca chập chờn hay do thay đổi của hàng.

## Known limits

- AC-8, chủ kho chốt 22/12 «Giữ như NT-C3» (contract, mục Notes): phần tách của ô có/không hiện ở bước 3 «Giá trị và mã»; bảng ở bước 4 «Xem trước» còn in chữ gốc của ô ở cột trường và để trống cột ghi chú.

## Ngoài hợp đồng

- Có 15 mục ngoài hợp đồng chờ người quyết ở Gate 2, ghi trong review-findings.md.

## Analyst

none — không eval nào được ghi là xanh ở cả hai phía. Baseline không đo được eval nào (mọi eval mang `n-a`), nên khả năng phân biệt của các eval chưa được chứng bằng so sánh A/B.

### Baseline khong do

- bash _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2973a26ac43084fc6fdc7b765c12a9eb7cfe38a6 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2973a26ac43084fc6fdc7b765c12a9eb7cfe38a6 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2973a26ac43084fc6fdc7b765c12a9eb7cfe38a6 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2973a26ac43084fc6fdc7b765c12a9eb7cfe38a6 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2973a26ac43084fc6fdc7b765c12a9eb7cfe38a6 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2973a26ac43084fc6fdc7b765c12a9eb7cfe38a6 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần; mọi eval chạy một lần.

## Iterations

Round 1: không eval nào đỏ; lệnh suite `DATABASE_URL= make e2e` đỏ 1 ca (app-shell, khổ 360, giao diện tối). Review còn ghi 2 phát hiện trong hợp đồng (AC-1, AC-4) ở review-findings.md. Trả lại bước thực hiện.

Ghi chú về giờ: kết quả máy không mang giờ riêng cho từng lệnh; `verified_at` lấy theo mốc trong run_id của E6.
