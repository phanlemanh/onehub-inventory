---
schema_version: 2
feature_slug: nap-tep-trang-thai-da-giao-dich
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b20942f56fc33a3d8cd15fd80fa37b6674d27d35
human_signoff:
---

# Evidence Report: nap-tep-trang-thai-da-giao-dich

Vòng 4: mọi eval máy và ba lệnh suite đều đạt. `review-findings.md` không có finding trong hợp đồng ở vòng này. Các mục ngoài hợp đồng do người quyết ở Cổng 2, trong đó có một lỗi mức high về ghi chú của căn khi từ điển của sàn đã có câu «Đã cọc».

`verified_at` trong báo cáo này là mốc đóng dấu chung của vòng 4 (theo mã chạy `20261223213609`), không phải giờ riêng của từng lệnh.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | test | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-3 | test | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-5 | test | PASS |
| E7 | AC-6 | script | PASS |
| E8 | AC-3 | script | PASS |
| E9 | AC-1 | script | PASS |
| E10 | AC-2 | ui-check | PASS |
| E11 | AC-6 | script | PASS |
| E12 | AC-6 | script | PASS |
| E13 | AC-7 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T21:36:09Z
  output: |
    Duration  3.27s (import 36%, transform 31%, environment 17%, tests 16%)

    __EXIT=0

- eval: E2
  run_id: r4-l2-1-20261223213609
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T21:36:09Z
  output: |
    Duration  6.74s (tests 85%, import 9%, transform 5%)

    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T21:36:09Z
  output: |
    Duration  2.35s (tests 37%, import 31%, transform 20%, environment 12%)

    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T21:36:09Z
  output: |
    Duration  11.19s (tests 93%, import 5%, transform 2%)

    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T21:36:09Z
  output: |
    Duration  10.14s (tests 93%, import 5%, transform 2%)

    __EXIT=0

- eval: E6
  run_id: bs4cg379o
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T21:36:09Z
  output: |
    Duration  31.51s (tests 98%, import 2%, transform 1%)

    __EXIT=0

- eval: E7
  run_id: r4-l7-1-20261223213609
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T21:36:09Z
  output: |
      49 passed (4.7m)

    __EXIT=0

- eval: E8
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T21:36:09Z
  output: |
      1 passed (20.0s)

    __EXIT=0

- eval: E9
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T21:36:09Z
  output: |
    1 off (unknown-value)

    __EXIT=0

- eval: E10
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-23T21:36:09Z
  screenshot: evidence/E10-step1.png
  observed: |
    Đã mở bằng Read cả 16 frame (chụp lại 04:37-04:38 ngày 24/12, commit b20942f56).
    step1 (nhom-da-ban 1024 sáng): hộp «Đã bán» ở cột Trạng thái · 2 ô, câu «Căn mới nạp chưa đặt được trạng thái này. Chọn trạng thái khác; chưa chọn thì căn ở «Chưa đủ để rao».» xuống 2 dòng, đọc trọn; hộp «Đã cọc» · 1 ô với câu riêng; chưa nút nào được chọn; nút Tiếp (2).
    step2 (1024 tối): cùng nội dung, chữ và nút đọc rõ trên nền tối.
    step3 (1440 sáng): cùng nội dung, mỗi câu một dòng, không cắt.
    step4 (1440 tối): như step3 trên nền tối.
    step5 (ly-do 1024 sáng): «Ngừng hẳn» có dấu tích và nền xanh nhạt; hộp lý do «Đã bán» · 2 ô, câu «Cần lý do ngừng...», đủ 3 nút lý do (Chủ bán nơi khác, Chủ đổi ý, Mất liên lạc) cùng 3 nút trạng thái (Tạm ngừng xuống hàng 2), «Trả lời từng dòng» đang đóng; không cắt; Tiếp (3).
    step6 (ly-do 1024 tối): như step5, «Ngừng hẳn» có dấu tích và nền xanh đậm.
    step7 (ly-do 1440 sáng): hộp lý do đủ 6 nút trên một hàng, đọc trọn.
    step8 (ly-do 1440 tối): như step7.
    step9 (ly-do-da-chon 1024 sáng): «Chủ bán nơi khác» có dấu tích và nền chọn; phần từng dòng đang mở với Dòng 1 và Dòng 2 (mỗi dòng 1 ô, ghi Chủ bán nơi khác, ô chọn Ngừng hẳn); hộp lý do nằm trọn trong khung nhìn, phần còn lại của trang cuộn tiếp bên dưới.
    step10 (1024 tối): như step9, dấu tích thấy rõ.
    step11 (1440 sáng): như step9, hộp lý do trọn.
    step12 (1440 tối): như step11.
    step13 (lich-su 390 sáng): hồ sơ C1-1306, nhãn Ngừng hẳn, LỊCH SỬ «Tạo lần chào / Trạng thái gốc: «Đã bán» / Bạn · 04:37 24/12/2026», đọc trọn trên một dòng, không bị thanh «Ghi cuộc gọi» che.
    step14 (390 tối): như step13.
    step15 (lich-su 1440 sáng): Bảng hàng và hồ sơ C1-1306 bên phải, dòng «Trạng thái gốc: «Đã bán»» đọc trọn.
    step16 (1440 tối): như step15.
    Nút tròn «N» góc dưới là nút của Next dev; nó đè một phần mép thanh «Ghi cuộc gọi», không đè nội dung nào trong Expected.
  network_observed: n-a (driver)
  output: |
    ASSERT 6: số ô cạnh chữ («· 2 ô», «· 1 ô») -> PASS.
    ASSERT 7: dòng chữ gốc trong lịch sử đọc trọn ở 390 -> PASS (step13-14).
    FRAME (thư mục /Users/manh-macmini/dev/worktrees.noindex/nt-s-tren-main/.acceptance-runs/nap-tep-trang-thai-da-giao-dich/s4-ui/20261223213609): step1-4 = nhom-da-ban 1024 sáng/tối, 1440 sáng/tối; step5-8 = ly-do cùng thứ tự; step9-12 = ly-do-da-chon cùng thứ tự; step13-16 = lich-su-co-chu 390 sáng/tối, 1440 sáng/tối.

