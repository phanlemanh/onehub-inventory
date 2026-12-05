---
schema_version: 2
feature_slug: ve-sinh-bai-do-va-luat-cham
verdict: REJECT
failed_evals: ["E7","E3t","E4t","E7t"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2cb56e80c859bcd4eba2048039af21775961b4f0
human_signoff:
---

# Evidence Report: ve-sinh-bai-do-va-luat-cham

Round 3. Bốn eval đỏ: E7, E3t, E4t, E7t. Nguyên nhân chung nằm ở một dòng nợ sai lý do trong danh sách nợ (hồ sơ khung-luoi-va-ngan-chi-tiet), kéo theo ba phép tự kiểm đỏ theo.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | FAIL |
| E8 | AC-8 | script | PASS |
| E8t | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E1t | AC-1 | script | PASS |
| E3t | AC-3 | script | FAIL |
| E4t | AC-4 | script | FAIL |
| E4t2 | AC-4 | script | PASS |
| E5t | AC-5 | script | PASS |
| E6t | AC-6 | script | PASS |
| E7t | AC-7 | script | FAIL |
| E9t | AC-9 | script | PASS |
| E9t2 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    phep-nang: theo câu ba-phep-nang = K · 2 phép đổi · trường khác giữ nguyên

- eval: E2
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    tu-kiem: dữ liệu thật xanh · 14/14 bản phá đỏ đúng thông điệp

- eval: E3
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    mien-phi: 2 hồ sơ miễn phí tính lại trên bd722168 · 2/2 đã khai, bộ lọc áp · cổng không nêu hồ sơ nào là cũ ngoài hai hồ sơ của phần (b)

- eval: E4
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    luat-khai: 74 mục mới hoặc đổi ở 12 hồ sơ, 0 lệch luật

- eval: E5
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    chi-paths: 12 hồ sơ, mọi trường ngoài paths giữ nguyên · dòng paths không cần đổi giữ nguyên byte

- eval: E6
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    bo-chung: 2 phép chạy cả bộ · theo câu phep-chay-ca-bo = hop · lời của chủ kho

- eval: E7
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E7-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    DO no: lý do sai: khung-luoi-va-ngan-chi-tiet (khai thử mà không cũ)

- eval: E8
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    kiem-vung: 121 hồ sơ đọc được · 60 bộ lọc áp · 61 trong danh sách nợ · 0 lỗi

- eval: E8t
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E8t-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    tu-kiem: vật lành xanh · 4/4 bản phá đỏ đúng thông điệp

- eval: E9
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    cho-chay: theo câu cho-chay-phep-chan = ci-may · máy thêm đúng một bước vào .github/workflows/ci.yml theo lời chủ kho · bước đứng sau bước tải kit, không được phép đỏ · khoảng chỉ thêm đúng hai d

- eval: E10
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    tu-kiem-neo: 3 phép so khoảng · 0 phép đọc origin/main hay điểm rẽ (7 tệp đo) · bản chép có commit sau đỉnh chạm vùng → 3/3 vẫn xanh · bỏ neo thì E5 đỏ

- eval: E1t
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E1t-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    pha phep-nang: vật lành xanh · bản phá đỏ đúng thông điệp

- eval: E3t
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E3t-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    ok vat-lanh — mien-phi: 2 hồ sơ miễn phí tính lại trên bd722168 · 2/2 đã khai, bộ lọc áp
    DO ban-pha — mien-phi: 2 hồ sơ miễn phí tính lại trên bd722168 · 2/2 đã khai, bộ lọc áp (bản phá không đỏ)
    DO pha-mien-phi: bản phá không đỏ đúng (chờ «DO mien-phi: chưa khai: bang-hang-dung-tay-nhu-sheet»)

- eval: E4t
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E4t-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    pha luat-khai: vật lành xanh · bản phá đỏ đúng thông điệp
    ok vat-lanh — luat-khai: 74 mục mới hoặc đổi ở 12 hồ sơ, 0 lệch luật
    DO ban-pha — DO luat-khai: khuon-tao-moi-va-luat-truong:E3 đổi src/modules/listings/ui/record-parts/** thành src/modules/listings/ui/record-parts/*.tsx, bảng nói giữ (từng có tệp khớp)
    DO pha-luat-khai: bản phá không đỏ đúng (chờ «DO luat-khai: khuon-tao-moi-va-luat-truong:E3 đổi src/modules/listings/ui/record-parts/ thành src/modules/listings/ui/record-parts/*.tsx»)

- eval: E4t2
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E4t2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    tu-kiem-va: 2/2 ca đúng

- eval: E5t
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E5t-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    pha chi-paths: vật lành xanh · bản phá đỏ đúng thông điệp

- eval: E6t
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E6t-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    pha bo-chung: vật lành xanh · bản phá đỏ đúng thông điệp

- eval: E7t
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E7t-r3
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    DO vat-lanh — DO no: lý do sai: khung-luoi-va-ngan-chi-tiet (khai thử mà không cũ)
    ok ban-pha — DO no: thiếu dòng nợ: adopt-design-assembly
    DO pha-no: vật lành không xanh

- eval: E9t
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E9t-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    pha cho-chay: vật lành xanh · bản phá đỏ đúng thông điệp

- eval: E9t2
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E9t2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T06:35:07Z
  output: |
    pha cho-chay: vật lành xanh · bản phá đỏ đúng thông điệp

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ve-sinh-bai-do-va-luat-cham-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-05T06:35:07Z

- cmd: npm run build
  run_id: minted-ve-sinh-bai-do-va-luat-cham-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-05T06:35:07Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ve-sinh-bai-do-va-luat-cham-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-05T06:35:07Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều red trên baseline (có phân biệt). Lưu ý thực tế: không eval nào chạy được trên baseline (xem mục dưới), nên không có eval nào được xác nhận là có phân biệt.

Lệnh fail không gắn eval: không có. Bốn lệnh đỏ đều gắn eval (E7, E3t, E4t, E7t):
- E7: lý do dòng nợ của khung-luoi-va-ngan-chi-tiet sai, vì khai thử trên bản chép mà cổng không nêu hồ sơ là cũ.
- E3t: bản phá của phép mien-phi không đỏ; chờ «DO mien-phi: chưa khai: bang-hang-dung-tay-nhu-sheet» mà phép đo vẫn xanh.
- E4t: lượt thứ hai (--thu-muc) đỏ khác chờ; hồ sơ khuon-tao-moi-va-luat-truong:E3 đổi record-parts/** thành record-parts/*.tsx mà bảng nói giữ, thông điệp không khớp dạng chờ.
- E7t: vật lành của phép no không xanh vì chính E7 đang đỏ.

### Baseline khong do

- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --phep-nang --khoang: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs --tu-kiem --cho 60 --dem-tep login.spec.ts,va-dang-nhap.spec.ts,members.spec.ts,app-shell-doi-san.spec.ts --goc-dem a97c71d: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs --mien-phi --khoang: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs --luat-khai --khoang: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs --chi-paths --khoang: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs --bo-chung --khoang: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs --no --khoang: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs --tu-kiem: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs --cho-chay: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --tu-kiem-neo: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha phep-nang && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha phep-nang --run-log: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha mien-phi: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha luat-khai && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha luat-khai --thu-muc: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --tu-kiem-va: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha chi-paths && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha chi-paths --run-log && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha chi-paths --bao-cao: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha bo-chung: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha no: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay --lap && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay --sua-khac && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay --them-dong && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay --tep-khac && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay --truoc-kit && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay --dong-khac && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay --khong-buoc: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay --lap: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy nhiều lần đều đồng đều (không eval nào có runs lớn hơn 1).

## Iterations

Round 3: E7, E3t, E4t, E7t failed — dòng nợ của khung-luoi-va-ngan-chi-tiet có lý do sai (khai thử mà không cũ) làm E7 đỏ và kéo E7t; bản phá của E3t không đỏ đúng chờ; lượt --thu-muc của E4t đỏ khác chờ. Dữ liệu round 1 và 2 không có trong đầu vào của bước này. Returned to implementation / escalate to user nếu đây là round cuối.
