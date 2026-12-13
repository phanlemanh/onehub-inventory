---
schema_version: 2
feature_slug: can-cu-tra-gia
verdict: REJECT
failed_evals: ["E1U"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 44043836f1932e6d3451313b2846aab2e160ceba
human_signoff:
---

# Evidence Report: can-cu-tra-gia

Round 3. Nội dung thay toàn bộ báo cáo round cũ; lịch sử round nằm ở mục Iterations.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1U | AC-1 | ui-check | FAIL |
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
| E8b | AC-8 | script | PASS (mang từ vòng 1) |
| E8c | AC-8 | test | PASS (mang từ vòng 1) |
| E9 | AC-9 | test | PASS (mang từ vòng 1) |
| E9b | AC-9 | test | PASS |
| E11 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-can-cu-tra-gia-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  output: |
    bash _acceptance/can-cu-tra-gia/rang/chay.sh man
    runs: 1, passes: 1

- eval: E1U
  run_id: 20261213041204
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-13T04:12:04Z
  screenshot: evidence/E1U-step2-board-1440-light.png
  observed: |
    Đã mở và đọc: board-1440-dark, board-1024-light, step3-tinh-gia 1440-open-light/dark, 1440-folded-light/dark, 1024-folded-light/dark; step4-so-gia 1440-open-light/dark, 1440-folded-light/dark, 1024-folded-light/dark; step3-dialog-1024-open-light. Các ảnh còn lại (board 1024-dark, board 1440-light, dialog 1024-dark) đã chụp và đo qua JSON nhưng chưa mở xem.
    - Board 1440 tối: Bảng hàng đầy đủ, cột hai (cây toà) mở bên trái, 60 dòng, tab trạng thái, nút Thêm căn; không cuộn ngang trang. Board 1024 sáng: cột hai mở, lưới cuộn ngang trong chính lưới (thiết kế), không cuộn ngang trang.
    - Tính giá 1440 cột hai GẤP (panel ~767px), sáng và tối: hàng tab bốn mục, Tính giá đang chọn; bên trái Bao phí/Không bao phí, Giá chủ báo 4,86 tỷ, Về tay, Phí môi giới %; BÊN PHẢI có bản gọn: Giá đáy chủ nói "—/chủ chưa nói", Mức giữa cùng loại 4,46 tỷ + nhãn "căn này cao hơn 9,1 %", thanh dải Thấp 3,37 tỷ / Giữa 4,46 tỷ / Cao 5,03 tỷ. Không chữ bị cắt, không cuộn ngang. Đạt.
    - Tính giá 1440 cột hai MỞ (panel ~590px): một cột, không bản gọn; hàng tab bốn mục. Chữ tiêu đề đủ.
    - So giá 1440 (gấp và mở), sáng và tối: hàng tab, So giá cuối và đang chọn; trên cùng dải ba số (Về tay căn này 4,86 tỷ · Giá đáy chủ nói — · Mức giữa cùng loại 4,46 tỷ + nhãn); dưới là ô Giá đáy mới chứa "2,6 tỷ" kèm "về tay", dòng "= 2,6 tỷ · nói hôm nay" và nhãn "thấp hơn căn này 46,5 %"; dưới nữa "Cùng loại trong toà" với thanh Thấp/Giữa/Cao (bảng căn cuộn trong vùng, mép dưới bị chân Ghi chú che là cuộn nội bộ). Đạt thứ tự và giá trị giữ sau đổi tab.
    - 1024 cột hai gấp, sáng và tối (step3 và step4): panel ~399px, một cột, hàng tab bốn mục, không bản gọn; So giá: dải ba số, ô Giá đáy mới "2,6 tỷ", đúng thứ tự. Nhưng tiêu đề đầu hồ sơ bị cắt dấu ba chấm "1404 · [MAU] Toà..." / "0904 · [MAU] Toà..." trong cả bốn ảnh 1024 (đối chiếu Expected "không chữ bị cắt": MÂU THUẪN). Nút "Lưu cuộc gọi" bị huy hiệu "N" của Next đè (dev-only, không tính).
    - 1024 cột hai mở: "Ghi cuộc gọi" mở hộp thoại cũ, chỉ 4 nút kết quả (Hạ giá, Giữ giá, Đã cọc / bán, Không nghe máy) + Thôi + Lưu, không hàng tab, nền mờ; không cuộn ngang.
    Kết luận: mọi mục của Expected đạt trừ "không chữ bị cắt" ở 1024 (tiêu đề đầu hồ sơ cắt bằng dấu ba chấm) nên eval không đạt.
  network_observed: clean
  output: |
    Driver: Playwright qua kịch bản ngoài kho, config kho playwright.db.config.ts, server tự dựng ở 127.0.0.1:4017, người dùng thử ListAgent, đăng nhập bằng signInWithCode.
    A1 PASS hàng tab bốn mục, So giá cuối, ở 1440 mở/gấp và 1024 gấp, sáng và tối.
    A2 PASS bản gọn ở 1440 gấp cột 2; một cột không bản gọn ở 1440 mở và 1024 gấp.
    A3 PASS thứ tự dải ba số, Giá đáy mới, Cùng loại trong toà.
    A4 PASS ô Giá đáy mới giữ "2,6 tỷ" sau đổi tab ở cả 6 tổ hợp.
    A5 PASS không cuộn ngang trang.
    A6 FAIL không chữ bị cắt: ở 1024 (cột gấp, sáng và tối) tiêu đề đầu hồ sơ bị cắt bằng dấu ba chấm "1404 · [MAU] Toà..." / "0904 · [MAU] Toà..." (H2 scrollWidth 173-179 lớn hơn clientWidth 171). Dòng bên dưới lặp đủ tên nên không mất thông tin, nhưng Expected nói rõ không chữ bị cắt.
    Mạng: 1198 phản hồi app-origin, không có lỗi 4xx/5xx; 4 request bị huỷ giữa chừng do page.goto của kịch bản, mỗi cái đều có bản thành công cùng URL. Console error và pageerror: 0.
    Frame lưu ở .acceptance-runs/can-cu-tra-gia/s4-ui/20261213041204/ (E1U-step2-board, step3-tinh-gia, step3-dialog, step4-so-gia), kèm E1U-log-*.json và E1U-network.txt.

- eval: E1A
  run_id: minted-can-cu-tra-gia-E1A-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  output: |
    bash _acceptance/can-cu-tra-gia/rang/chay.sh axe
    3 passed (50.3s)

- eval: E1K
  run_id: minted-can-cu-tra-gia-E1K-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-13T04:12:04Z
  output: |
    design-floor-khuon --kiem
    17 tệp giao diện ngoài bản đồ

- eval: E1F
  run_id: minted-can-cu-tra-gia-E1F-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-13T04:12:04Z
  output: |
    design-floor-s4 --root .
    không có mã màu thô trên tệp giao diện vòng chạm

- eval: E2b
  run_id: minted-can-cu-tra-gia-E2b-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  output: |
    bash _acceptance/can-cu-tra-gia/rang/chay.sh db
    runs: 1, passes: 1

- eval: E5
  run_id: minted-can-cu-tra-gia-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  output: |
    bash _acceptance/can-cu-tra-gia/rang/chay.sh db
    runs: 1, passes: 1

- eval: E6
  run_id: minted-can-cu-tra-gia-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  output: |
    bash _acceptance/can-cu-tra-gia/rang/chay.sh db
    runs: 1, passes: 1

- eval: E8
  run_id: minted-can-cu-tra-gia-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  output: |
    bash _acceptance/can-cu-tra-gia/rang/chay.sh db
    runs: 1, passes: 1

- eval: E9b
  run_id: minted-can-cu-tra-gia-E9b-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  output: |
    chay.sh e2e rồi chay.sh e2e-db
    2 passed (23.3s)

- eval: E11
  run_id: minted-can-cu-tra-gia-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  output: |
    pha-thu: 21/21

- eval: E2
  run_id: minted-can-cu-tra-gia-E2-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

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
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-can-cu-tra-gia-E3-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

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
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-can-cu-tra-gia-E4-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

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
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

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
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E6b
  run_id: minted-can-cu-tra-gia-E6b-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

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
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-can-cu-tra-gia-E7-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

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
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8b
  run_id: minted-can-cu-tra-gia-E8b-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8c
  run_id: minted-can-cu-tra-gia-E8c-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-can-cu-tra-gia-E9-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-can-cu-tra-gia-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-13T04:12:04Z

- cmd: npm run build
  run_id: minted-can-cu-tra-gia-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-13T04:12:04Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-can-cu-tra-gia-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 2
  verified_at: 2026-12-13T04:12:04Z
  output: |
    1 test không đạt: [1024] tests/e2e/ghi-cuoc-goi.spec.ts:184 (call mode of the unit record, row 14a, axe-goi)
    Bấm [data-slot="call-save"] bị lớp nextjs-portal của overlay dev chặn con trỏ, thử lại 64 lần.
    2303 passed (27.5m), 2432 skipped
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline):
- E1K: xanh trên cả hai phía, chỉ là regression-guard hoặc chưa assert hành vi mới của tab So giá.
- E1F: xanh trên cả hai phía, chỉ là regression-guard hoặc chưa assert hành vi mới của tab So giá.

