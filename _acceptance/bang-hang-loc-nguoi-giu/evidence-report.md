---
schema_version: 2
feature_slug: bang-hang-loc-nguoi-giu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 162df399298beb0699bae643abfc622f747a9b9f
human_signoff: Manh Phan 2026-12-21
---

# Evidence Report: bang-hang-loc-nguoi-giu

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-4 | script | PASS |
| E4 | AC-4, AC-5, AC-7 | script | PASS |
| E5 | AC-6 | script | PASS |
| E6 | AC-8 | script | PASS |
| E7 | AC-8 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-1 | script | PASS |
| E10 | AC-1 | ui-check | PASS |
| E11 | AC-10 | script | PASS |
| E12 | AC-8 | script | PASS |
| E13 | AC-9, AC-8, AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-loc-nguoi-giu-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T23:35:50Z
  output: |
    dem-ca: đủ 6 ca, không ca nào bỏ qua

- eval: E2
  run_id: minted-bang-hang-loc-nguoi-giu-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T23:35:50Z
  output: |
    dem-ca: đủ 15 ca, không ca nào bỏ qua

- eval: E3
  run_id: minted-bang-hang-loc-nguoi-giu-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T23:35:50Z
  output: |
    dem-ca: đủ 37 ca, không ca nào bỏ qua

- eval: E4
  run_id: r4-l4-1-20261220233550
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T23:35:50Z
  output: |
    dem-ca: đủ 8 ca, không ca nào bỏ qua

- eval: E5
  run_id: minted-bang-hang-loc-nguoi-giu-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T23:35:50Z
  output: |
    dem-ca: đủ 2 ca, không ca nào bỏ qua

- eval: E6
  run_id: minted-bang-hang-loc-nguoi-giu-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T23:35:50Z
  output: |
    dem-ca: đủ 16 ca, không ca nào bỏ qua

- eval: E7
  run_id: minted-bang-hang-loc-nguoi-giu-E7-r4
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-20T23:35:50Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E8
  run_id: minted-bang-hang-loc-nguoi-giu-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T23:35:50Z
  output: |
    lượt thật từ ea4860b8b + 28f165ddb + 4383634d2, 11 tệp cũ đổi: xanh

- eval: E9
  run_id: minted-bang-hang-loc-nguoi-giu-E9-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T23:35:50Z
  output: |
    26 tệp giao diện ngoài bản đồ

- eval: E10
  run_id: 20261220233550
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-20T23:35:50Z
  screenshot: evidence/E10-1440-light-1-dau-bang.png
  observed: |
    1440 sáng bước 1: cột Đầu chủ đứng ngay sau Về tay, có nút lọc Chọn ở đầu cột; hàng 1, 2 ghi "Chưa ai giữ", hàng 3, 4 ghi "[Tên] P", "[Tên] Q"; không lộ mã căn; chân bảng "4 dòng". Bước 2: danh sách lọc mở dưới cột, không bị che, đếm 2/1/1 cộng đủ 4. Bước 3: dải "Đang lọc: Đầu chủ: Chưa ai giữ", chân bảng "2 / 4 dòng".
    360 (thẻ): dòng "Đầu chủ · Chưa ai giữ" hoặc tên dưới dòng diện tích; bảng lọc "Lọc" hiện đủ giá trị, "Lọc (1)" và "2 / 4 dòng" ở bước 3. Tối giống sáng, chữ, ô chọn, chip và viền tiêu điểm đều đọc được; không thấy mâu thuẫn với kỳ vọng.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-bang-hang-loc-nguoi-giu-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T23:35:50Z
  output: |
    dem-ca: đủ mọi ca, không ca nào bỏ qua

- eval: E12
  run_id: minted-bang-hang-loc-nguoi-giu-E12-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T23:35:50Z
  output: |
    dem-ca: đủ 12 ca, không ca nào bỏ qua

- eval: E13
  run_id: r4-l12-1-20261220233550
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T23:35:50Z
  output: |
    dem-ca: đủ 13 ca, không ca nào bỏ qua

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bang-hang-loc-nguoi-giu-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-20T23:35:50Z

- cmd: npm run build
  run_id: minted-bang-hang-loc-nguoi-giu-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-20T23:35:50Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline): E9 (`design-floor-khuon.mjs --kiem`), là bước chấm khuôn giữ chiều hồi quy có chủ ý.

Baseline khong do
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E1: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E2: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E3: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E4: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E5: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E6: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E8: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E11: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E12: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E13: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ea4860b8b42df40673ebeb5d0117a26c4dbed456 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 4: E1 đến E13 đều xanh, không eval nào hỏng, không mục chờ người chấm; bản này thay toàn bộ nội dung round cũ.

### Re-pin lần 1 — 2026-12-21, do gộp 18d (#383) và DT-2+DT-3 (#390) vào cây qua main 3aab92c6; bài E11 đổi replace sang replaceAll theo CodeQL; khai danh sách tự chọn chosen-inventory-6 (G-1912-284)
run_id: repin-20261221T122444Z-19832
sha: 162df399298beb0699bae643abfc622f747a9b9f · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E10 · diff chạm vật đo ngoài làn máy: E10 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (vùng bị chạm: ontology/labels.yaml), E2 (vùng bị chạm: src/modules/listings/ui/listing-record-full.tsx), E3 (vùng bị chạm: tests/bang-hang-loc-nguoi-giu.test.ts), E4 (vùng bị chạm: src/modules/listings/events.ts), E5 (vùng bị chạm: src/modules/listings/events.ts), E6 (vùng bị chạm: src/modules/listings/ui/listing-record-full.tsx), E7 (lệnh trùng một suite chung — suite luôn chạy), E8 (vùng bị chạm: tests/bang-hang-loc-nguoi-giu.test.ts), E9 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E11 (vùng bị chạm: tests/bang-hang-loc-nguoi-giu.test.ts), E12 (vùng bị chạm: src/modules/listings/ui/listing-record-full.tsx), E13 (vùng bị chạm: src/modules/listings/events.ts)
