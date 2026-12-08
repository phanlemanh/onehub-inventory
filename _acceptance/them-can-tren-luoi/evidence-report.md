---
schema_version: 2
feature_slug: them-can-tren-luoi
verdict: BLOCKED
failed_evals: []
reason: "DATABASE_URL= make e2e chạy quá 30 phút chưa xong (bắt đầu khoảng 01:46, còn đang chạy lúc 02:17), không thấy dòng __EXIT=. Không khai long_running trong evals.yaml nên dùng ngắn hạn 30 phút. Playwright (chrome-headless-shell) vẫn đang chạy, không xác định được kết quả. Không sửa code, không chạy lại. Cách xử lý: chạy lại lệnh với timeout công cụ dài hơn, không phải sửa mã."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 0744816f48767f69afb62aee6ccc46a251265b18
human_signoff:
---

# Evidence Report: them-can-tren-luoi

Round 2. Mọi eval của hồ sơ đều xanh; verdict tổng là BLOCKED vì lệnh suite `DATABASE_URL= make e2e` không kết thúc trong hạn 30 phút nên không có kết quả.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-2 | script | PASS |
| E5 | AC-3 | script | PASS |
| E6 | AC-4 | script | PASS |
| E7 | AC-5 | script | PASS |
| E8 | AC-5 | script | PASS |
| E9 | AC-6 | script | PASS |
| E10 | AC-7 | script | PASS |
| E11 | AC-8 | script | PASS |
| E12 | AC-9 | script | PASS |
| E13 | AC-10 | script | PASS |
| E17 | AC-11 | script | PASS |
| E14 | AC-1 | script | PASS |
| E18 | AC-5 | script | PASS |
| E15 | AC-5 | script | PASS |
| E16 | AC-3 | ui-check | PASS |

## Evidence

- eval: E1
  run_id: minted-them-can-tren-luoi-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T18:41:01Z
  output: |
    __EXIT=0

- eval: E2
  run_id: r2-l2-1-20261208184101
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T18:41:01Z
  output: |
    2 passed (33.1s)
    __EXIT=0

- eval: E3
  run_id: minted-them-can-tren-luoi-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T18:41:01Z
  output: |
    __EXIT=0

- eval: E4
  run_id: r2-l4-1-20261208184101
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T18:41:01Z
  output: |
    1 passed (20.5s)
    __EXIT=0

- eval: E5
  run_id: r2-l5-1-20261208184101
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T18:41:01Z
  output: |
    1 passed (17.0s)
    __EXIT=0

- eval: E6
  run_id: minted-them-can-tren-luoi-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T18:41:01Z
  output: |
    1 passed (39.6s)
    __EXIT=0

- eval: E7
  run_id: minted-them-can-tren-luoi-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T18:41:01Z
  output: |
    __EXIT=0

- eval: E8
  run_id: r2-l8-1-20261208184101
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T18:41:01Z
  output: |
    1 passed (21.3s)
    __EXIT=0

- eval: E9
  run_id: r2-l9-1-20261208184101
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T18:41:01Z
  output: |
    2 passed (29.2s)
    __EXIT=0

- eval: E10
  run_id: r2-l10-1-20261208184101
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T18:41:01Z
  output: |
    1 passed (17.0s)
    __EXIT=0

- eval: E11
  run_id: minted-them-can-tren-luoi-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T18:41:01Z
  output: |
    1 passed (19.5s)
    __EXIT=0

- eval: E12
  run_id: minted-them-can-tren-luoi-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T18:41:01Z
  output: |
    2 passed (34.0s)
    __EXIT=0

- eval: E13
  run_id: r2-l13-1-20261208184101
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T18:41:01Z
  output: |
    __EXIT=0

- eval: E17
  run_id: minted-them-can-tren-luoi-E17-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T18:41:01Z
  output: |
    1 passed (17.0s)
    __EXIT=0

- eval: E14
  run_id: minted-them-can-tren-luoi-E14-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T18:41:01Z
  output: |
    24 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E18
  run_id: minted-them-can-tren-luoi-E18-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T18:41:01Z
  output: |
    24 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E15
  run_id: minted-them-can-tren-luoi-E15-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-08T18:41:01Z
  output: |
    __EXIT=0

- eval: E16
  run_id: minted-them-can-tren-luoi-E16-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-08T18:41:01Z
  screenshot: evidence/ui/them-can-tren-luoi-empty-1440.png
  observed: |
    14 khung hình khớp chữ mong đợi cho các trạng thái vòng này đổi: dòng trống hiện «Gõ mã căn hoặc dán nhiều dòng» ở sàn trống, khi lọc không kết quả và sau dòng cuối; gợi ý một toà và ba toà; «Đã thêm 1203»; bản nháp «Căn mới» điền sẵn mã; «Căn này đã có trên Bảng hàng» kèm «Mở hồ sơ».
    Hộp «Thêm căn từ 7 dòng dán» nêu 2 sẽ thêm, 1 căn chờ khớp, 4 bị chặn kèm lý do và nút «Áp 3 dòng»; toast «Đã thêm 3 căn» có «Hoàn tác»; hộp «Dán vào 2 căn» có «2 dòng thừa»; câu lỗi mạng giữ nguyên mã; ca bị lọc ẩn nói «đang bị lọc ẩn»; điện thoại 360 chỉ có nút «Thêm căn». Lưu ý hình thức, không phải lệch chữ: ở khung xem-truoc-dan, nhãn «Sẽ tạo căn chờ khớp» chồng lên phần đầu mã «KHONG-CO-...» ở dòng thứ 3.
  network_observed: n-a (driver)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-them-can-tren-luoi-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-08T18:41:01Z

- cmd: npm run build
  run_id: minted-them-can-tren-luoi-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-08T18:41:01Z

- cmd: DATABASE_URL= make e2e
  run_id: bl9g8x0ac
  result: BLOCKED — lệnh chạy quá 30 phút (bắt đầu khoảng 01:46, còn chạy lúc 02:17), không có dòng kết thúc __EXIT=, không có kết quả đạt hay hỏng; tiến trình Playwright vẫn đang chạy
  verified_at: 2026-12-08T18:41:01Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Baseline khong do: moi eval round nay ghi baseline n-a (evals.yaml khong doi tu lan baseline cuoi, round 1).

Eval khong-phan-biet da ghi nhan o round 1 (xanh ca tren HEAD lan baseline; chung minh harness, nen viet lai de assert hanh vi moi hoac xac nhan la regression-guard co chu y):
- E14, E18 (lenh design-floor-khuon.mjs --kiem)
- E15 (lenh design-floor-s4.mjs)

## Variance

none — moi eval chay mot lan, deterministic, deu dong nhat

## Iterations

Round 1: findings round 1 duoc sua (commit e76ddf5d), tro lai xac minh.
Round 2: moi eval E1-E18 xanh, make check va npm run build xanh; lenh suite DATABASE_URL= make e2e khong ket thuc trong han 30 phut nen verdict BLOCKED. Can chay lai lenh do voi timeout cong cu dai hon.
