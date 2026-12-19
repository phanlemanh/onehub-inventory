---
schema_version: 2
feature_slug: bo-truong-theo-loai-hinh
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 4306547eb7fcd64907cf2bb1efe3bd22466506bc
human_signoff:
---

# Evidence Report: bo-truong-theo-loai-hinh

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-5 | test | PASS |
| E7 | AC-5 | test | PASS |
| E8 | AC-6 | test | PASS |
| E9 | AC-7 | test | PASS |
| E10 | AC-2 | ui-check | PASS |
| E11 | AC-6 | script | PASS |
| E12 | AC-8 | test | PASS |
| E13 | AC-8 | script | PASS |
| E14 | AC-8 | script | PASS |
| E15 | AC-8 | script | PASS |
| E16 | AC-8 | script | PASS |

Mọi eval máy đều chạy xong và qua. Verdict REJECT đến từ một lỗi trong hợp đồng do bước rà soát tìm ra (AC-7, mức cao): đầu chế độ Gọi vẫn ghi mẫu số 5 cố định nên sai số đếm mức đủ theo loại. Chi tiết nằm ở review-findings.md, mục «Trong hợp đồng». Không eval nào khai bắt được lỗi này.

## Evidence

- eval: E1
  run_id: minted-bo-truong-theo-loai-hinh-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T11:43:36Z
  output: |
    Duration  3.67s (import 33%, transform 31%, tests 22%, environment 13%)
    __EXIT=0

- eval: E2
  run_id: minted-bo-truong-theo-loai-hinh-E2-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T11:43:36Z
  output: |
    4 passed (41.7s)
    __EXIT=0

- eval: E3
  run_id: minted-bo-truong-theo-loai-hinh-E3-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T11:43:36Z
  output: |
    2 passed (29.2s)
    __EXIT=0

- eval: E4
  run_id: minted-bo-truong-theo-loai-hinh-E4-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T11:43:36Z
  output: |
    2 passed (48.0s)
    __EXIT=0

- eval: E5
  run_id: minted-bo-truong-theo-loai-hinh-E5-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T11:43:36Z
  output: |
    Duration  328ms (import 51%, transform 44%, tests 3%, worker 1%)
    __EXIT=0

- eval: E6
  run_id: minted-bo-truong-theo-loai-hinh-E6-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T11:43:36Z
  output: |
    Duration  4.97s (tests 45%, transform 27%, import 22%, environment 6%)
    __EXIT=0

- eval: E7
  run_id: minted-bo-truong-theo-loai-hinh-E7-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T11:43:36Z
  output: |
    Duration  24.85s (tests 95%, transform 3%, import 1%)
    __EXIT=0

- eval: E8
  run_id: minted-bo-truong-theo-loai-hinh-E8-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T11:43:36Z
  output: |
    Duration  25.24s (tests 97%, transform 2%, import 1%)
    __EXIT=0

- eval: E9
  run_id: minted-bo-truong-theo-loai-hinh-E9-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T11:43:36Z
  output: |
    Duration  4.95s (import 44%, transform 32%, environment 21%, tests 3%)
    __EXIT=0

