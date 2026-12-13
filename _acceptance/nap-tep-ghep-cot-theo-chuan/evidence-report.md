---
schema_version: 2
feature_slug: nap-tep-ghep-cot-theo-chuan
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ec672fb0e1d62ba3a920016f556bb7660ad1efe4
human_signoff: Manh Phan 2026-12-13
---

# Evidence Report: nap-tep-ghep-cot-theo-chuan

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS (mang từ vòng 2) |
| E2 | AC-1 | test | PASS |
| E3 | AC-8 | test | PASS |
| E4 | AC-4 | script | PASS |
| E11 | AC-3 | script | PASS |
| E12 | AC-5 | script | PASS |
| E13 | AC-6 | script | PASS |
| E14 | AC-7 | script | PASS |
| E6 | AC-9 | script | PASS |
| E7 | AC-1 | script | PASS |
| E8 | AC-1 | ui-check | PASS |
| E9 | AC-1 | script | PASS |
| E10 | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E1-r2
  exit_code: 0
  carried_from_round: 2
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T11:24:47Z
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval
    tests/nhap-tep-ghep-cot.test.ts (ma tran 20 ca viet truoc) xanh o round 2; khong chay lai round nay.

- eval: E2
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T15:09:28Z
  output: |
    bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E2
    1 lan chay, 1 lan dat, khong phuong sai.

- eval: E3
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T15:09:28Z
  output: |
    bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E3
    1 lan chay, 1 lan dat, khong phuong sai.

- eval: E4
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T15:09:28Z
  output: |
    bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E4 (chung lenh voi E11, E12, E13, E14)
    1 lan chay, 1 lan dat, khong phuong sai.

- eval: E11
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T15:09:28Z
  output: |
    bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E4 (phan (e) cua cung ca db)
    1 lan chay, 1 lan dat, khong phuong sai.

- eval: E12
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T15:09:28Z
  output: |
    bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E4 (phan (b) cua cung ca db)
    1 lan chay, 1 lan dat, khong phuong sai.

- eval: E13
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T15:09:28Z
  output: |
    bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E4 (phan (c) cua cung ca db)
    1 lan chay, 1 lan dat, khong phuong sai.

- eval: E14
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E14-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T15:09:28Z
  output: |
    bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E4 (phan (d) cua cung ca db)
    1 lan chay, 1 lan dat, khong phuong sai.

- eval: E6
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T15:09:28Z
  output: |
    bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E6
    1 lan chay, 1 lan dat, khong phuong sai.

- eval: E7
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh
  verified_at: 2026-12-12T15:09:28Z
  output: |
    bash _acceptance/nap-tep-ghep-cot-theo-chuan/rang/chay.sh E7
    2 passed (3.8m)

- eval: E8
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-12T15:09:28Z
  screenshot: evidence/E8-step1.png
  observed: |
    E8-step1.png (1440 sáng): bốn đầu cột "Sản phẩm cần biết / Lấy từ cột / Ví dụ trong tệp / Máy đoán thế nào". Chín dòng: Căn (Mã căn), Diện tích, Loại hình, Giá chào, Điều kiện phí, Trạng thái, Pháp lý, Khu, mã dây; mỗi dòng có cột, ví dụ và dấu "Máy sửa" kèm "nguồn: từ điển" hoặc "nguồn: đọc giá trị"; Giá chào và Khu ghi "tên lấy từ trang Trang tính2". Có đúng một dòng vàng (Trạng thái, "Cần người", câu hỏi cột này là Trạng thái?, hai nút "Đúng" và "Không phải"). Huy hiệu "Còn 1 câu" khớp 1 dòng vàng. Ba dòng gập: "11 thông tin khác tệp không có", "5 cột giữ làm trường riêng", "4 cột hồ sơ chủ nhà · 1 cột số thứ tự". Chữ rõ, không đè, không bị cắt. E8-step1b.png (1024 tối): cùng nội dung, bảng thu hẹp, chữ xuống dòng nhưng đọc rõ, dòng vàng nâu với huy hiệu cam và hai nút, "Còn 1 câu" ở dưới mô tả; không đè, không cắt chữ; tương phản đủ trên nền tối. E8-step2.png (mở gói 1440 sáng): 11 dòng "Tệp không có" (Toà, Phòng ngủ, Hướng, Tầng, Lý do ngừng, Giá chốt, Ngày bán, Nội thất, Hiện trạng, Tài chính, Xác nhận lúc); 5 trường riêng (Giá gốc HDMB Số, Có ảnh chưa Có/không, Ngày nhập Ngày, Loại Chọn một, Ngân hàng Chữ) kèm "Giữ nguyên"/"Bỏ cột"; chủ nhà: SĐT 2, SĐT, TÊN, Xác nhận chủ nhà (4) và Cột 1 số thứ tự (1). Khớp dap-an.json.
  network_observed: n-a (driver)
  output: |
    PASS A1: bảng 4 cột đầu đúng chữ, mỗi dòng có cột/ví dụ/dấu Máy sửa kèm nguồn. PASS A2: yellowRows=1 (dap-an) = 1 dòng vàng trong ảnh, có hai nút Đúng/Không phải. PASS A3: "Còn 1 câu" = 1 dòng vàng. PASS A4: ba dòng gập 11 / 5 / 4+1 khớp dap-an. PASS A5: dòng Khu và Giá chào ghi "tên lấy từ trang Trang tính2". PASS A6: đọc rõ trên nền sáng và tối, không chữ đè, không ô cắt chữ.
    Khung đã lưu: evidence/E8-step1.png, E8-step1b.png, E8-step2.png, E8-network.txt (cùng thư mục). Mạng: không có driver trình duyệt, n-a.

- eval: E9
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-12T15:09:28Z
  output: |
    node design-floor-khuon.mjs --kiem --root .
    2 tệp giao diện ngoài bản đồ

- eval: E10
  run_id: minted-nap-tep-ghep-cot-theo-chuan-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-12T15:09:28Z
  output: |
    DATABASE_URL= make e2e
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ghep-cot-theo-chuan-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-12T15:09:28Z

- cmd: npm run build
  run_id: minted-nap-tep-ghep-cot-theo-chuan-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-12T15:09:28Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay (evals.yaml khong doi tu lan baseline cuoi). Field baseline cua moi eval ghi n-a.

Eval khong-phan-biet (xanh ca hai phia, chung minh harness chu khong phai feature): E9 (lenh design-floor-khuon.mjs --kiem). Nen viet lai de assert hanh vi moi hoac xac nhan day la regression-guard co chu y.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: baseline va luot chay dau (suite make check, npm run build) ghi vao run-log luc 2026-12-12T09:08Z.
Round 2: E1 chay lai o commit 2d77d79 luc 2026-12-12T11:24:47Z, dat.
Round 3: E2, E3, E4, E11, E12, E13, E14, E6, E7, E8, E9, E10 va hai lenh suite chay lai o commit ec672fb0, tat ca dat; E1 carry-forward tu round 2.
