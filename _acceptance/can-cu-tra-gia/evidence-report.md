---
schema_version: 2
feature_slug: can-cu-tra-gia
verdict: REJECT
failed_evals: ["E1U"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 75e40c257e4c03be72498e73f03e418e1e04fb6f
human_signoff:
---

# Evidence Report: can-cu-tra-gia

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1U | AC-1 | ui-check | FAIL |
| E1A | AC-1 | test | PASS |
| E1K | AC-1 | script | PASS |
| E1F | AC-1 | script | PASS |
| E11 | AC-1 | script | PASS |
| E2 | AC-2 | test | PASS |
| E2b | AC-2 | test | PASS |
| E2U | AC-2 | ui-check | PASS |
| E3 | AC-3 | test | PASS |
| E3U | AC-3 | ui-check | PASS |
| E4 | AC-4 | test | PASS |
| E4U | AC-4 | ui-check | PASS |
| E5 | AC-5 | test | PASS |
| E5U | AC-5 | ui-check | PASS |
| E6 | AC-6 | test | PASS |
| E6b | AC-6 | test | PASS |
| E6U | AC-6 | ui-check | PASS |
| E7 | AC-7 | test | PASS |
| E7U | AC-7 | ui-check | PASS |
| E8 | AC-8 | test | PASS |
| E8b | AC-8 | script | PASS |
| E8c | AC-8 | test | PASS |
| E9 | AC-9 | test | PASS |
| E9b | AC-9 | test | PASS |

Summary: 24 of 25 evals passed. E1U failed: step 5 (a rental unit in the Goi state) could not be reproduced on any running environment, so the claim "a rental unit has no So gia tab" has no frame and was not checked on a running app. Two suite commands also failed and are not tied to any eval: `make check` and `DATABASE_URL= make e2e`. Both failures come from leftover temporary spec files of the E1U run (`tests/e2e-db/zz-tmp-e1u.spec.ts`, `tests/e2e/zz-tmp-e1u-lease.spec.ts`), not from feature code. The build command passed.

## Evidence

- eval: E1
  run_id: minted-can-cu-tra-gia-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  output: |
    chay.sh man (group covering E1, E4, E6b, E7) finished clean.

- eval: E1U
  run_id: 20261212225541
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T22:55:41Z
  screenshot: evidence/E1U-step3-tinh-gia-1440-2col-light.png
  observed: |
    I opened 4 frames with Read.
    1) E1U-step3-tinh-gia-1440-2col-light.png: the call panel is open on the right with the tab row Tính giá (selected), Còn thiếu (badge 1), Lịch sử, So giá. Tính giá is in two columns: the form (Giá chủ báo 5,1 tỷ, Về tay 4,922 tỷ, Phí môi giới) on the left, and a compact box on the right with "Giá đáy chủ nói —" and "Mức giữa cùng loại 4,69 tỷ", a Thấp/Giữa/Cao bar and the tag "căn này cao hơn 4,9 %". This matches expected. No sideways scroll, and no cut text that I could see.
    2) E1U-step4-so-gia-1440-2col-dark.png: the So giá tab is selected. From the top: a strip of three numbers (Về tay căn này 4,92 tỷ, Giá đáy chủ nói —, Mức giữa cùng loại 4,69 tỷ), then the Giá đáy mới field holding "2,6 tỷ · về tay" with the line "= 2,6 tỷ · nói hôm nay, thấp hơn căn này 47,2 %", then the Cùng loại trong toà section with the bar and a table header. The field still holds 2,6 tỷ after the tab switch. This matches expected, and the dark theme is legible.
    3) E1U-step4-so-gia-1024-light.png: one-column panel, tab row of four with So giá last and selected. The three-number strip comes first, then Giá đáy mới "2,6 tỷ", then Cùng loại trong toà. No compact view. No horizontal scroll and no cut text. This matches expected.
    4) E1U-step3-tinh-gia-1024-dark.png: Tính giá is in one column with no compact view, which matches "at 1024 if one column, no compact". The text is legible in dark. In this frame the fee lines under Phí môi giới are covered by the sticky note area, which is the panel's normal scrolling, not a cut word.
    No frame exists for the rental unit (step 5): that unit cannot be reached in any running environment, so the expected line "căn cho thuê không có tab So giá" has no frame and could not be checked.
  network_observed: clean
  output: |
    PASS (sale unit, 1024 and 1440, light and dark, 1440 with second column folded and open): 4 tabs in order Tính giá, Còn thiếu, Lịch sử, So giá; compact view present only at 1440 with the column folded; So giá children are summary, floor, compare; #call-floor-new keeps "2,6 tỷ" after switching tabs; no sideways scroll and no truncated text. 18 frames saved.
    FAIL, step 5 (rental unit in Goi state): not reproducible. On the Postgres lane the seed has 90 listings and no lease row in the grid; the only lease row is the sample bien-3 which exists only in no-DB ?sample=edge mode and has no keeper. The no-DB server hung and timed out after 2.5 minutes. The claim "căn cho thuê không có tab So giá" was not checked on a running app.
    Network: every app request returned success; the only failures were aborted fetches caused by the driver's own navigation. No console error.

