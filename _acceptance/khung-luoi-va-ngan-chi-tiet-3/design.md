# Thiết kế — khung-luoi-va-ngan-chi-tiet-3 (VP10-3, lát 3: khung lưới, nút lưu, «Các lần chào»)

Hàng lộ trình VP10-3, T2, đứng trên VP12 (máy giữ nút, đã ký). Vòng này **dựng** những điều chủ kho đã duyệt mà lát 1 và
lát 2 chưa dựng; không câu nào được hỏi lại hay đổi nghĩa. (c) «nút thêm ở đầu màn trên điện thoại» đã sang VP10-4 (chủ
kho 2026-12-04 «Duyệt cả theo khuyên»), không làm ở đây.

## Nguồn — lời chủ kho, nguyên văn

1. **D1, D2, D4** — chủ kho 2026-11-27, phiên BH, «Duyệt cả bốn nhóm» (sổ đợt G-2711-18). Bản chữ đã ghi ở
   `_acceptance/khung-luoi-va-ngan-chi-tiet/design.md` dòng 39–44:
   > «**D1** màn chỉ có một vùng thì không hiện tiêu đề khung (trình đọc màn hình vẫn có); một lớp khung thay vì hai; «60
   > dòng» chỉ ở chân bảng trên máy tính, điện thoại giữ số ở hàng công cụ; thanh công cụ trái «Nhóm theo Toà», «Cột», phải
   > «Lưu góc nhìn» rồi toàn màn hình dạng hình có chữ gợi ý; lưới cao thêm ~36px. **D2** thanh cuộn ngang có rãnh riêng
   > 12px dưới dòng cuối; mép phải mờ dần khi còn cột. **D4** thẻ điện thoại bỏ ô xám chỉ lặp mã toà cho tới khi có ảnh;
   > trạng thái lên dòng 1 cạnh mã căn; dòng 2 «toà · dự án» hết bề ngang, vừa 320.»

   Nhóm 3 của trang ấy (cột Dự án ẩn, giá hai số lẻ) thuộc hàng «Bảng hàng đủ cột như Quỹ hàng», không thuộc VP10.
2. **Mười luật nút** — chủ kho 2026-11-27, Cổng Phạm vi VP10 lát 1, «duyệt» (`khung-luoi-va-ngan-chi-tiet#d-20261127T090502Z-29`),
   chép ở `design/behaviors.md` mục «Mười luật nút». Ba câu thuộc vòng này:
   - (e) / Hỏi-5: «nút tắt và đổi chữ "Đang lưu…"» khi đang lưu — «dựng ở lát 3 cho mọi nút lưu».
   - Hỏi-8: «chặn bỏ ghim cột Căn».
   - Hỏi-9: «hai nút lưu xuống hàng riêng» trên điện thoại. Khuyến nghị chủ kho đã nhận
     (`khung-luoi-va-ngan-chi-tiet#d-20261127T081514Z-24`): «Hai nút xuống một hàng riêng ngay dưới hàng công cụ khi có
     thay đổi chưa lưu (vẫn hiện thẳng, đúng luật «…»)».
3. **«Các lần chào»** — điểm 2 của audit sổ thiết kế 2026-12-04, chủ kho «Duyệt cả theo khuyên»: «"Các lần chào" ở 414
   lần đang xem hai dòng, hai lần kia một dòng, trái sổ (record-panel: dưới 360 px mỗi lần hai dòng đều nhau, từ 360 một
   dòng)». Sổ: `design/behaviors.md` dòng 13 («lần chào đang xem ghi «đang xem», lần khác là đường dẫn có mũi tên; dưới
   360 px mỗi lần hai dòng đều nhau»).

