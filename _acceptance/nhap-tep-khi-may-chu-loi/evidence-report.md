---
schema_version: 2
feature_slug: nhap-tep-khi-may-chu-loi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 17b03e906631c0bf3acf393aef0f49d15ed210f3
human_signoff: Phan Le Manh 2026-12-11
---

# Evidence Report: nhap-tep-khi-may-chu-loi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 2) |
| E2 | AC-3 | script | PASS (mang từ vòng 3) |
| E5 | AC-5 | script | PASS (mang từ vòng 4) |
| E3 | AC-1 | ui-check | PASS (mang từ vòng 2) |
| E4 | AC-1 | script | PASS (mang từ vòng 2) |

## Evidence

- eval: E1
  run_id: minted-nhap-tep-khi-may-chu-loi-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh
  verified_at: 2026-12-04T11:45:36Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-nhap-tep-khi-may-chu-loi-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh
  verified_at: 2026-12-04T12:08:04Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-nhap-tep-khi-may-chu-loi-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh
  verified_at: 2026-12-04T12:39:21Z
  carried_from_round: 4
  output: |
    carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-nhap-tep-khi-may-chu-loi-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-04T11:45:36Z
  carried_from_round: 2
  screenshot: evidence/E3-step1.png
  observed: |
    Đã mở từng ảnh bằng Read. (1) may-chu-loi-1024-sang: màn Nạp tệp, thanh 5 bước với bước 4 «Xem trước» đang chọn; dưới «Nhập cho Đầu chủ nào?» là câu «Chưa tải được danh sách đầu chủ — lỗi máy chủ. Bấm Thử lại; các bước đã làm không mất.» (ngắt 2 dòng), cạnh đó nút viền trắng «Thử lại»; không có ô chọn trống; số dấu Giữ nguyên 14 / Máy sửa 0 / Cần người 1 / Chặn 0 còn; chân bước có «Quay lại» và «Áp 3 dòng · 2 ô giữ chữ gốc». Nền sáng, chữ đọc rõ. (2) may-chu-loi-1440-toi: cùng nội dung và cùng câu lỗi máy chủ trên nền tối, nút «Thử lại» có viền, thanh bước, số dấu, hai nút chân bước đủ; đọc rõ. (3) mat-mang-1024-sang: câu «Chưa tải được danh sách đầu chủ — mất kết nối mạng. Kết nối lại rồi bấm Thử lại; các bước đã làm không mất.» (3 dòng), nút «Thử lại» cạnh đó; không ô chọn trống; thanh bước, số dấu, chân bước còn. Ghi chú nhỏ: nút này có nền xám nhạt (khả năng là trạng thái hover của nút viền) nhưng vẫn thấy viền khi phóng to. (4) mat-mang-1440-toi: cùng câu mất mạng trên nền tối, nút viền «Thử lại», thanh bước, số dấu, chân bước đủ; đọc rõ. (5) thu-lai-xong-1440-sang: không còn câu lỗi nào; đúng chỗ câu lỗi là ô chọn Đầu chủ (placeholder «Nhập cho Đầu chủ nào?» với mũi tên); thanh bước, số dấu và chân bước còn nguyên. Khớp Expected.
  network_observed: n-a (driver)
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-nhap-tep-khi-may-chu-loi-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-04T11:45:36Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nhap-tep-khi-may-chu-loi-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-04T13:05:01Z

- cmd: npm run build
  run_id: minted-nhap-tep-khi-may-chu-loi-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-04T13:05:01Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nhap-tep-khi-may-chu-loi-SUITE-DATABASE_URL_make_e2e-r5
  exit_code: 0
  verified_at: 2026-12-04T13:05:01Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 4 — baseline khong do lai round nay

Không có eval nào không-phân-biệt được liệt kê.

## Variance

none — every multi-run eval is uniform

## Judge

Không có judgment item: mọi eval là máy (test, script, ui-check); không có panel được đề xuất và không có human_override cần điền.

## Iterations

Round 1: lần đầu chạy, các eval của vòng 1 được ghi vào run-log.
Round 2: E1, E3, E4 chạy lại và xanh sau bản sửa picker.
Round 3: E2 chạy lại và xanh trên Postgres của dãy.
Round 4: thêm E5 (cặp lớp dữ liệu của AC-5), E5 xanh; lệnh make check của vòng này đỏ và được sửa ở vòng sau.
Round 5: make check, npm run build, e2e xanh trên verified_commit; E1-E5 mang sang từ vòng gốc, delta không chạm paths của các eval.
