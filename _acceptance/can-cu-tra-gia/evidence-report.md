---
schema_version: 2
feature_slug: can-cu-tra-gia
verdict: BLOCKED
failed_evals: []
reason: |
  DATABASE_URL= make e2e: lenh chay qua 30 phut (khoang 30:28 tinh tu luc khoi dong) chua tra __EXIT, vuot tran long_running mac dinh 30 phut. Toi dung tien trinh make e2e (PID 78765, do chinh toi khoi dong) bang SIGTERM, nen ma thoat 143 cua wrapper la cua viec toi dung, KHONG phai ket qua that cua lenh. Tep dau ra cho thay Playwright da chay xong truoc khi dung: 2298 passed (30.4m), 4 failed (tai [1440] tools/e2e_templates/suite.ts: cham vung hieu-chuan, gom pha vung cho-tai, bo do tre dong ho vung, mo lai cung trang khong do lai ham cpu, ngoai khuon bang khong qua vung dung chung thi do; loi ERR_CONNECTION_REFUSED tai 127.0.0.1:3566), 18 did not run, 2476 skipped; gac-hydration: 0 canh bao; gac-bien-dich: 0 dong; dong cuoi cua make: "make: *** [e2e] Error 1". Ket qua cua make la that bai (Error 1, 4 failed), nhung ma thoat 143 cua wrapper la tu toi giet. Khong co run_id cua tool. Cach xu ly: chay lai voi tran thoi gian dai hon, roi doc 4 ca do o 1440.
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e7af13f3217b40de381c050380a2ef6d26de0329
human_signoff:
---

# Evidence Report: can-cu-tra-gia

Round 4. Verdict BLOCKED: lenh suite `DATABASE_URL= make e2e` bi dung o moc 30 phut (xem `reason`). Moi eval cua feature deu xanh; chua co ket luan cho suite e2e.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1U | AC-1 | ui-check | PASS |
| E1A | AC-1 | test | PASS |
| E1K | AC-1 | script | PASS |
| E1F | AC-1 | script | PASS |
| E2 | AC-2 | test | PASS (mang từ vòng 1) |
| E2b | AC-2 | test | PASS |
| E2U | AC-2 | ui-check | PASS (mang từ vòng 1) |
| E3 | AC-3 | test | PASS (mang từ vòng 1) |
| E3U | AC-3 | ui-check | PASS (mang từ vòng 1) |
| E4 | AC-4 | test | PASS (mang từ vòng 1) |
| E4U | AC-4 | ui-check | PASS (mang từ vòng 1) |
| E5 | AC-5 | test | PASS |
| E5U | AC-5 | ui-check | PASS (mang từ vòng 1) |
| E6 | AC-6 | test | PASS |
| E6b | AC-6 | test | PASS (mang từ vòng 1) |
| E6U | AC-6 | ui-check | PASS (mang từ vòng 1) |
| E7 | AC-7 | test | PASS (mang từ vòng 1) |
| E7U | AC-7 | ui-check | PASS (mang từ vòng 1) |
| E8 | AC-8 | test | PASS |
| E8b | AC-8 | script | PASS |
| E8c | AC-8 | test | PASS |
| E9 | AC-9 | test | PASS |
| E9b | AC-9 | test | PASS (mang từ vòng 3) |
| E11 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-can-cu-tra-gia-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T20:43:20Z
  output: |
    bash _acceptance/can-cu-tra-gia/rang/chay.sh man
    __EXIT=0