**Trang ảnh đã duyệt không còn trên máy.** `bang-hang-diem-con-lai-2026-11-27.html` nằm trong thư mục đợt `dieu-phoi-nen`
đã dọn. Vòng này dựa vào bản chữ ở mục 1 (ghi cùng ngày, cùng phiên). Thẻ Cổng Phạm vi nêu rõ điều này; bản bấm được ở
bước S1-D thay ảnh để chủ kho đối chiếu.

## Hôm nay và sau vòng

Đo trên `main` `f1a80b3e` (bảng đủ: ghi chú chung `U-VP10-3-hien-trang-ma.md` của nhóm phiên).

| Điều | Hôm nay | Sau vòng | Chỗ sửa |
|---|---|---|---|
| D1 tiêu đề | máy tính hiện tiêu đề khung «Bảng hàng»; điện thoại đã ẩn (chỉ cho trình đọc) | mọi khổ: không tiêu đề nhìn thấy, tiêu đề cho trình đọc giữ | `data-region.tsx` |
| D1 lớp khung | hai lớp (`Frame` + `FramePanel`) | một lớp | `data-region.tsx` |
| D1 số dòng | máy tính: số hiện hai lần, ở thanh công cụ (`region-count`) và ở chân bảng (`region-footer-count`) — điện thoại: số ở hàng công cụ | máy tính: chỉ ở chân bảng; điện thoại giữ ở hàng công cụ | `data-region.tsx` (`showCount` của `RegionToolbar` đã có sẵn) |
| D1 thanh công cụ | trái: «Toàn màn hình» có chữ, «Nhóm theo», «Cột»; phải: nút góc nhìn | trái: «Nhóm theo Toà», «Cột»; phải: nút góc nhìn, rồi «Toàn màn hình» chỉ hình có chữ gợi ý | `data-region.tsx`, `inventory-grid.tsx` |
| D1 chiều cao | `--region-height: calc(100dvh - 15.375rem …)` | cao thêm phần tiêu đề và lớp khung bỏ đi (~36 px), chừa đáy 16 px | `data-region.tsx` |
| D2 cuộn ngang | thanh 10 px của bộ kit nằm đè dòng cuối; không mờ mép | rãnh riêng 12 px dưới dòng cuối; mép phải mờ dần khi còn cột bên phải | quanh `DataGridScrollArea` trong `data-region.tsx` (không sửa `reui/`) |
| D4 thẻ điện thoại | ô xám 64 px lặp mã toà; dòng 1 mã căn + giá; dòng 2 nơi + trạng thái | không ô xám khi chưa có ảnh; dòng 1 mã căn + trạng thái; dòng 2 «toà · dự án» hết bề ngang; vừa 320 | `listing-record.tsx`, `phone-list.tsx`, `inventory-grid.tsx` |
| (e) nút lưu | sáu nút lưu chữ không đổi hay thiếu «…» (bảng dưới) | mọi nút lưu: tắt và đọc «Đang lưu…» tới khi lưu xong | các tệp ở bảng dưới |
| Hỏi-8 | trình đơn cột Căn có «Ghim bên trái» và bỏ ghim được | tiêu đề cột Căn không có trình đơn, bấm thì sắp xếp (tăng → giảm → bỏ), không nơi nào cho bỏ ghim Căn (chủ kho 2026-12-12); Căn luôn ghim; cột khác giữ ghim/bỏ ghim | `data-region.tsx` |
| Hỏi-9 | «Lưu thay đổi», «Lưu thành mới» chen trong hàng công cụ điện thoại | hai nút xuống một hàng riêng ngay dưới hàng công cụ, mỗi nút 44 px | `phone-list.tsx`, `save-view-buttons.tsx` |
| «Các lần chào» | ở 414 lần đang xem xuống hai dòng | từ 414: mỗi lần một dòng, giá · ngày đủ (ngày dd/mm/yy); dưới 414: mỗi lần hai dòng đều nhau (chủ kho h-103, đổi từ 360) | `listing-record-full.tsx` |

### Nút lưu theo luật (e)

