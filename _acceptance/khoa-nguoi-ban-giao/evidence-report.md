---
schema_version: 2
feature_slug: khoa-nguoi-ban-giao
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 0aa24b6cc9e32265028340b752db309062585af7
human_signoff:
---

# Evidence Report: khoa-nguoi-ban-giao

Round 5. Mọi eval của hợp đồng đều đạt, nhưng lệnh suite `DATABASE_URL= make e2e` không đạt (một ca trong tests/e2e/lien-he.spec.ts, không gắn eval nào), nên verdict là REJECT. Lệnh này không gắn eval, vì vậy `failed_evals` để trống.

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
| E15 | AC-6 | ui-check | PASS |
| E16 | AC-6 | script | PASS |
| E17 | AC-6 | script | PASS |
| E18 | AC-6 | script | PASS |
| E19 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-khoa-nguoi-ban-giao-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    ca khoa-ghi-dong đạt, lệnh kết thúc sạch

- eval: E2
  run_id: minted-khoa-nguoi-ban-giao-E2-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-khoa-nguoi-ban-giao-E3-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    ca khoa-day-khoi-phien đạt, lệnh kết thúc sạch

- eval: E4
  run_id: minted-khoa-nguoi-ban-giao-E4-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    ca nguoi-khoa-bi-chan-moi-cua đạt, lệnh kết thúc sạch

- eval: E5
  run_id: minted-khoa-nguoi-ban-giao-E5-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    ca bien-khoa đạt, lệnh kết thúc sạch

- eval: E6
  run_id: minted-khoa-nguoi-ban-giao-E6-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-khoa-nguoi-ban-giao-E7-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    ca mo-khoa-vao-lai đạt, lệnh kết thúc sạch

- eval: E7b
  run_id: minted-khoa-nguoi-ban-giao-E7b-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-khoa-nguoi-ban-giao-E8-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    ca ban-giao-tron đạt, lệnh kết thúc sạch

- eval: E9
  run_id: minted-khoa-nguoi-ban-giao-E9-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    gac-hydration: 0 canh bao

- eval: E10
  run_id: minted-khoa-nguoi-ban-giao-E10-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    ca nguoi-nhan-hop-le và danh-sach-chon-bo-nguoi-khoa đạt

- eval: E10b
  run_id: minted-khoa-nguoi-ban-giao-E10b-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    gac-hydration: 0 canh bao

- eval: E11
  run_id: minted-khoa-nguoi-ban-giao-E11-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    ca hoan-tac-chi-dong-chua-doi đạt, lệnh kết thúc sạch

- eval: E12
  run_id: minted-khoa-nguoi-ban-giao-E12-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    gac-hydration: 0 canh bao

- eval: E13
  run_id: minted-khoa-nguoi-ban-giao-E13-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    ca nhat-ky-bon-dong đạt, lệnh kết thúc sạch

- eval: E14
  run_id: minted-khoa-nguoi-ban-giao-E14-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    bảng quyền và ca cach-ly-ban-giao đạt, lệnh kết thúc sạch

- eval: E15
  run_id: minted-khoa-nguoi-ban-giao-E15-r5
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-14T12:22:33Z
  screenshot: evidence/E15-step1-ban-giao-1440-sang.png
  observed: |
    Đã mở các khung bằng Read. Hộp Bàn giao có hai ô chọn (người nhận căn, người nhận khách), dòng xem trước «Sẽ chuyển 3 căn cho [Tên] LC và 4 khách cho [Tên] BA.», nút «Thôi» và «Xác nhận bàn giao». Danh sách Bàn giao là một khung có tên và số đếm, mỗi người một dòng, nhãn «Đã khoá» cùng kiểu nhãn vai, việc ở cuối dòng; ở 360 phần chính lên dòng riêng, không tràn ngang; sáng và tối đều đọc được; trạng thái rỗng và Không đủ quyền dùng khuôn của kho.
    Chưa xem: các khung 414 và 1024, khung thanh-vien-khoa-1440-toi và ban-giao-khong-du-quyen-360-toi. Ghi chú nhỏ, không phải lỗi: nút xác nhận trong hộp ghi «Xác nhận bàn giao», nút «Bàn giao» là nút trên dòng.
  network_observed: n-a (driver)

- eval: E16
  run_id: minted-khoa-nguoi-ban-giao-E16-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    gac-hydration: 0 canh bao

- eval: E17
  run_id: minted-khoa-nguoi-ban-giao-E17-r5
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-14T12:22:33Z
  output: |
    18 tệp giao diện ngoài bản đồ

- eval: E18
  run_id: minted-khoa-nguoi-ban-giao-E18-r5
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-14T12:22:33Z
  output: |
    sàn thiết kế không in dòng hex thô nào

- eval: E19
  run_id: minted-khoa-nguoi-ban-giao-E19-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khoa-nguoi-ban-giao/rang/chay.sh
  verified_at: 2026-12-14T12:22:33Z
  output: |
    E19: đạt

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-khoa-nguoi-ban-giao-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-14T12:22:33Z

- cmd: npm run build
  run_id: minted-khoa-nguoi-ban-giao-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-14T12:22:33Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-khoa-nguoi-ban-giao-SUITE-DATABASE_URL_make_e2e-r5
  exit_code: 2
  verified_at: 2026-12-14T12:22:33Z
  output: |
    Lệnh KHÔNG đạt và không gắn eval nào. Một ca hỏng: [1440] tests/e2e/lien-he.spec.ts:339 «danh sách: ?loai=Buyer opens the list at the buyers and the crumb says so».
    Lỗi: region not hydrated (vung chua nhan trang): shown 1, hydrated 0 (tests/e2e/phone-list.ts:34, hàm regionReady).
    Tổng: 1 hỏng, 2540 bỏ qua, 2323 đạt (29.8 phút). gac-hydration: 0 canh bao; gac-bien-dich: 0 dong bien dich.
    Vết: node_modules/.cache/onehub-ket-qua/luot-e2e-34997/lien-he-lien-he-danh-sách--b27fa-uyers-and-the-crumb-says-so-1440/trace.zip

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay.

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh harness chứ không phải feature; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E17 (config:executors.design.khuon)
- E18 (config:executors.design.floor)

Baseline không đo: mọi eval của round này ghi n-a vì evals.yaml không đổi từ lần đo baseline cuối (round 1).

Lệnh fail không gắn eval: `DATABASE_URL= make e2e` (một ca trong tests/e2e/lien-he.spec.ts, không thuộc tệp của feature này; cần người quyết đây là ca chập chờn của hạ tầng hay lỗi do thay đổi).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 4: E6 và E9 bị loại (theo lịch sử commit 6e01070bf), đã sửa ở f8636de5c.
Round 5: 21 eval đạt cả; REJECT vì lệnh suite `DATABASE_URL= make e2e` hỏng một ca (lien-he.spec.ts:339, vùng chưa nhận trang ở khổ 1440), không gắn eval.

## Ghi chú lượt chấm

- Gốc diff của round 5 là `bd076843916bef2de304a4adebc6adc711af19b1` (điểm chung của nhánh với `origin/main`), sinh bằng cờ `--diff-base` của chính `s4-args.mjs`. Lần sinh đầu lấy nhánh `main` cục bộ còn cũ (`9f3314033`), làm diff phình lên 514 tệp lẫn thay đổi của hàng 14b; sinh lại cho 206 tệp. Mọi tham số khác do kit sinh, `--no-carry` vì round 4 là REJECT.
