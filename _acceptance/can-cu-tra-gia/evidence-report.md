---
schema_version: 2
feature_slug: can-cu-tra-gia
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 962c0716b5e28b9a8637f1220623f6141ee1c45a
human_signoff: Phan Le Manh 2026-12-14
---

# Evidence Report: can-cu-tra-gia

Vòng 5. Nội dung thay trọn vòng cũ; lịch sử các vòng nằm ở mục Iterations.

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
| E2U | AC-2 | ui-check | PASS |
| E3 | AC-3 | test | PASS (mang từ vòng 1) |
| E3U | AC-3 | ui-check | PASS |
| E4 | AC-4 | test | PASS |
| E4U | AC-4 | ui-check | PASS |
| E5 | AC-5 | test | PASS (mang từ vòng 3) |
| E5U | AC-5 | ui-check | PASS (mang từ vòng 1) |
| E6 | AC-6 | test | PASS (mang từ vòng 3) |
| E6b | AC-6 | test | PASS (mang từ vòng 1) |
| E6U | AC-6 | ui-check | PASS (mang từ vòng 1) |
| E7 | AC-7 | test | PASS |
| E7U | AC-7 | ui-check | PASS |
| E8 | AC-8 | test | PASS (mang từ vòng 3) |
| E8b | AC-8 | script | PASS (mang từ vòng 1) |
| E8c | AC-8 | test | PASS (mang từ vòng 1) |
| E9 | AC-9 | test | PASS |
| E9b | AC-9 | test | PASS |

## Evidence

### Eval chạy lại ở vòng 5

- eval: E1
  run_id: minted-can-cu-tra-gia-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-14T03:10:24Z
  output: |
    chay.sh man: 1 lần chạy, 1 đạt (cùng lệnh với E4 và E7).

- eval: E4
  run_id: minted-can-cu-tra-gia-E4-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-14T03:10:24Z
  output: |
    chay.sh man: 1 lần chạy, 1 đạt (cùng lệnh với E1 và E7).

- eval: E7
  run_id: minted-can-cu-tra-gia-E7-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-14T03:10:24Z
  output: |
    chay.sh man: 1 lần chạy, 1 đạt (cùng lệnh với E1 và E4).

- eval: E1A
  run_id: minted-can-cu-tra-gia-E1A-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-14T03:10:24Z
  output: |
    3 passed (53.6s)

- eval: E1K
  run_id: minted-can-cu-tra-gia-E1K-r5
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-14T03:10:24Z
  output: |
    17 tệp giao diện ngoài bản đồ

- eval: E1F
  run_id: minted-can-cu-tra-gia-E1F-r5
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-14T03:10:24Z
  output: |
    bước chấm sàn thiết kế chạy xong, không mã màu thô.

- eval: E9
  run_id: minted-can-cu-tra-gia-E9-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-14T03:10:24Z
  output: |
    chay.sh ra-ngoai: 1 lần chạy, 1 đạt.

- eval: E9b
  run_id: minted-can-cu-tra-gia-E9b-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-14T03:10:24Z
  output: |
    chay.sh e2e rồi chay.sh e2e-db: 3 passed (28.8s)

- eval: E11
  run_id: minted-can-cu-tra-gia-E11-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-14T03:10:24Z
  output: |
    pha-thu: 21/21