Nút lưu = nút mà bấm thì bắt đầu một lần ghi và nút còn trên màn tới khi lần ghi trả về. Luật: trong lúc ghi nút tắt
(`disabled`) và chữ đọc «Đang lưu…» (có dấu ba chấm một ký tự), xong thì về chữ cũ.

| Nút | Hôm nay | Tệp |
|---|---|---|
| Lưu chi tiết của hồ sơ căn | «Đang lưu» (thiếu «…») | `src/modules/listings/ui/record-copy.ts` (`detailsBusy`) |
| Lưu kết quả cuộc gọi | «Đang lưu» (thiếu «…»); 14a dùng lại chữ này cho «Lưu cuộc gọi» | `src/modules/listings/ui/record-parts/call-copy.ts` (`busy`) |
| Xác nhận giá ở kết quả cuộc gọi | tắt nhưng chữ không đổi | `src/modules/listings/ui/record-parts/call-result.tsx` |
| «Lưu» của sửa nhanh | chữ không đổi | `src/modules/listings/ui/record-parts/quick-edit.tsx` |
| Lưu ô sửa tại chỗ | `busy={false}`, chữ «Đang đổi» | `src/modules/listings/ui/listing-cell-edit.tsx` |
| Gửi báo sai thông tin căn | `busy={false}` | `src/modules/listings/ui/report-unit-error.tsx` |
| Lưu ở Thành viên | «Đang lưu» (thiếu «…») | `src/app/(app)/settings/members/copy.ts` — **ngoài vùng** |
| Lưu ở Cấu hình công ty | «Đang lưu» (thiếu «…») | `src/modules/company-config/ui/copy.ts` — **ngoài vùng** |

Đã đúng, giữ: góc nhìn (`saved-view-copy.ts`), khe hồ sơ (`RECORD_COPY.saving`), liên hệ, chủ nhà, thuế phí. Hai dòng
ngoài vùng xin giám sát nới vùng; không nới thì ghi «bỏ có tên» và một hàng sau — chủ kho nói «mọi nút lưu».

## Va chạm với 14a (`claude/ghi-cuoc-goi-l14a`, PR #292 chưa gộp)

14a đổi 17 tệp trong vùng này. Hợp đồng không dựa vào thứ 14a sắp đổi:

- `call-copy.ts`: 14a đổi nguồn chữ của lựa chọn sang `label()`, giữ `busy: "Đang lưu"`. Vòng này chỉ sửa `busy`; nút
  «Lưu cuộc gọi» mới của 14a (`call-mode.tsx`, `disabled={busy}`, chữ `C.busy`) tự theo luật khi `busy` đúng. Bài đo của
  AC-5 đọc nút theo vai trò và tên, không theo tệp.
- `listing-record-full.tsx`: 14a bọc thân hồ sơ trong chế độ gọi; danh sách «Các lần chào» giữ nguyên. AC-8 đo danh
  sách theo `data-listing-id`, không theo vị trí trong cây.
- `record-panel.tsx`, `record-pin.ts`: 14a đổi; vòng này không chạm.
- `design/behaviors.md`: 14a thêm một dòng (phím của chế độ gọi); vòng này sửa mục khác.

Bước thiết kế trên bản bấm được (S1-D) và mọi tệp trong `src/` chờ giám sát báo «14a đã gộp», rồi gộp `main` mới vào
nhánh trước khi dựng bản bấm.

## Phạm vi màn của D1, D2

`DataRegion` là khuôn Lưới dùng chung (quyết định 0024, `design/patterns/luoi.md`). Luật của kho: khuôn của kho đổi ở
mọi nơi dùng, không rẽ riêng cho một màn (`inventory-ui`, «Template of the store»). Nên phần khung của D1 (tiêu đề, một
lớp, chiều cao, thứ tự thanh công cụ, toàn màn hình chỉ hình) và D2 áp cho mọi màn Lưới (Bảng hàng, Đã gửi, Liên hệ).
Màn nào không có «Nhóm theo» hay góc nhìn thì chỉ thiếu nút ấy, thứ tự các nút còn lại giữ. D4, Hỏi-8, Hỏi-9 và «Các lần
chào» chỉ ở Bảng hàng (thẻ, cột Căn, góc nhìn và hồ sơ căn chỉ có ở đó).

