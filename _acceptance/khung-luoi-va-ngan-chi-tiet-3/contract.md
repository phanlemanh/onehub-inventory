---
schema_version: 1
feature: Đầu chủ dùng Bảng hàng với một lớp khung, thanh công cụ, thanh cuộn ngang và thẻ điện thoại như ảnh chủ kho đã duyệt, cột Căn luôn ghim, nút lưu và nút đang lưu trên điện thoại theo luật nút đã chốt, và «Các lần chào» trong hồ sơ căn đều dòng ở mọi khổ
slug: khung-luoi-va-ngan-chi-tiet-3
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inventory]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-12
design_doc: _acceptance/khung-luoi-va-ngan-chi-tiet-3/design.md
---

# Acceptance Contract: khung-luoi-va-ngan-chi-tiet-3

## Context

Hàng lộ trình VP10-3, lát 3 của VP10, đứng trên VP12 (máy giữ nút, đã ký). Vòng này dựng những điều chủ kho đã duyệt mà
hai lát trước chưa dựng: D1, D2, D4 («Duyệt cả bốn nhóm», phiên BH 2026-11-27), ba câu trong mười luật nút (Cổng Phạm vi
VP10 lát 1, 2026-11-27): (e) nút khi đang lưu, Hỏi-8 chặn bỏ ghim cột Căn, Hỏi-9 hai nút lưu xuống hàng riêng trên điện
thoại; và điểm 2 của audit sổ thiết kế 2026-12-04 («Các lần chào»). Không điều nào bị hỏi lại hay đổi nghĩa; lời nguyên
văn và bảng «hôm nay / sau vòng» ở `design.md`. (c) đã sang VP10-4. Người dùng: Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị
sàn trên Bảng hàng, máy tính và điện thoại. Lượt dựng đứng trên `main` `f1a80b3e` gộp nhánh 14a `806086a1`
(giám sát 12/12); PR mở khi 14a vào `main`.

Source input: hàng VP10-3 của `docs/plan/lo-trinh.json` · `_acceptance/khung-luoi-va-ngan-chi-tiet/design.md` dòng 39–49 ·
`design/behaviors.md` mục «Mười luật nút» và dòng 13 · `opportunity.md` · `design.md` của hồ sơ này.

## Criteria

- **AC-1** — (D1 khung) Given một màn Lưới (Bảng hàng, Đã gửi, Liên hệ) ở 360, 414, 1024, 1440, sáng và tối, Then trong
  vùng dữ liệu không có tiêu đề nhìn thấy (vùng vẫn có một tiêu đề cho trình đọc màn hình và mang tên ấy), và ở 1024,
  1440 vùng chỉ có một lớp khung (đúng một phần tử của vùng vẽ viền khung), ở 360, 414 không quá một lớp khung (điện
  thoại giữ không khung như ảnh đã duyệt; chủ kho 2026-12-12); Given 1024 hay 1440, Then số dòng («60 dòng», «12 / 60 dòng»)
  hiện đúng một lần, ở chân bảng, không ở thanh công cụ; Given 360 hay 414, Then số dòng hiện ở hàng công cụ điện thoại;
  Given Bảng hàng ở 1024×768 và 1440×900, kể cả khi đang chọn ô, Then đáy vùng cách đáy vùng làm việc 16 px (±1), tức
  cách đáy khung nhìn 24 px, trang không cuộn (luật Q2 của chủ kho, buổi BH 2026-11-27), và vùng cuộn của lưới cao hơn ít
  nhất 32 px so với cùng khổ trên `main` `f1a80b3e` (số của `main` ghim trong bài đo) (chủ kho 2026-12-13).