- eval: E1U
  run_id: 20261213204320
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-13T20:43:20Z
  screenshot: evidence/E1U-bang-hang-1024-light.png
  observed: |
    Opened and read: 1440 light second column folded Tính giá: four tabs (Tính giá active, Còn thiếu 2, Lịch sử, So giá last); form on the left (Bao phí/Không bao phí, Giá chủ báo, Về tay, Phí môi giới %), compact copy card on the right (Giá đáy chủ nói —, Mức giữa cùng loại 4,46 tỷ, dot scale Thấp 3,37 / Giữa 4,46 / Cao 5,03 tỷ); no horizontal scrollbar, no cut text; header «0904 · [MAU] Toà C1» one line. 1440 light folded So giá: strip of three numbers (Về tay căn này 4,86 tỷ, Giá đáy chủ nói —, Mức giữa cùng loại 4,46 tỷ + pill), then «Giá đáy mới» with "2,6 tỷ" still in it after the tab round trip and «= 2,6 tỷ · nói hôm nay · thấp hơn căn này 46,5 %», then «Cùng loại trong toà» scale; nothing cut. 1440 dark folded So giá and Tính giá: same structure, readable contrast, no overflow. 1440 dark So giá with second column open (panel narrower, 558px): same order, floor value kept, no compact copy in Tính giá (light default frame shows single-column Tính giá). 1024 light and dark folded Tính giá: single-column panel (367px) with the four tabs, no compact copy, no sideways scroll. 1024 light and dark folded So giá: strip of three numbers, Giá đáy mới holding "2,6 tỷ" with suffix «về tay», panel scrolls vertically so Cùng loại is below the fold; the pill «căn này thấp hơn 16,4 %» pokes slightly past the right edge of the grey band but its text is whole; no horizontal scroll. 1024 second-column-open frames show only the 'Kết quả cuộc gọi' sheet without tabs (context for why folding is needed). Dark frames at both widths read correctly. The only truncation seen is the one-line record header, which the design allows. Compared to Expected: all measurable points hold; the pill overflow at 1024 is flagged as an observation.
  network_observed: clean
  note: Khung luu o evidence/E1U-*.png (bang-hang, khong-co-man-goi, tinh-gia, so-gia, moi bo theo do rong va giao dien sang/toi), cung E1U-asserts-1024.txt, E1U-asserts-1440.txt va E1U-network.txt. Quan sat can chuyen cho chu: o 1024 khi So giá gap lai, nhan «căn này thấp hơn 16,4 %» nho ra phai khoang 5-10px khoi dai xam ba so (chu day du, khong co thanh cuon); huy hieu "N" cua Next.js dev de len nut Lưu cuộc gọi (cong cu dev, khong phai app).

- eval: E1A
  run_id: minted-can-cu-tra-gia-E1A-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T20:43:20Z
  output: |
    3 passed (1.4m)
    __EXIT=0

- eval: E1K
  run_id: minted-can-cu-tra-gia-E1K-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-13T20:43:20Z
  output: |
    17 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E1F
  run_id: minted-can-cu-tra-gia-E1F-r4
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-13T20:43:20Z
  output: |
    __EXIT=0

- eval: E2
  run_id: minted-can-cu-tra-gia-E2-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2b
  run_id: minted-can-cu-tra-gia-E2b-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T20:43:20Z
  output: |
    bash _acceptance/can-cu-tra-gia/rang/chay.sh db
    __EXIT=0

- eval: E2U
  run_id: 20261212225541
  exit_code: 0
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  screenshot: evidence/E2U-step2.png
  observed: |
    E2U-step2.png (1440 px, call panel of unit 0503 · S1.05, «So giá» tab, unit has no bedroom count): the top strip shows «Về tay căn này 3,7 tỷ»; «Mức giữa cùng loại» reads «—» with «chưa thành dải»; the list header reads «Cả toà · 5 căn» with an ⓘ button; no band bar is drawn. The list rows (1304, 0603, 0903, 1005, 1104) were read from the saved section text; 1005 is 3-bedroom and the rest 2-bedroom, so bedroom counts are mixed; statuses are only «Đang bán» and «Đang giao dịch». The ⓘ tooltip says «Căn này chưa có số phòng ngủ nên liệt cả toà».
    E2U-step3.png (unit 1404 · [MAU] Toà E1, 2 bedrooms): strip shows «Về tay căn này 4,92 tỷ» and «Mức giữa cùng loại 4,69 tỷ» with the chip «căn này cao hơn 4,9 %»; list header «[MAU] Toà E1 · 2 phòng ngủ · 4 căn»; band bar drawn with Thấp 3,91 tỷ, Giữa 4,69 tỷ, Cao 5,4 tỷ; all four listed units have 2 bedrooms. Both frames match Expected.
    Setup changed in the disposable test database only: cleared the catalog bedroom count of 0503 and set the fee-inclusion field of 1005 to Included.
  network_observed: clean
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-can-cu-tra-gia-E3-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3U
  run_id: 20261212225541
  exit_code: 0
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  screenshot: evidence/E3U-step2.png
  observed: |
    E3U-step2.png (4 units, 1440 wide, tab So giá, [MAU] Toà bốn): the summary shows «Về tay căn này 4,5 tỷ», «Giá đáy chủ nói —», and «Mức giữa cùng loại 4,2 tỷ» with the chip «căn này cao hơn 7,1 %». The block «Cùng loại trong toà · [MAU] Toà bốn · 2 phòng ngủ · 4 căn» has the band bar Thấp 4 tỷ, Giữa 4,2 tỷ, Cao 6 tỷ with a dot for this unit above the middle. The table lists E3, E4, E5, E6 with Về tay 4, 4,1, 4,3 and 6 tỷ. Matches Expected.
    E3U-step3.png (1 unit): «Mức giữa cùng loại —» with «1 căn — chưa thành dải», one row E9, no band bar. Matches Expected.
    E3U-step4.png (0 units): «Mức giữa cùng loại —» with «chưa có căn so» and the text «Toà này chưa có căn cùng loại đang chào giá.», no table and no band. Matches Expected.
  network_observed: clean
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-can-cu-tra-gia-E4-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4U
  run_id: 20261212225541
  exit_code: 0
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  screenshot: evidence/E4U-step2.png
  observed: |
    E4U-step2.png (1440, So giá list scrolled to «Cùng loại trong toà»): title «S1.05 · 2 phòng ngủ · 8 căn», band Thấp 3,7 tỷ / Giữa 4,12 tỷ / Cao 5,8 tỷ. Columns Căn, m², Giá chào, Về tay; the last column is a status badge (Đang bán / Đang giao dịch) with no header text. 8 rows with Về tay ascending, including both fee-included and fee-excluded listings. No sentence or button suggests a price; no market price line.
    E4U-step3.png (tab Tính giá, two-column panel): form on the left, compact box on the right with «Giá đáy chủ nói — chủ chưa nói» and «Mức giữa cùng loại 4,12 tỷ» with the band. No input, button or price suggestion. Matches Expected, with a small deviation: the status column has no header text and two headers are shortened.
  network_observed: n-a (driver)
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-can-cu-tra-gia-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T20:43:20Z
  output: |
    bash _acceptance/can-cu-tra-gia/rang/chay.sh db
    __EXIT=0

