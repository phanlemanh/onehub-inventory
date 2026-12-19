---
schema_version: 2
feature_slug: nhan-can-va-doi-nguoi-giu
verdict: REJECT
failed_evals: ["E10","E13","E15","E17"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e3d26080181d4ab022200b0e11f40745dc2f68c7
human_signoff:
---

# Evidence Report: nhan-can-va-doi-nguoi-giu

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Bo test khong chay: eval do E10, E13, E15, E17 (lenh suite `make check`, `npm run build` bi bo qua round nay).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-2 | script | PASS |
| E5 | AC-3 | script | PASS |
| E6 | AC-3 | script | PASS |
| E7 | AC-4 | script | PASS |
| E8 | AC-5 | script | PASS |
| E9 | AC-5 | script | PASS |
| E10 | AC-6 | script | FAIL |
| E11 | AC-1 | script | PASS |
| E12 | AC-5 | script | PASS |
| E13 | AC-5 | script | FAIL |
| E14 | AC-1 | script | PASS |
| E15 | AC-5 | script | FAIL |
| E16 | AC-1 | ui-check | PASS |
| E17 | AC-3 | script | FAIL |

## Evidence

- eval: E1
  run_id: minted-nhan-can-va-doi-nguoi-giu-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T01:29:35Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E2
  run_id: r1-l2-1-20261219012935
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T01:29:35Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-nhan-can-va-doi-nguoi-giu-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T01:29:35Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E4
  run_id: r1-l4-1-20261219012935
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T01:29:35Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-nhan-can-va-doi-nguoi-giu-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T01:29:35Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E6
  run_id: r1-l6-1-20261219012935
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T01:29:35Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-nhan-can-va-doi-nguoi-giu-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T01:29:35Z
  output: |
    dem-ca: 1 ca đạt ở tests/db/nhan-can-doi-nguoi-giu.db.test.ts

- eval: E8
  run_id: minted-nhan-can-va-doi-nguoi-giu-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T01:29:35Z
  output: |
    dem-ca: 2 ca đạt ở tests/db/nhan-can-doi-nguoi-giu-pha.db.test.ts

- eval: E9
  run_id: minted-nhan-can-va-doi-nguoi-giu-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T01:29:35Z
  output: |
    gac-hydration: 0 canh bao

- eval: E10
  run_id: minted-nhan-can-va-doi-nguoi-giu-E10-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T01:29:35Z
  output: |
    tests/db/nhan-can-doi-nguoi-giu.db.test.ts: 2 passed, 8 skipped (lich-su-nguoi-giu, hoan-tac-giu-can-da-doi)
    dem-ca: 2 ca đạt ở tests/db/nhan-can-doi-nguoi-giu.db.test.ts
    Buoc giua: vitest src/modules/listings/ui/history-copy.test.ts
    No test files found, exiting with code 1
    filter: src/modules/listings/ui/history-copy.test.ts

- eval: E11
  run_id: minted-nhan-can-va-doi-nguoi-giu-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T01:29:35Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E12
  run_id: minted-nhan-can-va-doi-nguoi-giu-E12-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T01:29:35Z
  output: |
    dem-ca: 4 ca đạt ở tests/product-invariants.test.ts

- eval: E13
  run_id: minted-nhan-can-va-doi-nguoi-giu-E13-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T01:29:35Z
  output: |
    + lệch bảng quyền: members
    + vai-man-nut: design/role-screen-buttons.md lệch — chạy python3 tools/coverage_matrix/buttons.py
    FAIL tests/vai-man-nut-sinh.test.ts > the real tree passes --check
    FAIL tests/vai-man-nut-sinh.test.ts > khong-gan-ca-mo-dun > đối chứng: a listings UI file no screen imports counts for no screen
    Test Files  1 failed | 3 passed (4)
    Tests  2 failed | 109 passed (111)

- eval: E14
  run_id: minted-nhan-can-va-doi-nguoi-giu-E14-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-19T01:29:35Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E15
  run_id: minted-nhan-can-va-doi-nguoi-giu-E15-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-19T01:29:35Z
  output: |
    Test Files  59 passed (59)
    Tests  912 passed (912)
    Duration  2591.90s (tests 100%)
    DO dem-ca: không ca nào chạy ở (không tệp nào)

- eval: E16
  run_id: 20261219012935
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-19T01:29:35Z
  screenshot: evidence/E16-step2-truoc-nhan-1440-sang.png
  observed: |
    I read these frames and compared each with Expected.

    1. step2-truoc-nhan-360-sang: the full-screen record of unit 1603, status "Đang bán". The footer at the bottom has one wide blue button, "Nhận căn", with a hand icon. There is no other button in the footer. It matches the record-footer mold. 1440 dark (step2-truoc-nhan-1440-toi) is the same: a single blue "Nhận căn" button at the foot of the right-hand panel, dark theme legible.

    2. step3-thong-bao-360-toi: after pressing, a toast "Đã nhận căn 1603." shows above the footer. The footer button is now "Ghi cuộc gọi" with a phone icon. This is the keeper's action. The claim button is gone. step3-thong-bao-1440-sang: the same toast on the light theme, and the footer reads "Ghi cuộc gọi". This matches "sau khi nhận".

    3. step4-hop-360-sang and step4-hop-360-toi: T on unit 0801. A box titled "Đổi người giữ 0801" with a close X, a "Đầu chủ" row whose chooser reads "[Tên] P (đang giữ)", and two full-width buttons, "Đổi người giữ" (primary) and "Thôi", under the chooser. Nothing overlaps or is cut off. It is a centered card, not a bottom drawer (see the discrepancy below). Dark is legible, with a light-blue primary button and outlined "Thôi".

    4. step4-hop-1440-sang and step4-hop-1440-toi: a centered dialog over a blurred background. The chooser shows "[Tên] P (đang giữ)", and "Thôi" and "Đổi người giữ" sit on the footer row. Legible in both themes.

    5. step4-danh-sach-360-sang: the list is open and shows "[Tên] 01" to "[Tên] 07", "[Tên] P (đang giữ)" with a check mark, "[Tên] Q" and "Chưa ai giữ". step4-danh-sach-1440-toi: the same list in dark with a check mark on "[Tên] P (đang giữ)", and "Chưa ai giữ" is the last item.

    Against Expected: the single claim button before and the "Ghi cuộc gọi" button after both match. The box is readable at 360 and 1440, the chooser and both buttons are not covered, the keeper is marked "(đang giữ)" with a check mark, and "Chưa ai giữ" is present, in light and dark. Discrepancy that does not change the result: the design text says the box on a phone is a bottom drawer, but in the 360 frames it is a centered floating card.
  network_observed: n-a (driver)

- eval: E17
  run_id: minted-nhan-can-va-doi-nguoi-giu-E17-r1
  exit_code: 1
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-19T01:29:35Z
  output: |
    bản đồ nhóm ho-so-can đổi sau khi ghim — chấm theo bản ghim
    lệch: src/modules/listings/ui/record-parts/claim.test.tsx · khuôn RecordPanel · nhóm ho-so-can
    lệch: src/modules/listings/ui/record-parts/claim.tsx · khuôn RecordPanel · nhóm ho-so-can
    lệch: src/modules/listings/ui/record-parts/keeper-change.tsx · khuôn RecordPanel · nhóm ho-so-can
    nợ cũ: src/modules/listings/ui/listing-record.tsx · khuôn RecordPanel
    nợ cũ: src/modules/listings/ui/record-parts/history.tsx · khuôn RecordPanel
    không đo được: src/modules/listings/ui/record-parts/keeper-change.test.tsx — nhập động
    5 tệp giao diện ngoài bản đồ

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do:
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E1: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E2: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E3: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E4: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E5: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E6: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E7: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E8: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E9: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E10: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E11: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E12: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E13: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh E15: bo qua baseline: tep _acceptance/nhan-can-va-doi-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 2c97ea4cc3f731ef6b092ccad24207a5135deba7 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E10, E13, E15, E17 failed — E10: buoc giua cua chay.sh tro vao tep kiem khong ton tai (history-copy.test.ts); E13: hai ca cua tests/vai-man-nut-sinh.test.ts do (design/role-screen-buttons.md lech bang quyen); E15: toan bo 59 tep va 912 ca xanh nhung buoc dem-ca bao khong ca nao chay o tep nao; E17: ba tep record-parts moi (claim, claim.test, keeper-change) lech khuon RecordPanel nhom ho-so-can. Returned to implementation.
