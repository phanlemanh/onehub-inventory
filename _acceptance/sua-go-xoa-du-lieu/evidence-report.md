---
schema_version: 2
feature_slug: sua-go-xoa-du-lieu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1009d2b592c6d8f2e7fc2e0e6c5f2b4cc31d50ab
human_signoff:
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
  run_id: minted-sua-go-xoa-du-lieu-E1-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T17:01:14Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-sua-go-xoa-du-lieu-E2-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T17:01:14Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-sua-go-xoa-du-lieu-E3-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T17:01:14Z
  output: |
    dem-ca: 7 ca đạt ở tests/db/sua-go-xoa-du-lieu.db.test.ts

- eval: E4
  run_id: minted-sua-go-xoa-du-lieu-E4-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T17:01:14Z
  output: |
    dem-ca: 2 ca đạt ở tests/sua-go-xoa-du-lieu-mo-hinh.test.ts

- eval: E5
  run_id: minted-sua-go-xoa-du-lieu-E5-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T17:01:14Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-sua-go-xoa-du-lieu-E6-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T17:01:14Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-sua-go-xoa-du-lieu-E7-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T17:01:14Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-sua-go-xoa-du-lieu-E8-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T17:01:14Z
  output: |
    gac-hydration: 0 canh bao

- eval: E9
  run_id: minted-sua-go-xoa-du-lieu-E9-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T17:01:14Z
  output: |
    dem-ca: 2 ca đạt ở tests/sua-go-xoa-du-lieu-mo-hinh.test.ts

- eval: E10
  run_id: minted-sua-go-xoa-du-lieu-E10-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T17:01:14Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E10U
  run_id: E10U-20261216170114
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-16T17:01:14Z
  screenshot: evidence/E10U-step1.png
  observed: |
    I opened all 26 frames, one by one.

    Light, 360 and 1440:
    - hop-xoa-ten-so: the title is «Xoá tên và số theo yêu cầu?». The text names «[Tên] Người mua 02 · MAU (•••• ••• 042)», says the name and numbers are erased and that «Việc này không hoàn tác được.», and carries the second paragraph about call notes still holding the name or number. The «Ngày nhận yêu cầu» field is filled with 17/12/2026. The primary button reads «Xoá tên và số» and «Thôi» sits beside it (below at 360, to the right at 1440).
    - loi-ngay: with the date set to 18/12/2026, the red line «Ngày nhận yêu cầu không được sau hôm nay.» sits directly under the date field and above the buttons.
    - menu-ho-so-mo: the «…» menu of the record head is open with «Gắn sang căn khác», «Thêm căn khác» and, last after a divider, «Xoá căn» in red. The head holds only «…», link, pin (1440), prev, next and close, and no delete button.
    - hop-xoa-can: «Bạn chắc muốn xoá căn?» with the text «0503 rời Bảng hàng; sàn vẫn ghi ai xoá và lúc nào.», plus «Xoá căn» and «Thôi». At 360 the box stands inline over the record, and at 1440 it is a centred dialog.
    - chu-nha-da-xoa: the Chủ nhà của căn part lists «[Tên] Chủ bán 16 · MAU … •••• ••• 016» and, under it, «Xoá theo yêu cầu · Chủ bán» with no number and no «Hiện số» button.
    - hop-sua-chu-nha: inside the Chủ nhà của căn part, the «Tên chủ nhà» and «Số chủ nhà» fields (0900 000 013) stand right below the owner rows, and «Thêm số», «Thôi» and «Lưu» sit directly under the input. At 360 the whole edit is visible, with the buttons above the bottom edge.

    Dark (-toi), 360 and 1440:
    - The same six states read cleanly on the dark ground. The red error text (loi-ngay-toi), the red «Xoá căn» (menu-ho-so-mo-toi) and the grey secondary text are all legible.

    Overflow and cutting:
    - Long text breaks on word boundaries, and the long titles end in an ellipsis. Nothing spills out of a box.

    Comparison:
    - hop-sua-lien-he: the Contacts edit is a side panel with its own field layout.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-sua-go-xoa-du-lieu-E11-r11
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T17:01:14Z
  output: |
    35 tệp giao diện ngoài bản đồ

- eval: E14
  run_id: minted-sua-go-xoa-du-lieu-E14-r11
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T17:01:14Z
  output: |
    35 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: minted-sua-go-xoa-du-lieu-E12-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T17:01:14Z
  output: |
    dem-ca: 4 ca đạt ở tests/product-invariants.test.ts

- eval: E13
  run_id: minted-sua-go-xoa-du-lieu-E13-r11
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T17:01:14Z
  output: |
    dem-ca: 15 ca đạt ở tests/db/lich-su-muc-thue-phi.db.test.ts

- eval: E15
  run_id: minted-sua-go-xoa-du-lieu-E15-r11
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-16T17:01:14Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-sua-go-xoa-du-lieu-SUITE-make_check-r11
  exit_code: 0
  verified_at: 2026-12-16T17:01:14Z

- cmd: npm run build
  run_id: minted-sua-go-xoa-du-lieu-SUITE-build-r11
  exit_code: 0
  verified_at: 2026-12-16T17:01:14Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 8 — baseline khong do lai round nay.

Eval khong-phan-biet (xanh ca tren HEAD lan baseline, chung minh harness chu khong phai feature): E11 va E14 cung chay mot lenh design-floor-khuon. Can viet lai de assert hanh vi moi, hoac xac nhan day la regression-guard co chu y.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 8: baseline do lan cuoi cho evals.yaml.
Round 10: PASS tren cay da gop voi pull request 321.
Round 11: PASS tren cay 1009d2b59; tat ca eval va hai lenh suite xanh.