- eval: E11
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E11-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-23T21:36:09Z
  output: |
    47 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E12
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E12-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-23T21:36:09Z
  output: |
    __EXIT=0

- eval: E13
  run_id: r4-l12-1-20261223213609
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T21:36:09Z
  output: |
    Duration  4.84s (tests 85%, import 10%, transform 4%)

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-trang-thai-da-giao-dich-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-23T21:36:09Z

- cmd: npm run build
  run_id: minted-nap-tep-trang-thai-da-giao-dich-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-23T21:36:09Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-trang-thai-da-giao-dich-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-23T21:36:09Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả nhánh lẫn baseline):

- E11 — bước chấm khuôn thiết kế; chứng minh không lệch khuôn, không chứng minh tính năng. Giữ làm rào chống hồi quy.
- E12 — bước chấm sàn thiết kế (hex thô); cùng tính chất.

Baseline khong do:

- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3fa3fce5c4e15507b5233c859fff2b5b08a6276c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3fa3fce5c4e15507b5233c859fff2b5b08a6276c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3fa3fce5c4e15507b5233c859fff2b5b08a6276c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3fa3fce5c4e15507b5233c859fff2b5b08a6276c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3fa3fce5c4e15507b5233c859fff2b5b08a6276c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3fa3fce5c4e15507b5233c859fff2b5b08a6276c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3fa3fce5c4e15507b5233c859fff2b5b08a6276c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E8: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3fa3fce5c4e15507b5233c859fff2b5b08a6276c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3fa3fce5c4e15507b5233c859fff2b5b08a6276c — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E13: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 3fa3fce5c4e15507b5233c859fff2b5b08a6276c — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform (vòng này không eval nào chạy nhiều lần).

## Iterations

Round 1: E10 failed — nút đang chọn chỉ phân biệt với nút chưa chọn bằng màu nền và viền. Returned to implementation.
Round 2: không eval nào trượt; E10 thấy nút đang chọn đã có dấu tích. Verdict chờ người quyết, còn một finding trong hợp đồng (AC-3) và các mục ngoài hợp đồng.
Round 3: E7 failed — ca chụp ảnh ở `tests/e2e-db/nap-tep-boi-canh.spec.ts:310` bị bỏ qua ở mọi khổ và không có tên trong danh sách miễn trừ `PICTURES` của `rang/chay.sh`. Đã hết trần ba vòng: đưa lên người quyết.
Round 4: không eval nào trượt. Vòng này vượt trần ba vòng theo quyết định của chủ kho ở sổ quyết định (`d-20261223T141218Z-46`, lối 2: sửa rồi chấm thêm một lượt).
