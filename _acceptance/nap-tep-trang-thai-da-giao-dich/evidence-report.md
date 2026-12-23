---
schema_version: 2
feature_slug: nap-tep-trang-thai-da-giao-dich
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: c24a67a69c4453117272a3ee515eb69388903dae
human_signoff:
---

# Evidence Report: nap-tep-trang-thai-da-giao-dich

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

`verified_at` trong báo cáo này là mốc đóng dấu chung của vòng 2 (theo mã chạy của lượt nhìn giao diện), không phải giờ riêng của từng lệnh.

Mọi eval máy của vòng này đều đạt. `review-findings.md` còn một finding trong hợp đồng (AC-3, mức vừa) và các mục ngoài hợp đồng chờ người quyết ở Cổng Bằng chứng.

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
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T04:00:57Z
  output: |
    Duration  3.35s (import 36%, transform 27%, tests 22%, environment 15%)

    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T04:00:57Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T04:00:57Z
  output: |
    Duration  2.12s (import 38%, transform 22%, environment 22%, tests 18%)

    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T04:00:57Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T04:00:57Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E6
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T04:00:57Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E7
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T04:00:57Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E8
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T04:00:57Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E9
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T04:00:57Z
  output: |
    1 off (unknown-value)

    __EXIT=0

- eval: E10
  run_id: 20261223040057
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-23T04:00:57Z
  screenshot: evidence/E10-step1.png
  observed: |
    Đã mở cả 16 ảnh bằng Read.
    step1-4 (nhom-da-ban, 1024/1440, sáng/tối): hộp «Đã bán» ở cột Trạng thái · 2 ô, câu "Căn mới nạp chưa đặt được trạng thái này. Chọn trạng thái khác; chưa chọn thì căn ở «Chưa đủ để rao»." đọc trọn (1024 xuống hai dòng, 1440 một dòng). Nút: Chưa đủ để rao, Đang bán, Tạm ngừng, Ngừng hẳn, Giữ chữ gốc. Hộp «Đã cọc» · 1 ô với câu "Máy chưa biết chữ này...". Dòng đếm "1 ô ghi đã cọc — giữ nguyên chữ, không thành đề xuất." Không chữ nào bị cắt.
    step5-8 (ly-do): nút «Ngừng hẳn» đang chọn có dấu tích và nền màu, nên phân biệt không chỉ bằng màu, cả sáng lẫn tối. Hộp lý do «Đã bán» · 2 ô, câu "Cần lý do ngừng. Chưa chọn thì căn ở «Chưa đủ để rao».", ba nút Chủ bán nơi khác, Chủ đổi ý, Mất liên lạc (chưa nút nào chọn sẵn), rồi Chưa đủ để rao, Đang bán, Tạm ngừng, và "Trả lời từng dòng" đang đóng. Ở 1024 nút Tạm ngừng xuống hàng, không bị cắt.
    step9-12 (ly-do-da-chon): «Chủ bán nơi khác» có dấu tích và nền màu; "Trả lời từng dòng" đang mở, có Dòng 1 và Dòng 2 «Đã bán» · 1 ô, mỗi dòng ghi Chủ bán nơi khác và ô "Ngừng hẳn". Hộp lý do đọc trọn. Phần dưới màn (hộp «Đã cọc» hoặc đoạn ô tách) nằm ngoài khung nhìn do cuộn trang, không thuộc hộp được chấm. Ở step9-10 nút «Đang bán» có nền hơi đậm (có vẻ là hiệu ứng rê chuột), không có dấu tích.
    step13-14 (lich-su-co-chu 390): hồ sơ C1-1306, nhãn Ngừng hẳn, mục LỊCH SỬ có "Tạo lần chào", "Trạng thái gốc: «Đã bán»", "Bạn · 11:02 23/12/2026", đọc trọn ở cả sáng và tối.
    step15-16 (1440): cùng dòng lịch sử trong ngăn hồ sơ bên phải Bảng hàng, đọc trọn.
    Ghi chú ngoài tiêu chí: sau khi bấm Ngừng hẳn, màn có hai hộp cùng tiêu đề «Đã bán» ở cột Trạng thái · 2 ô (hộp trạng thái và hộp lý do). Huy hiệu N của Next dev đè góc nút "Ghi cuộc gọi"; đó là của máy chủ dev.
  network_observed: n-a (driver)
  output: |
    Assertion 2: lệnh chụp đỏ khi thiếu ảnh. Thay npx bằng stub không chụp gì thì script dừng với lỗi và in "missing frames:" đủ 16 tên. PASS. Phép thử này là trường hợp thiếu cả 16; vòng kiểm trong script xét từng tệp.
    Assertion 3-6 (câu «Đã bán» và hộp lý do đọc trọn; nút đang chọn có dấu tích; số ô cạnh chữ; dòng gốc đọc trọn ở 390): PASS, xem observed.
    Frame đã lưu trong .acceptance-runs/nap-tep-trang-thai-da-giao-dich/s4-ui/20261223040057/: E10-step1..4.png = nhom-da-ban (1024 sáng, 1024 tối, 1440 sáng, 1440 tối); E10-step5..8.png = ly-do (cùng thứ tự); E10-step9..12.png = ly-do-da-chon (cùng thứ tự); E10-step13..16.png = lich-su-co-chu (390 sáng, 390 tối, 1440 sáng, 1440 tối). Nhật ký: E10-anh-run.log.

- eval: E11
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E11-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-23T04:00:57Z
  output: |
    3 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E12
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E12-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-23T04:00:57Z
  output: |
    __EXIT=0

- eval: E13
  run_id: minted-nap-tep-trang-thai-da-giao-dich-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh
  verified_at: 2026-12-23T04:00:57Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-trang-thai-da-giao-dich-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-23T04:00:57Z

- cmd: npm run build
  run_id: minted-nap-tep-trang-thai-da-giao-dich-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-23T04:00:57Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-trang-thai-da-giao-dich-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-23T04:00:57Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả nhánh lẫn baseline):

- E11 — bước chấm khuôn thiết kế; chứng minh không lệch khuôn, không chứng minh tính năng.
- E12 — bước chấm sàn thiết kế (hex thô); cùng tính chất.

Baseline khong do:

- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base baa0d969cbf107b366dd950fa0fd43346797d499 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base baa0d969cbf107b366dd950fa0fd43346797d499 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base baa0d969cbf107b366dd950fa0fd43346797d499 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base baa0d969cbf107b366dd950fa0fd43346797d499 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base baa0d969cbf107b366dd950fa0fd43346797d499 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base baa0d969cbf107b366dd950fa0fd43346797d499 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base baa0d969cbf107b366dd950fa0fd43346797d499 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E8: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base baa0d969cbf107b366dd950fa0fd43346797d499 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base baa0d969cbf107b366dd950fa0fd43346797d499 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh E13: bo qua baseline: tep _acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh co o cay dang kiem nhung chua co o merge-base baa0d969cbf107b366dd950fa0fd43346797d499 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform (vòng này không eval nào chạy nhiều lần).

## Iterations

Round 1: E10 failed — nút đang chọn chỉ phân biệt với nút chưa chọn bằng màu nền và viền. Returned to implementation.
Round 2: không eval nào trượt; E10 thấy nút đang chọn đã có dấu tích. Một finding trong hợp đồng (AC-3) và các mục ngoài hợp đồng ghi ở review-findings.md, chờ người quyết.
