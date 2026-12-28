---
schema_version: 2
feature_slug: han-phan-e2e-db-120
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: a13fa5a8213833594573c72fdc8ef4eb0d447aac
human_signoff:
---

# Evidence Report: han-phan-e2e-db-120

Kết luận REJECT: ba eval đều đạt, nhưng lệnh suite `DATABASE_URL= make e2e` (không gắn eval nào) thoát với mã khác 0. Vì vậy `failed_evals` để rỗng.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |

## Lệnh fail không gắn eval

- Lệnh: `DATABASE_URL= make e2e`, chạy trên Mini M6-01 phu-2.
- Kết quả: 1 bài đỏ, 2985 bài đạt, 3234 bài bỏ qua, 55.8 phút.
- Bài đỏ: `[1440] tests/e2e/mot-khoi-mot-kieu.spec.ts:581:3`, «a double press on the question presses nothing under it (NQ-B)». Phép so ở dòng 431 đòi hai lần bấm cách nhau dưới 600, đo được 828 (mili giây theo tên hằng `OWN_PRESS_MS` và kiểu phép đo).
- Liên hệ với hàng này: chưa xác định nguyên nhân. E2 đạt, tức nhánh không đổi tệp nào ngoài danh sách của AC-2, và tệp bài đỏ không nằm trong danh sách đó. Lượt này không chạy lại lệnh trên baseline, nên chưa có bằng chứng bài này đỏ sẵn hay chập chờn.

## Evidence

- eval: E1
  run_id: minted-han-phan-e2e-db-120-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/han-phan-e2e-db-120/rang/chay.sh
  verified_at: 2026-12-28T11:08:52Z
  output: |
    đạt: khối (AC-5) 4 ca

- eval: E2
  run_id: minted-han-phan-e2e-db-120-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/han-phan-e2e-db-120/rang/chay.sh
  verified_at: 2026-12-28T11:08:52Z
  output: |
    đạt: đổi tệp khác đỏ với «src/x.ts: tệp ngoài danh sách»

- eval: E3
  run_id: minted-han-phan-e2e-db-120-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/han-phan-e2e-db-120/rang/chay.sh
  verified_at: 2026-12-28T11:08:52Z
  output: |
    đạt: thêm một ca bỏ qua đỏ với «khác bản đã duyệt ở dòng»

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-han-phan-e2e-db-120-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-28T11:08:52Z

- cmd: npm run build
  run_id: minted-han-phan-e2e-db-120-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-28T11:08:52Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-han-phan-e2e-db-120-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-28T11:08:52Z
  output: |
    Expected: < 600
    Received:   828
    1 failed
      [1440] › tests/e2e/mot-khoi-mot-kieu.spec.ts:581:3 › a double press on the question presses nothing under it (NQ-B) › after a press beside a menu closes it, the next one at once counts, at another place and at the same
    3234 skipped
    2985 passed (55.8m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    make: *** [e2e] Error 1

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào bị ghi là xanh trên cả HEAD lẫn baseline. Lưu ý: baseline của cả ba eval là n-a, nên lượt này cũng chưa chứng minh được eval nào đỏ trên code cũ.

### Baseline không đo

- bash _acceptance/han-phan-e2e-db-120/rang/chay.sh E1: bo qua baseline: tep _acceptance/han-phan-e2e-db-120/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fb963a11454d6a2f83395ccbdc0902393304024e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/han-phan-e2e-db-120/rang/chay.sh E2: bo qua baseline: tep _acceptance/han-phan-e2e-db-120/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fb963a11454d6a2f83395ccbdc0902393304024e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/han-phan-e2e-db-120/rang/chay.sh E3: bo qua baseline: tep _acceptance/han-phan-e2e-db-120/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fb963a11454d6a2f83395ccbdc0902393304024e — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lượt.

## Iterations

Round 1: E1, E2, E3 đạt; `make check` và `npm run build` đạt; `DATABASE_URL= make e2e` đỏ 1 bài (`mot-khoi-mot-kieu.spec.ts:581`, khổ 1440, hai lần bấm cách nhau 828 so với ngưỡng 600). Kết luận REJECT.
