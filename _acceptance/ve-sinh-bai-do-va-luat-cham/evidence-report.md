---
schema_version: 2
feature_slug: ve-sinh-bai-do-va-luat-cham
verdict: REJECT
failed_evals: ["E2"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: a7437eeb2ad373eae268f5e0fb7e12fc4e0882de
human_signoff:
---

# Evidence Report: ve-sinh-bai-do-va-luat-cham

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | REJECT |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E8t | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |

Lệnh fail không gắn eval: không có. Lệnh duy nhất đỏ là lệnh của E2 (`node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs --tu-kiem --cho 60`): dòng cuối báo dữ liệu CI thật ĐỎ, dù 9/9 bản phá đỏ đúng thông điệp.

## Evidence

- eval: E1
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-11-29T03:47:11Z
  output: |
    phep-nang: theo câu ba-phep-nang = K · 2 phép đổi · trường khác giữ nguyên

- eval: E2
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E2-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs
  verified_at: 2026-11-29T03:47:11Z
  output: |
    DO vat-lanh — doc-ci: lượt dùng lại ở d14549be có mã khác đầu nhánh
    ok pha-e2e-db-do — doc-ci: e2e-db trên a7437eeb không xanh (failure)
    ok pha-chua-xong — doc-ci: lượt CI trên a7437eeb chưa xong (in_progress)
    ok pha-thieu-viec — doc-ci: lượt CI trên a7437eeb không có việc e2e-db
    ok pha-sai-commit — doc-ci: lượt CI của 00000000, không phải a7437eeb
    ok pha-thieu-co-phien — doc-ci: lượt dùng lại ở d14549be có mã khác đầu nhánh
    ok pha-chap-chon — doc-ci: lượt dùng lại ở d14549be có mã khác đầu nhánh
    ok pha-dung-lai-ma-khac — doc-ci: lượt dùng lại ở d14549be có mã khác đầu nhánh
    ok pha-dung-lai-do — doc-ci: lượt dùng lại (run 46215607704) không xanh (failure)
    ok pha-dung-lai-sai-commit — doc-ci: lượt dùng lại (run 46215607704) không chạy ở d14549be
    tu-kiem: dữ liệu thật ĐỎ · 9/9 bản phá đỏ đúng thông điệp

- eval: E3
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-11-29T03:47:11Z
  output: |
    mien-phi: 11 hồ sơ miễn phí tính lại trên d14549be · 11/11 đã khai, bộ lọc áp · cổng không nêu hồ sơ nào là cũ ngoài hai hồ sơ của phần (b)

- eval: E4
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-11-29T03:47:11Z
  output: |
    luat-khai: 89 mục mới hoặc đổi ở 11 hồ sơ, 0 lệch luật

- eval: E5
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-11-29T03:47:11Z
  output: |
    chi-paths: 11 hồ sơ, mọi trường ngoài paths giữ nguyên · dòng paths không cần đổi giữ nguyên byte

- eval: E6
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-11-29T03:47:11Z
  output: |
    bo-chung: 4 phép chạy cả bộ · theo câu phep-chay-ca-bo = hop · lời của chủ kho

- eval: E7
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-11-29T03:47:11Z
  output: |
    no: 49 hồ sơ bộ lọc chưa áp = 49 dòng nợ · mọi lý do đúng (khai thử 47 hồ sơ trên a7437eeb, gốc d14549be)

- eval: E8
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-11-29T03:47:11Z
  output: |
    kiem-vung: 91 hồ sơ đọc được · 42 bộ lọc áp · 49 trong danh sách nợ · 0 lỗi

- eval: E8t
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E8t-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-11-29T03:47:11Z
  output: |
    tu-kiem: vật lành xanh · 4/4 bản phá đỏ đúng thông điệp

- eval: E9
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs
  verified_at: 2026-11-29T03:47:11Z
  output: |
    cho-chay: theo câu cho-chay-phep-chan = ci · máy không đổi .github/workflows/ · bước chưa có trong ci.yml — đoạn soạn sẵn ở buoc-ci.md, chờ chủ kho thêm

- eval: E10
  run_id: minted-ve-sinh-bai-do-va-luat-cham-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs
  verified_at: 2026-11-29T03:47:11Z
  output: |
    tu-kiem-neo: 3 phép so khoảng · 0 phép đọc origin/main hay điểm rẽ (4 tệp đo) · bản chép có commit sau đỉnh chạm vùng → 3/3 vẫn xanh

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ve-sinh-bai-do-va-luat-cham-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-11-29T03:47:11Z

- cmd: npm run build
  run_id: minted-ve-sinh-bai-do-va-luat-cham-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-11-29T03:47:11Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ve-sinh-bai-do-va-luat-cham-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-11-29T03:47:11Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào xanh ở cả đầu nhánh lẫn baseline; mọi baseline đều n-a nên chưa có eval nào được chứng là phân biệt (xem mục dưới).

Baseline khong do
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --phep-nang --khoang: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base d14549be7e036215b6de3585be366182c18071be — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs --tu-kiem --cho 60: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/doc-ci.mjs co o cay dang kiem nhung chua co o merge-base d14549be7e036215b6de3585be366182c18071be — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs --mien-phi --khoang: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs co o cay dang kiem nhung chua co o merge-base d14549be7e036215b6de3585be366182c18071be — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs --luat-khai --khoang: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs co o cay dang kiem nhung chua co o merge-base d14549be7e036215b6de3585be366182c18071be — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs --chi-paths --khoang: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs co o cay dang kiem nhung chua co o merge-base d14549be7e036215b6de3585be366182c18071be — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs --bo-chung --khoang: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs co o cay dang kiem nhung chua co o merge-base d14549be7e036215b6de3585be366182c18071be — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs --no --khoang: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs co o cay dang kiem nhung chua co o merge-base d14549be7e036215b6de3585be366182c18071be — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs co o cay dang kiem nhung chua co o merge-base d14549be7e036215b6de3585be366182c18071be — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs --tu-kiem: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs co o cay dang kiem nhung chua co o merge-base d14549be7e036215b6de3585be366182c18071be — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs --cho-chay: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs co o cay dang kiem nhung chua co o merge-base d14549be7e036215b6de3585be366182c18071be — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs --tu-kiem-neo: bo qua baseline: tep _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem.mjs co o cay dang kiem nhung chua co o merge-base d14549be7e036215b6de3585be366182c18071be — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lần, không eval nào có phương sai.

## Iterations

Round 1: E2 failed — doc-ci đọc dữ liệu CI thật ra đỏ vì lượt dùng lại khác đầu nhánh ở phần docs hoặc wiki (xem review-findings.md, AC-2). Returned to implementation.
