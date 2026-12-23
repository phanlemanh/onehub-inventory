---
schema_version: 2
feature_slug: nap-tep-boi-canh-va-bo-sung
verdict: BLOCKED
failed_evals: ["E11"]
reason: "bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E17: vuot thoi luong khai (long_running) — lenh cho tra __QUA_HAN, chua co dong __EXIT= ; bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E18: vuot thoi luong khai (long_running) — lenh cho tra __QUA_HAN, chua co dong __EXIT= ; bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E8: agent bi skip/chet — khong co ket qua, khong duoc tinh la pass"
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 8c2228f159dc690692ecd7d9ece406fcb04345db
human_signoff:
---

# Evidence Report: nap-tep-boi-canh-va-bo-sung

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | test | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-3 | test | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-5 | test | PASS |
| E7 | AC-6 | test | PASS |
| E8 | AC-8 | test | BLOCKED |
| E9 | AC-7 | test | PASS |
| E10 | AC-9 | test | PASS |
| E11 | AC-10 | script | FAIL |
| E12 | AC-2 | script | PASS |
| E13 | AC-1 | ui-check | PASS |
| E14 | AC-1 | script | PASS |
| E15 | AC-10 | script | PASS |
| E16 | AC-10 | script | PASS |
| E17 | AC-6 | test | BLOCKED |
| E18 | AC-10 | script | BLOCKED |
| E19 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-23T02:05:03Z
  output: |
       Duration  517ms (import 50%, transform 28%, tests 22%)

    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-23T02:05:03Z
  output: |
       Duration  3.89s (tests 39%, transform 26%, import 21%, environment 13%)

    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-23T02:05:03Z
  output: |
       Duration  12.67s (tests 98%, import 2%, transform 1%)

    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-23T02:05:03Z
  output: |
       Duration  9.66s (tests 97%, import 2%, transform 1%)

    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-23T02:05:03Z
  output: |
       Duration  11.13s (tests 91%, transform 4%, import 4%)

    __EXIT=0

- eval: E6
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-23T02:05:03Z
  output: |
       Duration  60.89s (tests 98%, import 1%, transform 1%)

    __EXIT=0

- eval: E7
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-23T02:05:03Z
  output: |
       Duration  455ms (import 39%, transform 32%, tests 28%, worker 1%)

    __EXIT=0

- eval: E8
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  baseline: n-a
  verified_at: 2026-12-23T02:05:03Z
  note: |
    Không có kết quả: tác tử chạy eval bị bỏ qua hoặc chết. Không được tính là đạt. Cần chạy lại.

- eval: E9
  run_id: r4-l9-1-20261223020503
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-23T02:05:03Z
  output: |
       Duration  5.18s (tests 87%, transform 8%, import 5%)

    __EXIT=0

- eval: E10
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-23T02:05:03Z
  output: |
    __EXIT=0

- eval: E11
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E11-r4
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-23T02:05:03Z
  note: |
    Một ca đỏ. Đọc từ nhật ký .acceptance-runs/nap-tep-boi-canh-va-bo-sung/s4-lenh-dai/r4-l11-1-20261223020503.log: lượt 9, tests/db/cach-ly.db.test.ts, «a deleted, two harmless and an unparsable break file are each named». Danh sách dòng bản phá khác đáp án ở dòng pha-thu-dang-xem-vuot: mong «bộ kiểm vẫn xanh trên bản phá», nhận «đỏ nhưng thiếu dòng ghim 'HỎNG dang-xem-khong-vuot-luat: public.agreements_dem'». Nguyên nhân chưa được xác minh.
  output: |
    gop-db: lượt 76: 1 tệp, 8 đạt, 0 bỏ qua, 0 đỏ
    gop-db: lượt 77: 1 tệp, 36 đạt, 0 bỏ qua, 0 đỏ
    gop-db: danh sách 77 tệp; cộng hai lượt 1250 đạt, 0 bỏ qua, 1 đỏ
    gop-db: lượt 9: 1 ca đỏ (tests/db/cach-ly.db.test.ts)

    __EXIT=1

- eval: E12
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E12-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-23T02:05:03Z
  output: |
      3 passed (50.6s)

    __EXIT=0

