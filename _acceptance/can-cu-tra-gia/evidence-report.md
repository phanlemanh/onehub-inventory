---
schema_version: 2
feature_slug: can-cu-tra-gia
verdict: REJECT
failed_evals: ["E11","E1U"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 981fa31185ed479c0525c125178022c3ef99e48e
human_signoff:
---

# Evidence Report: can-cu-tra-gia

Round 2. Nội dung thay toàn bộ round cũ; lịch sử round nằm ở mục Iterations. Bộ test không chạy: eval đỏ E11.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1U | AC-1 | ui-check | FAIL |
| E1A | AC-1 | test | PASS |
| E1K | AC-1 | script | PASS |
| E1F | AC-1 | script | PASS |
| E11 | AC-1 | script | FAIL |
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

Lệnh fail đã gắn eval: `bash _acceptance/can-cu-tra-gia/rang/chay.sh pha-thu` (E11) và `ui-check:E1U` (E1U). Không có lệnh fail nào không gắn eval.

Bo test khong chay: eval do E11 (make check, npm run build, DATABASE_URL= make e2e).

## Evidence

- eval: E1
  run_id: minted-can-cu-tra-gia-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T00:53:30Z
  output: |
    chay.sh man — 1 lượt, 1 đạt, không phương sai.

- eval: E1A
  run_id: minted-can-cu-tra-gia-E1A-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T00:53:30Z
  output: |
    3 passed (46.3s)

- eval: E1K
  run_id: minted-can-cu-tra-gia-E1K-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-13T00:53:30Z
  output: |
    17 tệp giao diện ngoài bản đồ

- eval: E1F
  run_id: minted-can-cu-tra-gia-E1F-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-13T00:53:30Z
  output: |
    không mã màu thô trên tệp giao diện vòng chạm

- eval: E2b
  run_id: minted-can-cu-tra-gia-E2b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T00:53:30Z
  output: |
    chay.sh db — lệnh chung với E5, E6, E8; 1 lượt, 1 đạt.

- eval: E5
  run_id: minted-can-cu-tra-gia-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T00:53:30Z
  output: |
    chay.sh db — lệnh chung với E2b, E6, E8; 1 lượt, 1 đạt.

- eval: E6
  run_id: minted-can-cu-tra-gia-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T00:53:30Z
  output: |
    chay.sh db — lệnh chung với E2b, E5, E8; 1 lượt, 1 đạt.

- eval: E8
  run_id: minted-can-cu-tra-gia-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T00:53:30Z
  output: |
    chay.sh db — lệnh chung với E2b, E5, E6; 1 lượt, 1 đạt.

- eval: E9b
  run_id: minted-can-cu-tra-gia-E9b-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T00:53:30Z
  output: |
    7 passed (21.8s)

- eval: E11
  run_id: minted-can-cu-tra-gia-E11-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/can-cu-tra-gia/rang/chay.sh
  verified_at: 2026-12-13T00:53:30Z
  output: |
    21 dòng "đỏ đúng pha-thu-..." (tab-dau, so-theo-ten-toa, lay-da-ban, bo-khoa-san-so, giua-trung-binh, so-thang-gia-chao, goi-y-gia, gia-day-ca-san, bo-luat-hang-day, day-khong-nghe, day-tang-phien-ban, day-ngay-theo-may, tu-choi-con-day, bo-khoa-san-day, day-luu-tren-may, sharing-doc-day, loi-chan-ca-goi, bo-nhan-gia-day, phong-ngu-danh-muc-truoc, xoa-can-mat-day-ngam, day-trong-lich-su)
    DO cây đang chấm đổi sau khi chạy (git status khác lúc đầu)
    pha-thu: 21/21
    Cả 21 cặp phá thử đỏ đúng thông điệp; eval đỏ vì cây đang chấm đổi sau khi chạy (bộ yêu cầu git status trước và sau như nhau).

- eval: E1U
  run_id: 20261213005330
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui
  verified_at: 2026-12-13T00:53:30Z
  screenshot: evidence/E1U-step2-1440-light.png
  observed: |
    Đã mở và đọc: E1U-step2-1440-light, E1U-step3-1440-light, E1U-step2-1440-dark, E1U-step3-1440-dark, E1U-step2-1024-dark, E1U-step1-1024-light. Các ảnh còn lại (step1 1440 sáng/tối, step1 1024 tối, step2 1024 sáng) đã chụp và đo qua JSON nhưng chưa mở xem.
    - step2-1440-sáng và tối: Panel gọi bên phải rộng ~598 px. Có đầu hồ sơ, 4 nút kết quả, hàng tab "Tính giá | Còn thiếu 1 | Lịch sử | So giá". Tính giá một cột (Bao phí/Không bao phí, Giá chủ báo, Về tay, Phí môi giới %, dòng thuế phí, Ghi chú cuộc gọi). KHÔNG có bản gọn So giá bên phải; ngược Expected. Dòng "Phí môi giới 1 %" bị cắt nửa ở mép vùng cuộn. Nút "Lưu cuộc gọi" bị huy hiệu "N" đè một phần. Không cuộn ngang. Tối đọc rõ.
    - step3-1440-sáng và tối: tab So giá đang chọn, cuối hàng tab. Trên cùng dải ba số (Về tay căn này / Giá đáy chủ nói — / Mức giữa cùng loại); dưới là ô "Giá đáy mới" chứa "2,6 tỷ" kèm "về tay", dòng "= 2,6 tỷ · nói hôm nay" và nhãn chênh; dưới nữa "Cùng loại trong toà" với thanh Thấp/Giữa/Cao. Đúng thứ tự và giá trị còn lại sau khi đổi tab. Không cuộn ngang, không chữ bị cắt. Sáng và tối đều đạt.
    - step2-1024-tối: bảng mờ phía sau, hộp thoại bên phải "Kết quả cuộc gọi · [MAU] Toà C1 · 0904" chỉ có 4 nút kết quả, Thôi và Lưu. Không có hàng tab, không bản gọn. Không cuộn ngang.
    - step1-1024-sáng: Bảng hàng 1024 hiển thị đầy đủ, không cuộn ngang trang (cuộn ngang nằm trong lưới, thiết kế).
  network_observed: n-a (driver)
  output: |
    Dự án 1024 và 1440, sáng và tối; 4 lượt pass, hydration 0 cảnh báo.
    Đạt: hàng tab 4 mục [Tính giá, Còn thiếu, Lịch sử, So giá]; tab So giá đúng thứ tự dải ba số, ô Giá đáy mới, Cùng loại trong toà; ô Giá đáy mới giữ "2,6 tỷ" sau đổi tab; không cuộn ngang ở 1440 và 1024.
    Hỏng: ở 1440 tab Tính giá không có bản gọn bên phải (compact_count=0). Panel gọi ~598 px, dưới COMPARE_SIDE_MIN=640 (call-mode-rules.ts) nên Tính giá một cột; Expected nói ngăn hai cột ở 1440.
    1024: chế độ gọi không được mời, nút "Ghi cuộc gọi" mở hộp thoại cũ chỉ có 4 nút kết quả, không hàng tab, không bản gọn; bước 3 và 4 (tab Tính giá và So giá) không làm được ở 1024.
    Ghi chú, không tính lỗi: nút "Lưu cuộc gọi" bị huy hiệu dev "N" của Next đè một phần; khối phí cuộn nội bộ bị cắt dòng "Phí môi giới 1 %" ở mép dưới.
    Ảnh lưu trong .acceptance-runs/can-cu-tra-gia/s4-ui/20261213005330/ (E1U-step1, step2, step3, log JSON).

### Eval mang sang (carry-forward)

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
  verifier: config:executors.ui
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
  verifier: config:executors.ui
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
  verifier: config:executors.ui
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
  verifier: config:executors.ui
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
  verifier: config:executors.ui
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
  verifier: config:executors.ui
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

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không-phân-biệt (xanh trên cả HEAD lẫn baseline, chứng minh harness chứ không phải feature; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):

- E1K (config:executors.design.khuon): xanh cả hai phía.
- E1F (config:executors.design.floor): xanh cả hai phía.

Baseline khong do:

- bash _acceptance/can-cu-tra-gia/rang/chay.sh man: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh axe: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh db: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh e2e: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/can-cu-tra-gia/rang/chay.sh pha-thu: bo qua baseline: tep _acceptance/can-cu-tra-gia/rang/chay.sh co o cay dang kiem nhung chua co o merge-base e2f0e3d4915922c2434ef8bcc18d4aedba868ea4 — eval moi, chay tren code cu khong phan biet gi

Judgment: không có judgment item và không có panel nào trong round này.

## Variance

none — every multi-run eval is uniform (mọi eval round này chạy 1 lượt, không phương sai).

## Iterations

Round 1: E2, E2U, E3, E3U, E4, E4U, E5U, E6b, E6U, E7, E7U, E8b, E8c, E9 đạt và được mang sang round 2; các eval còn lại của round 1 được chạy lại ở round 2. Returned to implementation.
Round 2: E1U và E11 failed — E1U: ở 1440 tab Tính giá không có bản gọn bên phải vì panel gọi ~598 px dưới COMPARE_SIDE_MIN=640, và ở 1024 hộp thoại cũ không có hàng tab; E11: 21/21 cặp phá thử đỏ đúng nhưng cây đang chấm đổi sau khi chạy (git status khác lúc đầu). Returned to implementation.