- eval: E10
  run_id: minted-bo-truong-theo-loai-hinh-E10-r5
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-19T11:43:36Z
  screenshot: evidence/E10-step1-ho-so-can-ho-360-sang.png
  observed: |
    Step 1/2 (apartment, 360, light/dark): Căn hộ section lists Loại căn 3PN, Toà [MAU] Toà C1, Loại hình Căn hộ, Diện tích, Hướng, Tầng 13, Trục 06, Phòng ngủ, Dự án (wraps onto two lines, not cut). There is no Số tầng, Hoàn thiện, Vị trí lô or Loại thấp tầng. Labels and values are in two aligned columns, with no horizontal scroll. The dark image is legible. Step 3/4 (apartment, 1440, light/dark): same fields in the right-hand panel, aligned, readable in both themes. Step 5/6 (townhouse LK01-01, 360): Loại căn —, Dây LK01, Loại hình Nhà phố, Diện tích 96,5 m², Hướng —, Số tầng 4, Hoàn thiện Thô, Vị trí lô Lô góc, Loại thấp tầng Liền kề, Phòng ngủ —, and no Tầng row. The dark image is legible and aligned. Step 7/8 (townhouse, 1440, light/dark): the same four low-rise fields with values, aligned, legible. Step 9 (villa BT01-01, 1440, light): Loại hình Biệt thự, Số tầng 3, Hoàn thiện Hoàn thiện cơ bản, Vị trí lô Lô góc, Loại thấp tầng Song lập, no Tầng, aligned. Step 10 (townhouse draft, 1440): "Căn mới" with a Bản nháp badge. Mã căn LK01-02 and Loại hình "Theo danh mục · Nhà phố" are already filled. Số tầng 4, Hoàn thiện ngoài, Vị trí lô Lô giữa and Loại thấp tầng Liền kề are read-only values. Phòng ngủ is a blank input marked "Không bắt buộc". No text is cut and labels are aligned. Step 11 (unknown-type draft, 1440): Mã căn is filled, and Toà, Căn, Loại hình ("Theo danh mục" chooser), Diện tích and Hướng are inputs. There are no low-rise rows and the badge reads "Chưa đủ để rao". No text is cut. Step 12 (unknown-type record, 414, light): the title is cut to "ZZ-anh-414-..." (known limit). Loại hình —, Loại căn —, Toà [Toà] ZZ, Dự án —. Mức đủ 1/6 with Còn thiếu: Loại hình, Nội thất, Pháp lý, Tài chính, Hiện trạng. No horizontal scroll. Step 13 (same record, edit state, 414): Giá chào input at the top, and a "Loại hình" row with a dropdown opened in place with options Căn hộ, Nhà phố, Biệt thự, Đất and Theo danh mục (the last ticked). Thôi/Lưu buttons at the bottom. No horizontal scroll.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-bo-truong-theo-loai-hinh-E11-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T11:43:36Z
  output: |
    2 passed (46.6s)
    __EXIT=0

- eval: E12
  run_id: minted-bo-truong-theo-loai-hinh-E12-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T11:43:36Z
  output: |
    at least ~594ms faster with isolate: false — reuses workers across files instead of one per file
    __EXIT=0

- eval: E13
  run_id: minted-bo-truong-theo-loai-hinh-E13-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh
  verified_at: 2026-12-19T11:43:36Z
  output: |
    2 passed (18.2s)
    __EXIT=0

- eval: E14
  run_id: minted-bo-truong-theo-loai-hinh-E14-r5
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-19T11:43:36Z
  output: |
    10 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E15
  run_id: minted-bo-truong-theo-loai-hinh-E15-r5
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-19T11:43:36Z
  output: |
    __EXIT=0

- eval: E16
  run_id: minted-bo-truong-theo-loai-hinh-E16-r5
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-19T11:43:36Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bo-truong-theo-loai-hinh-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-19T11:43:36Z

- cmd: npm run build
  run_id: minted-bo-truong-theo-loai-hinh-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-19T11:43:36Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh khung chạy chứ không chứng minh tính năng; nên viết lại để khẳng định hành vi mới hoặc xác nhận là lưới hồi quy có chủ ý):
- E14 (design.khuon): xanh trên baseline. Lưới bắt buộc của kho, giữ có chủ ý.
- E15 (design.floor): xanh trên baseline. Lưới bắt buộc của kho, giữ có chủ ý.

Baseline không đo:
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E1: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E2: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E3: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E4: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E5: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E6: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E7: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E8: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E9: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E11: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E12: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh E13: bo qua baseline: tep _acceptance/bo-truong-theo-loai-hinh/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 535e52d6ef11242056202e176fef2f6d0ca42a8b — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 5: mọi eval máy xanh; REJECT vì rà soát tìm một lỗi trong hợp đồng (AC-7, mức cao): đầu chế độ Gọi còn mẫu số 5 cố định, lệch với luật đếm theo loại. Trả về cho bước làm. Lịch sử các round 1 đến 4 giữ ở run-log.