- eval: E5U
  run_id: 20261212225541
  exit_code: 0
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  screenshot: evidence/E5U-step1.png
  observed: |
    E5U-step1.png (unit with three floor prices, 1440, tab So giá): the block «Giá đáy chủ nói» shows 2,6 tỷ, date 07/12/2026, label «thấp hơn căn này 46,5 %»; the «Giá đáy mới» field has the right-side line «Trước: 2,5 tỷ (02/12) · 2,4 tỷ (27/11)».
    E5U-step2.png (unit with no floor price): «Giá đáy chủ nói» shows «—» and «chủ chưa nói», and the Giá đáy mới field has no «Trước» line.
    E5U-step3.txt: the Đầu khách (BuyerAgent) browser call to the floor-prices door was refused with a forbidden body and no price number. Matches Expected.
  network_observed: n-a (driver)
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-can-cu-tra-gia-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T20:43:20Z
  output: |
    bash _acceptance/can-cu-tra-gia/rang/chay.sh db
    __EXIT=0

- eval: E6b
  run_id: minted-can-cu-tra-gia-E6b-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E6U
  run_id: 20261212225541
  exit_code: 0
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  screenshot: evidence/E6U-step2.png
  observed: |
    E6U-step2.png (1440, record 1404, Gọi panel): «Giữ giá» highlighted, So giá tab open. «Giá đáy mới» holds "2,6 tỷ" with suffix "về tay"; below it "= 2,6 tỷ · nói hôm nay" with the badge "thấp hơn căn này 47,2 %". Summary: Về tay căn này 4,92 tỷ, Giá đáy chủ nói "—", Mức giữa 4,69 tỷ. Matches Expected.
    E6U-step3.png (after «Lưu cuộc gọi» and reopening Gọi): line "Gọi lần trước · hôm nay · Giữ giá"; Giá đáy chủ nói "2,6 tỷ", "13/12/2026", badge "thấp hơn căn này 47,2 %"; the new-floor field is empty with hint "Lưu cùng cuộc gọi.". Matches Expected.
    E6U-step4.png («Không nghe máy», tab So giá): the Giá đáy mới label and field are greyed, empty and disabled, with the line "Không nghe máy — không ghi giá đáy.". Matches Expected.
  network_observed: n-a (driver)
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-can-cu-tra-gia-E7-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7U
  run_id: 20261212225541
  exit_code: 0
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  screenshot: evidence/E7U-step2.png
  observed: |
    E7U-step2.png (1440, Goi panel, tab "So gia" selected, after the comparables read was blocked on purpose): the three-column summary shows "Ve tay can nay: chua tinh", "Gia day chu noi: — / chu chua noi" (no error), "Muc giua cung loai: — / chua tai duoc". The "Gia day moi" input is focused and not locked. At the bottom of "Cung loai trong toa" there is a red line "Chua tai duoc cac can cung loai. Thu lai sau it giay." with a "Thu lai" button. Matches Expected.
    E7U-step3.png (after "Thu lai"): summary shows "Ve tay can nay 3,7 ty" and "Muc giua cung loai 4,42 ty / can nay thap hon 16,4 %"; the block has no error and shows the band Thap 3,7 / Giua 4,42 / Cao 5,8 ty. Matches Expected.
  network_observed: clean
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-can-cu-tra-gia-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T20:43:20Z
  output: |
    bash _acceptance/can-cu-tra-gia/rang/chay.sh db
    __EXIT=0

