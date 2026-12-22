---
schema_version: 2
feature_slug: nap-tep-boi-canh-va-bo-sung
verdict: REJECT
failed_evals: ["E11"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d4e4431b1f9f7517f8a3fefd5225a7ecbbcfc6cd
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
| E8 | AC-8 | test | PASS |
| E9 | AC-7 | test | PASS |
| E10 | AC-9 | test | PASS |
| E11 | AC-10 | script | FAIL |
| E12 | AC-2 | script | PASS |
| E13 | AC-1 | ui-check | PASS |
| E14 | AC-1 | script | PASS |
| E15 | AC-10 | script | PASS (mang từ vòng 2) |
| E16 | AC-10 | script | PASS |
| E17 | AC-6 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T17:53:32Z
  output: |
       Duration  634ms (transform 43%, import 40%, tests 16%)

    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T17:53:32Z
  output: |
       Duration  3.44s (tests 51%, import 18%, environment 17%, transform 14%)

    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T17:53:32Z
  output: |
       Duration  15.17s (tests 96%, transform 3%, import 2%)

    __EXIT=0

- eval: E4
  run_id: r3-l4-1-20261222175332
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T17:53:32Z
  output: |
       Duration  9.57s (tests 97%, import 2%, transform 1%)

    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T17:53:32Z
  output: |
    __EXIT=0 (dong cuoi lan cho xong). Tom tat dau ra cuoi: Test Files 1 passed (1); Tests 1 passed | 56 skipped (57); Start at 00:54:07; Duration 5.84s. Cac test AC-4 "a group row makes no unit..." passed (2003ms); phan lon AC-5/AC-6/AC-7/AC-8/AC-10 o trang thai skipped (↓). Nhat ky day du: /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/nt-g-thap-tang-b40186/.acceptance-runs/nap-tep-boi-canh-va-bo-sung/s4-lenh-dai/r3-l5-1-20261222175332.log

- eval: E6
  run_id: bw39mkxzc
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T17:53:32Z
  output: |
       Duration  28.55s (tests 99%, import 1%)

    __EXIT=0

- eval: E7
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T17:53:32Z
  output: |
       Duration  321ms (import 50%, transform 34%, tests 15%, worker 1%)

    __EXIT=0

- eval: E8
  run_id: r3-l8-1-20261222175332
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T17:53:32Z
  output: |
       Duration  3.98s (tests 94%, import 5%, transform 2%)

    __EXIT=0

- eval: E9
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T17:53:32Z
  output: |
       Duration  4.89s (tests 94%, import 4%, transform 2%)

    __EXIT=0

- eval: E10
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T17:53:32Z
  output: |
    __EXIT=0

- eval: E11
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E11-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T17:53:32Z
  note: |
    Lệnh `bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E11` đỏ ba ca. Đọc từ nhật ký .acceptance-runs/nap-tep-boi-canh-va-bo-sung/s4-lenh-dai/r3-l11-1-20261222175332.log:
    - lượt 8, tests/db/cach-ly-hai-luot.db.test.ts, «two untagged runs on one lane at the same time both pass»: danh sách mong rỗng có một phần tử (ca chạy 311156ms).
    - lượt 9, tests/db/cach-ly.db.test.ts, «control: an unchanged copy passes with 80 cases»: quá hạn 300000ms.
    - lượt 34, tests/db/hoan-tac-lan-nhap-lon.db.test.ts, «undoes 400, 800 and 1,600 pending units within the limits of Hỏi-1»: «ratio 6.83 over 6».
    Nguyên nhân chưa được xác minh. Ca ở lượt 34 đo thời gian hoàn tác, và commit 2d6227808 của vòng này có sửa đường hoàn tác, nên chưa thể coi là nhiễu do tải.
  output: |
    gop-db: lượt 77: 1 tệp, 36 đạt, 0 bỏ qua, 0 đỏ
    gop-db: danh sách 77 tệp; cộng hai lượt 1227 đạt, 0 bỏ qua, 3 đỏ
    gop-db: lượt 8: 1 ca đỏ (tests/db/cach-ly-hai-luot.db.test.ts)
    gop-db: lượt 9: 1 ca đỏ (tests/db/cach-ly.db.test.ts)
    gop-db: lượt 34: 1 ca đỏ (tests/db/hoan-tac-lan-nhap-lon.db.test.ts)

    __EXIT=1

- eval: E12
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T17:53:32Z
  output: |
      3 passed (42.2s)

    __EXIT=0

- eval: E13
  run_id: 20261222175332
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-22T17:53:32Z
  screenshot: evidence/E13-step1.png
  observed: |
    Đã mở cả 5 frame bằng Read và đối chiếu với phac/b1-hoi.png, b2.png (xem thêm b1-trong.png, b4.png) và khoá man trong dap-an.json.

    step1 (boi-canh 1440, nền sáng): khối «Tệp này nói về đâu?» ở bước 1, bốn cột Cần biết / Máy điền / Ví dụ trong tệp / Máy đoán thế nào.
    - Một dòng vàng, Dự án «Khu đô thị Sông Mẫu»: «Cần người», nguồn tên tệp, lý do chỉ có chữ viết tắt, hai nút «Đúng» và «Dự án khác».
    - Phân khu «Theo cột Khu»: Máy sửa, nguồn chính tệp.
    - Loại hình «Bỏ trống»: Giữ nguyên, «Tệp không có».
    - Đơn vị giá «Tỷ đồng»: Máy sửa, nguồn chính tệp.
    - «Còn 1 câu» khớp một dòng vàng. Có câu về 1 dòng tiêu đề nhóm.

    step2 (boi-canh 1024, nền tối): cùng bốn dòng, cùng giá trị và dấu, «Còn 1 câu» (xuống dòng dưới phần mô tả). Chữ đọc rõ, không đè nhau, không cắt chữ trong khối.

    step3 (bo-sung 1440, sáng): khối «Tệp không có, máy bổ sung theo chuẩn» nằm dưới bảng ghép cột, bốn cột Trường / Giá trị / Ô / Lấy từ đâu, chưa câu nào được trả lời.
    - Dự án «Khu đô thị Sông Mẫu», 5 ô trống, Máy sửa, nguồn bối cảnh tệp.
    - Loại hình «Nhà phố», 3 ô trống, Máy sửa, nguồn chính tệp.
    - Dòng vàng: Loại hình «Nhà phố», 1 ô ghi «Biệt thự», Cần người, nút «Giữ của sàn» và «Đổi thành Nhà phố».
    - Dòng vàng: Số tầng «4 · 5», 3 ô trống, Cần người, nút «Lấy» và «Bỏ trống».
    - «Còn 2 câu» khớp hai dòng vàng. Bảng ghép cột ghi «Không còn câu nào» và không có dòng vàng.

    step4 (bo-sung 1024, tối): cùng bốn dòng, cùng số ô và giá trị, «Còn 2 câu». Chữ xuống dòng, không đè, không cắt, đọc rõ.

    step5 (ho-so 1440, sáng): hồ sơ căn LK01-01 có Dự án «Khu đô thị Sông Mẫu» kèm chữ nhỏ «Máy bổ sung», đặt cạnh giá trị trên cùng dòng. Phân khu «Khu Bến Thuyền» ghi «Nhập từ tệp». Số tầng «—», đúng với đường chụp áp tệp mà không trả lời câu Số tầng. Bảng phía sau có 5 căn đúng dự án.

    Giá trị, dấu và số ô khớp dap-an.json: boi_canh 4/4, con_cau_1 = 1, bo_sung 4/4, con_cau_2 = 2.

    Ghi nhận, không tính là trượt:
    (a) Dòng Loại hình «Giữ nguyên · Tệp không có» không ghi «nguồn:», đúng như bản phác b1-trong cho dòng không có bằng chứng.
    (b) Nút chân trang ở bước 2 là «Tiếp (1)» trong khi khối bổ sung còn 2 câu. Bản phác b2 ghi «Tiếp (2)» bằng số câu. Theo mã, số này là marked.questions, không phải số dòng vàng. Expected chỉ đo «Còn N câu».
    (c) Lưới «Đọc từ tệp» ở bước 1 cắt chữ hai ô cột A («BẢNG HÀNG THÁ…», «DÃY MẪU 1 · NHÀ …») và ở 1024 phải cuộn ngang. Lưới này nằm ngoài hai khối được chấm.
    (d) Bản phác b2 có thêm các dòng Phân khu và Hướng. Màn thật không có; bốn dòng hiện ra khớp dap-an.
  network_observed: n-a (driver)

- eval: E14
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E14-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-22T17:53:32Z
  output: |
    5 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E15
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E15-r2
  exit_code: 0
  verifier: config:executors.design.floor
  verified_at: 2026-12-22T14:22:29Z
  carried_from_round: 2
  note: carry-forward tu round 2 — delta khong cham paths cua eval
  output: |
    __EXIT=0

- eval: E16
  run_id: r3-l14-1-20261222175332
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T17:53:32Z
  output: |
    bai-cu: 4819 old cases green, 913 written on 548172936

    __EXIT=0

- eval: E17
  run_id: r3-l15-1-20261222175332
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T17:53:32Z
  output: |
       Duration  21.10s (tests 99%, import 1%)

    __EXIT=0

bộ test không chạy: eval đỏ E11 — `make check`, `npm run build`, `DATABASE_URL= make e2e` không chạy ở round này.

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả nhánh lẫn baseline):

