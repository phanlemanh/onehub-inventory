---
schema_version: 2
feature_slug: nap-tep-gia-kbp-giu-nghia-phi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 9c2b99f89dc1133c00bbf9d185d0d5b6a1823fb3
human_signoff:
---

# Evidence Report: nap-tep-gia-kbp-giu-nghia-phi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-3 | test | PASS |
| E2 | AC-1 | test | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-5 | test | PASS |
| E5 | AC-4 | test | PASS |
| E6 | AC-4 | test | PASS |
| E7 | AC-4 | ui-check | PASS |
| E8 | AC-3 | test | PASS |
| E9 | AC-3 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-gia-kbp-giu-nghia-phi-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh
  verified_at: 2027-01-02T08:29:36Z
  output: |
    the box comes back ticked once the person picks the column: red with «AssertionError: the box is ticked again after a pick: expected true to be false»

    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-gia-kbp-giu-nghia-phi-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh
  verified_at: 2027-01-02T08:29:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-gia-kbp-giu-nghia-phi-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh
  verified_at: 2027-01-02T08:29:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E4
  run_id: r1-l4-1-20270102082936
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh
  verified_at: 2027-01-02T08:29:36Z
  output: |
    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-gia-kbp-giu-nghia-phi-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh
  verified_at: 2027-01-02T08:29:36Z
  output: |
    a paste is guessed from the boxes: red with «AssertionError: a file with every box unticked lost the fee»

    __EXIT=0

- eval: E6
  run_id: minted-nap-tep-gia-kbp-giu-nghia-phi-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh
  verified_at: 2027-01-02T08:29:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E7
  run_id: minted-nap-tep-gia-kbp-giu-nghia-phi-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2027-01-02T08:29:36Z
  screenshot: evidence/E7-ghep-cot-1024-light.png
  observed: |
    Đã mở cả 8 ảnh bằng Read.

    step1 (Ghép cột 1024 sáng), sàn «[Sàn thử giá KBP c1024]», tệp gia.csv 3 dòng, đang ở bước 2, có nhãn «Không còn câu nào». Dòng «Căn» lấy từ «Mã căn», ô «Gọi cột này là «Mã căn» trên bảng» được đánh dấu. Dòng «Giá chào» lấy từ «Giá KBP», ô cạnh câu «Gọi cột này là «Giá KBP» trên bảng» để trống; câu xuống 2 dòng và đọc được trọn. Nút «Quay lại» và «Tiếp (0)» chưa bấm.

    step2 (Ghép cột 1024 tối): cùng bố cục và nội dung trên nền tối; ô «Giá KBP» trống, câu đọc được trọn.

    step3 (Ghép cột 1440 sáng): ô «Giá KBP» trống, câu nằm trên một dòng, trọn vẹn; ô «Mã căn» được đánh dấu.

    step4 (Ghép cột 1440 tối): như step3 trên nền tối; ô «Giá KBP» trống, câu trọn vẹn.

    step5 (Bảng hàng 1024 sáng): đã cuộn ngang tới hai cột giá. Cột giá tên «Giá chào» (không phải «Giá KBP») và cột «Về tay» cùng thấy đủ; ba dòng S1.01-0501/0502/0503 có Giá chào và Về tay đều là 3 tỷ, 3,01 tỷ, 3,02 tỷ. Chữ «[Tên] Giá KBP» ở cột Đầu chủ là tên người thử, không phải tên cột.

    step6 (Bảng hàng 1024 tối): cùng tiêu đề và số như step5. Ghi chú ngoài tiêu chí: giữa cột «#» và «Mã căn» lộ vài mẩu ký tự của cột đang cuộn phía sau; không che hai cột giá.

    step7 (Bảng hàng 1440 sáng): tiêu đề «Giá chào» và «Về tay»; ba dòng đều có số 3 tỷ, 3,01 tỷ, 3,02 tỷ ở cả hai cột.

    step8 (Bảng hàng 1440 tối): như step7 trên nền tối; «Giá chào», «Về tay» có số.
  network_observed: n-a (driver)

- eval: E8
  run_id: minted-nap-tep-gia-kbp-giu-nghia-phi-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh
  verified_at: 2027-01-02T08:29:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

- eval: E9
  run_id: minted-nap-tep-gia-kbp-giu-nghia-phi-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh
  verified_at: 2027-01-02T08:29:36Z
  output: |
    may-phu-xuat-xu: Mini M6 phu

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-gia-kbp-giu-nghia-phi-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2027-01-02T08:29:36Z

- cmd: npm run build
  run_id: minted-nap-tep-gia-kbp-giu-nghia-phi-SUITE-build-r1
  exit_code: 0
  verified_at: 2027-01-02T08:29:36Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-gia-kbp-giu-nghia-phi-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2027-01-02T08:29:36Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được ghi là xanh ở cả HEAD lẫn baseline. Baseline của mọi eval là n-a, nên vòng này chưa có phép so A/B nào cho thấy eval phân biệt được code cũ với code mới.

Baseline khong do

- bash _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ac5cf30925eee78174a18e733761e568cc3f03ae — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ac5cf30925eee78174a18e733761e568cc3f03ae — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ac5cf30925eee78174a18e733761e568cc3f03ae — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ac5cf30925eee78174a18e733761e568cc3f03ae — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ac5cf30925eee78174a18e733761e568cc3f03ae — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ac5cf30925eee78174a18e733761e568cc3f03ae — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh E8: bo qua baseline: tep _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ac5cf30925eee78174a18e733761e568cc3f03ae — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh E9: bo qua baseline: tep _acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ac5cf30925eee78174a18e733761e568cc3f03ae — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1–E9 và ba lệnh suite (make check, npm run build, make e2e) đều đạt.