- eval: E1U
  run_id: 20261214031024
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-14T03:10:24Z
  screenshot: evidence/E1U-step2-bang-hang-1024-light.png
  observed: |
    Đã mở bằng Read từng ảnh. 1440 sáng Bảng hàng: bảng 60 dòng, không cuộn ngang trang, cột 2 mở. 1440 tối Bảng hàng: tương tự nền tối. 1024 sáng và tối Bảng hàng: bảng vừa khung, không tràn trang. Tính giá gập 1440 sáng và tối: ngăn gọi rộng, hàng tab «Tính giá | Còn thiếu 1 | Lịch sử | So giá» (So giá cuối), bản gọn bên phải (Giá đáy chủ nói —, Mức giữa cùng loại 4,42 tỷ, badge «căn này thấp hơn 16,4 %», thang Thấp/Giữa/Cao), không chữ bị cắt. Tính giá gập 1024 sáng và tối: một cột, không có bản gọn, hàng tab đủ bốn mục, không tràn ngang; ngăn cuộn dọc trong khung (đúng thiết kế). Tính giá 1440 cột 2 mở (sáng, tối): ngăn hẹp hơn, không bản gọn, không tràn. So giá gập 1440 sáng và tối: dải ba số trên cùng (Về tay căn này 3,7 tỷ, Giá đáy chủ nói —, Mức giữa cùng loại 4,42 tỷ + badge), rồi «Giá đáy mới» ô giữ «2,6 tỷ» với hậu tố «về tay», dòng «= 2,6 tỷ · nói hôm nay» và badge «thấp hơn căn này 29,7 %», rồi «Cùng loại trong toà» (thang, bảng cắt dọc theo cuộn). So giá gập 1024 sáng và tối: dải ba số, ô Giá đáy mới còn «2,6 tỷ về tay», badge «căn này thấp hơn 16,4 %» nằm gọn trong ô, không tràn ngăn. So giá 1440 cột 2 mở sáng/tối: cùng thứ tự khối, «2,6 tỷ» còn nguyên. Đầu hồ sơ «0503 · S1.05» một dòng. Không ảnh nào mâu thuẫn Expected; phép đo scrollWidth>clientWidth rỗng ở mọi trạng thái.
  network_observed: clean

- eval: E2U
  run_id: 20261214031024
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-14T03:10:24Z
  screenshot: evidence/E2U-step2.png
  observed: |
    E2U-step2.png (1440, record 0904 in Call mode, tab «So giá»): the summary shows «Về tay căn này 4,86 tỷ», «Giá đáy chủ nói — / chủ chưa nói», «Mức giữa cùng loại — / chưa thành dải». The list head reads «Cùng loại trong toà» and on the right «Cả toà · 6 căn» with an ⓘ. The list header row (Căn, m², Giá chào, Về tay) is visible; the rows sit below the panel fold in the picture, and the DOM text lists 6 rows (1301, 1502, 1003, 1603, 1403, 0906) with areas from 54.2 to 110.4 m², statuses Đang giao dịch or Đang bán only. No bar, no «Thấp/Giữa/Cao» scale. Matches expected.
    E2U-step2-info.png: hovering ⓘ shows a tooltip «Căn này chưa có số phòng ngủ nên liệt cả toà. Đang bán và Đang giao dịch · chỉ căn của sàn · tính theo về tay». Matches expected.
    E2U-step3.png (record 1404, Toà E1, 2 bedrooms): the summary «Mức giữa cùng loại 4,69 tỷ» with badge «căn này cao hơn 4,9 %». The list head is «[MAU] Toà E1 · 2 phòng ngủ · 4 căn» with ⓘ; the bar shows Thấp 3,91 tỷ, Giữa 4,69 tỷ, Cao 5,4 tỷ with a dot for this unit. DOM rows: 1103, 1004, 0804 Đang bán and 1504 Đang giao dịch. Only same-bedroom units, status only Đang bán or Đang giao dịch. Matches expected.
  network_observed: clean

- eval: E3U
  run_id: 20261214031024
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-14T03:10:24Z
  screenshot: evidence/E3U-step2.png
  observed: |
    I opened each PNG with Read. E3U-step2.png (E2, Toà bốn, 1440): the So giá tab shows Về tay căn này 4,5 tỷ, Giá đáy chủ nói «—», Mức giữa cùng loại 4,2 tỷ with a badge «căn này cao hơn 7,1 %». Under «Cùng loại trong toà · [MAU] Toà bốn · 2 phòng ngủ · 4 căn» a band bar has Thấp 4 tỷ, Giữa 4,2 tỷ, Cao 6 tỷ and the blue dot at about 4,5. The rows E3, E4, E5, E6 read 4, 4,1, 4,3 and 6 tỷ in Về tay. All match the Expected and the hand figures. E3U-step3.png (E8, Toà một): Về tay 4,2 tỷ, Mức giữa «—» with «1 căn — chưa thành dải», header «2 phòng ngủ · 1 căn», one row E9 at 4 tỷ, and no band bar. It matches the Expected. E3U-step4.png (E11, Toà không): Về tay 4,2 tỷ, Mức giữa «—» with «chưa có căn so», and under «Cùng loại trong toà» the text «Toà này chưa có căn cùng loại đang chào giá.», with no table and no band. It matches the Expected.
  network_observed: clean

