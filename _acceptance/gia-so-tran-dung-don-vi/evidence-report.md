---
schema_version: 2
feature_slug: gia-so-tran-dung-don-vi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1814a2da46620c369b6d13f2c2113e9c0b4e5214
human_signoff: Phan Le Manh 2026-12-25
---

# Evidence Report: gia-so-tran-dung-don-vi

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1b | AC-2 | test | PASS |
| E1c | AC-3 | test | PASS |
| E1d | AC-4 | test | PASS |
| E1e | AC-5 | test | PASS |
| E1f | AC-6 | test | PASS |
| E2 | AC-7 | test | PASS |
| E3 | AC-7 | script | PASS |
| E4 | AC-8 | test | PASS |
| E5 | AC-9 | test | PASS |
| E5b | AC-10 | test | PASS |
| E6 | AC-9 | ui-check | PASS |
| E7 | AC-9 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-gia-so-tran-dung-don-vi-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T21:54:12Z
  output: |
    Duration  5.36s (tests 88%, transform 7%, import 5%)
    __EXIT=0

- eval: E1b
  run_id: minted-gia-so-tran-dung-don-vi-E1b-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T21:54:12Z
  output: |
    Cùng lần chạy với E1.
    Duration  5.36s (tests 88%, transform 7%, import 5%)
    __EXIT=0

- eval: E1c
  run_id: minted-gia-so-tran-dung-don-vi-E1c-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T21:54:12Z
  output: |
    Cùng lần chạy với E1.
    Duration  5.36s (tests 88%, transform 7%, import 5%)
    __EXIT=0

- eval: E1d
  run_id: minted-gia-so-tran-dung-don-vi-E1d-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T21:54:12Z
  output: |
    Cùng lần chạy với E1.
    Duration  5.36s (tests 88%, transform 7%, import 5%)
    __EXIT=0

- eval: E1e
  run_id: minted-gia-so-tran-dung-don-vi-E1e-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T21:54:12Z
  output: |
    Cùng lần chạy với E1.
    Duration  5.36s (tests 88%, transform 7%, import 5%)
    __EXIT=0

- eval: E1f
  run_id: minted-gia-so-tran-dung-don-vi-E1f-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T21:54:12Z
  output: |
    Cùng lần chạy với E1.
    Duration  5.36s (tests 88%, transform 7%, import 5%)
    __EXIT=0

- eval: E2
  run_id: minted-gia-so-tran-dung-don-vi-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T21:54:12Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E3
  run_id: minted-gia-so-tran-dung-don-vi-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-24T21:54:12Z
  output: |
    make check
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E4
  run_id: minted-gia-so-tran-dung-don-vi-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T21:54:12Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E5
  run_id: minted-gia-so-tran-dung-don-vi-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T21:54:12Z
  output: |
    Duration  4.20s (tests 33%, import 27%, transform 22%, environment 17%)
    __EXIT=0

- eval: E5b
  run_id: minted-gia-so-tran-dung-don-vi-E5b-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh
  verified_at: 2026-12-24T21:54:12Z
  output: |
    Cùng lần chạy với E5.
    Duration  4.20s (tests 33%, import 27%, transform 22%, environment 17%)
    __EXIT=0

- eval: E6
  run_id: minted-gia-so-tran-dung-don-vi-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-24T21:54:12Z
  screenshot: evidence/E6-step1.png
  observed: |
    Đã mở bằng Read hai ảnh đã commit (evidence/e6-1-xem-truoc-1440.png, e6-2-xem-truoc-768.png) và hai frame chụp lại tại HEAD e8ce4dd1b. Nhìn bằng mắt, nội dung hai bộ giống nhau.

    E6-step1.png (khổ 1440): bước «Xem trước», tệp gia-nghin-dong.csv 60 dòng. Bốn ô đếm: Giữ nguyên 60, Máy sửa 59, Cần người 61, Chặn 0. Dòng tổng: «Máy đã nhân 1.000 cho 57 ô giá, từ 4,107 tỷ tới 19,999 tỷ. Sai thì quay lại «Chọn tệp», đổi Đơn vị giá thành «Đồng, viết đủ số».» LK1-1 ghi 4.650.000, dòng dưới «nhân 1.000: 4,65 tỷ» chữ đậm màu sẫm. LK1-3 ghi 650.000, dòng dưới «đọc là 650 triệu» chữ xám nhạt. LK1-5 «4,9 tỷ» không có dòng phụ. LK1-4 «liên hệ» có nền tô màu cam nhạt, không có dòng phụ. Không ô giá nào đã vẽ trọn bị cắt ngang; hàng cuối (LK1-11) bị mép dưới màn hình cắt do phải cuộn dọc.

    E6-step2.png (khổ 768): cùng nội dung, dòng tổng xuống hai hàng và đọc đủ. Cột «Giá (nghìn đồng)» và «Diện tích» nằm trọn trong khung. Khung có lề phải, không thấy trang bị đẩy rộng. LK1-1 đến LK1-12 đọc trọn; dòng phụ của LK1-13 bị mép dưới màn hình cắt (cuộn dọc, không phải ô bị cắt bề ngang).

    Trả lời năm câu: (1) Có: số ô, khoảng giá và cách sửa đều nằm ở dòng tổng. (2) Có: LK1-1. (3) Có: ô đã nhân mang chữ «nhân 1.000:», ô đọc thường ghi «đọc là» hoặc không có dòng phụ, nên phân biệt được không cần màu. (4) Có: ô «liên hệ» có nền tô và không có dòng quy đổi. Nền này cùng màu với ô «Cần người» ở cột Căn. (5) Không: không chữ nào của ô giá hay dòng tổng bị cắt bề ngang, trang không bị đẩy rộng. Khớp Expected.
  network_observed: n-a (driver)
  output: |
    Frame đã lưu trong .acceptance-runs/gia-so-tran-dung-don-vi/s4-ui/20261224215412/: E6-step1.png, E6-step2.png; log chụp: E6-capture.log.
    Lần chạy đầu trong bản sao không qua («did not expect test.describe()»): node_modules của worktree chứa link node_modules/node_modules trỏ về chính nó, nên bản sao nạp hai bản Playwright. Người chấm chỉ gỡ link trong bản sao; link ở worktree gốc còn nguyên.
    Một lệnh xoá của người chấm bị từ chối quyền; phần xoá đó được bỏ, không làm bằng cách khác.

