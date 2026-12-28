---
schema_version: 2
feature_slug: mo-khoa-gui-khong-trung-nut
verdict: BLOCKED
failed_evals: []
reason: "DATABASE_URL= make e2e — vuot thoi luong khai (long_running) — lenh cho tra __QUA_HAN, chua co dong __EXIT="
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: dbd58a3936ee01a5848662806900e781930c9a5a
human_signoff:
---

# Evidence Report: mo-khoa-gui-khong-trung-nut

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-3 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-1 | test | PASS |
| E5 | AC-1 | ui-check | PASS |
| E7 | AC-4 | test | PASS |
| E8 | AC-5 | test | PASS |
| E9 | AC-6 | test | PASS |
| E6 | AC-4 | script | PASS |

Mọi eval đã khai đều chạy xong và đạt. Vòng này BLOCKED vì lệnh suite `DATABASE_URL= make e2e` chưa chạy tới dòng kết thúc, nên chưa có kết quả hồi quy trình duyệt. Đây không phải một eval đỏ.

## Evidence

- eval: E1
  run_id: minted-mo-khoa-gui-khong-trung-nut-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh
  verified_at: 2026-12-28T08:19:58Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E2
  run_id: minted-mo-khoa-gui-khong-trung-nut-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh
  verified_at: 2026-12-28T08:19:58Z
  output: |
    __EXIT=0

- eval: E3
  run_id: minted-mo-khoa-gui-khong-trung-nut-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh
  verified_at: 2026-12-28T08:19:58Z
  output: |
    don-vi: 4 breaks, each red with its own sentence
    __EXIT=0

- eval: E4
  run_id: minted-mo-khoa-gui-khong-trung-nut-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh
  verified_at: 2026-12-28T08:19:58Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E5
  run_id: 20261228081958
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-28T08:19:58Z
  screenshot: evidence/E5-step1.png
  observed: |
    I opened the 12 images with Read, under their original names; E5-step1..12 are byte copies in the same order.
    step1 (320x580 light, lock): conversation «[Tên] An», a grey notice with the three-part reason sentence («Số này vẫn ra đúng người ... không lấy từ cuộc trò chuyện này.»), the «Mở khoá gửi» button below it on the left, and the reply box marked «Chưa gửi được lúc này.».
    step2 (320x580 light, dialog): «Mở khoá gửi» dialog with the call instruction (đuôi 0xx) and the question about căn SA5 12.08; «Chưa chắc» (outline) left and «Đúng là họ nhắn» (solid blue) right, one row, one line each, nothing cut.
    step3 (320x580 dark, lock): same content as step1 on a dark ground; «Mở khoá gửi» below the sentence on the left.
    step4 (320x580 dark, dialog): same as step2 in dark; «Chưa chắc» left, lighter-blue «Đúng là họ nhắn» right and more prominent; whole, one line.
    step5 (360x616 light, lock): notice with the reason sentence; «Mở khoá gửi» under it on the left, about x 24-121, y 416-444.
    step6 (360x616 light, dialog): «Chưa chắc» about x 32-176 and «Đúng là họ nhắn» about x 185-327, both y 389-420; dialog ends near y 437. The old place of «Mở khoá gửi» is now mostly the blank strip at the foot of the dialog, with the lower edge of «Chưa chắc» overlapping its top by a few pixels. «Đúng là họ nhắn» is entirely to the right of it.
    step7 (360x616 dark, lock): as step5 in dark, «Mở khoá gửi» at the same place.
    step8 (360x616 dark, dialog): same geometry as step6; the old place is the blank foot strip and the lower edge of «Chưa chắc», not «Đúng là họ nhắn».
    step9 (360x800 light, lock): messages («Khách xem lúc 4 giờ», «Ừ em»), the notice, «Mở khoá gửi» under the sentence on the left near y 613.
    step10 (360x800 light, dialog): dialog centred; «Chưa chắc» left, blue «Đúng là họ nhắn» right near y 497, one line, nothing cut; the old place (y about 613) is blurred page outside the dialog.
    step11 (360x800 dark, lock): as step9 in dark.
    step12 (360x800 dark, dialog): as step10 in dark; both buttons whole, «Đúng là họ nhắn» right and more prominent.
    Against Expected: the first question holds in all six dialog images, no button text is cut or wrapped, and the old place of «Mở khoá gửi» is not «Đúng là họ nhắn».
  network_observed: n-a (driver)
  output: |
    Note, not a failure: in the «1-khoa» images the second unit chip («S2 03.11 …») is clipped at the right edge of its horizontally scrolling row. It is not a button of the dialog or of the lock notice.
    Frames (folder .../s4-ui/20261228081958/): E5-step1..12.png, copies in this order: 320x580, 360x616, 360x800; within each light then dark; within each 1-khoa then 2-hop. The same 12 images are also there under their original names (<size>-<theme>-<step>.png).

- eval: E7
  run_id: r1-l5-1-20261228081958
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh
  verified_at: 2026-12-28T08:19:58Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E8
  run_id: bm1vlq0au
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh
  verified_at: 2026-12-28T08:19:58Z
  output: |
    khoa-lai: 1 breaks, each red with its own sentence
    __EXIT=0

- eval: E9
  run_id: minted-mo-khoa-gui-khong-trung-nut-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh
  verified_at: 2026-12-28T08:19:58Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E6
  run_id: minted-mo-khoa-gui-khong-trung-nut-E6-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-28T08:19:58Z
  output: |
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-mo-khoa-gui-khong-trung-nut-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-28T08:19:58Z

