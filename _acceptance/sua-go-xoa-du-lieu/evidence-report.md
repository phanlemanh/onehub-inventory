---
schema_version: 2
feature_slug: sua-go-xoa-du-lieu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: eb93d48780ae02d3d0af22c2034cc3cc3bb6fbe7
human_signoff: Phan Le Manh 2026-12-17
---

# Evidence Report: sua-go-xoa-du-lieu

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
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E10U | AC-10 | ui-check | PASS |
| E11 | AC-10 | script | PASS |
| E14 | AC-10 | script | PASS |
| E12 | AC-4 | script | PASS |
| E13 | AC-9 | script | PASS |
| E15 | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-sua-go-xoa-du-lieu-E1-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T18:39:18Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-sua-go-xoa-du-lieu-E2-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T18:39:18Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-sua-go-xoa-du-lieu-E3-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T18:39:18Z
  output: |
    dem-ca: 7 ca đạt ở tests/db/sua-go-xoa-du-lieu.db.test.ts

- eval: E4
  run_id: minted-sua-go-xoa-du-lieu-E4-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T18:39:18Z
  output: |
    dem-ca: 2 ca đạt ở tests/sua-go-xoa-du-lieu-mo-hinh.test.ts

- eval: E5
  run_id: minted-sua-go-xoa-du-lieu-E5-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T18:39:18Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-sua-go-xoa-du-lieu-E6-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T18:39:18Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-sua-go-xoa-du-lieu-E7-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T18:39:18Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-sua-go-xoa-du-lieu-E8-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T18:39:18Z
  output: |
    gac-hydration: 0 canh bao

- eval: E9
  run_id: minted-sua-go-xoa-du-lieu-E9-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T18:39:18Z
  output: |
    dem-ca: 2 ca đạt ở tests/sua-go-xoa-du-lieu-mo-hinh.test.ts

- eval: E10
  run_id: minted-sua-go-xoa-du-lieu-E10-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T18:39:18Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E10U
  run_id: E10U-20261216183918
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-16T18:39:18Z
  screenshot: evidence/E10U-step1-chu-nha-da-xoa-1440.png
  observed: |
    step15 (xoa-ten-so 1440): centred box titled "Xoá tên và số theo yêu cầu?" with the person, "Việc này không hoàn tác được.", the call-note reminder, field "Ngày nhận yêu cầu" and buttons "Thôi" and "Xoá tên và số"; step16 (360) same text with stacked full-width buttons, nothing overflows. step19/20 show the red line "Ngày nhận yêu cầu không được sau hôm nay." under the date field; dark frames read clearly.
    step23/24 menu has "Gắn sang căn khác", "Thêm căn khác" and a red "Xoá căn" last; step11/12 box "Bạn chắc muốn xoá căn?" with "Thôi" and "Xoá căn". step1/2 owner row "Xoá theo yêu cầu · Chủ bán" with no digits and no "Hiện số"; step5/6 owner edit form with "Thêm số", "Thôi", "Lưu". Nothing seen overflowing or cut mid-word.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-sua-go-xoa-du-lieu-E11-r12
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T18:39:18Z
  output: |
    36 tệp giao diện ngoài bản đồ

- eval: E14
  run_id: minted-sua-go-xoa-du-lieu-E14-r12
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T18:39:18Z
  output: |
    36 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: minted-sua-go-xoa-du-lieu-E12-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T18:39:18Z
  output: |
    dem-ca: 4 ca đạt ở tests/product-invariants.test.ts

- eval: E13
  run_id: minted-sua-go-xoa-du-lieu-E13-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T18:39:18Z
  output: |
    dem-ca: 15 ca đạt ở tests/db/lich-su-muc-thue-phi.db.test.ts

- eval: E15
  run_id: minted-sua-go-xoa-du-lieu-E15-r12
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-16T18:39:18Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-sua-go-xoa-du-lieu-SUITE-make_check-r12
  exit_code: 0
  verified_at: 2026-12-16T18:39:18Z

- cmd: npm run build
  run_id: minted-sua-go-xoa-du-lieu-SUITE-build-r12
  exit_code: 0
  verified_at: 2026-12-16T18:39:18Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 8 — baseline khong do lai round nay.

Eval khong-phan-biet (chay xanh ca tren code moi lan code cu, chung minh harness chu khong phai feature; can viet lai de assert hanh vi moi hoac xac nhan la regression-guard co chu y): E11, E14 (lenh design-floor-khuon.mjs --kiem dung chung cho ca hai).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 11: PASS, kem mot phat hien moi ve cac so con lai can xoa (da sua trong cac commit sau).
Round 12: tat ca eval PASS tren commit eb93d48; make check va npm run build xanh.