- **AC-2** — (D1 thanh công cụ) Given Bảng hàng ở 1024 hay 1440 với ngăn hồ sơ đóng, nổi và ghim, Then thanh công cụ xếp
  từ trái sang phải: «Nhóm theo Toà», «Cột», rồi khoảng trống, rồi nút góc nhìn («Thêm góc nhìn», chủ kho chọn (a) ở Hỏi-3;
  hay «Lưu thay đổi» và «Lưu thành mới» khi góc nhìn đang mở có thay đổi), rồi «Toàn màn
  hình» ở cuối; Given Đã gửi và Liên hệ ở 1024 hay 1440, Then các nút của chúng giữ thứ tự ấy (màn không có nút nào thì chỉ
  thiếu nút ấy) và «Toàn màn hình» là nút phải nhất; «Toàn màn hình» không có chữ nhìn thấy,
  tên đọc «Toàn màn hình», rê chuột hiện chữ gợi ý «Toàn màn hình»; When bấm, Then lưới vào toàn màn hình và nút đọc
  «Thoát toàn màn hình», vẫn chỉ hình. Khi ngăn nổi hay ghim, mọi nút của thanh chỉ hình (luật 7, đã có) và thứ tự giữ.
- **AC-3** — (D2) Given một màn Lưới (Bảng hàng, Đã gửi, Liên hệ) ở 1024 hay 1440, sáng và tối, còn cột ở bên phải khung, Then dưới dòng cuối có rãnh cuộn
  ngang cao 12 px (±1) không đè lên dòng nào (đáy dòng cuối ≤ đỉnh rãnh) và mép phải của lưới có lớp mờ dần, không bắt
  chuột; When cuộn tới cột cuối, Then lớp mờ mất; Given mọi cột vừa khung (ẩn bớt cột), Then không có rãnh và không lớp mờ.
- **AC-4** — (D4) Given Bảng hàng ở 320, 360 và 414, sáng và tối, căn chưa có ảnh, Then thẻ không có ô xám lặp mã toà;
  dòng 1 có mã căn và chip trạng thái cạnh nhau; dòng 2 đọc «<toà> · <dự án>», một dòng, chạy hết bề ngang còn lại của thẻ,
  cắt «…» khi dài; mọi thẻ căn có giá hiện đúng giá của dòng, ở cuối dòng 1, căn phải (Hỏi-4, chủ kho nhận khuyến nghị);
  ở 320 thẻ không tràn ngang (bề rộng cuộn của danh sách bằng bề rộng khung nhìn) và không chữ nào bị cắt
  giữa từ; Given căn có ảnh, Then thẻ giữ ảnh như hôm nay. Ô chọn của thẻ khi màn có chọn dòng (Hỏi-1, chủ kho nhận
  khuyến nghị): thẻ chưa có ảnh có ô chọn 44 × 44 px ở góc trái trên, chỉ ô tích; thẻ có ảnh giữ ảnh làm ô chọn.
- **AC-5** — ((e) nút khi đang lưu) Given mỗi nút lưu trong bảng «Nút lưu theo luật (e)» ở `design.md` (lưu chi tiết hồ
  sơ căn, lưu kết quả cuộc gọi, xác nhận giá, «Lưu» của sửa nhanh, lưu ô sửa tại chỗ, gửi báo sai, lưu ở Thành viên và ở
  Cấu hình công ty), năm nút đã đúng (góc nhìn, khe hồ sơ, liên hệ, chủ nhà, thuế phí) và «Lưu cuộc gọi» của 14a, When bấm và lần ghi chưa trả về, Then nút có `disabled` và chữ đúng «Đang lưu…»; bấm lại không gửi
  lần ghi thứ hai; When lần ghi trả về (được hay lỗi), Then nút về chữ cũ và bật lại. Mọi chữ «Đang lưu» không có «…» và
  «Đang đổi» trên nút lưu không còn trong `src/`.
- **AC-6** — (Hỏi-8) Given Bảng hàng ở 1024 hay 1440, Then tiêu đề cột Căn không có trình đơn và không nơi nào cho bỏ
  ghim Căn; When bấm tiêu đề Căn, Then lưới sắp xếp theo Căn (tăng → giảm → bỏ) (chủ kho 2026-12-12); cột Căn ghim ở đầu (sau số dòng) ở 360, 414, 1024, 1440, cả khi ngăn hồ sơ ghim và khi lưới hẹp có
  cột hành động; Given cột Toà, Then trình đơn của nó vẫn có «Ghim bên trái» có dấu tích và bỏ ghim được như hôm nay.
