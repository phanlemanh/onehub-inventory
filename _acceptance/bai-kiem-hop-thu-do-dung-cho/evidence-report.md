---
schema_version: 2
feature_slug: bai-kiem-hop-thu-do-dung-cho
verdict: REJECT
failed_evals: [E2, E3]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 8903d48c23b439959089f68721f7e0f9210c544b
human_signoff:
---

# Evidence Report: bai-kiem-hop-thu-do-dung-cho

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | FAIL |
| E3 | AC-3 | test | FAIL |
| E4 | AC-4 | script | PASS |

E2 và E3 dừng ở bước dựng Postgres của lane (tên container đã có người dùng). Bài trình duyệt và `pha.mjs` của hai eval này chưa chạy, nên AC-2 và AC-3 chưa được đo ở vòng này, theo cả chiều xanh lẫn chiều đỏ.

## Evidence

- eval: E1
  run_id: r1-l1-1-20261230094805
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-kiem-hop-thu-do-dung-cho/rang/chay.sh
  verified_at: 2026-12-30T09:48:05Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2

    __EXIT=0

- eval: E2
  run_id: minted-bai-kiem-hop-thu-do-dung-cho-E2-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/bai-kiem-hop-thu-do-dung-cho/rang/chay.sh
  verified_at: 2026-12-30T09:48:05Z
  output: |
    may-phu: chạy ở mini-m6-01:/Users/manhpl/dev/worktrees.noindex/may-phu-onehub-inventory
    23 cases: 0 do not fit the code
    docker: Error response from daemon: Conflict. The container name "/onehub-inventory-db-dohien" is already in use by container "1e2ef703b8e4be6670b90b6a9a88e1bcaf09401b92289602a8b3c35a0de76a58". You have to remove (or rename) that container
    make: *** [db-up] Error 125
    no Postgres dohien
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=1

- eval: E3
  run_id: minted-bai-kiem-hop-thu-do-dung-cho-E3-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/bai-kiem-hop-thu-do-dung-cho/rang/chay.sh
  verified_at: 2026-12-30T09:48:05Z
  output: |
    may-phu: chạy ở mini-m6-01:/Users/manhpl/dev/worktrees.noindex/may-phu-onehub-inventory
    23 cases: 0 do not fit the code
    docker: Error response from daemon: Conflict. The container name "/onehub-inventory-db-dohien" is already in use by container "1e2ef703b8e4be6670b90b6a9a88e1bcaf09401b92289602a8b3c35a0de76a58". You have to remove (or rename) that container
    make: *** [db-up] Error 125
    no Postgres dohien
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=1

- eval: E4
  run_id: minted-bai-kiem-hop-thu-do-dung-cho-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bai-kiem-hop-thu-do-dung-cho/rang/chay.sh
  verified_at: 2026-12-30T09:48:05Z
  output: |
    11/11 caught

    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-bai-kiem-hop-thu-do-dung-cho-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-30T09:48:05Z

- cmd: npm run build
  run_id: minted-bai-kiem-hop-thu-do-dung-cho-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-30T09:48:05Z

- cmd: DATABASE_URL= make e2e
  run_id: r1-l7-1-20261230094805
  exit_code: 0
  verified_at: 2026-12-30T09:48:05Z

## Known limits

## Ngoài hợp đồng

Có 9 mục chờ người quyết ở Gate 2, ghi trong review-findings.md.

## Analyst

none — không eval nào xanh trên cả nhánh lẫn baseline. Lượt này không eval nào được chạy trên baseline, nên A/B chưa chứng được eval nào phân biệt.

Baseline khong do

- bash _acceptance/bai-kiem-hop-thu-do-dung-cho/rang/chay.sh E1: bo qua baseline: tep _acceptance/bai-kiem-hop-thu-do-dung-cho/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8782e7c2dbc398f87bcf6ed679c62629f678e335 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bai-kiem-hop-thu-do-dung-cho/rang/chay.sh E2: bo qua baseline: tep _acceptance/bai-kiem-hop-thu-do-dung-cho/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8782e7c2dbc398f87bcf6ed679c62629f678e335 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bai-kiem-hop-thu-do-dung-cho/rang/chay.sh E3: bo qua baseline: tep _acceptance/bai-kiem-hop-thu-do-dung-cho/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8782e7c2dbc398f87bcf6ed679c62629f678e335 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bai-kiem-hop-thu-do-dung-cho/rang/chay.sh E4: bo qua baseline: tep _acceptance/bai-kiem-hop-thu-do-dung-cho/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 8782e7c2dbc398f87bcf6ed679c62629f678e335 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: E2, E3 failed — `make db-up` báo trùng tên container `onehub-inventory-db-dohien`, hai bài chưa chạy. Đọc mã thấy `rang/chay.sh` gọi `make db-up` cho E1 tới E3 trên cùng lane `dohien` mà không gọi `make db-down`, còn `db-up` là `docker run --name` nên sẽ báo lỗi khi container cũ còn sống. Suy ra container do một lượt trước để lại hoặc đang giữ (chưa kiểm trên máy chạy). Trả về bước thực thi.