- eval: E7
  run_id: minted-gia-so-tran-dung-don-vi-E7-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-24T11:59:18Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-gia-so-tran-dung-don-vi-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-24T21:54:12Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-gia-so-tran-dung-don-vi-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-24T21:54:12Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào của lượt này đo được là đạt trên cả HEAD lẫn baseline. Các eval chạy lại đều có baseline n-a, nên lượt này không chứng minh được eval nào phân biệt giữa code cũ và code mới. E7 mang sang từ vòng 1, lượt này không chạy lại.

### Baseline khong do

- bash _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh E1: bo qua baseline: tep _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh E2: bo qua baseline: tep _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- bash _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh E4: bo qua baseline: tep _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh E5: bo qua baseline: tep _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f5540d765aea5644358039ff3fb750ae35395774 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval máy đạt; verdict PENDING-JUDGMENT; lượt soát có một phát hiện trong hợp đồng (AC-7) mà các eval không đo tới, và năm phát hiện ngoài hợp đồng.
Round 2: mọi eval đạt trên ba41e5a59 (E7 mang sang từ vòng 1); verdict PENDING-JUDGMENT; lượt soát còn một phát hiện mức thấp trong hợp đồng (AC-7) và hai phát hiện mới ngoài hợp đồng.
Round 3: mọi eval đạt trên 62611f5aa (E7 mang sang từ vòng 1); verdict PENDING-JUDGMENT; lượt soát còn một phát hiện mức thấp trong hợp đồng (AC-2, làm tròn trước khi nhân 1.000) và hai phát hiện mới ngoài hợp đồng.
Round 4: chủ sản phẩm chọn «Lối ra»: sửa rồi chấm vòng 4. Mọi eval đạt trên e8ce4dd1b (E7 mang sang từ vòng 1); verdict PASS; lượt soát này không có phát hiện mới. Chín mục ngoài hợp đồng từ các vòng trước vẫn còn mở; đọc review-findings.md trước khi ký.

### Re-pin lần 1 — 2026-12-24, do ghép ba hàng đứng trước trong thứ tự vào main: hàng thông báo, hàng cách ly, #436
run_id: repin-20261224T232238Z-90077
sha: a666782acd43bdf26948705e1ef6627aba32db12 · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E6 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ e8ce4dd (paths không giao phần đổi, không chạy lại): E1←minted-gia-so-tran-dung-don-vi-E1-r4, E1b←minted-gia-so-tran-dung-don-vi-E1b-r4, E1c←minted-gia-so-tran-dung-don-vi-E1c-r4, E1d←minted-gia-so-tran-dung-don-vi-E1d-r4, E1e←minted-gia-so-tran-dung-don-vi-E1e-r4, E1f←minted-gia-so-tran-dung-don-vi-E1f-r4, E2←minted-gia-so-tran-dung-don-vi-E2-r4, E4←minted-gia-so-tran-dung-don-vi-E4-r4, E5←minted-gia-so-tran-dung-don-vi-E5-r4, E5b←minted-gia-so-tran-dung-don-vi-E5b-r4 · chạy lại theo phần đổi: E3 (lệnh trùng một suite chung — suite luôn chạy), E7 (lệnh mang biến shell — không biết lệnh đọc tệp nào)

### Re-pin lần 2 — 2026-12-28, do hàng gia-chua-ro-don-vi đổi mã đọc giá và hai tệp đo của hồ sơ này; E2 nay cho phép đúng 9 dòng bài cũ mà ba commit 49b9350bf, fbf9305d2, 8fb58f358 đã đổi trên main, lệch chữ đã duyệt của E2, chờ chủ kho quyết ở thẻ gia-chua-ro-don-vi
run_id: repin-20261228T074753Z-89883
sha: 3ec4f7037bb98840b864764c3657c181115a6de4 · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E6 · diff chạm vật đo ngoài làn máy: E6 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh), E1b (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh), E1c (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh), E1d (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh), E1e (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh), E1f (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh), E5b (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh), E7 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/gia-so-tran-dung-don-vi/rang/chay.sh)

### Re-pin lần 3 — 2026-12-28, do ghép ZL-5 (PR 463) và trần 150 phút của CI (PR 465) vào hàng gia-chua-ro-don-vi; E2 của gia-so-tran-dung-don-vi cho phép 15 dòng bài cũ theo lời chủ kho 28/12; E7 của gia-chua-ro-don-vi và E6 của gia-so-tran-dung-don-vi chưa có người chấm lại, chỉ so ảnh, ghi ở _acceptance/gia-chua-ro-don-vi/evidence/so-anh-ban-ghep.md
run_id: repin-20261228T144907Z-68483
sha: 1814a2da46620c369b6d13f2c2113e9c0b4e5214 · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E6 · diff chạm vật đo ngoài làn máy: E6 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