- **AC-7** — (Hỏi-9) Given Bảng hàng ở 360 và 414 đang mở một góc nhìn đã lưu, When đổi lọc, sắp xếp hay cột, Then «Lưu
  thay đổi» và «Lưu thành mới» nằm trên một hàng riêng ngay dưới hàng công cụ (đỉnh hai nút dưới đáy hàng công cụ, hai nút
  cùng một hàng), không nút nào khác chung hàng, mỗi nút hiện cao 36 px và
  có vùng bấm ít nhất 44 × 44 px (chủ kho 13/12 «Lối 1 gọn, nút 36»), chữ hiện thẳng (không vào «…»); Given
  góc nhìn chưa đổi hay không mở góc nhìn nào, Then không có hàng ấy và hàng công cụ giữ «Thêm góc nhìn» như hôm nay.
- **AC-8** — («Các lần chào») Given hồ sơ một căn có ba lần chào (một đang xem, hai lần khác) ở 414, 1024, 1440, sáng
  và tối, Then mỗi lần trong «Các lần chào» là một dòng (cao của mục không quá cao của phần tử cao nhất trong nó cộng 1 px),
  lần đang xem đọc «Lần <n> · đang xem», lần khác là đường dẫn có mũi tên; Given 320 hay 360, Then mỗi lần đúng hai dòng
  (mã lần và trạng thái trên, giá · ngày dưới) và ba mục cao bằng nhau (lệch ≤ 1 px); ở mọi khổ giá · ngày hiện đủ, không
  cắt (ngày viết dd/mm/yy) (chủ kho h-103: ở 360 ba phần cần 374 px, chỉ có 328).
- **AC-9** — (sổ và máy giữ nút) Given `design/behaviors.md`, Then mục «Mười luật nút» ghi (e), Hỏi-8, Hỏi-9 là «đã dựng ở
  lát 3» và có một dòng luật cho D1, D2, D4 với ngày 2026-11-27 và lời nguyên văn; Given bài máy giữ nút của VP12 ở làn
  không cơ sở dữ liệu, Then vẫn xanh với các nút mới (nút «Toàn màn hình» chỉ hình, hàng riêng hai nút lưu) và không thêm
  dòng `nut_ngoai_le` nào cho màn inventory.

## Coverage

Quét không gian (Zwicky, khuôn test-matrix) trên bốn trục; Core là các AC, ô Later/Never ở Out of scope:

- Điều đã duyệt: D1 khung (AC-1) · D1 thanh công cụ (AC-2) · D2 (AC-3) · D4 (AC-4) · (e) (AC-5) · Hỏi-8 (AC-6) · Hỏi-9
  (AC-7) · «Các lần chào» (AC-8) · ghi sổ, máy giữ nút (AC-9).
- Khổ: 320 (AC-4, AC-8 — dưới 414) · 360, 414 (AC-1, AC-4, AC-6, AC-7, AC-8) · 1024, 1440 (AC-1, AC-2, AC-3, AC-6, AC-8)
  [thước: các khổ chủ kho đã duyệt trong `bat_khi` của hàng; D4 «vừa 320»].
- Giao diện: sáng, tối (AC-1, AC-3, AC-4, AC-8).
- Trạng thái màn: ngăn đóng, nổi, ghim (AC-2, AC-6) · góc nhìn mở có đổi, không đổi (AC-2, AC-7) · đang lưu, lưu lỗi
  (AC-5) · căn có ảnh, chưa ảnh (AC-4) · cột vừa khung, tràn khung, cuộn tới cuối (AC-3) · lưới hẹp có cột hành động (AC-6).
- Màn của khuôn Lưới: Bảng hàng, Đã gửi, Liên hệ (AC-1, AC-2, AC-3) [thước: luật «khuôn của kho đổi ở mọi nơi dùng», `inventory-ui`].
- Chân ngành [NGÀNH: Airtable — trường chính luôn ở đầu và không bỏ ghim được] cho Hỏi-8; [NGÀNH: Google Sheets, Airtable
  — thanh cuộn ngang ngoài vùng dòng] cho D2.

## Đường đo

Ngưỡng sống của `opportunity.md` (= `bat_khi` của hàng) nối sang tiêu chí và bài đo — mỗi điều một bài đỏ khi phá:

- D1 một lớp khung, không tiêu đề, số một lần, lưới cao hơn — số từ E1 · AC-1 bảo đảm
- D1 thanh công cụ — số từ E2 · AC-2 bảo đảm
- D2 rãnh 12 px và mép mờ — số từ E3 · AC-3 bảo đảm
- D4 thẻ điện thoại, vừa 320 — số từ E4 · AC-4 bảo đảm
- (e) nút khi đang lưu — số từ E5, E6 · AC-5 bảo đảm
- Hỏi-8 cột Căn luôn ghim — số từ E7 · AC-6 bảo đảm
- Hỏi-9 hai nút lưu hàng riêng — số từ E8 · AC-7 bảo đảm
- «Các lần chào» một dòng từ 414, hai dòng đều dưới 414, giá · ngày không cắt, sáng và tối — số từ E9 · AC-8 bảo đảm
- Không điều nào bị hỏi lại hay đổi nghĩa — số từ E10 · AC-9 bảo đảm
- (c) không làm ở hàng này — bỏ có tên (OOS-1)

Bỏ có tên: phần UAT của ngưỡng không đo ở vòng này — UAT một lần khi hết lộ trình MVP (lời chủ kho); Cổng Giá trị đọc
bảng này khi ấy.

## Vai × Màn

Hàng này không quyết vai nào vào màn nào; khối ghi ai gặp phần đổi trên màn mà hợp đồng chạm.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — khung, thanh công cụ, cuộn, thẻ, cột Căn, nút lưu, «Các lần chào» (AC-1…9) | được — cùng một lưới; ô chọn của thẻ chỉ với vai được tạo lần gửi (AC-4) | được — cùng một lưới (AC-1…9) | được — cùng một lưới (AC-1…9) |

## Out of scope

- **OOS-1** — (c) nút thêm ở đầu màn trên điện thoại: chủ kho 2026-12-04 chuyển sang VP10-4.
- **OOS-2** — Nhóm 3 của trang 27/11 (cột Dự án ẩn, giá hai số lẻ): hàng «Bảng hàng đủ cột như Quỹ hàng».
- **OOS-3** — Đổi chữ nút góc nhìn thành «Lưu góc nhìn»: luật VP12 AC-7 (đã ký) chặn nút mở trùng
  chữ đầu nút gửi; D1 được đọc là chỗ của nút (mục «Chữ nút góc nhìn» ở `design.md`). Chủ kho chọn (a) ở Hỏi-3.
- **OOS-4** — Kéo đổi thứ tự cột, ghim từ điện thoại: lưới không cho kéo cột; điện thoại không có trình đơn tiêu đề.
- **OOS-5** — Ảnh thật cho thẻ điện thoại và thư viện ảnh: thẻ chỉ bỏ ô xám khi chưa có ảnh.

## Known limits

- Lưới mở ở khổ điện thoại rồi kéo rộng tại chỗ sang khổ máy tính (xoay máy tính bảng, kéo cửa sổ) không đo lại bề
  ngang khung cuộn: `src/components/candidate/data-region.tsx` đo trong một `useEffect` chạy một lần lúc mở trang, nên
  vùng không gắn `data-hydrated` và mật độ cột tính theo hộp ngoài. Lỗi có trên `main` từ `cf141556` (28/11), ngoài vùng
  hàng; giám sát 12/12 giữ ngoài hàng này và đưa vào danh sách sau mốc trình chủ kho. Bài AC-7 tránh nó bằng cách nạp lại
  trang ở 1440 trước khi ẩn cột (dòng sổ d-20261212T112848Z-36).
- Vế «căn có ảnh» của AC-4 (thẻ giữ ảnh như hôm nay) không đo được trên trang: bảng mẫu `?sample=edge` không có căn nào
  có ảnh, và `src/modules/listings/ui/inventory-grid.tsx` không truyền ảnh vào thẻ điện thoại — trên `main` cũng vậy. Vế
  ấy chỉ giữ bằng bài thành phần «phone card with a photo» trong `tests/khung-luoi-3.test.tsx` (thẻ dạng dòng có ảnh hiện
  đúng một ảnh của căn, không ô toà, có ca phá thử); E4 không đo nó. Chủ kho chọn ghi vào đây ngày 13/12 (dòng sổ
  d-20261213T032042Z-57).

## Notes

