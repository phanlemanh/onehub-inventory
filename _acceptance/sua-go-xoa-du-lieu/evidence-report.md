---
schema_version: 2
feature_slug: sua-go-xoa-du-lieu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: fd32532cfa97c4d0b5b153869508d4cc3b32011b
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
  run_id: minted-sua-go-xoa-du-lieu-E1-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T10:49:56Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-sua-go-xoa-du-lieu-E2-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T10:49:56Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-sua-go-xoa-du-lieu-E3-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T10:49:56Z
  output: |
    dem-ca: 7 ca đạt ở tests/db/sua-go-xoa-du-lieu.db.test.ts

- eval: E4
  run_id: minted-sua-go-xoa-du-lieu-E4-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T10:49:56Z
  output: |
    dem-ca: 2 ca đạt ở tests/sua-go-xoa-du-lieu-mo-hinh.test.ts

- eval: E5
  run_id: minted-sua-go-xoa-du-lieu-E5-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T10:49:56Z
  output: |
    gac-hydration: 0 canh bao

- eval: E6
  run_id: minted-sua-go-xoa-du-lieu-E6-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T10:49:56Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-sua-go-xoa-du-lieu-E7-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T10:49:56Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-sua-go-xoa-du-lieu-E8-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T10:49:56Z
  output: |
    gac-hydration: 0 canh bao

- eval: E9
  run_id: minted-sua-go-xoa-du-lieu-E9-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T10:49:56Z
  output: |
    dem-ca: 2 ca đạt ở tests/sua-go-xoa-du-lieu-mo-hinh.test.ts

- eval: E10
  run_id: minted-sua-go-xoa-du-lieu-E10-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T10:49:56Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E10U
  run_id: 20261216104956
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-16T10:49:56Z
  screenshot: /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/jovial-carson-ee4455/.acceptance-runs/sua-go-xoa-du-lieu/s4-ui/20261216104956/E10U-step1.png
  observed: |
    All 26 frames were opened with Read, 360 and 1440 for each of 13 states. hop-xoa-ten-so (light and dark): the dialog title is «Xoá tên và số theo yêu cầu?». The body shows «[Tên] Người mua 02 · MAU (•••• ••• 042)», «Việc này không hoàn tác được.», a call-note paragraph, a «Ngày nhận yêu cầu» date field (16/12/2026) and the confirm button «Xoá tên và số» with «Thôi». At 360 the buttons are stacked full width; at 1440 they sit on one row on the right. loi-ngay: the date is 17/12/2026 and the red text «Ngày nhận yêu cầu không được sau hôm nay.» sits directly under the field; dark shows the same in salmon and stays readable. menu-ho-so-mo: the record head «…» is open with «Gắn sang căn khác», «Thêm căn khác», a divider, then red «Xoá căn» as the last item. The head has no other delete button. hop-xoa-can: «Bạn chắc muốn xoá căn?» with «0503 rời Bảng hàng; sàn vẫn ghi ai xoá và lúc nào.», buttons «Xoá căn» and «Thôi». chu-nha-da-xoa: the record 1301 shows the owner part with the live owner «[Tên] Chủ bán 16 · MAU •••• ••• 016» and its «…» menu, and below it «Xoá theo yêu cầu Chủ bán» with no digits and no «Hiện số» or «…» control. hop-sua-chu-nha: the owner part of 0902 shows the owner rows, then «Tên chủ nhà» (input), «Số chủ nhà» (input 0900 000 013) and a row «Thêm số», «Thôi», «Lưu» directly under the inputs. The 360 frames truncate a long sample name with an ellipsis after a whole word. hop-sua-lien-he-360: the Contacts edit form, for comparison only. Dark frames match the light ones in layout, and red and secondary text stay readable. Nothing overflows its box and no word is cut. No frame contradicts the expected result.
  network_observed: n-a (driver)

- eval: E11
  run_id: minted-sua-go-xoa-du-lieu-E11-r8
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T10:49:56Z
  output: |
    32 tệp giao diện ngoài bản đồ

- eval: E14
  run_id: minted-sua-go-xoa-du-lieu-E14-r8
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T10:49:56Z
  output: |
    32 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: minted-sua-go-xoa-du-lieu-E12-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T10:49:56Z
  output: |
    dem-ca: 4 ca đạt ở tests/product-invariants.test.ts

- eval: E13
  run_id: minted-sua-go-xoa-du-lieu-E13-r8
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/sua-go-xoa-du-lieu/rang/chay.sh
  verified_at: 2026-12-16T10:49:56Z
  output: |
    dem-ca: 15 ca đạt ở tests/db/lich-su-muc-thue-phi.db.test.ts

- eval: E15
  run_id: r8-l14-1-20261216104956
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-16T10:49:56Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-sua-go-xoa-du-lieu-SUITE-make_check-r8
  exit_code: 0
  verified_at: 2026-12-16T10:49:56Z

- cmd: npm run build
  run_id: minted-sua-go-xoa-du-lieu-SUITE-build-r8
  exit_code: 0
  verified_at: 2026-12-16T10:49:56Z

## Known limits

## Ngoài hợp đồng

## Analyst

Không phân biệt (xanh cả trên bản chạy lẫn baseline):
- E11, E14: lệnh `design-floor-khuon.mjs --kiem` xanh cả hai phía, chứng minh khuôn thiết kế chứ không chứng minh tính năng; xác nhận là regression-guard có chủ ý hoặc viết lại để khẳng định hành vi mới.

Baseline khong do:
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E1: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E2: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E3: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E4: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E5: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E6: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E7: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E8: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E9: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E10: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E12: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/sua-go-xoa-du-lieu/rang/chay.sh E13: bo qua baseline: tep _acceptance/sua-go-xoa-du-lieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 8: tất cả eval và hai lệnh suite đều qua trên commit fd32532cfa97c4d0b5b153869508d4cc3b32011b; verdict PASS. Lịch sử các vòng 1-7 nằm trong run-log.jsonl và wiki của hàng.