- eval: E1A
  run_id: minted-can-cu-tra-gia-E1A-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  output: |
    3 passed (24.4s)

- eval: E1K
  run_id: minted-can-cu-tra-gia-E1K-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-12T22:55:41Z
  output: |
    17 tệp giao diện ngoài bản đồ

- eval: E1F
  run_id: minted-can-cu-tra-gia-E1F-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-12T22:55:41Z
  output: |
    design-floor-s4 finished clean.

- eval: E11
  run_id: minted-can-cu-tra-gia-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  output: |
    pha-thu: 21/21

- eval: E2
  run_id: minted-can-cu-tra-gia-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  output: |
    chay.sh luat (group covering E2, E3) finished clean.

- eval: E2b
  run_id: minted-can-cu-tra-gia-E2b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  output: |
    chay.sh db (group covering E2b, E5, E6, E8) finished clean.

- eval: E2U
  run_id: 20261212225541
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T22:55:41Z
  screenshot: evidence/E2U-step2.png
  observed: |
    E2U-step2.png (1440 px, call panel of unit 0503 · S1.05, «So giá» tab, unit has no bedroom count): the top strip shows «Về tay căn này 3,7 tỷ»; «Mức giữa cùng loại» reads «—» with «chưa thành dải»; the list header reads «Cả toà · 5 căn» with an ⓘ button; no band bar is drawn. The list rows (1304, 0603, 0903, 1005, 1104) were read from the saved section text; 1005 is 3-bedroom and the rest 2-bedroom, so bedroom counts are mixed; statuses are only «Đang bán» and «Đang giao dịch». The ⓘ tooltip says «Căn này chưa có số phòng ngủ nên liệt cả toà».
    E2U-step3.png (unit 1404 · [MAU] Toà E1, 2 bedrooms): strip shows «Về tay căn này 4,92 tỷ» and «Mức giữa cùng loại 4,69 tỷ» with the chip «căn này cao hơn 4,9 %»; list header «[MAU] Toà E1 · 2 phòng ngủ · 4 căn»; band bar drawn with Thấp 3,91 tỷ, Giữa 4,69 tỷ, Cao 5,4 tỷ; all four listed units have 2 bedrooms. Both frames match Expected.
    Setup changed in the disposable test database only: cleared the catalog bedroom count of 0503 and set the fee-inclusion field of 1005 to Included.
  network_observed: clean
  output: |
    I opened the PNGs for step 2 and step 3 and the text files for both steps. I did not open the two ⓘ PNGs; the tooltip wording comes from the two E2U-step info text files.

- eval: E3
  run_id: minted-can-cu-tra-gia-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  output: |
    chay.sh luat (group covering E2, E3) finished clean.