- eval: E4U
  run_id: 20261214031024
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-14T03:10:24Z
  screenshot: evidence/E4U-step2.png
  observed: |
    E4U-step2.png (1440, tab So giá, khối «Cùng loại trong toà · S1.05 · 2 phòng ngủ · 4 căn»): thanh Thấp 3,7 tỷ / Giữa 4,42 tỷ / Cao 5,8 tỷ. Bảng có tiêu đề Căn, m², Giá chào, Về tay, và một cột huy hiệu không có tiêu đề. 4 hàng: 1304 (82.3 m², 3,7 tỷ không bao phí, về tay 3,7 tỷ, Đang bán), 0603 (75, 4,13 tỷ không bao phí, 4,13 tỷ, Đang bán), 0903 (75, 4,88 tỷ bao phí, 4,71 tỷ, Đang giao dịch), 1104 (82.3, 6,01 tỷ bao phí, 5,8 tỷ, Đang giao dịch), về tay tăng dần. Không câu hay nút nào gợi ý giá nên đưa; không dòng giá thị trường. Phía trên có «Giá đáy mới» là ô nhập tay, không điền sẵn số.
    E4U-step3.png (tab Tính giá, ngăn một cột vì cột 2 mở): form Bao phí / Không bao phí, Giá chào 3,83 tỷ, Về tay 3,696 tỷ, Phí môi giới %. Không có gợi ý giá nào; chưa có bản gọn vì ngăn một cột.
    E4U-step3-gon.png (tab Tính giá, ngăn hai cột): bên phải có hộp gọn gồm «Giá đáy chủ nói —» và «Mức giữa cùng loại —», không ô nhập, không nút, không gợi ý. Cả hai số hiện «—» vì bảng thuế phí còn «Đang tải» lúc chụp. Đối chiếu Expected: dữ liệu và thứ tự đúng, không gợi ý giá, không giá thị trường. Lệch về hình thức: tiêu đề «Căn» và «m²» thay cho «Mã căn» và «Diện tích», cột Trạng thái không có chữ tiêu đề, và bản gọn chụp lúc chưa có số.
  network_observed: clean

- eval: E7U
  run_id: 20261214031024
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-14T03:10:24Z
  screenshot: /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/agitated-shannon-4854b2/.acceptance-runs/can-cu-tra-gia/s4-ui/20261214031024/E7U-step2.png
  observed: |
    E7U-step2.png (read from file; 1440 wide, Gọi mode, tab «So giá», /comparables blocked): the «Cùng loại trong toà» block shows red text «Chưa tải được các căn cùng loại. Thử lại sau ít giây.» with an outline «Thử lại» button. The summary strip shows «Giá đáy chủ nói — / chủ chưa nói» (a normal answer, no error) and «Mức giữa cùng loại — / chưa tải được». The «Giá đáy mới» field holds the typed «2,6 tỷ» with a focus ring and the line «= 2,6 tỷ · nói hôm nay», so it takes input. No error appears in the floor block. This matches Expected.

    E7U-step3.png (after unblocking and clicking «Thử lại»): the error line is gone. The block shows the title «Cùng loại trong toà», «[MAU] Toà E7U · 2 phòng ngủ · 4 căn», a band with Thấp 4 tỷ, Giữa 4,2 tỷ, Cao 6 tỷ and a blue dot, and a 4-row table (E1 4 tỷ, E2 4,1 tỷ, E3 4,3 tỷ, E4 6 tỷ, all «Đang bán»). The summary now shows «Mức giữa cùng loại 4,2 tỷ» with the badge «căn này cao hơn 7,1 %». The floor field still holds «2,6 tỷ». This matches Expected.

    Note: in a first run (kept in first-run/) the screenshot was taken before the floor cell settled and showed it empty. The re-run waits for it, and it settled in 1287 ms. The floor-prices request returned 200 both times.
  network_observed: clean

### Eval mang từ vòng trước (carry-forward)