Lệnh fail không gắn eval:
- DATABASE_URL= make e2e: 1 test hỏng ở ghi-cuoc-goi.spec.ts (axe-goi, khổ 1024); nút Lưu cuộc gọi bị overlay dev của Next chặn bấm. Lệnh này không gắn eval nào nên không vào failed_evals, cần người xem xét.
- ui-check:E1U: gắn với E1U, đã liệt kê trong failed_evals.

Baseline khong do
- bash _acceptance/can-cu-tra-gia/rang/chay.sh man: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh axe: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh db: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh e2e && bash _acceptance/can-cu-tra-gia/rang/chay.sh e2e-db: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh pha-thu: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: các eval E2, E2U, E3, E3U, E4, E4U, E5U, E6b, E6U, E7, E7U, E8b, E8c, E9 chạy và đạt; kết quả được mang sang round 3 vì delta không chạm paths của chúng.
Round 2: không có dữ liệu trong payload round 3; xem run-log.jsonl và các commit sửa E1U, E9b sau S4 round 2.
Round 3: E1U không đạt, tiêu đề đầu hồ sơ bị cắt bằng dấu ba chấm ở 1024 (cột gấp, sáng và tối) trái với Expected "không chữ bị cắt". Lệnh suite DATABASE_URL= make e2e cũng có 1 test hỏng (axe-goi, 1024). Trả lại cho bước implementation.
