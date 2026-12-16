---
schema_version: 2
feature_slug: sua-go-xoa-du-lieu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 25cf25761475cda879bbc23113151bc4d7b74717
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
  run_id: minted-sua-go-xoa-du-lieu-E1-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T16:01:15Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-sua-go-xoa-du-lieu-E2-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T16:01:15Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-sua-go-xoa-du-lieu-E3-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T16:01:15Z
  output: |
    dem-ca: 7 ca đạt ở tests/db/sua-go-xoa-du-lieu.db.test.ts

- eval: E4
  run_id: minted-sua-go-xoa-du-lieu-E4-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T16:01:15Z
  output: |
    dem-ca: 2 ca đạt ở tests/sua-go-xoa-du-lieu-mo-hinh.test.ts

- eval: E5
  run_id: minted-sua-go-xoa-du-lieu-E5-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T16:01:15Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-sua-go-xoa-du-lieu-E6-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T16:01:15Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-sua-go-xoa-du-lieu-E7-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T16:01:15Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-sua-go-xoa-du-lieu-E8-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T16:01:15Z
  output: |
    gac-hydration: 0 canh bao

- eval: E9
  run_id: minted-sua-go-xoa-du-lieu-E9-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T16:01:15Z
  output: |
    dem-ca: 2 ca đạt ở tests/sua-go-xoa-du-lieu-mo-hinh.test.ts

- eval: E10
  run_id: minted-sua-go-xoa-du-lieu-E10-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T16:01:15Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E10U
  run_id: E10U-20261216160115
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-16T16:01:15Z
  screenshot: evidence/E10U-step15-hop-xoa-ten-so-1440.png
  observed: |
    Frames opened with Read. At 1440 and 360, light and dark, all 13 states match the question.

    - hop-xoa-ten-so (step15/16, dark 17/18): title "Xoá tên và số theo yêu cầu?", person "[Tên] Người mua 02 · MAU (•••• ••• 042)", the sentence "Việc này không hoàn tác được.", the call-note reminder, field "Ngày nhận yêu cầu" with 16/12/2026, and buttons Thôi and "Xoá tên và số". At 360 the buttons stack.
    - loi-ngay (step19/20, dark 21/22): date 17/12/2026 with the red error "Ngày nhận yêu cầu không được sau hôm nay." directly under the field, which has a focus ring. Readable on the dark background.
    - menu-ho-so-mo (step23/24, dark 25/26): the «…» menu shows "Gắn sang căn khác", "Thêm căn khác", a divider, then a red "Xoá căn" last. The head holds only «…», link, pin, prev/next and close. No other delete control.
    - hop-xoa-can (step11/12, dark 13/14): "Bạn chắc muốn xoá căn?" with "0503 rời Bảng hàng; sàn vẫn ghi ai xoá và lúc nào." The 360 frame shows it as a sheet.
    - chu-nha-da-xoa (step1/2, dark 3/4): under "CHỦ NHÀ CỦA CĂN" the row "Xoá theo yêu cầu · Chủ bán" has no number and no «Hiện số». The other owner shows "•••• ••• 016" with «…».
    - hop-sua-chu-nha (step5/6, dark 7/8): inside the Chủ nhà section, "Tên chủ nhà", "Số chủ nhà", then "Thêm số", "Thôi" and "Lưu" directly under the inputs. At 360 it fits the width and the owner name ends with an ellipsis.
    - hop-sua-lien-he (step9/10): the Contacts edit panel, compare only.
    No frame contradicts the expectation.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-sua-go-xoa-du-lieu-E11-r10
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T16:01:15Z
  output: |
    35 tệp giao diện ngoài bản đồ

- eval: E14
  run_id: minted-sua-go-xoa-du-lieu-E14-r10
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T16:01:15Z
  output: |
    35 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: minted-sua-go-xoa-du-lieu-E12-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T16:01:15Z
  output: |
    dem-ca: 4 ca đạt ở tests/product-invariants.test.ts

- eval: E13
  run_id: minted-sua-go-xoa-du-lieu-E13-r10
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T16:01:15Z
  output: |
    dem-ca: 15 ca đạt ở tests/db/lich-su-muc-thue-phi.db.test.ts

- eval: E15
  run_id: minted-sua-go-xoa-du-lieu-E15-r10
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-12-16T16:01:15Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-sua-go-xoa-du-lieu-SUITE-make_check-r10
  exit_code: 0
  verified_at: 2026-12-16T16:01:15Z

- cmd: npm run build
  run_id: minted-sua-go-xoa-du-lieu-SUITE-build-r10
  exit_code: 0
  verified_at: 2026-12-16T16:01:15Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 8 — baseline khong do lai round nay

Eval không phân biệt (xanh ở cả HEAD lẫn baseline, chứng minh harness chứ không chứng minh feature): E11 và E14 (cùng lệnh `design-floor-khuon.mjs --kiem`). Nên viết lại để assert hành vi mới, hoặc xác nhận là regression-guard có chủ ý. Baseline round này không đo nên mọi field baseline ghi n-a.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 10: 16 eval và 2 lệnh suite đều qua; không có judgment item, không eval ngẫu nhiên. Baseline giữ nguyên từ round 8.
