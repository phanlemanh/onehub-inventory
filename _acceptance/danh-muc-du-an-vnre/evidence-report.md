---
schema_version: 2
feature_slug: danh-muc-du-an-vnre
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ca3152a3b3f5f88dbf1ba63df49c1e1869310985
human_signoff:
---

# Evidence Report: danh-muc-du-an-vnre

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | test | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-2 | test | PASS (mang từ vòng 1) |
| E5 | AC-3 | test | PASS |
| E6 | AC-4 | test | PASS |
| E7 | AC-4 | script | PASS |
| E8 | AC-5 | test | PASS |
| E9 | AC-5 | script | PASS |
| E10 | AC-6 | test | PASS |
| E11 | AC-7 | test | PASS |
| E12 | AC-8 | test | PASS |
| E13 | AC-8 | test | PASS |
| E14 | AC-9 | test | PASS |
| E15 | AC-9 | test | PASS |
| E16 | AC-4 | ui-check | PASS |
| E17 | AC-9 | script | PASS |
| E18 | AC-9 | script | PASS |
| E19 | AC-9 | script | PASS |
| E20 | AC-4 | test | PASS |
| E21 | AC-10 | test | PASS |
| E22 | AC-10 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-danh-muc-du-an-vnre-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    Duration  3.46s (transform 62%, import 28%, tests 10%)
    __EXIT=0

- eval: E2
  run_id: r2-l2-1-20261224015136
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E3
  run_id: r2-l3-1-20261224015136
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E4
  run_id: minted-danh-muc-du-an-vnre-E4-r1
  exit_code: 0
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  carried_from_round: 1
  output: |
    carry-forward từ round 1 — delta không chạm paths của eval

- eval: E5
  run_id: minted-danh-muc-du-an-vnre-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E6
  run_id: minted-danh-muc-du-an-vnre-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    Duration  2.61s (transform 73%, import 26%)
    __EXIT=0

- eval: E7
  run_id: minted-danh-muc-du-an-vnre-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E8
  run_id: minted-danh-muc-du-an-vnre-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E9
  run_id: r2-l8-1-20261224015136
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E10
  run_id: minted-danh-muc-du-an-vnre-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E11
  run_id: minted-danh-muc-du-an-vnre-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E12
  run_id: minted-danh-muc-du-an-vnre-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E13
  run_id: minted-danh-muc-du-an-vnre-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E14
  run_id: minted-danh-muc-du-an-vnre-E14-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E15
  run_id: minted-danh-muc-du-an-vnre-E15-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E16
  run_id: minted-danh-muc-du-an-vnre-E16-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-24T01:51:36Z
  screenshot: evidence/E16-step1.png
  observed: |
    Đã mở cả 24 ảnh bằng Read.
    1-2 (danh sách 360 sáng/tối): 3 thẻ gồm "[MAU] Khu Đất Cũ Ven Sông Phía Đông Giai Đoạn Hai" xuống 3 dòng đủ chữ (3 căn), Khu Hoa Nắng (2 căn), Vuon Sen (1 căn, "Có trong danh mục"); mỗi thẻ có nút Nối danh mục, không đè nhau.
    3-4 (danh sách 1440 sáng/tối): mục "Dự án chờ khớp" đang chọn, lưới 3 cột; tên dài hiện đủ; "—" hoặc "Có trong danh mục"; 3 dòng.
    5-6 (hộp nối 360): "Nối danh mục", "3 căn của «...» sẽ chuyển sang dự án này", ô Dự án trống "Chọn hoặc gõ tên" (không chọn sẵn), Lưu / Thôi.
    7-8 (hộp nối 1440): cùng nội dung, hộp giữa màn, nền mờ, Thôi / Lưu.
    9-10 (đã nối 360): dòng 1 "[MAU] Hồ Đôi · [MAU] Chủ Hai" + Gỡ nối; dòng 2 "[MAU] Khu Đô Thị Mới Ven Sông Phía Nam · [MAU] Chủ Bốn" xuống 2 dòng đủ chữ + Gỡ nối; Vuon Sen còn Nối danh mục; thông báo "Đã nối. 2 căn chuyển sang ... · [MAU] Phường Nam · [MAU] Chủ Bốn".
    11-12 (đã nối 1440): "Hồ Đôi · Chủ Hai"; dòng 2 "[MAU] Khu Đô Thị Mới V... · [MAU] Chủ Bốn" (tên rút gọn, chữ phân biệt còn nguyên); tên sàn đặt dài rút "...Giai..."; thông báo đã nối.
    13-14 (hỏi gỡ 360): "Gỡ nối [MAU] Khu Đất Cũ ... Giai Đoạn Hai?", "3 căn ... về lại dự án của sàn. Ở nguyên: ...", Gỡ nối / Thôi.
    15-16 (hỏi gỡ 1440): cùng nội dung, Thôi / Gỡ nối.
    17-18 (phần trống 360): "Chưa có dữ liệu ở đây / Sàn chưa tự tạo dự án nào."
    19-20 (phần trống 1440): cùng khung trống.
    21-22 (ô Dự án 360): gõ "hồ đoi", nhóm "Trong danh mục" có 2 dòng "[MAU] Hồ Đôi · [MAU] Phường Hồ · [MAU] Chủ Một" và "... Chủ Hai", xuống dòng, không đè nhau.
    23-24 (ô Dự án 1440): cùng hai dòng, phân biệt bằng Chủ Một / Chủ Hai.
    Bản tối của mỗi cảnh đọc được, nội dung trùng bản sáng.
  network_observed: n-a (driver)
  output: |
    - 360: nút Nối danh mục chạm x=356/360 (lề phải 4px so với 16px bên trái), không bị cắt.
    Frames (cùng thư mục .acceptance-runs/danh-muc-du-an-vnre/s4-ui/20261224015136/): E16-step1..24.png = danh-sach(1-4), hop-noi(5-8), da-noi(9-12), hoi-go(13-16), phan-trong(17-20), o-du-an(21-24), thứ tự 360 sáng, 360 tối, 1440 sáng, 1440 tối.