## Chữ nút góc nhìn

Lời D1 kể «Lưu góc nhìn» ở bên phải. Sau ngày ấy VP12 (đã ký) chặn nút mở hộp trùng chữ đầu với nút gửi trong hộp (AC-7),
nên nút mở đọc «Thêm góc nhìn» (`AddSavedView`), nút gửi trong hộp đọc «Lưu góc nhìn» (`SaveView`). Hai lời của chủ kho gặp
nhau, nên đây là **Hỏi-3**: (a) đọc D1 là chỗ của nút, giữ «Thêm góc nhìn» (khuyến nghị — một chữ cho một việc, không đụng
VP12); (b) nút mở đọc «Lưu góc nhìn», nút gửi trong hộp đổi sang chữ khác chữ đầu, ghim lại VP12.

## Chỗ của giá trên thẻ điện thoại

Hôm nay dòng 1 của thẻ là mã căn + giá. D4 đưa trạng thái lên dòng 1 và cho dòng 2 «toà · dự án» hết bề ngang, không nói giá
đi đâu: **Hỏi-4**. Khuyến nghị: cuối dòng 1, căn phải, đậm (mã căn · chip trạng thái ··· giá). Lối khác: đầu dòng 3 cạnh diện
tích và phòng ngủ.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ (máy tính): Bảng hàng → lưới mở trong một lớp khung, không tiêu đề, cao hơn ~36 px → thanh công cụ trái «Nhóm
  theo Toà», «Cột», phải «Thêm góc nhìn», nút hình «Toàn màn hình» (rê chuột hiện «Toàn màn hình») → cuộn ngang bằng rãnh
  12 px dưới dòng cuối, mép phải mờ tới khi hết cột → mở trình đơn cột Căn: không mục ghim → bấm dòng mở hồ sơ căn →
  «Các lần chào» mỗi lần một dòng → sửa chi tiết, bấm lưu → nút tắt, đọc «Đang lưu…», xong về chữ cũ (điểm ra: lưu xong).
- Suôn sẻ (điện thoại): Bảng hàng → hàng công cụ có số dòng → thẻ không ô xám, dòng 1 mã căn + trạng thái, dòng 2 «toà ·
  dự án» → đổi lọc trên góc nhìn đang mở → hàng riêng dưới hàng công cụ hiện «Lưu thay đổi», «Lưu thành mới».
- Biên: căn có ảnh (thẻ giữ ảnh); mã toà và dự án dài (dòng 2 cắt bằng «…», không xuống dòng); 320 px; ngăn hồ sơ nổi hay
  ghim (thanh công cụ chỉ hình, luật 7); lưới hẹp có cột hành động (chỉ Căn ghim — luật đã có); căn một lần chào.