- eval: E13
  run_id: 20261223020503
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-23T02:05:03Z
  screenshot: evidence/E13-step1.png
  observed: |
    Đã mở cả 5 frame đã lưu bằng Read, đối chiếu với phac/b1-hoi.png, phac/b2.png và khoá "man" trong dap-an.json.

    step1 (boi-canh 1440, nền sáng): khối "Tệp này nói về đâu?" ở bước 1, bốn cột Cần biết / Máy điền / Ví dụ trong tệp / Máy đoán thế nào.
    - Một dòng vàng: Dự án "Khu đô thị Sông Mẫu", "Cần người", nguồn tên tệp, lý do chỉ có chữ viết tắt, hai nút "Đúng" và "Dự án khác".
    - Phân khu "Theo cột Khu": Máy sửa, nguồn chính tệp.
    - Loại hình "Bỏ trống": Giữ nguyên, "Tệp không có".
    - Đơn vị giá "Tỷ đồng": Máy sửa, nguồn chính tệp.
    - "Còn 1 câu" khớp một dòng vàng. Trong khối không chữ đè, không cắt.

    step2 (boi-canh 1024, nền tối): cùng bốn dòng, cùng giá trị và dấu, "Còn 1 câu" nằm dưới phần mô tả. Chữ đọc rõ, xuống dòng gọn, không đè, không cắt trong khối.

    step3 (bo-sung 1440, sáng): khối "Tệp không có, máy bổ sung theo chuẩn" nằm dưới bảng ghép cột, bốn cột Trường / Giá trị / Ô / Lấy từ đâu, chưa câu nào được trả lời.
    - Dự án "Khu đô thị Sông Mẫu", 5 ô trống, Máy sửa, nguồn bối cảnh tệp.
    - Loại hình "Nhà phố", 3 ô trống, Máy sửa, nguồn chính tệp.
    - Dòng vàng: Loại hình "Nhà phố", 1 ô ghi "Biệt thự", Cần người, nút "Giữ của sàn" và "Đổi thành Nhà phố".
    - Dòng vàng: Số tầng "4 · 5", 3 ô trống, Cần người, nút "Lấy" và "Bỏ trống".
    - "Còn 2 câu" khớp hai dòng vàng. Bảng ghép cột ghi "Không còn câu nào", không có dòng vàng. Nút chân trang là "Tiếp (1)".

    step4 (bo-sung 1024, tối): cùng bốn dòng, cùng giá trị, số ô và dấu, "Còn 2 câu". Chữ xuống dòng, không đè, không cắt, đọc rõ. Nút "Tiếp (1)".

    step5 (ho-so 1440, sáng): hồ sơ căn LK01-01 có Dự án "Khu đô thị Sông Mẫu" kèm chữ nhỏ "Máy bổ sung" cạnh giá trị, trên cùng dòng (không phải dòng riêng bên dưới). Phân khu "Khu Bến Thuyền" ghi "Nhập từ tệp". Số tầng là "—", khớp đường chụp áp tệp mà không trả lời câu Số tầng. Phần Loại hình đã cuộn khỏi khung nên không đọc được trong ảnh này. Bảng phía sau có 5 căn thuộc đúng dự án.
  network_observed: n-a (driver)

- eval: E14
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E14-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-23T02:05:03Z
  output: |
    8 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E15
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E15-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-23T02:05:03Z
  output: |
    __EXIT=0

- eval: E16
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E16-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-23T02:05:03Z
  output: |
    bai-cu: 4823 old cases green, 916 written on d9215a671

    __EXIT=0

- eval: E17
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E17-r4
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-23T02:05:03Z
  note: |
    Không chạy xong: vượt thời lượng khai (long_running), lệnh chờ trả __QUA_HAN, chưa có kết quả của eval. Cần chạy lại.
  output: |
    [__EXIT che]143

    __QUA_HAN

- eval: E18
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E18-r4
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-23T02:05:03Z
  note: |
    Không chạy xong: vượt thời lượng khai (long_running), lệnh chờ trả __QUA_HAN, chưa có kết quả của eval. Cần chạy lại.
  output: |
    [__EXIT che]143

    __QUA_HAN

- eval: E19
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E19-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-23T02:05:03Z
  output: |
    every signed-in part is green: 8

    __EXIT=0

bộ test không chạy: eval đỏ E11 — `make check`, `npm run build`, `DATABASE_URL= make e2e` không chạy ở round này.

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả nhánh lẫn baseline):

- E14 — bước chấm khuôn giao diện. Nó xanh cả trên code cũ, nên chỉ có giá trị như một lưới chống hồi quy; người duyệt xác nhận đó là chủ ý.
- E15 — bước chấm sàn thiết kế (mã màu thô). Nó xanh cả trên code cũ, nên cũng chỉ là lưới chống hồi quy; người duyệt xác nhận đó là chủ ý.

Baseline khong do:

- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E8: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E10: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E11: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E12: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E16: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E17: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E18: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E19: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần cho kết quả trộn.

## Iterations

Round 1: E14 đỏ (bước chấm khuôn in hai dòng «lệch:» cho file-context.tsx và supplement.tsx trong nhóm luong-nhieu-buoc); E12, E16, E17 chưa chạy xong vì vượt thời lượng khai. Bộ test không chạy vì eval đỏ E14.

Round 2: E11 đỏ (một ca đỏ ở tests/db/cach-ly-hai-luot.db.test.ts; cộng hai lượt 1226 đạt, 1 đỏ). E12, E14, E16, E17 đạt ở round này. Bộ test không chạy vì eval đỏ E11.

Round 3: E11 đỏ (ba ca đỏ ở tests/db/cach-ly-hai-luot.db.test.ts, tests/db/cach-ly.db.test.ts và tests/db/hoan-tac-lan-nhap-lon.db.test.ts; cộng hai lượt 1227 đạt, 3 đỏ). Các eval khác đạt, E15 mang sang từ round 2. Bộ test không chạy vì eval đỏ E11. Đã hết ba vòng — chuyển người quyết.

Round 4 (chạy theo chữ của chủ kho ở thẻ «Lối ra», ghi trong Notes của hợp đồng): BLOCKED. E11 đỏ (một ca ở tests/db/cach-ly.db.test.ts; cộng hai lượt 1250 đạt, 1 đỏ). E17 và E18 vượt thời lượng khai, E8 không có kết quả. Các eval còn lại đạt, gồm E19 mới. Bộ test không chạy vì eval đỏ E11.
