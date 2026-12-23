---
schema_version: 2
feature_slug: bai-man-sinh-chay-song-song
verdict: REJECT
failed_evals: [E2]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: fc0bdfd9ec1c04451ef9443b9b5241e810ec2d20
human_signoff:
---

# Evidence Report: bai-man-sinh-chay-song-song

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | FAIL |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bai-man-sinh-chay-song-song-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh
  verified_at: 2026-12-23T06:19:15Z
  output: |
    E1: đạt

    __EXIT=0

- eval: E2
  run_id: minted-bai-man-sinh-chay-song-song-E2-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh
  verified_at: 2026-12-23T06:19:15Z
  output: |
    KHÔNG đạt: E2: cách xếp trên cây thật
    chay: 99 bài chạy, 9 nhóm, 0 nhóm ở hai tiến trình, 0 cặp chồng giờ trong nhóm, cao nhất 4 nhóm cùng lúc
    KHÔNG đạt: chỉ 99 bài chạy
    đỏ đúng: bản của main → KHÔNG đạt: cả bộ nằm trên 1 tiến trình
    KHÔNG đạt: E2: số bài chạy 99 và 285
    E2: KHÔNG đạt

    __EXIT=1

- eval: E3
  run_id: minted-bai-man-sinh-chay-song-song-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh
  verified_at: 2026-12-23T06:19:15Z
  output: |
    E3: đạt

    __EXIT=0

- eval: E4
  run_id: minted-bai-man-sinh-chay-song-song-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh
  verified_at: 2026-12-23T06:19:15Z
  output: |
    E4: đạt

    __EXIT=0

- eval: E5
  run_id: minted-bai-man-sinh-chay-song-song-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh
  verified_at: 2026-12-23T06:19:15Z
  output: |
    E5: đạt

    __EXIT=0

- eval: E6
  run_id: minted-bai-man-sinh-chay-song-song-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh
  verified_at: 2026-12-23T06:19:15Z
  output: |
    E6: đạt

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bai-man-sinh-chay-song-song-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-23T06:19:15Z

- cmd: npm run build
  run_id: minted-bai-man-sinh-chay-song-song-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-23T06:19:15Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-bai-man-sinh-chay-song-song-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-23T06:19:15Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào được ghi là không phân biệt. Baseline của cả sáu eval là n-a (không đo), nên mục này cũng không chứng minh được eval nào phân biệt so với mã cũ.

Baseline khong do
- bash _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh E1: bo qua baseline: tep _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh co o cay dang kiem nhung chua co o merge-base baa0d969cbf107b366dd950fa0fd43346797d499 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh E2: bo qua baseline: tep _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh co o cay dang kiem nhung chua co o merge-base baa0d969cbf107b366dd950fa0fd43346797d499 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh E3: bo qua baseline: tep _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh co o cay dang kiem nhung chua co o merge-base baa0d969cbf107b366dd950fa0fd43346797d499 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh E4: bo qua baseline: tep _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh co o cay dang kiem nhung chua co o merge-base baa0d969cbf107b366dd950fa0fd43346797d499 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh E5: bo qua baseline: tep _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh co o cay dang kiem nhung chua co o merge-base baa0d969cbf107b366dd950fa0fd43346797d499 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh E6: bo qua baseline: tep _acceptance/bai-man-sinh-chay-song-song/rang/chay.sh co o cay dang kiem nhung chua co o merge-base baa0d969cbf107b366dd950fa0fd43346797d499 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mỗi eval chạy một lần, không eval nào có kết quả lẫn lộn.

## Iterations

Round 1: E2 failed — trên cây thật chỉ 99 bài chạy ở khổ 1440 (9 nhóm), còn bản sao mang suite.ts của main chạy 285; AC-2 đòi hai số bằng nhau và lớn hơn 200. Nguyên nhân chưa được chẩn đoán. Returned to implementation.

Ghi chú: verified_at trong các khối trên là mốc gọi lượt chấm (invokedAt trong s4-args.json), không phải giờ xong của từng lệnh.
