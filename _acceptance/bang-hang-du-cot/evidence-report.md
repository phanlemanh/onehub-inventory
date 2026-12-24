---
schema_version: 2
feature_slug: bang-hang-du-cot
verdict: REJECT
failed_evals: ["E10"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 34eb7c08f5478760ba3027e0898affa6cec043ce
human_signoff:
---

# Evidence Report: bang-hang-du-cot

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-9 | script | FAIL |
| E11 | AC-9 | script | PASS |
| E12 | AC-1 | script | PASS |
| E13 | AC-8 | ui-check | PASS |
| E14 | AC-10 | script | PASS |
| E15 | AC-11 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-du-cot-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T08:33:03Z
  output: |
    dem-ca: đủ 3 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E2
  run_id: minted-bang-hang-du-cot-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T08:33:03Z
  output: |
    dem-ca: đủ 2 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E3
  run_id: minted-bang-hang-du-cot-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T08:33:03Z
  output: |
    dem-ca: đủ 1 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E4
  run_id: minted-bang-hang-du-cot-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T08:33:03Z
  output: |
    dem-ca: đủ 3 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E5
  run_id: minted-bang-hang-du-cot-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T08:33:03Z
  output: |
    dem-ca: đủ 4 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E6
  run_id: minted-bang-hang-du-cot-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T08:33:03Z
  output: |
    dem-ca: đủ 2 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E7
  run_id: minted-bang-hang-du-cot-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T08:33:03Z
  output: |
    dem-ca: đủ 3 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E8
  run_id: minted-bang-hang-du-cot-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T08:33:03Z
  output: |
    dem-ca: đủ mọi ca, không ca nào bỏ qua

    __EXIT=0

- eval: E9
  run_id: minted-bang-hang-du-cot-E9-r2
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-24T08:33:03Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

    __EXIT=0

- eval: E10
  run_id: minted-bang-hang-du-cot-E10-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T08:33:03Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance
    đối chứng (dòng nào thuộc ca nào): đúng
    lượt thật từ 9c899d126, 11 tệp cũ đổi: 2 ca đỏ
    chi-mot-ky-vong: src/modules/company-config/company-layer-http.test.ts › than-yeu-cau › adds go to the store of their part and answer 201 with the id đổi ngoài hợp đồng
    chi-mot-ky-vong: src/modules/company-config/company-layer-http.test.ts › (ngoài ca) đổi ngoài hợp đồng

    __EXIT=1

- eval: E11
  run_id: minted-bang-hang-du-cot-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T08:33:03Z
  output: |
    dem-ca: đủ mọi ca, không ca nào bỏ qua

    __EXIT=0

- eval: E12
  run_id: minted-bang-hang-du-cot-E12-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-24T08:33:03Z
  output: |
    19 tệp giao diện ngoài bản đồ

    __EXIT=0

- eval: E13
  run_id: 20261224083303
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T08:33:03Z
  screenshot: evidence/E13-step1.png
  observed: |
    Đã mở cả 16 ảnh bằng Read.
    step1 (1440 sáng, đầu bảng): cột thứ hai mở, không có số đếm. Căn, Toà, Dự án, Phân khu, Trạng thái, Giá chào, Về tay nằm trọn trong màn đầu; sau đó là Đầu chủ, còn Diện tích bị mép phải che dở (chưa cuộn). 5 dòng.
    step2 (1440 sáng, đã cuộn ngang): thứ tự Đầu chủ, Diện tích, Phòng ngủ, Loại hình, Tầng, Hướng, đúng lối B của Hỏi-1. Đọc được: Căn hộ, Nhà phố, Biệt thự; 15A, —, —, 5, 6; Đông, Đông Bắc, Đông, Tây Nam, Đông Nam. Chấm xám nhỏ nằm góc trên bên phải chữ ở các ô giá trị riêng, không đè chữ; ô — không có chấm. Ô Hướng của dòng 1 đang được chọn.
    step3 (danh sách lọc Hướng): hộp "Chọn" với Đông 2, Đông Bắc 1, Đông Nam 1, Tây Nam 1, hiện trọn, không bị che hay cắt; hộp phủ lên các ô Tầng, Hướng bên dưới. Cột Hướng nằm sát mép phải, nút "Chọn" của nó bị mép cắt nhẹ.
    step4 (đã lọc): dải "Đang lọc: Hướng: Đông", "Xoá tất cả"; còn S1.01-0501 và 0503, cả hai là Đông; chân "2 / 5 dòng". Cột Hướng sát mép phải nên chấm của hai ô Đông nằm ngoài khung cuộn ở ảnh này.
    step5 (ô Tầng nhà phố): bóng chú thích "Ô đang khoá: Nhà phố không có Tầng." nằm ngay trên ô — của dòng 0502 (Nhà phố), dễ hiểu; nó che một phần ô Hướng/Tầng của dòng 1.
    step6 đến step10 (1440 tối): nội dung và bố cục như step1 đến step5; chữ, chấm sáng trên nền tối đều đọc được; danh sách lọc trọn vẹn; chú thích ô khoá nền trắng chữ đen nằm trên ô.
    step11 (360 sáng): thẻ căn gồm mã, trạng thái, giá, dự án, diện tích và số phòng ngủ, Đầu chủ; không có thêm Loại hình, Tầng, Hướng.
    step12: ngăn "Lọc" với danh sách Hướng (Đông 2, Đông Bắc 1, Đông Nam 1, Tây Nam 1) hiện trọn, không bị ngăn cắt; hộp mở ngược lên, che các ô lọc phía trên nút.
    step13: "Lọc (1)", dải "Hướng: Đông", "2 / 5 dòng", còn hai thẻ 0501 và 0503; có bóng chú thích "Lọc (1)" do tiêu điểm trả về nút.
    step14 đến step16 (360 tối): như step11 đến step13, đọc được.
    Đối chiếu Expected: khớp. Phạm vi ảnh E13 chỉ có cột thứ hai đang mở ở 1440; khổ 414, 1024 và cột thứ hai gập không nằm trong các bước của E13.
  network_observed: n-a (driver)
  output: |
    Assertion do ca máy kiểm: thứ tự dòng A,B,E,G,N; đi bằng bàn phím tới bảng và tới ô; có đủ ba cột; câu lý do ô Tầng của nhà phố = "Nhà phố không có Tầng."; Enter trên ô khoá mở hồ sơ, không mở ô sửa; Enter mở danh sách lọc Hướng; chọn "Đông" còn A, B và chân bảng "2 / 5".
    Frame đã lưu (cùng thư mục s4-ui/20261224083303): E13-step1..5 = 1440 sáng; step6..10 = 1440 tối; step11..13 = 360 sáng; step14..16 = 360 tối.

- eval: E14
  run_id: minted-bang-hang-du-cot-E14-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T08:33:03Z
  output: |
    dem-ca: đủ 1 ca, không ca nào bỏ qua

    __EXIT=0

- eval: E15
  run_id: r2-l14-1-20261224083303
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-du-cot/rang/chay.sh
  verified_at: 2026-12-24T08:33:03Z
  output: |
    dem-ca: đủ 1 ca, không ca nào bỏ qua

    __EXIT=0

### Lệnh suite (hồi quy)

bộ test không chạy: eval đỏ E10 (hai lệnh suite `make check` và `npm run build` không chạy thành lệnh riêng ở vòng này).

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả nhánh lẫn baseline):

- E12: `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`

### Baseline khong do

- bash _acceptance/bang-hang-du-cot/rang/chay.sh E1: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E2: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E3: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E4: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E5: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E6: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E7: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E8: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E10: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E11: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E14: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-du-cot/rang/chay.sh E15: bo qua baseline: tep _acceptance/bang-hang-du-cot/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9c899d1263ad5d13a064cfeeedcb8af567c38803 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: mọi eval máy đạt; rà soát mã nêu lỗi nằm trong hợp đồng, chủ kho trả hồ sơ lại («Trả lại, sửa theo khuyến nghị»), hợp đồng thêm AC-10 và AC-11.

Round 2: E10 hỏng — bước soát kỳ vọng cũ báo company-layer-http.test.ts đổi ngoài danh sách. Đọc hai tệp thấy dòng miễn ở rang/mien-ky-vong.json còn ghi ba tên viết thẳng, còn bài kiểm nay lấy tên qua `label()` và nhập thêm hàm ấy (suy từ đọc tệp, không chạy lại). Trả về bước dựng; phần rà soát mã ghi ở review-findings.md, có một lỗi thuộc AC-10. Mốc verified_at lấy theo mốc trong run_id của E13.