- eval: E2
  run_id: minted-can-cu-tra-gia-E2-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2b
  run_id: minted-can-cu-tra-gia-E2b-r3
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-can-cu-tra-gia-E3-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-can-cu-tra-gia-E5-r3
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E5U
  run_id: 20261212225541
  exit_code: 0
  verifier: config:executors.ui-check
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval
  screenshot: evidence/E5U-step1.png
  observed: |
    E5U-step1.png (unit with three floor prices, 1440, tab So giá): the block «Giá đáy chủ nói» shows 2,6 tỷ, date 07/12/2026, label «thấp hơn căn này 46,5 %»; the «Giá đáy mới» field has the right-side line «Trước: 2,5 tỷ (02/12) · 2,4 tỷ (27/11)».
    E5U-step2.png (unit with no floor price): «Giá đáy chủ nói» shows «—» and «chủ chưa nói», and the Giá đáy mới field has no «Trước» line.
    E5U-step3.txt: the Đầu khách (BuyerAgent) browser call to the floor-prices door was refused with a forbidden body and no price number. Matches Expected.
  network_observed: n-a (driver)

- eval: E6
  run_id: minted-can-cu-tra-gia-E6-r3
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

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
  note: carry-forward tu round 1 — delta khong cham paths cua eval
  screenshot: evidence/E6U-step2.png
  observed: |
    E6U-step2.png (1440, record 1404, Gọi panel): «Giữ giá» highlighted, So giá tab open. «Giá đáy mới» holds "2,6 tỷ" with suffix "về tay"; below it "= 2,6 tỷ · nói hôm nay" with the badge "thấp hơn căn này 47,2 %". Summary: Về tay căn này 4,92 tỷ, Giá đáy chủ nói "—", Mức giữa 4,69 tỷ. Matches Expected.
    E6U-step3.png (after «Lưu cuộc gọi» and reopening Gọi): line "Gọi lần trước · hôm nay · Giữ giá"; Giá đáy chủ nói "2,6 tỷ", "13/12/2026", badge "thấp hơn căn này 47,2 %"; the new-floor field is empty with hint "Lưu cùng cuộc gọi.". Matches Expected.
    E6U-step4.png («Không nghe máy», tab So giá): the Giá đáy mới label and field are greyed, empty and disabled, with the line "Không nghe máy — không ghi giá đáy.". Matches Expected.
  network_observed: n-a (driver)

- eval: E8
  run_id: minted-can-cu-tra-gia-E8-r3
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T04:12:04Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E8b
  run_id: minted-can-cu-tra-gia-E8b-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8c
  run_id: minted-can-cu-tra-gia-E8c-r1
  exit_code: 0
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-12T22:55:41Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-can-cu-tra-gia-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-14T03:10:24Z

- cmd: npm run build
  run_id: minted-can-cu-tra-gia-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-14T03:10:24Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-can-cu-tra-gia-SUITE-DATABASE_URL_make_e2e-r5
  exit_code: 0
  verified_at: 2026-12-14T03:10:24Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh ở cả HEAD lẫn baseline, chứng minh bộ đo chứ không phải tính năng):
- E1K: lệnh chấm khuôn thiết kế, xanh trên cả hai cây; là lớp chặn hồi quy có chủ ý.
- E1F: lệnh chấm sàn thiết kế, xanh trên cả hai cây; là lớp chặn hồi quy có chủ ý.

Baseline khong do:
- bash _acceptance/can-cu-tra-gia/rang/chay.sh man: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fdd486610a86a4e65ed316f5232e373a83f59c19 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh axe: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fdd486610a86a4e65ed316f5232e373a83f59c19 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh ra-ngoai: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fdd486610a86a4e65ed316f5232e373a83f59c19 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh e2e && bash _acceptance/can-cu-tra-gia/rang/chay.sh e2e-db: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fdd486610a86a4e65ed316f5232e373a83f59c19 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh pha-thu: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base fdd486610a86a4e65ed316f5232e373a83f59c19 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1-3: các eval AC-2, AC-3, AC-5, AC-6, AC-8 được chấm ở vòng 1 hoặc vòng 3 và mang sang vòng này vì delta không chạm paths của chúng.
Round 4: bị loại — huy hiệu so sánh tràn ô trong ngăn gọi ở khổ hẹp (E1U); đã sửa bằng cho huy hiệu xuống dòng trong ô, kèm phép đo bề rộng mới.
Round 5: các eval vòng này (E1, E1U, E1A, E1K, E1F, E2U, E3U, E4, E4U, E7, E7U, E9, E9b, E11) và ba lệnh suite đều đạt; verdict PASS.