- eval: E3U
  run_id: 20261212225541
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T22:55:41Z
  screenshot: evidence/E3U-step2.png
  observed: |
    E3U-step2.png (4 units, 1440 wide, tab So giá, [MAU] Toà bốn): the summary shows «Về tay căn này 4,5 tỷ», «Giá đáy chủ nói —», and «Mức giữa cùng loại 4,2 tỷ» with the chip «căn này cao hơn 7,1 %». The block «Cùng loại trong toà · [MAU] Toà bốn · 2 phòng ngủ · 4 căn» has the band bar Thấp 4 tỷ, Giữa 4,2 tỷ, Cao 6 tỷ with a dot for this unit above the middle. The table lists E3, E4, E5, E6 with Về tay 4, 4,1, 4,3 and 6 tỷ. Matches Expected.
    E3U-step3.png (1 unit): «Mức giữa cùng loại —» with «1 căn — chưa thành dải», one row E9, no band bar. Matches Expected.
    E3U-step4.png (0 units): «Mức giữa cùng loại —» with «chưa có căn so» and the text «Toà này chưa có căn cùng loại đang chào giá.», no table and no band. Matches Expected.
  network_observed: clean
  output: |
    Network: every completed app request returned success; the only failures were aborted comparables and floor-prices fetches caused by the driver's own page navigation, each with a successful sibling. No console errors. Frames E3U-step2, E3U-step3, E3U-step4 saved.

- eval: E4
  run_id: minted-can-cu-tra-gia-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  output: |
    chay.sh man (group covering E1, E4, E6b, E7) finished clean.

- eval: E4U
  run_id: 20261212225541
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T22:55:41Z
  screenshot: evidence/E4U-step2.png
  observed: |
    E4U-step2.png (1440, So giá list scrolled to «Cùng loại trong toà»): title «S1.05 · 2 phòng ngủ · 8 căn», band Thấp 3,7 tỷ / Giữa 4,12 tỷ / Cao 5,8 tỷ. Columns Căn, m², Giá chào, Về tay; the last column is a status badge (Đang bán / Đang giao dịch) with no header text. 8 rows with Về tay ascending, including both fee-included and fee-excluded listings. No sentence or button suggests a price; no market price line.
    E4U-step3.png (tab Tính giá, two-column panel): form on the left, compact box on the right with «Giá đáy chủ nói — chủ chưa nói» and «Mức giữa cùng loại 4,12 tỷ» with the band. No input, button or price suggestion. Matches Expected, with a small deviation: the status column has no header text and two headers are shortened.
  network_observed: n-a (driver)
  output: |
    Text files E4U-so-gia, E4U-gon and E4U-cmp saved. Network not read (Playwright driver).

- eval: E5
  run_id: minted-can-cu-tra-gia-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  output: |
    chay.sh db (group covering E2b, E5, E6, E8) finished clean.

- eval: E5U
  run_id: 20261212225541
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T22:55:41Z
  screenshot: evidence/E5U-step1.png
  observed: |
    E5U-step1.png (unit with three floor prices, 1440, tab So giá): the block «Giá đáy chủ nói» shows 2,6 tỷ, date 07/12/2026, label «thấp hơn căn này 46,5 %»; the «Giá đáy mới» field has the right-side line «Trước: 2,5 tỷ (02/12) · 2,4 tỷ (27/11)».
    E5U-step2.png (unit with no floor price): «Giá đáy chủ nói» shows «—» and «chủ chưa nói», and the Giá đáy mới field has no «Trước» line.
    E5U-step3.txt: the Đầu khách (BuyerAgent) browser call to the floor-prices door was refused with a forbidden body and no price number. Matches Expected.
  network_observed: n-a (driver)
  output: |
    PASS step3: unit without floor shows «—» with «chủ chưa nói».
    PASS step4: Đầu khách call to floor-prices was refused, body {"error":"forbidden"}, no floor number.

- eval: E6
  run_id: minted-can-cu-tra-gia-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  output: |
    chay.sh db (group covering E2b, E5, E6, E8) finished clean.

- eval: E6b
  run_id: minted-can-cu-tra-gia-E6b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  output: |
    chay.sh man (group covering E1, E4, E6b, E7) finished clean.

- eval: E6U
  run_id: 20261212225541
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T22:55:41Z
  screenshot: evidence/E6U-step2.png
  observed: |
    E6U-step2.png (1440, record 1404, Gọi panel): «Giữ giá» highlighted, So giá tab open. «Giá đáy mới» holds "2,6 tỷ" with suffix "về tay"; below it "= 2,6 tỷ · nói hôm nay" with the badge "thấp hơn căn này 47,2 %". Summary: Về tay căn này 4,92 tỷ, Giá đáy chủ nói "—", Mức giữa 4,69 tỷ. Matches Expected.
    E6U-step3.png (after «Lưu cuộc gọi» and reopening Gọi): line "Gọi lần trước · hôm nay · Giữ giá"; Giá đáy chủ nói "2,6 tỷ", "13/12/2026", badge "thấp hơn căn này 47,2 %"; the new-floor field is empty with hint "Lưu cùng cuộc gọi.". Matches Expected.
    E6U-step4.png («Không nghe máy», tab So giá): the Giá đáy mới label and field are greyed, empty and disabled, with the line "Không nghe máy — không ghi giá đáy.". Matches Expected.
  network_observed: n-a (driver)
  output: |
    PASS step 3: floor shows 2,6 tỷ with today's date, new field empty again.
    PASS step 4: #call-floor-new is disabled with its reason shown. No separate network dump (driver cannot read network).