- Lối đi của máy ở bước thiết kế, mỗi lối một dòng sổ có căn cứ: `decisions.jsonl`.
- Cổng Phạm vi 2026-12-12: chủ kho gõ «/acceptance-gate:approve khung-luoi-va-ngan-chi-tiet-3 duyệt», tức nhận
  khuyến nghị của cả bốn câu dưới: Hỏi-1 ô tích 44 px, Hỏi-2 ngưỡng theo mốc 14/12, Hỏi-3 (a) «Thêm góc nhìn», Hỏi-4 giá
  cuối dòng 1. Bốn mục dưới giữ nguyên để đọc lại vì sao đã hỏi.
- Hỏi-1 (chỉ chủ kho quyết, dễ đảo): D4 bỏ ô xám (27/11) gặp luật chọn dòng của hàng 16 (08/12: «Dưới 768 px ô ảnh ở góc
  trái trên của thẻ là ô chọn»). Khuyến nghị: thẻ chưa có ảnh không có ô xám; khi màn có chọn dòng (vai được tạo lần gửi)
  thẻ ấy có ô chọn 44 × 44 px ở góc trái trên, chỉ ô tích; thẻ có ảnh giữ ảnh làm ô chọn. Phép đo của AC-4 đổi theo câu
  trả lời ở phần ô chọn, không đổi ở phần ô xám.
- Hỏi-2 (chỉ chủ kho quyết, dễ đảo): ngưỡng của `opportunity.md` đang là đề xuất của máy. Khuyến nghị: sống = `bat_khi`
  đạt trọn trước mốc «Bỏ Sheet» 14/12; chết = chưa đạt khi hết mốc ấy.
- Hỏi-3 (chỉ chủ kho quyết, dễ đảo): chữ nút góc nhìn — (a) giữ «Thêm góc nhìn» (khuyến nghị) hay (b) «Lưu góc nhìn» như
  lời D1, nút gửi trong hộp đổi chữ và ghim lại VP12. Gap-probe F1.
- Hỏi-4 (chỉ chủ kho quyết, dễ đảo): chỗ của giá trên thẻ điện thoại — cuối dòng 1 căn phải (khuyến nghị) hay đầu dòng 3
  cạnh diện tích và phòng ngủ. Gap-probe F2.
- Trang ảnh `bang-hang-diem-con-lai-2026-11-27.html` không còn trên máy; vòng dựa vào bản chữ cùng ngày và trình bản bấm
  được ở Cổng Phạm vi để chủ kho đối chiếu.
