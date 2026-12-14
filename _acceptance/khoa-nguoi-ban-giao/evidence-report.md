---
schema_version: 2
feature_slug: khoa-nguoi-ban-giao
verdict: REJECT
failed_evals: [E15]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 0f94410909c2ee655edaefa6bcf797e018205c61
human_signoff:
---

# Evidence Report: khoa-nguoi-ban-giao

Round 2. Nội dung này thay toàn bộ round cũ; lịch sử round nằm ở mục Iterations.

Lệnh fail không gắn eval: không có. Lệnh fail duy nhất là `ui-check:E15`, và nó gắn với E15.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-4 | script | PASS |
| E6 | AC-4 | script | PASS |
| E7 | AC-5 | script | PASS |
| E7b | AC-5 | script | PASS |
| E8 | AC-6 | script | PASS |
| E9 | AC-6 | script | PASS |
| E10 | AC-7 | script | PASS |
| E10b | AC-7 | script | PASS |
| E11 | AC-8 | script | PASS |
| E12 | AC-8 | script | PASS |
| E13 | AC-9 | script | PASS |
| E14 | AC-10 | script | PASS |
| E15 | AC-6 | ui-check | REJECT |
| E16 | AC-6 | script | PASS |
| E17 | AC-6 | script | PASS |
| E18 | AC-6 | script | PASS |
| E19 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-khoa-nguoi-ban-giao-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    ca khoa-ghi-dong chạy xong, không in dòng lỗi nào.

- eval: E2
  run_id: minted-khoa-nguoi-ban-giao-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-khoa-nguoi-ban-giao-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    ca khoa-day-khoi-phien chạy xong, không in dòng lỗi nào.

- eval: E4
  run_id: minted-khoa-nguoi-ban-giao-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    ca nguoi-khoa-bi-chan-moi-cua chạy xong, không in dòng lỗi nào.

- eval: E5
  run_id: minted-khoa-nguoi-ban-giao-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    ca bien-khoa chạy xong, không in dòng lỗi nào.

- eval: E6
  run_id: minted-khoa-nguoi-ban-giao-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-khoa-nguoi-ban-giao-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    ca mo-khoa-vao-lai chạy xong, không in dòng lỗi nào.

- eval: E7b
  run_id: minted-khoa-nguoi-ban-giao-E7b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-khoa-nguoi-ban-giao-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    ca ban-giao-tron chạy xong, không in dòng lỗi nào.

- eval: E9
  run_id: minted-khoa-nguoi-ban-giao-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    gac-hydration: 0 canh bao

- eval: E10
  run_id: minted-khoa-nguoi-ban-giao-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    ca nguoi-nhan-hop-le và danh-sach-chon-bo-nguoi-khoa chạy xong, không in dòng lỗi nào.

- eval: E10b
  run_id: minted-khoa-nguoi-ban-giao-E10b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    gac-hydration: 0 canh bao

- eval: E11
  run_id: minted-khoa-nguoi-ban-giao-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    ca hoan-tac-chi-dong-chua-doi chạy xong, không in dòng lỗi nào.

- eval: E12
  run_id: minted-khoa-nguoi-ban-giao-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    gac-hydration: 0 canh bao

- eval: E13
  run_id: minted-khoa-nguoi-ban-giao-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    ca nhat-ky-bon-dong chạy xong, không in dòng lỗi nào.

- eval: E14
  run_id: minted-khoa-nguoi-ban-giao-E14-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    bài kiểm bảng quyền và ca cach-ly-ban-giao chạy xong, không in dòng lỗi nào.