- eval: E17
  run_id: blgzz1bkk
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E18
  run_id: minted-danh-muc-du-an-vnre-E18-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-24T01:51:36Z
  output: |
    __EXIT=0

- eval: E19
  run_id: minted-danh-muc-du-an-vnre-E19-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-24T01:51:36Z
  output: |
    60 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E20
  run_id: minted-danh-muc-du-an-vnre-E20-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E21
  run_id: minted-danh-muc-du-an-vnre-E21-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E22
  run_id: minted-danh-muc-du-an-vnre-E22-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-24T01:51:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-danh-muc-du-an-vnre-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-24T01:51:36Z

- cmd: npm run build
  run_id: minted-danh-muc-du-an-vnre-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-24T01:51:36Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-danh-muc-du-an-vnre-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-24T01:51:36Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên nhánh lẫn trên mã nền):

- E18 (chấm sàn thiết kế): không đỏ trên mã nền, nên đo bộ chấm chứ không chứng minh tính năng. Đây là chốt chống thụt lùi; người duyệt xác nhận là có chủ ý.
- E19 (chấm khuôn): như E18.

Baseline khong do

- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E1: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E2: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E3: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E5: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E6: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E7: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E8: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E9: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E10: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E11: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E12: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E13: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E14: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E15: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E17: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E20: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E21: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E22: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lượt, không eval nào cho kết quả lẫn lộn.

## Iterations

Round 1: E16 failed — ở bề ngang 1440, sau khi nối, ô «Dự án trong danh mục» bị cắt chữ, mất phường và chủ đầu tư nên không biết đã nối vào dự án nào trong hai dự án trùng tên. Trả về bước làm.

Round 2: mọi eval và lệnh suite đạt (E4 mang sang từ round 1). Soát mã còn một phát hiện trong hợp đồng (AC-4): ô danh sách vẫn có thể cắt chữ phân biệt khi tên dự án ngắn đi với chữ phân biệt dài, ca mà E16 không dựng. Xem review-findings.md; chờ người quyết.