- eval: E8b
  run_id: minted-can-cu-tra-gia-E8b-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T20:43:20Z
  output: |
    cach-ly: 59 ca đạt, vai quy_hang_app, nối bằng quy_hang_login
    __EXIT=0

- eval: E8c
  run_id: minted-can-cu-tra-gia-E8c-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T20:43:20Z
  output: |
    src/generated/ontology.ts is up to date (33 entities)
    __EXIT=0

- eval: E9
  run_id: minted-can-cu-tra-gia-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T20:43:20Z
  output: |
    bash _acceptance/can-cu-tra-gia/rang/chay.sh ra-ngoai
    __EXIT=0

- eval: E9b
  run_id: minted-can-cu-tra-gia-E9b-r3
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-can-cu-tra-gia-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T20:43:20Z
  output: |
    pha-thu: 21/21
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-can-cu-tra-gia-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-13T20:43:20Z

- cmd: npm run build
  run_id: minted-can-cu-tra-gia-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-13T20:43:20Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-can-cu-tra-gia-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 1
  verified_at: 2026-12-13T20:43:20Z
  status: BLOCKED — bi dung o moc 30 phut, ma 143 cua wrapper la tu viec dung (xem reason ngoai frontmatter)
  output: |
    4 failed (tat ca o [1440] tools/e2e_templates/suite.ts: pha vung cho-tai x2, mo lai cung trang khong do lai ham cpu, ngoai khuon bang khong qua vung dung chung thi do; loi ERR_CONNECTION_REFUSED tai 127.0.0.1:3566)
    2476 skipped
    18 did not run
    2298 passed (30.4m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    make: *** [e2e] Error 1

## Known limits

## Ngoài hợp đồng

## Analyst

Eval khong phan biet (xanh tren ca HEAD lan baseline):
- E1K: xanh tren baseline, chay tren cay HEAD cung xanh; day la bo chan khuon, can xac nhan co chu y la regression-guard hay viet lai de khẳng định hanh vi moi.
- E1F: xanh tren baseline, cung xanh tren HEAD; tuong tu, bo chan mau tho, can xac nhan la regression-guard co chu y.

Baseline khong do:
- bash _acceptance/can-cu-tra-gia/rang/chay.sh man: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fdd486610a86a4e65ed316f5232e373a83f59c19 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh axe: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fdd486610a86a4e65ed316f5232e373a83f59c19 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh db: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fdd486610a86a4e65ed316f5232e373a83f59c19 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh cach-ly: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fdd486610a86a4e65ed316f5232e373a83f59c19 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh mo-hinh: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fdd486610a86a4e65ed316f5232e373a83f59c19 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh ra-ngoai: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fdd486610a86a4e65ed316f5232e373a83f59c19 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh pha-thu: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fdd486610a86a4e65ed316f5232e373a83f59c19 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — moi eval deu chay mot lan, khong co eval ngau nhien.

## Iterations

Round 1: E2, E2U, E3, E3U, E4, E4U, E5U, E6b, E6U, E7, E7U xanh; ket qua duoc mang sang cac round sau.
Round 3: E9b xanh; ket qua duoc mang sang round 4.
Round 4: moi eval cua feature xanh (E2, E3, E4, E5U, E6b, E6U, E7, E7U, E9b mang sang). Lenh suite `DATABASE_URL= make e2e` bi dung o moc 30 phut khi Playwright da bao 4 ca hong o [1440]; verdict BLOCKED, can chay lai voi tran thoi gian dai hon.