- E14 — bước chấm khuôn giao diện. Nó xanh cả trên code cũ, nên chỉ có giá trị như một lưới chống hồi quy; người duyệt xác nhận đó là chủ ý.

E15 mang sang từ round 2, round này không chạy lại.

Baseline khong do:

- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E8: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E10: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E11: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E12: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E16: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E17: bo qua baseline: tep _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 548172936bafcc2ffacf6973ffb4478336b73a3f — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần cho kết quả trộn.

## Iterations

Round 1: E14 đỏ (bước chấm khuôn in hai dòng «lệch:» cho file-context.tsx và supplement.tsx trong nhóm luong-nhieu-buoc); E12, E16, E17 chưa chạy xong vì vượt thời lượng khai. Bộ test không chạy vì eval đỏ E14.

Round 2: E11 đỏ (một ca đỏ ở tests/db/cach-ly-hai-luot.db.test.ts; cộng hai lượt 1226 đạt, 1 đỏ). E12, E14, E16, E17 đạt ở round này. Bộ test không chạy vì eval đỏ E11.

Round 3: E11 đỏ (ba ca đỏ ở tests/db/cach-ly-hai-luot.db.test.ts, tests/db/cach-ly.db.test.ts và tests/db/hoan-tac-lan-nhap-lon.db.test.ts; cộng hai lượt 1227 đạt, 3 đỏ). Các eval khác đạt, E15 mang sang từ round 2. Bộ test không chạy vì eval đỏ E11. Đã hết ba vòng — chuyển người quyết.
