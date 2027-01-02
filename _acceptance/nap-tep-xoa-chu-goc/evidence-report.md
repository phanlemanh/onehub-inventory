---
schema_version: 2
feature_slug: nap-tep-xoa-chu-goc
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 986b5c1098a52e0ba00626b4bf039986dcdf3429
human_signoff: Phan Le Manh 2027-01-02
---

# Evidence Report: nap-tep-xoa-chu-goc

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-7 | test | PASS |
| E3 | AC-10 | script | PASS |
| E4 | AC-1 | test | PASS |

## Evidence

- eval: E1
  run_id: r1-l1-1-20270101195856
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-xoa-chu-goc/rang/chay.sh
  verified_at: 2027-01-01T19:58:56Z
  output: |
    Test Files  1 passed (1)
    Tests  3 passed (3)
    Test Files  1 passed (1)
    Tests  62 passed (62)
    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-xoa-chu-goc-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-xoa-chu-goc/rang/chay.sh
  verified_at: 2027-01-01T19:58:56Z
  output: |
    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-xoa-chu-goc-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-xoa-chu-goc/rang/chay.sh
  verified_at: 2027-01-01T19:58:56Z
  output: |
    cach-ly: 89 ca đạt, vai quy_hang_app, nối bằng quy_hang_login
    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-xoa-chu-goc-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-xoa-chu-goc/rang/chay.sh
  verified_at: 2027-01-01T19:58:56Z
  output: |
    E4: 56 of 56 files green, 1350 cases passed, 2722 s
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-xoa-chu-goc-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2027-01-01T19:58:56Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- cmd: npm run build
  run_id: minted-nap-tep-xoa-chu-goc-SUITE-build-r1
  exit_code: 0
  verified_at: 2027-01-01T19:58:56Z

- cmd: DATABASE_URL= make e2e
  run_id: b9qfip5nz
  exit_code: 0
  verified_at: 2027-01-01T19:58:56Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

## Known limits

## Ngoài hợp đồng

8 phát hiện nằm ngoài phạm vi đã duyệt, chờ người quyết ở Cổng 2; chi tiết ở review-findings.md.

## Analyst

none — không eval nào được đo là xanh trên cả nhánh lẫn baseline. Baseline của cả bốn eval không đo được, nên vòng này chưa chứng được eval nào đỏ trên code cũ.

### Baseline khong do

- bash _acceptance/nap-tep-xoa-chu-goc/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-xoa-chu-goc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 85b9de5c6c0d29e4cf4192be5e1c61c25888a03a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-xoa-chu-goc/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-xoa-chu-goc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 85b9de5c6c0d29e4cf4192be5e1c61c25888a03a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-xoa-chu-goc/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-xoa-chu-goc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 85b9de5c6c0d29e4cf4192be5e1c61c25888a03a — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-xoa-chu-goc/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-xoa-chu-goc/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 85b9de5c6c0d29e4cf4192be5e1c61c25888a03a — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần, không eval nào cho kết quả lẫn.

## Iterations

Round 1: E1, E2, E3, E4 và ba lệnh suite đều đạt. Mốc verified_at của E1, E3, E4 và make e2e là giờ bắt đầu lệnh ghi trong nhật ký lượt chạy dài; của E2, make check và npm run build là giờ mở vòng chấm.

### Re-pin lần 1 — 2027-01-02, do main with 495, 499, 500, 501, 502, 505 and the head of 504 merged in; the import test presses keep
run_id: repin-20270102T161241Z-13035
sha: 986b5c1098a52e0ba00626b4bf039986dcdf3429 · suites: 3 lệnh exit 0 · evals: 4/4 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/nap-tep-xoa-chu-goc/rang/bai-cu.mjs), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/nap-tep-xoa-chu-goc/rang/bai-cu.mjs), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/nap-tep-xoa-chu-goc/rang/bai-cu.mjs), E4 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/nap-tep-xoa-chu-goc/rang/bai-cu.mjs)