- eval: E15
  run_id: minted-khoa-nguoi-ban-giao-E15-r2
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-14T05:36:05Z
  screenshot: evidence/E15-step1.png
  observed: |
    step1 thanh-vien-khoa-1440-sang: hộp «Khoá · [Tên] LA» rõ, 3 gạch đầu dòng, nút Thôi và Khoá. step2 ban-giao-1440-sang: hộp Bàn giao có 2 ô chọn, dòng xem trước «Sẽ chuyển 3 căn cho [Tên] LC và 4 khách cho [Tên] BA.», nút Thôi và Bàn giao, khớp expected. step3 đến step7, step9 đến step14: 360 không tràn ngang, tối đọc được, trạng thái rỗng và Không đủ quyền đúng khuôn kho, màn Bàn giao 1440 có khung tên, số đếm, nhãn Đã khoá cùng kiểu nhãn vai. step8 members-1440 (4 người): dòng LA có nhãn «Đã khoá» và nút «Mở khoá», NHƯNG cột «Người mời», nhãn vai và nút lệch trái khoảng 21px so với 3 dòng còn lại (684 so với 705; 924 so với 945), cột không thẳng hàng.
  network_observed: n-a (driver)
  output: |
    Môi trường: dev server 3470 không chạy; không start server vì bản chất eval là đọc ảnh e2e đã chụp. Không có đường đọc network (n-a driver).
    Frame đã lưu: E15-step1 đến step14 (bản sao của evidence/, trong .acceptance-runs/khoa-nguoi-ban-giao/s4-ui/20261214053605/).
    Assertion PASS: hộp Khoá có tiêu đề, 3 gạch đầu dòng, nút Thôi và Khoá; hộp Bàn giao có 2 ô chọn, dòng xem trước, nút Bàn giao.
    Assertion PASS: màn Bàn giao 1440 là khung có tên, đếm «1 người đã khoá còn giữ căn hay khách», mỗi người một dòng, nhãn Đã khoá cùng kiểu viền nhãn vai, việc ở cuối dòng.
    Assertion PASS: 360 phần chính lên dòng riêng, không tràn ngang; tối đọc được; trạng thái rỗng và Không đủ quyền đúng khuôn kho.
    Assertion FAIL: màn Thành viên 1440 (members-1440 = step8) với dòng Đã khoá: cột không thẳng hàng giữa các dòng, «Người mời» ở x≈684 (dòng [Tên] LA) so với x≈705 ở mọi dòng khác; nhãn vai x≈924 so với 945; cột việc rộng hơn do nút «Mở khoá» và 2 nhãn. Mất số «Dòng và cột thẳng hàng» của design/patterns/danh-sach-khung.md trên màn Thành viên khi có dòng Đã khoá (dòng 360 không bị ảnh hưởng, màn Bàn giao thẳng hàng). Mâu thuẫn với «hai màn cùng khuôn».
    Lưu ý: ảnh thanh-vien-khoa-*-sang/toi chỉ chụp hộp Khoá mở (nền mờ) nên dòng Đã khoá trên màn Thành viên chỉ thấy rõ qua members-1440 và members-360.

- eval: E16
  run_id: minted-khoa-nguoi-ban-giao-E16-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    gac-hydration: 0 canh bao

- eval: E17
  run_id: minted-khoa-nguoi-ban-giao-E17-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-14T05:36:05Z
  output: |
    18 tệp giao diện ngoài bản đồ

- eval: E18
  run_id: minted-khoa-nguoi-ban-giao-E18-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-14T05:36:05Z
  output: |
    sàn thiết kế không in dòng hex thô nào.

- eval: E19
  run_id: minted-khoa-nguoi-ban-giao-E19-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T05:36:05Z
  output: |
    E19: đạt

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-khoa-nguoi-ban-giao-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-14T05:36:05Z

- cmd: npm run build
  run_id: minted-khoa-nguoi-ban-giao-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-14T05:36:05Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-khoa-nguoi-ban-giao-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-14T05:36:05Z

## Known limits

## Ngoài hợp đồng

## Analyst

Carried từ round 1 — baseline không đo lại round này.

Eval không phân biệt (xanh trên cả code hiện tại lẫn baseline đã mang từ round 1): E17, E18. Hai eval này chứng minh bộ kiểm khuôn và sàn thiết kế, không chứng minh tính năng. Cần viết lại để khẳng định hành vi mới, hoặc xác nhận đây là regression-guard có chủ ý.

Baseline không đo: mọi eval ghi `n-a` vì round này không đo lại (evals.yaml không đổi từ lần đo baseline cuối ở round 1).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: bị chặn bởi bench của chính nó (theo lịch sử commit «round 1 of row 18a, blocked by its bench»). Chuyển sang sửa.
Round 2: E15 không đạt — màn Thành viên 1440 có dòng «Đã khoá» làm cột «Người mời», nhãn vai và nút lệch trái khoảng 21px so với các dòng khác, mất tiêu chí «Dòng và cột thẳng hàng» của khuôn Danh sách khung. Trả về cho bước cài đặt.