- 14a (PR #292) đổi 17 tệp trong vùng; hợp đồng không dựa vào thứ 14a đổi (mục «Va chạm với 14a» ở `design.md`). Giám sát 12/12 đổi lệnh:
  bản bấm S1-D dựng trên nhánh gộp 14a, PR mở khi 14a vào `main`.
- Vùng của hàng (giám sát 12/12, «đã đổi»): nới cho `src/app/(app)/settings/members/copy.ts`,
  `src/modules/company-config/ui/copy.ts`, `src/app/globals.css` (chỉ thêm, không đổi giá trị token có sẵn; chạm thì ghi một
  dòng sổ) và ba tệp kiểm mới. AC-5 đo đủ 14 nút; nhánh LOAI_CO_TEN của E5, E6 không dùng. Bài kiểm cũ đổi kỳ vọng: S3 chốt
  danh sách, giám sát khai một lần.
- Phụ thuộc: `tests/e2e/gui-link.spec.ts` (dòng 169 đọc ô ảnh của thẻ điện thoại) đang do PR #288 và một PR sửa chập chờn
  giữ. Nếu AC-4 buộc kỳ vọng ở tệp ấy đổi, việc đổi chờ giám sát báo hai PR đã vào `main`; tiêu chí không hạ vì lý do này.
- Các hồ sơ đã ký có bài đổi kỳ vọng vì số dòng rời thanh công cụ máy tính, tiêu đề khung ẩn, ô xám bỏ, cột Căn hết bỏ
  ghim: danh sách đúng ở kế hoạch thi công; mỗi hồ sơ một dòng «sửa sau ký» và ghim lại trước khi gộp.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-13:
  - Ngoài-1: Ngày rút gọn của «Các lần chào» dựa vào kiểu viết ngày hiện tại; nếu kiểu viết ngày của ứng dụng đổi, màn hẹp có thể hiện lại ngày dài.
  - Ngoài-4: Bốn ảnh bước cũ trong gói bằng chứng là ảnh «sau» của vòng 3, người duyệt cần xem bộ `evidence/sau/` mới.
  - Ngoài-9: Ở hai tình huống hiếm (thêm căn đầu tiên vào sàn trống, xoay máy tính bảng sang khổ rộng), bảng có thể thiếu dải cuộn ngang và vệt mờ cạnh phải.
  - Ngoài-12: Bài kiểm «thẻ có ảnh không còn ô xám toà» bảo vệ yếu, ô xám quay lại có thể không bị bắt.
  - Ngoài-13: Một bài kiểm cũ không còn bắt được trường hợp số dòng hiện lại trên thanh công cụ.
  - Ngoài-15: Số chuẩn khuôn trang hồ sơ căn từng được sửa tay; vòng 4 đã ghi lại phần «Các lần chào» bằng phép đo thật.
  - Ngoài-16: Ảnh Bảng hàng 1024 ở vòng 3 không cuộn giữa lưới; vòng 4 đã chụp lại đúng.
  - Ngoài-17: Bộ ảnh của bản bấm đã duyệt không có khung tương ứng cho hơn nửa số 13 khung, nên phần «khớp bản đã duyệt» chỉ so được ở các khung có.
  - Ngoài-19: Cùng điều với Ngoài-16, ghi ở lượt chấm khác.
  - Ngoài-20: Cùng điều với Ngoài-17, ghi ở lượt chấm khác.
  - Ngoài-21: Ảnh «trước» lấy từ main f1a80b3e chứ không từ gốc d74769a0 của nhánh, nên khác biệt trước/sau có lẫn thay đổi khác của main.
  - Ngoài-22: Cùng điều với Ngoài-17: vế «khớp bản đã duyệt» không có gì đối chiếu ở các khung thiếu.
  - Ngoài-24: Cùng điều với Ngoài-12, ghi ở lượt chấm khác.
  - Ngoài-25: Cùng điều với Ngoài-13, ghi ở lượt chấm khác.
  - Ngoài-27: Cùng điều với Ngoài-15, ghi ở lượt chấm khác.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-14:
  - Ngoài-1: Thẻ cổng ký lần trước trỏ tới ảnh E11 theo đường dẫn, mà vòng 6 đã ghi ảnh mới đè lên; thẻ ký lần này dựng lại trên bộ ảnh mới, ảnh cũ chỉ còn trong lịch sử git.
  - Ngoài-2: Bản số đo vòng phải ghi lại mỗi khi có thêm một vòng chấm, nếu không bộ kiểm chung báo đỏ; lần này đã ghi lại cùng commit hồ sơ vòng 7.
  - Ngoài-3: Khi xoay máy tính bảng hoặc kéo rộng cửa sổ từ khổ điện thoại sang khổ rộng, bảng có thể thiếu dải cuộn ngang và vệt mờ cạnh phải.
  - Ngoài-4: Nếu kiểu viết ngày của ứng dụng đổi sau này, mục «Các lần chào» trên màn hẹp có thể hiện lại ngày dài và xuống dòng.
  - Ngoài-6: Khi hai người cùng đổi trạng thái một căn và bị xung đột, hộp thoại ở hồ sơ căn vẫn mở còn ở bảng thì đóng, hai nơi cư xử khác nhau.
  - Ngoài-8: Cùng điều với Ngoài-3, thêm tình huống thêm căn đầu tiên vào sàn trống.
  - Ngoài-9: Nếu người dùng đóng hộp thoại trạng thái khi đang lưu rồi mở ngay hộp thoại khác, lần lưu cũ xong có thể đóng nhầm hộp mới và mất giá hoặc lý do đã gõ.
  - Ngoài-10: Số chuẩn dùng để so trang hồ sơ căn từng được sửa tay, nên bài kiểm có thể không bắt được thay đổi ở phần «Các lần chào».
  - Ngoài-11: Mức tăng chiều cao của bảng so với bản cũ dựa vào số ước lượng chứ chưa đo trực tiếp trên bản cũ, nên có thể lệch chút ít.
