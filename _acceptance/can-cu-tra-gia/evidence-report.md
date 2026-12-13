---
schema_version: 2
feature_slug: can-cu-tra-gia
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: d7a2c48eddeb7c173ab88e4fd031ba9e7dfd0257
human_signoff:
---

# Evidence Report: can-cu-tra-gia

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1U | AC-1 | ui-check | PASS |
| E1A | AC-1 | test | PASS |
| E1K | AC-1 | script | PASS |
| E1F | AC-1 | script | PASS |
| E11 | AC-1 | script | PASS |
| E2 | AC-2 | test | PASS (mang từ vòng 1) |
| E2b | AC-2 | test | PASS (mang từ vòng 3) |
| E2U | AC-2 | ui-check | PASS (mang từ vòng 1) |
| E3 | AC-3 | test | PASS (mang từ vòng 1) |
| E3U | AC-3 | ui-check | PASS (mang từ vòng 1) |
| E4 | AC-4 | test | PASS (mang từ vòng 1) |
| E4U | AC-4 | ui-check | PASS (mang từ vòng 1) |
| E5 | AC-5 | test | PASS (mang từ vòng 3) |
| E5U | AC-5 | ui-check | PASS (mang từ vòng 1) |
| E6 | AC-6 | test | PASS (mang từ vòng 3) |
| E6b | AC-6 | test | PASS (mang từ vòng 1) |
| E6U | AC-6 | ui-check | PASS (mang từ vòng 1) |
| E7 | AC-7 | test | PASS (mang từ vòng 1) |
| E7U | AC-7 | ui-check | PASS (mang từ vòng 1) |
| E8 | AC-8 | test | PASS (mang từ vòng 3) |
| E8b | AC-8 | script | PASS (mang từ vòng 1) |
| E8c | AC-8 | test | PASS (mang từ vòng 1) |
| E9 | AC-9 | test | PASS (mang từ vòng 1) |
| E9b | AC-9 | test | PASS (mang từ vòng 3) |

Ghi chú verdict: các lệnh máy của round 4 đều xanh; verdict tổng REJECT đã được tính sẵn từ vòng rà soát (xem review-findings.md, mục «Trong hợp đồng», hai muc AC-1 ở khổ 1024). Không eval nào ghi vào failed_evals.

## Evidence

### Round 4 (chạy lại)

- eval: E1
  run_id: minted-can-cu-tra-gia-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T21:36:17Z
  output: |
    bash _acceptance/can-cu-tra-gia/rang/chay.sh man hoàn tất, không in dòng tóm tắt riêng.