- Lỗi & quay lại: lưu lỗi → nút về chữ cũ, bật lại, báo lỗi như hôm nay; đang lưu thì bấm lại không gửi lần hai.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Đầu chủ xem, lọc và sửa nhanh hàng của sàn trên lưới | thanh bên, cột thứ hai, ⌘K, đường dẫn được gửi / ngăn hồ sơ |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | một lớp khung, không tiêu đề nhìn thấy; khung chờ của lưới như hôm nay | chờ |
| ST-inventory-empty | inventory | một lớp khung, không tiêu đề; trạng thái trống như hôm nay | Thêm căn / Nạp tệp |
| ST-inventory-error | inventory | một lớp khung, không tiêu đề; lỗi như hôm nay | Thử lại |
| ST-inventory-no-results | inventory | một lớp khung; hàng ô lọc và dải ở nguyên chỗ; «Không có dòng nào khớp» như hôm nay | bỏ một chip, «Xoá lọc» |
| ST-inventory-dang-loc | inventory | như hôm nay; số «12 / 60 dòng» ở chân bảng (máy tính), ở hàng công cụ (điện thoại) | bỏ chip, lọc thêm |
| ST-inventory-loc-khong-ap-duoc | inventory | như hôm nay | bỏ chip |
| ST-inventory-dien-thoai | inventory | thẻ không ô xám khi chưa có ảnh; dòng 1 mã căn + trạng thái; dòng 2 «toà · dự án» hết bề ngang; vừa 320; góc nhìn đang mở có thay đổi: hàng riêng hai nút lưu 44 px | bấm thẻ, lưu góc nhìn |
| ST-inventory-ho-so-dang-tai | inventory | như hôm nay | — |
| ST-inventory-ho-so-khe-rong | inventory | như hôm nay | — |
| ST-inventory-ho-so-khe-da-dien | inventory | «Các lần chào»: từ 414 mỗi lần một dòng; dưới 414 mỗi lần hai dòng đều nhau | mở lần khác |
| ST-inventory-ho-so-loi | inventory | như hôm nay | — |
| ST-inventory-ho-so-khong-quyen | inventory | như hôm nay | — |
| ST-inventory-ho-so-khoa | inventory | như hôm nay | — |
| ST-inventory-ho-so-hai-nut-dien-thoai | inventory | như hôm nay | — |
| ST-inventory-sua-nhanh-gia | inventory | nút «Lưu» tắt và đọc «Đang lưu…» trong lúc ghi | chờ |
| ST-inventory-sua-nhanh-trang-thai | inventory | như sửa nhanh giá | chờ |
| ST-inventory-sua-nhanh-loi | inventory | nút về chữ cũ, bật lại; lỗi như hôm nay | sửa, lưu lại |
| ST-inventory-ho-so-ban-nhap | inventory | như hôm nay | — |
| ST-inventory-ho-so-bo-ban-nhap | inventory | như hôm nay | — |
| ST-inventory-ho-so-dang-sua | inventory | nút lưu chi tiết tắt và đọc «Đang lưu…» trong lúc ghi | chờ |
| ST-inventory-ho-so-sua-loi | inventory | nút về chữ cũ, bật lại; lỗi như hôm nay | sửa, lưu lại |
| ST-inventory-ho-so-bo-thay-doi | inventory | như hôm nay | — |
| ST-inventory-dong-trong | inventory | như hôm nay | — |
| ST-inventory-dang-go | inventory | như hôm nay | — |
| ST-inventory-nhieu-toa | inventory | như hôm nay | — |
| ST-inventory-vua-them | inventory | như hôm nay | — |
| ST-inventory-khong-co | inventory | như hôm nay | — |
| ST-inventory-da-co-tin | inventory | như hôm nay | — |
| ST-inventory-xem-truoc-dan | inventory | như hôm nay | — |
| ST-inventory-da-ap | inventory | như hôm nay | — |
| ST-inventory-tran-day | inventory | như hôm nay | — |
| ST-inventory-loi | inventory | như hôm nay | — |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Tiêu đề khung: giữ một phần tử tiêu đề cho trình đọc màn hình (`sr-only`), vùng mang tên ấy; không phần tử tiêu đề nhìn
  thấy ở khổ nào.
- Một lớp khung: viền và nền của vùng chỉ vẽ một lần; thanh công cụ, lưới và chân bảng nằm trong cùng lớp ấy.
- «Toàn màn hình»: nút chỉ hình, tên đọc «Toàn màn hình», rê chuột (1024, 1440) hiện chữ gợi ý cùng tên (luật VP12
  AC-6); đang toàn màn hình thì tên và chữ gợi ý là «Thoát toàn màn hình» như hôm nay.