- cmd: npm run build
  run_id: minted-mo-khoa-gui-khong-trung-nut-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-28T08:19:58Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-mo-khoa-gui-khong-trung-nut-SUITE-DATABASE_URL_make_e2e-r1
  verified_at: 2026-12-28T08:19:58Z
  status: BLOCKED, chưa có mã kết thúc của lệnh
  reason: vuot thoi luong khai (long_running) — lenh cho tra __QUA_HAN, chua co dong __EXIT=
  output: |
    ✓  6727 [1440] › tests/e2e/sua-ca-ho-so.spec.ts:490:3 › field rules on the edit state › T2 · ô rộng bằng cột giá trị (3.6s)
    ✓  6726 [1440] › tests/e2e/them-can-ho-so.spec.ts:62:3 › them-can · đầu hồ sơ có «…» › break: a head narrowed until the name cannot fit is named (4.8s)
    may-phu: dừng lượt trên máy phụ — đóng kết nối, chờ máy phụ dừng cây và hạ lane
    may-phu: dừng lượt trên Mini M6-01 CHƯA xác minh — máy phụ không gửi báo cáo dừng (ssh thoát 255)
    __QUA_HAN

## Known limits

- Các dòng «Giới hạn đã biết» ở mục Notes của contract.md vẫn còn nguyên, trong đó có việc chữ phóng to 200 % làm nút «Đúng là họ nhắn» tràn một phần khỏi hộp ở vài bề rộng.

## Ngoài hợp đồng

- Có 4 mục ngoài hợp đồng chờ người quyết, ghi ở review-findings.md.

## Analyst

Eval không phân biệt (đạt trên cả nhánh lẫn baseline):

- E6 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-s4.mjs" --root .`): quét mã màu viết tay ở tệp giao diện hàng này chạm. Nó đạt cả trên mã cũ nên chỉ là chốt chống hồi quy, không chứng minh hành vi mới.

Baseline khong do:

- bash _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh E1: bo qua baseline: tep _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh E2: bo qua baseline: tep _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh E3: bo qua baseline: tep _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh E4: bo qua baseline: tep _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh E7: bo qua baseline: tep _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh E8: bo qua baseline: tep _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh E9: bo qua baseline: tep _acceptance/mo-khoa-gui-khong-trung-nut/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 49a421c90bd43a592da1b44e874474c75885e365 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lượt.

## Iterations

Round 1: BLOCKED — `DATABASE_URL= make e2e` vượt thời lượng khai trước khi có dòng kết thúc; các eval đã khai đều đạt. Cần chạy lại lệnh suite với thời lượng dài hơn, chưa có gì chỉ ra phải sửa mã.

- Việc dừng lượt trên Mini M6-01 chưa được xác minh. Cần kiểm máy đó không còn cây tiến trình và lane của lượt này trước khi chạy lại.
- Đoạn đuôi output của E1, E2, E4, E7 và E9 không in số ca hay dòng tổng kết nêu trong `expected`; báo cáo này dựa vào mã kết thúc cho các eval đó.
- `verified_at` lấy theo dấu giờ trong run_id của lượt (20261228081958), không phải giờ đo riêng của từng lệnh.

Ghi thêm sau vòng một, do phiên làm hàng này ghi, không phải bên chấm:

- Trên Mini M6-01 không còn tiến trình của lượt bị cắt: kiểm lúc 16:32, chỉ có trình duyệt và máy chủ của E1.
- `DATABASE_URL= make e2e` đã chạy ba lượt, cùng commit, cùng hạn 60 phút. Bộ có 6.776 ca; «tự bỏ qua» là ca viết cho khổ màn khác.
  - Lượt 1, trong vòng, Mini M6-01: bị cắt ở hạn. 3.273 đạt, 3.451 tự bỏ qua, 0 đỏ, 52 chưa có kết quả.
  - Lượt 2, chạy riêng theo luật 48, Mini M6-01: bị cắt ở hạn lúc 17:55:22 ngày 28/12. 3.299 đạt, 3.461 tự bỏ qua, 0 đỏ, 16 chưa có kết quả. Ba trong 16 ca ấy mang dấu ✘ in sau dòng «dừng lượt»: đang chạy dở lúc bị cắt; lượt 3 cả ba đạt.
  - Lượt 3, chạy lại lần thứ hai, máy Studio: xong lúc 19:02:02 ngày 28/12, mã 0, 43,2 phút. 3.312 đạt, 3.464 tự bỏ qua, 0 đỏ, đủ 6.776 ca.
  - Hai lượt đầu không có ca đỏ, chỉ thiếu giờ, nên lượt 3 đổi máy chứ không đổi mã hay hạn. Kết luận của vòng vẫn là BLOCKED tới khi lượt chấm chạy lại.
- Đo thêm cho AC-3 ở 640, 768, 1024, 1280 và 1504 chữ thường, 320 và 360 ở chữ 125 % và 150 %, 1280 ở 150 %. Ở cả mười, «Đúng là họ nhắn» nằm hẳn bên phải chỗ «Đóng» vừa đứng. Từ 640 trở lên, chữ thường, nút đóng rộng từ 58 thành 94 điểm khi «Đóng» thành «Chưa chắc», nên vế «ở cỡ chữ thường nó giữ cả bề rộng» của AC-3 không đúng ở đó. Chủ kho quyết lúc 18:08 ngày 28/12: thêm chữ «trên điện thoại» vào vế ấy, không sửa mã.
- Ca gieo số giả ở `hop-thu.spec.ts`: ở cả bốn khổ, phép đọc cũ không thấy số, phép đọc trọn khung tin thì thấy.