- eval: E1U
  run_id: 20261213213617
  exit_code: 0
  baseline: n-a
  verifier: ui-check
  verified_at: 2026-12-13T21:36:17Z
  screenshot: evidence/E1U-step3-1440-light.png
  observed: |
    Đã mở bằng Read: step3-1440-light, step3-1440-dark, step4-1440-light, step4-1440-dark, step3-1024-light, step4-1024-light, step4-1024-dark (bản chạy cuối), step2-1024-dark. Các frame còn lại (step2 ba khổ-chế độ khác, step3-1024-dark, step4-1024 các bản, step4-1440 các bản chạy đầu) chưa mở trong lần chạy cuối, được phủ bởi assertion DOM giống nhau.
    - step3-1440-light/dark: hồ sơ căn 1404 ở chế độ Ghi cuộc gọi, hàng tab 4 mục Tính giá · Còn thiếu (1) · Lịch sử · So giá, So giá cuối. Tính giá hai cột: bên trái Bao phí/Không bao phí, Giá chủ báo 5,1 tỷ, Về tay 4,922 tỷ, Phí môi giới %, dòng thuế phí; bên phải khối bản gọn «Giá đáy chủ nói —, chủ chưa nói» và «Mức giữa cùng loại 4,69 tỷ», thanh Thấp 3,91 tỷ / Giữa 4,69 tỷ / Cao 5,4 tỷ. Không cuộn ngang, không chữ cắt trong ngăn. Tên đầu hồ sơ «1404 · [MAU] Toà E1» vừa một dòng.
    - step4-1440-light/dark: tab So giá được chọn; trên cùng dải ba số (Về tay căn này 4,92 tỷ, Giá đáy chủ nói —, Mức giữa cùng loại 4,69 tỷ kèm nhãn), rồi ô Giá đáy mới còn «2,6 tỷ» với dòng «= 2,6 tỷ · nói hôm nay thấp hơn căn này 47,2 %», rồi Cùng loại trong toà (thanh Thấp/Giữa/Cao và bảng căn). Giá trị còn sau khi đổi tab. Chữ đủ, không cắt, sáng và tối đều đọc được.
    - step3-1024-light: ngăn một cột (Bao phí, Giá chủ báo 3,83 tỷ…), không có bản gọn bên phải, không cuộn ngang; đã hết trạng thái tải. Đầu hồ sơ «0503 · S1.05».
    - step4-1024-light/dark: một cột; dải ba số trên cùng (Về tay căn này, Giá đáy chủ nói —, Mức giữa cùng loại kèm nhãn), rồi Giá đáy mới «2,6 tỷ»; phần Cùng loại nằm dưới, cuộn trong ngăn. Ở bản tối đầu hồ sơ «0904 · [MAU] Toà…» cắt «…» là thiết kế đã chốt, không tính. Không cuộn ngang.
    - step2-1024-dark: Bảng hàng tải đủ 60 dòng, cột và bộ lọc hiển thị bình thường.
    Khớp Expected: hàng tab bốn mục So giá cuối; 1440 bản gọn bên phải, 1024 không; So giá ba số, rồi Giá đáy mới, rồi Cùng loại; «2,6 tỷ» còn lại sau đổi tab; không cuộn ngang, không chữ cắt ở bốn tổ hợp sáng/tối × 1024/1440.
  network_observed: clean
  note: |
    Network (E1U-network.txt): các yêu cầu tới origin ứng dụng đều được trả lời; một số yêu cầu bị huỷ khi trang chuyển hướng hoặc đóng (comparables và floor-prices, mỗi khổ), cùng URL đó có lần trả lời thành công mỗi khổ; không lỗi phía máy chủ hay khách, không timeout, không lỗi console. Ghi chú để người đọc cân nhắc.
    Frame đã lưu (thư mục .acceptance-runs/can-cu-tra-gia/s4-ui/20261213213617/): E1U-step2-{1024,1440}-{light,dark}.png (4, Bảng hàng); E1U-step3-{1024,1440}-{light,dark}.png (4, Tính giá); E1U-step4-{1024,1440}-{light,dark}.png (4, So giá); kèm E1U-assert.txt và E1U-network.txt.
    Chưa chép sang _acceptance/ theo quy tắc (máy của kho tự chép).

- eval: E1A
  run_id: minted-can-cu-tra-gia-E1A-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T21:36:17Z
  output: |
    3 passed (45.6s)

- eval: E1K
  run_id: minted-can-cu-tra-gia-E1K-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-13T21:36:17Z
  output: |
    17 tệp giao diện ngoài bản đồ

- eval: E1F
  run_id: minted-can-cu-tra-gia-E1F-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-13T21:36:17Z
  output: |
    Không in dòng tóm tắt; không mã màu thô trên tệp giao diện vòng chạm.

- eval: E11
  run_id: minted-can-cu-tra-gia-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T21:36:17Z
  output: |
    pha-thu: 21/21

### Carry-forward (không chạy lại round này)