- eval: E7
  run_id: minted-can-cu-tra-gia-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  output: |
    chay.sh man (group covering E1, E4, E6b, E7) finished clean.

- eval: E7U
  run_id: 20261212225541
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T22:55:41Z
  screenshot: evidence/E7U-step2.png
  observed: |
    E7U-step2.png (1440, Goi panel, tab "So gia" selected, after the comparables read was blocked on purpose): the three-column summary shows "Ve tay can nay: chua tinh", "Gia day chu noi: — / chu chua noi" (no error), "Muc giua cung loai: — / chua tai duoc". The "Gia day moi" input is focused and not locked. At the bottom of "Cung loai trong toa" there is a red line "Chua tai duoc cac can cung loai. Thu lai sau it giay." with a "Thu lai" button. Matches Expected.
    E7U-step3.png (after "Thu lai"): summary shows "Ve tay can nay 3,7 ty" and "Muc giua cung loai 4,42 ty / can nay thap hon 16,4 %"; the block has no error and shows the band Thap 3,7 / Giua 4,42 / Cao 5,8 ty. Matches Expected.
  network_observed: clean
  output: |
    After unroute and the retry button: the failure line is gone, the band shows with 4 rows. The comparables request failed only where the driver blocked it on purpose; no other failure; zero hydration warnings.

- eval: E8
  run_id: minted-can-cu-tra-gia-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  output: |
    chay.sh db (group covering E2b, E5, E6, E8) finished clean.

- eval: E8b
  run_id: minted-can-cu-tra-gia-E8b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  output: |
    cach-ly: 59 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E8c
  run_id: minted-can-cu-tra-gia-E8c-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  output: |
    src/generated/ontology.ts is up to date (33 entities)

- eval: E9
  run_id: minted-can-cu-tra-gia-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  output: |
    chay.sh ra-ngoai finished clean.

- eval: E9b
  run_id: minted-can-cu-tra-gia-E9b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  output: |
    5 passed (22.2s)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-can-cu-tra-gia-SUITE-make_check-r1
  exit_code: 2
  verified_at: 2026-12-12T22:55:41Z
  note: failed at the lint step, not tied to any eval. The only lint hits are in the leftover temporary spec tests/e2e-db/zz-tmp-e1u.spec.ts (two unused-variable warnings and a Prettier style warning). The file comes from the E1U ui-check run and is not part of the feature.

- cmd: npm run build
  run_id: minted-can-cu-tra-gia-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-12T22:55:41Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-can-cu-tra-gia-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-12T22:55:41Z
  note: failed, not tied to any eval. 2302 tests passed and 2428 were skipped; the only 2 failures (at widths 1024 and 1440) are both the leftover probe tests/e2e/zz-tmp-e1u-lease.spec.ts, which could not be loaded (module not found). The gac-hydration and gac-bien-dich guards read 0 warnings.

## Known limits

## Ngoài hợp đồng

## Analyst

Non-discriminating evals (green on both the branch and the baseline, so they prove the harness more than the feature; confirm each is an intended regression guard or rewrite it to assert the new behaviour):
- E1K (design-floor-khuon check)
- E1F (design-floor-s4 check)

Baseline khong do:
- bash _acceptance/can-cu-tra-gia/rang/chay.sh man: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh axe: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh luat: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh db: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh cach-ly: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh mo-hinh: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh ra-ngoai: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh e2e: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh pha-thu: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1U failed — step 5 (rental unit in Goi state, no So gia tab) not reproducible on any running environment, so no frame exists; two suite commands (make check, DATABASE_URL= make e2e) also failed from leftover temporary E1U spec files. Returned to implementation.
