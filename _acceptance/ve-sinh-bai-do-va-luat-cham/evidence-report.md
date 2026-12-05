---
schema_version: 2
feature_slug: ve-sinh-bai-do-va-luat-cham
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1b5065ea866eca26e53fc1c831cb1153a1e42db4
human_signoff:
---

# Evidence Report: ve-sinh-bai-do-va-luat-cham

Round 4. Mọi eval của hồ sơ đều xanh, nhưng một lệnh suite không gắn eval nào đỏ: `DATABASE_URL= make e2e` (1 bài đỏ: `tests/e2e/sua-ca-ho-so.spec.ts:398`, «rời khi đang sửa › Đóng», chờ 5000ms không thấy rời màn). Vì lệnh này đỏ nên verdict là REJECT; không eval nào bị gán vào lệnh ấy.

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
| E8t | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E1t | AC-1 | script | PASS |
| E4t | AC-4 | script | PASS |
| E4t2 | AC-4 | script | PASS |
| E5t | AC-5 | script | PASS |
| E6t | AC-6 | script | PASS |
| E7t | AC-7 | script | PASS |
| E9t | AC-9 | script | PASS |
| E9t2 | AC-9 | script | PASS |

không chạy theo hồ sơ: E3t

## Evidence

- eval: E1
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    phep-nang: theo câu ba-phep-nang = K · 2 phép đổi · trường khác giữ nguyên

- eval: E2
  run_id: 47501666592
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    tu-kiem: dữ liệu thật xanh · 14/14 bản phá đỏ đúng thông điệp

- eval: E3
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    mien-phi: 2 hồ sơ miễn phí tính lại trên bd722168 · 2/2 đã khai, bộ lọc áp · cổng không nêu hồ sơ nào là cũ ngoài hai hồ sơ của phần (b)

- eval: E4
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    luat-khai: 74 mục mới hoặc đổi ở 12 hồ sơ, 0 lệch luật

- eval: E5
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    chi-paths: 12 hồ sơ, mọi trường ngoài paths giữ nguyên · dòng paths không cần đổi giữ nguyên byte

- eval: E6
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    bo-chung: 2 phép chạy cả bộ · theo câu phep-chay-ca-bo = hop · lời của chủ kho

- eval: E7
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    no: 61 hồ sơ bộ lọc chưa áp = 61 dòng nợ · mọi lý do đúng (khai thử 59 hồ sơ trên 1b5065ea, gốc bd722168)

- eval: E8
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    kiem-vung: 121 hồ sơ đọc được · 60 bộ lọc áp · 61 trong danh sách nợ · 0 lỗi

- eval: E8t
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E8t-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    tu-kiem: vật lành xanh · 4/4 bản phá đỏ đúng thông điệp

- eval: E9
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    cho-chay: theo câu cho-chay-phep-chan = ci-may · máy thêm đúng một bước vào .github/workflows/ci.yml theo lời chủ kho · bước đứng sau bước tải kit, không được phép đỏ · khoảng chỉ thêm đúng hai d

- eval: E10
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    tu-kiem-neo: 3 phép so khoảng · 0 phép đọc origin/main hay điểm rẽ (7 tệp đo) · bản chép có commit sau đỉnh chạm vùng → 3/3 vẫn xanh · bỏ neo thì E5 đỏ

- eval: E1t
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E1t-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    pha phep-nang: vật lành xanh · bản phá đỏ đúng thông điệp

- eval: E4t
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E4t-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    pha luat-khai: vật lành xanh · bản phá đỏ đúng thông điệp

- eval: E4t2
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E4t2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    tu-kiem-va: 2/2 ca đúng

- eval: E5t
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E5t-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    pha chi-paths: vật lành xanh · bản phá đỏ đúng thông điệp

- eval: E6t
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E6t-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    pha bo-chung: vật lành xanh · bản phá đỏ đúng thông điệp

- eval: E7t
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E7t-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    pha no: vật lành xanh · bản phá đỏ đúng thông điệp

- eval: E9t
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E9t-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    pha cho-chay: vật lành xanh · bản phá đỏ đúng thông điệp

- eval: E9t2
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E9t2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-12-05T08:56:40Z
  output: |
    pha cho-chay: vật lành xanh · bản phá đỏ đúng thông điệp

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ve-sinh-bai-do-va-luat-cham-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-05T08:56:40Z

- cmd: npm run build
  run_id: minted-ve-sinh-bai-do-va-luat-cham-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-05T08:56:40Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ve-sinh-bai-do-va-luat-cham-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 2
  verified_at: 2026-12-05T08:56:40Z
  output: |
    1 failed: tests/e2e/sua-ca-ho-so.spec.ts:398 «rời khi đang sửa › Đóng» — "left after Đóng", timeout 5000ms while waiting on the predicate
    1533 skipped, 1718 passed (11.7m)
    Lệnh này không gắn eval nào.

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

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
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha luat-khai && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha luat-khai --thu-muc: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --tu-kiem-va: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha chi-paths && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha chi-paths --run-log && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha chi-paths --bao-cao: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha bo-chung: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha no: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay --lap && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay --sua-khac && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay --them-dong && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay --tep-khac && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay --truoc-kit && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay --dong-khac && node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay --khong-buoc: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --pha cho-chay --lap: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base bd7221689789c6ad367b49733bf252d3dc434cef — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 4: mọi eval xanh, nhưng lệnh suite `DATABASE_URL= make e2e` đỏ ở một bài (tests/e2e/sua-ca-ho-so.spec.ts:398, «Đóng» không rời màn sau 5000ms), không gắn eval nào. Verdict REJECT. Round 3 trước đó đã ghi REJECT ở trần số vòng (commit b6ddfb80); phạm vi được thu hẹp và chủ kho duyệt lại (a88e93f6) trước vòng này.