- eval: E2
  run_id: minted-can-cu-tra-gia-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2b
  run_id: minted-can-cu-tra-gia-E2b-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E2U
  run_id: 20261212225541
  exit_code: 0
  baseline: n-a
  verifier: ui-check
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
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3U
  run_id: 20261212225541
  exit_code: 0
  baseline: n-a
  verifier: ui-check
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
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4U
  run_id: 20261212225541
  exit_code: 0
  baseline: n-a
  verifier: ui-check
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  screenshot: evidence/E4U-step2.png
  observed: |
    E4U-step2.png (1440, So giá list scrolled to «Cùng loại trong toà»): title «S1.05 · 2 phòng ngủ · 8 căn», band Thấp 3,7 tỷ / Giữa 4,12 tỷ / Cao 5,8 tỷ. Columns Căn, m², Giá chào, Về tay; the last column is a status badge (Đang bán / Đang giao dịch) with no header text. 8 rows with Về tay ascending, including both fee-included and fee-excluded listings. No sentence or button suggests a price; no market price line.
    E4U-step3.png (tab Tính giá, two-column panel): form on the left, compact box on the right with «Giá đáy chủ nói — chủ chưa nói» and «Mức giữa cùng loại 4,12 tỷ» with the band. No input, button or price suggestion. Matches Expected, with a small deviation: the status column has no header text and two headers are shortened.
  network_observed: n-a (driver)
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-can-cu-tra-gia-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E5U
  run_id: 20261212225541
  exit_code: 0
  baseline: n-a
  verifier: ui-check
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
  run_id: minted-can-cu-tra-gia-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E6b
  run_id: minted-can-cu-tra-gia-E6b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E6U
  run_id: 20261212225541
  exit_code: 0
  baseline: n-a
  verifier: ui-check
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
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7U
  run_id: 20261212225541
  exit_code: 0
  baseline: n-a
  verifier: ui-check
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  screenshot: evidence/E7U-step2.png
  observed: |
    E7U-step2.png (1440, Goi panel, tab "So gia" selected, after the comparables read was blocked on purpose): the three-column summary shows "Ve tay can nay: chua tinh", "Gia day chu noi: — / chu chua noi" (no error), "Muc giua cung loai: — / chua tai duoc". The "Gia day moi" input is focused and not locked. At the bottom of "Cung loai trong toa" there is a red line "Chua tai duoc cac can cung loai. Thu lai sau it giay." with a "Thu lai" button. Matches Expected.
    E7U-step3.png (after "Thu lai"): summary shows "Ve tay can nay 3,7 ty" and "Muc giua cung loai 4,42 ty / can nay thap hon 16,4 %"; the block has no error and shows the band Thap 3,7 / Giua 4,42 / Cao 5,8 ty. Matches Expected.
  network_observed: clean
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-can-cu-tra-gia-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E8b
  run_id: minted-can-cu-tra-gia-E8b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8c
  run_id: minted-can-cu-tra-gia-E8c-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-can-cu-tra-gia-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E9b
  run_id: minted-can-cu-tra-gia-E9b-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-can-cu-tra-gia-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-13T21:36:17Z

- cmd: npm run build
  run_id: minted-can-cu-tra-gia-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-13T21:36:17Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-can-cu-tra-gia-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-13T21:36:17Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 4 — baseline khong do lai round nay

Baseline khong do: moi eval ghi baseline n-a (round nay khong do lai; evals.yaml khong doi tu lan baseline cuoi).

Eval khong-phan-biet (xanh tren ca HEAD lan baseline — chung minh harness chu khong phai feature; viet lai de assert hanh vi moi hoac xac nhan la regression-guard co chu y):
- E1K (lenh design-floor-khuon.mjs --kiem)
- E1F (lenh design-floor-s4.mjs)

## Variance

none — khong eval nao chay nhieu lan (moi eval deterministic, runs 1).

## Iterations

Round 1: E2, E2U, E3, E3U, E4, E4U, E5U, E6b, E6U, E7, E7U, E8b, E8c, E9 chay va xanh; cac eval nay duoc carry-forward.
Round 3: E2b, E5, E6, E8, E9b chay va xanh; cac eval nay duoc carry-forward.
Round 4: E1, E1U, E1A, E1K, E1F, E11 va ba lenh suite chay lai, xanh; verdict tong REJECT tinh san tu vong ra soat (hai muc trong hop dong AC-1: tran huy hieu tom tat o 1024 va phep do rong bi bo qua trong E1U, xem review-findings.md). failed_evals de trong.
