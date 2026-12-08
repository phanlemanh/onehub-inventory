---
schema_version: 2
feature_slug: lien-he-tren-luoi
verdict: REJECT
failed_evals: ["E11","E9U"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 762d27944f66bc149657528a8a22f154741ef2ce
human_signoff:
---

# Evidence Report: lien-he-tren-luoi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 5) |
| E2 | AC-2 | script | PASS (mang từ vòng 5) |
| E3 | AC-3 | script | PASS (mang từ vòng 5) |
| E4 | AC-4 | script | PASS (mang từ vòng 5) |
| E5 | AC-5 | script | PASS (mang từ vòng 5) |
| E6 | AC-6 | script | PASS (mang từ vòng 5) |
| E7 | AC-7 | script | PASS (mang từ vòng 3) |
| E8 | AC-8 | script | PASS (mang từ vòng 3) |
| E9 | AC-9 | script | PASS (mang từ vòng 5) |
| E9U | AC-9 | ui-check | FAIL |
| E10 | AC-10 | script | PASS (mang từ vòng 4) |
| E11 | AC-9 | script | FAIL |
| E12 | AC-11 | script | PASS (mang từ vòng 5) |

## Evidence

### Eval chạy lại ở round 6

- eval: E11
  run_id: minted-lien-he-tren-luoi-E11-r6
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T00:41:55Z
  result: không đạt (lệnh chấm khuôn trả mã lỗi, không phải exit 0)
  output: |
    bản đồ nhóm ho-so-can đổi sau khi ghim — chấm theo bản ghim
    lệch: src/app/(app)/contacts/page.tsx · khuôn DataRegion · nhóm luoi
    22 tệp giao diện ngoài bản đồ
  note: bước chấm khuôn in dòng «lệch:» cho một tệp thuộc nhóm luoi, trái với điều kiện của eval.

- eval: E9U
  run_id: 20261208004155
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-08T00:41:55Z
  result: không đạt (điểm 11 của câu hỏi trả lời KHÔNG)
  screenshot: evidence/E9U-step1.png
  network_observed: n-a (driver)
  observed: |
    I opened all 18 frames with Read.

    luoi-1440 (light): Breadcrumb "Liên hệ > Tất cả liên hệ" and the blue "Thêm liên hệ" at top right. Below it a card titled "Liên hệ", a toolbar with "50 dòng / Cột / Toàn màn hình", and a header row with a filter row under it. The number column reads "•••• ••• 001 +1 số". The "…" column is on the right and the footer reads "50 dòng". No text is cut.

    luoi-360: The Tên column is pinned with "[Tên] Chủ bán…" cut by "…". The Số column is a narrow strip showing "ệ" and "001 +1 s" (last digits visible). The "…" button is on the right.

    luoi-toi-1440 and luoi-toi-360 (dark): Same layout in dark mode. At 360 the strip shows "Loại liên…" and "Chủ bán" cut, which is the allowed strip. The Số column is not scrolled into view there.

    menu-mo-1440 and menu-mo-360: The row menu shows Sửa, Gộp với…, a separator, then "Xoá liên hệ" in red, last. The filter chip is "Tên liên hệ: chứa…". At 360 the pinned filter input text is clipped.

    ho-so-1440 and ho-so-360: The read-only record has "Sửa" and "Hiện số", and the number is masked as "•••• ••• 001 +1 số". At 360 the title is "[Tên] Chủ bá…", cut by "…" in the panel header.

    ho-so-sua-1440 and ho-so-sua-360: The edit form has "Thôi" and "Lưu liên hệ" at the bottom. At 360 the title is again cut as "[Tên] Chủ bá…".

    nhap-1440 and nhap-360: The panel "Liên hệ mới" has a "Bản nháp" badge, empty fields, and "Thôi / Lưu liên hệ" at the bottom.

    hop-gop-1440 and hop-gop-360: The "Gộp liên hệ" dialog states the result after merging and says it cannot be undone. It has a search box, a candidate list with masked numbers, and "Thôi / Gộp liên hệ". Nothing is cut.

    hop-xoa-1440 and hop-xoa-360: The dialog "Bạn chắc muốn xoá liên hệ?" has the confirm "Xoá liên hệ" in the default blue style, next to "Thôi".

    khong-quyen-1440 and khong-quyen-360: Only the "Không đủ quyền" message and the "Về trang đầu" button. No rows or counts. At 360 the Next dev badge "N" sits over the "Tài khoản" tab label.
  output: |
    Step 1: the playwright "ảnh cổng" run finished clean (2 passed at 360 and 1440, 2 skipped at 414 and 1024). The log showed lam-nong 0 errors and gac-hydration 0 warnings. It saved 9 states x 2 sizes = 18 PNGs, the 8 states in the task plus the extra state menu-mo. Frames copied to /Users/manhphan/dev/onehub-inventory/.claude/worktrees/inspiring-moser-97a1e7/_acceptance/lien-he-tren-luoi/evidence/: E9U-step1.png (= luoi-1440) and E9U-{luoi,luoi-toi,menu-mo,ho-so,ho-so-sua,nhap,hop-gop,hop-xoa,khong-quyen}-{360,1440}.png, plus E9U-network.txt.

    Step 2, one answer per point of the question:
    1. Grid is the same family as Bảng hàng (header, toolbar, filter row under title, footer): YES in luoi-1440 and luoi-360. There is no Bảng hàng frame in the set, so this is judged by structure only.
    2. Số column shows only the last three digits: YES in luoi-1440 ("•••• ••• 001 +1 số"). At 360 the light frame luoi-360 shows "001 +1 s", and the dark frame luoi-toi-360 does not scroll to that column.
    3. "Thêm liên hệ" is the only primary button, at the top of the screen: YES in luoi-1440, luoi-360 and luoi-toi-1440/360.
    4. "Xoá liên hệ" is red and last in the "…" menu: YES in menu-mo-1440 and menu-mo-360 (below a separator).
    5. The confirm button in the delete dialog keeps the default style: YES in hop-xoa-1440 and hop-xoa-360.
    6. Draft and edit panels have Thôi / Lưu at the bottom: YES in nhap-1440, nhap-360, ho-so-sua-1440 and ho-so-sua-360.
    7. The merge dialog states the result and that it cannot be undone: YES in hop-gop-1440 and hop-gop-360.
    8. "Không đủ quyền" shows no rows or counts: YES in khong-quyen-1440 and khong-quyen-360.
    9. Text does not overflow its cell: YES in all frames.
    10. At 1440 no text is cut: YES in all 9 frames.
    11. At 360, text is cut only in the pinned Tên column and the narrow strip: NO.
       - ho-so-360 and ho-so-sua-360: the panel title "[Tên] Chủ bá…" is cut with "…" in the panel header. That is neither the pinned Tên column nor the strip.
       - khong-quyen-360: the Next dev badge "N" covers the bottom tab label "Tài khoản". This is a dev-overlay artifact.

    The panel-title cut makes point 11 NO, so the eval FAILS. This is a verifier judgment: the question's exception names only two places, and it does not name the panel header.

### Eval mang từ round trước (carry-forward)

- eval: E1
  run_id: minted-lien-he-tren-luoi-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T23:34:40Z
  carried_from_round: 5
  note: carry-forward tu round 5 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-lien-he-tren-luoi-E2-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T23:34:40Z
  carried_from_round: 5
  note: carry-forward tu round 5 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-lien-he-tren-luoi-E3-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T23:34:40Z
  carried_from_round: 5
  note: carry-forward tu round 5 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-lien-he-tren-luoi-E4-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T23:34:40Z
  carried_from_round: 5
  note: carry-forward tu round 5 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-lien-he-tren-luoi-E5-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T23:34:40Z
  carried_from_round: 5
  note: carry-forward tu round 5 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-lien-he-tren-luoi-E6-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T23:34:40Z
  carried_from_round: 5
  note: carry-forward tu round 5 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-lien-he-tren-luoi-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T20:57:44Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-lien-he-tren-luoi-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T20:57:44Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-lien-he-tren-luoi-E9-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T23:34:40Z
  carried_from_round: 5
  note: carry-forward tu round 5 — delta khong cham paths cua eval

- eval: E12
  run_id: minted-lien-he-tren-luoi-E12-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T23:34:40Z
  carried_from_round: 5
  note: carry-forward tu round 5 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-lien-he-tren-luoi-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T22:43:49Z
  carried_from_round: 4
  note: carry-forward tu round 4 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-lien-he-tren-luoi-SUITE-make_check-r6
  exit_code: 0
  verified_at: 2026-12-08T00:41:55Z

- cmd: npm run build
  run_id: minted-lien-he-tren-luoi-SUITE-build-r6
  exit_code: 0
  verified_at: 2026-12-08T00:41:55Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lien-he-tren-luoi-SUITE-DATABASE_URL_make_e2e-r6
  exit_code: 0
  verified_at: 2026-12-08T00:41:55Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 5 — baseline khong do lai round nay

none — baseline round này không đo lại; mọi eval ghi baseline n-a, không có eval nào được xếp là không-phân-biệt.

Lệnh fail không gắn eval: không có. Hai lệnh không đạt (chấm khuôn và ui-check E9U) đều đã gắn vào E11 và E9U ở trên.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 5: E9U không đạt — bằng chứng S4 round 5 bị từ chối trên bản ce852143; bản sửa d186ae6d giữ cột hành động «…» ra khỏi bề rộng chia cho các cột.
Round 6: E11, E9U không đạt — E11: bước chấm khuôn báo lệch ở src/app/(app)/contacts/page.tsx (nhóm luoi) vì bản đồ nhóm ho-so-can đổi sau khi ghim; E9U: tiêu đề ngăn hồ sơ bị cắt «…» ở khổ 360 (điểm 11 của câu hỏi). Returned to implementation.