- Rãnh cuộn ngang 12 px nằm dưới dòng cuối, không đè dòng; chỉ có khi còn cột ngoài khung. Mép phải mờ dần (lớp phủ
  không bắt chuột) khi còn cột bên phải, mất khi cuộn tới cột cuối; dùng màu nền của bộ màu, sáng và tối.
- Thẻ điện thoại: chưa có ảnh thì không ô ảnh; trạng thái là chip cạnh mã căn trên dòng 1; giá giữ trên thẻ ở chỗ chủ kho
  chọn ở Hỏi-4 (khuyến nghị cuối dòng 1); dòng 2 một dòng, cắt «…» khi dài.
- Cột Căn: trình đơn tiêu đề không có «Ghim bên trái», «Ghim bên phải»; cột Căn luôn ở đầu và ghim ở mọi khổ (lưới hẹp có
  cột hành động: chỉ số dòng và Căn ghim — luật đã có).
- Hai nút lưu góc nhìn trên điện thoại: một hàng riêng dưới hàng công cụ, chỉ hiện khi góc nhìn đang mở có thay đổi chưa
  lưu; mỗi nút cao và rộng ít nhất 44 px; «Lưu thay đổi» trước, «Lưu thành mới» sau.
- Nút lưu: tắt và đọc «Đang lưu…» từ lúc bấm tới khi lần ghi trả về; tiêu điểm giữ trên nút.
- Không chuyển động mới.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| `DataRegion` | mở rộng | bỏ tiêu đề nhìn thấy và lớp khung thứ hai, đổi thứ tự thanh công cụ, rãnh cuộn và mép mờ |
| `RegionHeader` | dùng | số dòng trên điện thoại như hôm nay |
| `PhoneList` | mở rộng | hàng riêng cho hai nút lưu góc nhìn |
| `ListingCard` | mở rộng | bỏ ô xám khi chưa có ảnh, đổi chỗ trạng thái và dòng 2 |
| `SaveViewButtons` | mở rộng | xếp hai nút thành một hàng riêng trên điện thoại |
| `DataGridScrollArea` | dùng | giữ nguyên tệp bộ kit; rãnh và mép mờ làm ở vỏ bọc của `DataRegion` |
| `Tooltip` | dùng | chữ gợi ý của nút «Toàn màn hình» |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail), nhóm khuôn `luoi` (`design/patterns/luoi.md`; hồ sơ căn theo
`design/patterns/ho-so-can.md`). Căn cứ: Bảng hàng đã dựng theo khuôn Lưới (quyết định 0024) và ngăn hồ sơ căn theo khuôn
hồ sơ căn (quyết định 0061); vòng này không đổi bố cục, chỉ sửa khung, thẻ và nút như lời chủ kho.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn |
| Việc chính | Đầu chủ xem, lọc và sửa danh sách hàng thay cho bảng tính |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | hàng trăm trở lên |
| Thiết bị | máy tính, điện thoại |
<!-- UX-SPEC-TEMPLATE>>> -->

## Luật sản phẩm chạm tới

Không luật nào trong `PRODUCT-INVARIANTS.md` bị chạm: không đổi dữ liệu, quyền hay trang khách. Chữ mới («Đang lưu…» đã
có ở kho) đi qua bảng chữ của module, nhãn khái niệm qua `label()`.

## Ngoài vòng này

- (c) nút thêm ở đầu màn trên điện thoại — VP10-4.
- Nhóm 3 của trang 27/11 (cột Dự án ẩn, giá hai số lẻ) — hàng «Bảng hàng đủ cột như Quỹ hàng».
- Đổi chữ nút góc nhìn — giữ theo VP12 AC-7 (mục «Chữ nút góc nhìn»).
- Ảnh thật cho thẻ điện thoại — thẻ chỉ bỏ ô xám khi chưa có ảnh; ảnh có sẵn giữ như hôm nay.
