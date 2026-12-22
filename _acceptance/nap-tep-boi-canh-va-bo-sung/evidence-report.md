---
schema_version: 2
feature_slug: nap-tep-boi-canh-va-bo-sung
verdict: REJECT
failed_evals: ["E11"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 158ee6355957d88c936111bf388c648631dc84ad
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
| E15 | AC-10 | script | PASS |
| E16 | AC-10 | script | PASS |
| E17 | AC-6 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T14:22:29Z
  output: |
       Duration  708ms (import 58%, transform 24%, tests 18%)

    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T14:22:29Z
  output: |
       Duration  3.90s (tests 42%, import 25%, transform 18%, environment 14%)

    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T14:22:29Z
  output: |
       Duration  20.54s (tests 98%, import 1%, transform 1%)

    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T14:22:29Z
  output: |
       Duration  13.03s (tests 97%, import 2%, transform 1%)

    __EXIT=0

- eval: E5
  run_id: bngt1hovx
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T14:22:29Z
  output: |
       Duration  8.19s (tests 96%, import 2%, transform 1%)

    __EXIT=0

- eval: E6
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T14:22:29Z
  output: |
       Duration  19.02s (tests 98%, import 1%, transform 1%)

    __EXIT=0

- eval: E7
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T14:22:29Z
  output: |
       Duration  237ms (import 58%, transform 24%, tests 17%, worker 1%)

    __EXIT=0

- eval: E8
  run_id: r2-l8-1-20261222142229
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T14:22:29Z
  output: |
       Duration  4.18s (tests 92%, import 5%, transform 3%)

    __EXIT=0

- eval: E9
  run_id: r2-l9-1-20261222142229
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T14:22:29Z
  output: |
       Duration  4.47s (tests 92%, import 5%, transform 3%)

    __EXIT=0

- eval: E10
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T14:22:29Z
  output: |
    __EXIT=0

- eval: E11
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E11-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T14:22:29Z
  note: lệnh `bash _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh E11` đỏ — một ca đỏ ở lượt 8 (tests/db/cach-ly-hai-luot.db.test.ts). Phần đuôi log được giữ không cho biết tên ca hay nguyên nhân.
  output: |
    gop-db: lượt 75: 1 tệp, 2 đạt, 0 bỏ qua, 0 đỏ
    gop-db: lượt 76: 1 tệp, 8 đạt, 0 bỏ qua, 0 đỏ
    gop-db: lượt 77: 1 tệp, 36 đạt, 0 bỏ qua, 0 đỏ
    gop-db: danh sách 77 tệp; cộng hai lượt 1226 đạt, 0 bỏ qua, 1 đỏ
    gop-db: lượt 8: 1 ca đỏ (tests/db/cach-ly-hai-luot.db.test.ts)

    __EXIT=1

- eval: E12
  run_id: bkono12ni
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T14:22:29Z
  output: |
      3 passed (41.6s)

    __EXIT=0

- eval: E13
  run_id: 20261222142229
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-22T14:22:29Z
  screenshot: evidence/E13-step1.png
  observed: |
    E13-step1 (boi-canh 1440, nền sáng): khối «Tệp này nói về đâu?» có 4 cột (Cần biết, Máy điền, Ví dụ trong tệp, Máy đoán thế nào), «Còn 1 câu» và đúng 1 dòng vàng. Dòng vàng là Dự án = Khu đô thị Sông Mẫu, «Cần người», nguồn: tên tệp, hai nút «Đúng» và «Dự án khác». Phân khu = Theo cột Khu, «Máy sửa», nguồn: chính tệp. Loại hình = Bỏ trống, «Giữ nguyên», ghi «Tệp không có», không có nhãn «nguồn:» (phác b2 dòng «Giữ nguyên» cũng vậy). Đơn vị giá = Tỷ đồng, «Máy sửa», nguồn: chính tệp. Bốn giá trị và dấu khớp dap-an. Trong khối không chữ đè, không ô cắt chữ. Lưới «Đọc từ tệp» bên dưới (ngoài hai khối) rút gọn «BẢNG HÀNG THÁ...» và «DÃY MẪU 1 · NHÀ ...» bằng dấu ba chấm.

    E13-step2 (boi-canh 1024, nền tối): cùng khối, cùng giá trị và dấu, 1 dòng vàng, «Còn 1 câu» xuống dòng dưới phần mô tả. Chữ đọc rõ, không đè, ô trong khối xuống dòng đầy đủ. Lưới đọc tệp bên dưới cuộn ngang (chỉ thấy cột A, B, C) và rút gọn hai dòng tiêu đề bằng dấu ba chấm.

    E13-step3 (bo-sung 1440, sáng): dưới bảng ghép cột («Không còn câu nào») có khối «Tệp không có, máy bổ sung theo chuẩn», 4 cột (Trường, Giá trị, Ô, Lấy từ đâu), «Còn 2 câu» và đúng 2 dòng vàng. Dự án Sông Mẫu, 5 ô trống, «Máy sửa», nguồn bối cảnh tệp. Nhà phố, 3 ô trống, «Máy sửa», nguồn chính tệp. Loại hình Nhà phố, 1 ô ghi «Biệt thự», «Cần người», hai nút «Giữ của sàn» và «Đổi thành Nhà phố». Số tầng 4 · 5, 3 ô trống, «Cần người», hai nút «Lấy» và «Bỏ trống». Giá trị, số ô và dấu khớp dap-an (con_cau_2 = 2). Chưa câu nào được trả lời. Không chữ đè, không cắt chữ. Lưu ý: nút cuối ghi «Tiếp (1)» trong khi khối ghi «Còn 2 câu».

    E13-step4 (bo-sung 1024, tối): cùng nội dung như step3, 2 dòng vàng, «Còn 2 câu». Chữ xuống dòng đầy đủ, nút «Đổi thành Nhà phố» xuống hàng riêng, không đè, không cắt, chữ đọc rõ. Cũng có «Tiếp (1)».

    E13-step5 (ho-so 1440, sáng): ngăn hồ sơ căn LK01-01 mở trên Bảng hàng. Dòng Dự án ghi «Khu đô thị Sông Mẫu» kèm «Máy bổ sung», dòng Phân khu ghi «Khu Bến Thuyền» kèm «Nhập từ tệp». Chữ phụ nằm ngay bên phải giá trị, cùng hàng, không phải một hàng bên dưới. Tôi đọc «dưới dự án» là nguồn gắn với trường Dự án. Số tầng là «—», đúng với đường chụp ảnh vì câu số tầng chưa được «Lấy». Loại hình nằm ngoài khung nhìn. Cột Phân khu của lưới nền bị ngăn hồ sơ che.

    So với phác b1-hoi và b2: cùng dạng (4 cột, dòng vàng hai nút, dấu màu và nguồn). Lời giải thích khác phác, và nút của phác ghi «Để trống» còn ảnh ghi «Bỏ trống». Phác b2 ghi «Tiếp (2)» khớp số câu, ảnh thật ghi «Tiếp (1)».
  network_observed: n-a (driver)
  note: ghi nhận ngoài expected, để người duyệt cân nhắc — nút «Tiếp (1)» ở bước 2 không bằng «Còn 2 câu». Trong mã, số này là marked.questions.length (import-wizard.tsx:366 và 808), đếm một danh sách khác với dòng vàng của khối bổ sung; chưa xác minh câu nào đang được đếm. Ảnh được đọc từ bản đã lưu trong evidence/ (E13-step1.png đến E13-step5.png), không chụp lại và không bật dev server.

- eval: E14
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E14-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-22T14:22:29Z
  output: |
    5 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E15
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E15-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-22T14:22:29Z
  output: |
    __EXIT=0

- eval: E16
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E16-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T14:22:29Z
  output: |
    bai-cu: 4819 old cases green, 913 written on 6d751a4f5

    __EXIT=0

- eval: E17
  run_id: minted-nap-tep-boi-canh-va-bo-sung-E17-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-boi-canh-va-bo-sung/rang/chay.sh
  verified_at: 2026-12-22T14:22:29Z
  output: |
       Duration  20.48s (tests 99%, import 1%)

    __EXIT=0

bộ test không chạy: eval đỏ E11 — `make check`, `npm run build`, `DATABASE_URL= make e2e` không chạy ở round này.

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Eval không phân biệt (xanh trên cả nhánh lẫn baseline):

- E15 — bước chấm sàn thiết kế (không mã màu thô). Nó xanh cả khi chưa có tính năng, nên chỉ có giá trị như một lưới chống hồi quy; người duyệt xác nhận đó là chủ ý.

## Variance

none — không eval nào chạy nhiều lần cho kết quả trộn.

## Iterations

Round 1: E14 đỏ (bước chấm khuôn in hai dòng «lệch:» cho file-context.tsx và supplement.tsx trong nhóm luong-nhieu-buoc); E12, E16, E17 chưa chạy xong vì vượt thời lượng khai. Bộ test không chạy vì eval đỏ E14.

Round 2: E11 đỏ (một ca đỏ ở tests/db/cach-ly-hai-luot.db.test.ts; cộng hai lượt 1226 đạt, 1 đỏ). E12, E14, E16, E17 đạt ở round này. Bộ test không chạy vì eval đỏ E11.
