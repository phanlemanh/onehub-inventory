---
schema_version: 2
feature_slug: giu-phim-chi-tinh-mot-lan
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5905e792006af8a456167f22471b00228a7f63a1
human_signoff: Manh Phan 2027-01-02
---

# Evidence Report: giu-phim-chi-tinh-mot-lan

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | test | PASS |
| E3 | AC-4 | test | PASS |
| E4 | AC-3 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-giu-phim-chi-tinh-mot-lan-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-phim-chi-tinh-mot-lan/rang/chay.sh
  verified_at: 2027-01-02T09:10:30Z
  output: |
    ✓ only the repeats of the key that is down are left out > Esc held on an untouched box closes the box, never the record
    ✓ only the repeats of the key that is down are left out > Enter in a text another module placed under an owner still makes its lines
    Test Files  1 passed (1)
    Tests  22 passed (22)

- eval: E2
  run_id: minted-giu-phim-chi-tinh-mot-lan-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-phim-chi-tinh-mot-lan/rang/chay.sh
  verified_at: 2027-01-02T09:10:30Z
  output: |
    Running 12 tests using 1 worker
    ✓  12 [1440] › Hôm nay · sửa · «Bỏ thay đổi» with Enter held: one press, nothing opens and no number is shown by itself
    12 passed (1.6m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E3
  run_id: minted-giu-phim-chi-tinh-mot-lan-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-phim-chi-tinh-mot-lan/rang/chay.sh
  verified_at: 2027-01-02T09:10:30Z
  output: |
    ✓ Enter held on a button of a contact's record is one press > «Sửa»: the edit opens, its numbers asked for once
    ✓ Enter held on a button of a contact's record is one press > «Hiện số»: the numbers asked for once
    Test Files  1 passed (1)
    Tests  6 passed (6)

- eval: E4
  run_id: minted-giu-phim-chi-tinh-mot-lan-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-phim-chi-tinh-mot-lan/rang/chay.sh
  verified_at: 2027-01-02T09:10:30Z
  output: |
    Test Files  24 passed (24)
    Tests  1129 passed (1129)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-giu-phim-chi-tinh-mot-lan-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2027-01-02T09:10:30Z

- cmd: npm run build
  run_id: minted-giu-phim-chi-tinh-mot-lan-SUITE-build-r1
  exit_code: 0
  verified_at: 2027-01-02T09:10:30Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-giu-phim-chi-tinh-mot-lan-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2027-01-02T09:10:30Z

Lượt trình duyệt trọn bộ chạy không có cơ sở dữ liệu: 3764 bài đạt, 4128 bài bỏ qua. Không có lệnh nào đỏ ngoài các eval.

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào xanh trên cả hai phía theo phép đo của vòng này. Vòng này không đo baseline cho eval nào, nên khả năng phân biệt của E1 tới E4 chưa được baseline chứng minh.

Theo mô tả trong evals.yaml (không phải vòng này đo): E1 và E2 đã thấy đỏ trên mã chưa sửa; E3 và E4 là phép giữ hồi quy có chủ ý, giữ điều đang đúng.

### Baseline khong do

- bash _acceptance/giu-phim-chi-tinh-mot-lan/rang/chay.sh owner: bo qua baseline: tep _acceptance/giu-phim-chi-tinh-mot-lan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0342b6c2572baad1185e2d79356a9913f23b95e0 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/giu-phim-chi-tinh-mot-lan/rang/chay.sh web: bo qua baseline: tep _acceptance/giu-phim-chi-tinh-mot-lan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0342b6c2572baad1185e2d79356a9913f23b95e0 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/giu-phim-chi-tinh-mot-lan/rang/chay.sh contacts: bo qua baseline: tep _acceptance/giu-phim-chi-tinh-mot-lan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0342b6c2572baad1185e2d79356a9913f23b95e0 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/giu-phim-chi-tinh-mot-lan/rang/chay.sh old: bo qua baseline: tep _acceptance/giu-phim-chi-tinh-mot-lan/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 0342b6c2572baad1185e2d79356a9913f23b95e0 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1, E2, E3, E4 và ba lệnh suite đều đạt.
