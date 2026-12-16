---
schema_version: 2
feature_slug: sua-go-xoa-du-lieu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d635a0ef629938cf14ddc2f0b3b9d6a70faadb4f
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
  run_id: minted-sua-go-xoa-du-lieu-E1-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T04:58:01Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-sua-go-xoa-du-lieu-E2-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T04:58:01Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-sua-go-xoa-du-lieu-E3-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T04:58:01Z
  output: |
    dem-ca: 7 ca đạt ở tests/db/sua-go-xoa-du-lieu.db.test.ts

- eval: E4
  run_id: minted-sua-go-xoa-du-lieu-E4-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T04:58:01Z
  output: |
    dem-ca: 2 ca đạt ở tests/sua-go-xoa-du-lieu-mo-hinh.test.ts

- eval: E5
  run_id: minted-sua-go-xoa-du-lieu-E5-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T04:58:01Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-sua-go-xoa-du-lieu-E6-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T04:58:01Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-sua-go-xoa-du-lieu-E7-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T04:58:01Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-sua-go-xoa-du-lieu-E8-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T04:58:01Z
  output: |
    gac-hydration: 0 canh bao

- eval: E9
  run_id: minted-sua-go-xoa-du-lieu-E9-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T04:58:01Z
  output: |
    dem-ca: 2 ca đạt ở tests/sua-go-xoa-du-lieu-mo-hinh.test.ts

- eval: E10
  run_id: minted-sua-go-xoa-du-lieu-E10-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T04:58:01Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E10U
  run_id: minted-sua-go-xoa-du-lieu-E10U-r7
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-16T04:58:01Z
  screenshot: evidence/E10U-step1.png
  observed: |
    Opened every frame at 360 and 1440 (light and dark where saved). hop-xoa-ten-so: modal «Xoá tên và số theo yêu cầu?» with «[Tên] Người mua 02 · MAU (•••• ••• 042)», «Việc này không hoàn tác được.», call-notes reminder paragraph, label «Ngày nhận yêu cầu» with date 16/12/2026, buttons «Xoá tên và số» and «Thôi» (stacked full-width at 360, right-aligned at 1440); dark variant readable. loi-ngay: date 17/12/2026 focused, red message «Ngày nhận yêu cầu không được sau hôm nay.» right under the date field, light and dark readable. menu-ho-so-mo: record head «…» open showing «Gắn sang căn khác», «Thêm căn khác», separator, then red «Xoá căn» last; no other delete control in head; at 1440 the menu overlays part of the subtitle, at 360 the title is ellipsized «0503 · …». hop-xoa-can: «Bạn chắc muốn xoá căn?» naming 0503, buttons «Xoá căn»/«Thôi»; at 360 shown as an in-panel sheet. chu-nha-da-xoa: owners section shows «Xoá theo yêu cầu Chủ bán» with no number and no «Hiện số»/«…» button; the other owner row keeps masked number and «…». hop-sua-chu-nha: inline in «CHỦ NHÀ CỦA CĂN» section: «Tên chủ nhà» field, «Số chủ nhà» field (0900 000 013), «Thêm số», «Thôi», «Lưu» directly beneath; one fixture owner name truncated with ellipsis at 360. hop-sua-lien-he: Contacts edit panel with footer buttons, for comparison. No text chopped mid-word in any frame; dark frames keep red and muted text readable.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-sua-go-xoa-du-lieu-E11-r7
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T04:58:01Z
  output: |
    31 tệp giao diện ngoài bản đồ

- eval: E14
  run_id: minted-sua-go-xoa-du-lieu-E14-r7
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T04:58:01Z
  output: |
    31 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: minted-sua-go-xoa-du-lieu-E12-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T04:58:01Z
  output: |
    dem-ca: 4 ca đạt ở tests/product-invariants.test.ts

- eval: E13
  run_id: minted-sua-go-xoa-du-lieu-E13-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T04:58:01Z
  output: |
    dem-ca: 15 ca đạt ở tests/db/lich-su-muc-thue-phi.db.test.ts

- eval: E15
  run_id: r7-l14-1-20261216045801
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-16T04:58:01Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-sua-go-xoa-du-lieu-SUITE-make_check-r7
  exit_code: 0
  verified_at: 2026-12-16T04:58:01Z

- cmd: npm run build
  run_id: minted-sua-go-xoa-du-lieu-SUITE-build-r7
  exit_code: 0
  verified_at: 2026-12-16T04:58:01Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline):
- E11 và E14 (lệnh `design-floor-khuon.mjs --kiem --root .`): baseline green, chứng minh khuôn thiết kế chứ không riêng tính năng; giữ như regression-guard có chủ ý.

Baseline khong do:
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E1: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 567b4de0624ad458ff4a0ec443ab6f98380d6ea1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E2: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 567b4de0624ad458ff4a0ec443ab6f98380d6ea1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E3: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 567b4de0624ad458ff4a0ec443ab6f98380d6ea1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E4: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 567b4de0624ad458ff4a0ec443ab6f98380d6ea1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E5: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 567b4de0624ad458ff4a0ec443ab6f98380d6ea1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E6: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 567b4de0624ad458ff4a0ec443ab6f98380d6ea1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E7: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 567b4de0624ad458ff4a0ec443ab6f98380d6ea1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E8: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 567b4de0624ad458ff4a0ec443ab6f98380d6ea1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E9: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 567b4de0624ad458ff4a0ec443ab6f98380d6ea1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E10: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 567b4de0624ad458ff4a0ec443ab6f98380d6ea1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E12: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 567b4de0624ad458ff4a0ec443ab6f98380d6ea1 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E13: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 567b4de0624ad458ff4a0ec443ab6f98380d6ea1 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 7: mọi eval máy và ui-check đều đạt, hai lệnh suite xanh; không có mục cần người chốt. Lịch sử các vòng trước nằm trong run-log.jsonl.
