---
schema_version: 2
feature_slug: nhap-tep-khi-may-chu-loi
verdict: REJECT
failed_evals: ["E2"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d84d5bed6534cee5f363bbf8220ffc3a1273a661
human_signoff:
---

# Evidence Report: nhap-tep-khi-may-chu-loi

Vòng 2. Một eval hỏng (E2). Không có lệnh hỏng nào ngoài E2 (lệnh hỏng duy nhất là lệnh của E2).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-3 | script | FAIL |
| E3 | AC-1 | ui-check | PASS |
| E4 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nhap-tep-khi-may-chu-loi-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh
  verified_at: 2026-12-04T11:45:36Z
  output: |
    Lệnh: bash _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh E1
    1 lần chạy, 1 lần qua, không phương sai.
    Kết thúc sạch, không in lỗi.

- eval: E2
  run_id: minted-nhap-tep-khi-may-chu-loi-E2-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh
  verified_at: 2026-12-04T11:45:36Z
  output: |
    Lệnh: bash _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh E2
    Playwright: 4 ca được xếp (360 và 414 bỏ qua có lý do), 2 ca chạy ở 1024 và 1440 đều qua (2 passed).
    Bước dọn cuối (teardown) báo lỗi: "the signed-in suite wrote into _acceptance/ (1 files): _acceptance/nhap-tep-khi-may-chu-loi/evidence/E3-step5.png — write run artefacts under .acceptance-runs/ or test-results/, and into a record only behind its capture flag" (tests/e2e-db/canh-ho-so.ts:75, gọi từ teardown.ts:20).
    "1 error was not a part of any test" — hai ca xanh nhưng lệnh vẫn kết thúc lỗi nên eval không đạt.
    Nguyên nhân: bộ e2e có đăng nhập chạm vào hồ sơ _acceptance/ (ảnh E3-step5.png đang ở trạng thái đã sửa trong cây làm việc) và canh hồ sơ chặn.

- eval: E3
  run_id: minted-nhap-tep-khi-may-chu-loi-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-04T11:45:36Z
  screenshot: evidence/E3-step1.png
  observed: |
    Đã mở từng ảnh bằng Read. (1) may-chu-loi-1024-sang: màn Nạp tệp, thanh 5 bước với bước 4 «Xem trước» đang chọn; dưới «Nhập cho Đầu chủ nào?» là câu «Chưa tải được danh sách đầu chủ — lỗi máy chủ. Bấm Thử lại; các bước đã làm không mất.» (ngắt 2 dòng), cạnh đó nút viền trắng «Thử lại»; không có ô chọn trống; số dấu Giữ nguyên 14 / Máy sửa 0 / Cần người 1 / Chặn 0 còn; chân bước có «Quay lại» và «Áp 3 dòng · 2 ô giữ chữ gốc». Nền sáng, chữ đọc rõ. (2) may-chu-loi-1440-toi: cùng nội dung và cùng câu lỗi máy chủ trên nền tối, nút «Thử lại» có viền, thanh bước, số dấu, hai nút chân bước đủ; đọc rõ. (3) mat-mang-1024-sang: câu «Chưa tải được danh sách đầu chủ — mất kết nối mạng. Kết nối lại rồi bấm Thử lại; các bước đã làm không mất.» (3 dòng), nút «Thử lại» cạnh đó; không ô chọn trống; thanh bước, số dấu, chân bước còn. Ghi chú nhỏ: nút này có nền xám nhạt (khả năng là trạng thái hover của nút viền) nhưng vẫn thấy viền khi phóng to. (4) mat-mang-1440-toi: cùng câu mất mạng trên nền tối, nút viền «Thử lại», thanh bước, số dấu, chân bước đủ; đọc rõ. (5) thu-lai-xong-1440-sang: không còn câu lỗi nào; đúng chỗ câu lỗi là ô chọn Đầu chủ (placeholder «Nhập cho Đầu chủ nào?» với mũi tên); thanh bước, số dấu và chân bước còn nguyên. Khớp Expected.
  network_observed: n-a (driver)

- eval: E4
  run_id: minted-nhap-tep-khi-may-chu-loi-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-04T11:45:36Z
  output: |
    Lệnh chấm khuôn (design-floor-khuon --kiem) không in dòng «lệch:» nào cho nhóm luong-nhieu-buoc.
    Dòng cuối: 1 tệp giao diện ngoài bản đồ.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nhap-tep-khi-may-chu-loi-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-04T11:45:36Z

- cmd: npm run build
  run_id: minted-nhap-tep-khi-may-chu-loi-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-04T11:45:36Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nhap-tep-khi-may-chu-loi-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-04T11:45:36Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay.

Baseline khong do: toan bo eval round nay (evals.yaml khong doi tu lan baseline cuoi o round 1); moi block eval ghi baseline n-a.

Eval khong-phan-biet (xanh tren ca nhanh lan baseline, chung minh harness chu khong phai feature; nen viet lai de assert hanh vi moi hoac xac nhan la regression-guard co chu y):
- E4 (lenh: design-floor-khuon --kiem --root .) — chi chung minh khuon khong lech, khong assert hanh vi moi cua tinh nang.

## Variance

none — every multi-run eval is uniform (moi eval chay 1 lan, khong phuong sai).

## Iterations

Round 1: lịch sử round trước nằm ở các mục ngoài hợp đồng mang nhãn (r1) và nhật ký đợt; đã trả về triển khai.
Round 2: E2 failed — hai ca Playwright ở 1024 và 1440 xanh nhưng bước dọn cuối của bộ e2e có đăng nhập báo đã ghi vào _acceptance/ (ảnh evidence/E3-step5.png), lệnh kết thúc lỗi. Returned to implementation.
