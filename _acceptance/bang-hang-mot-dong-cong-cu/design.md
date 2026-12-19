# Thiết kế — BH-4: một dòng công cụ trên Bảng hàng

Hàng BH-4 của `docs/plan/lo-trinh.json`, đợt `bo-cuc-bang-hang`, mốc «Ra mắt» 21/12. Mã phạm vi `CC1`, `CC2`, `CC3` của
`docs/plan/pham-vi-bo-cuc-bang-hang.md`.

## Lời chủ kho (nguồn: `docs/tri-thuc/raw/2026-12-17-bo-cuc-bang-hang/loi-chu-kho.md`)

- 16/12 16:53: «Trạng thái, Góc nhìn, Hiển thị tôi nghĩ có nên gom lại cùng nhóm? Và làm thế nào nó ngắn tránh dài thành
  nhiều dòng như hiện nay?»
- 16/12 17:02, hỏi «Trạng thái để gọn trong một nút, hay giữ dãy nút?»: «Gọn một nút, và như trong ảnh thì tôi cảm giác
  thiếu border, bổ sung border như cạnh dưới».
- Bản thử chủ kho đã xem: commit `79fff49b` (một dòng công cụ) và `f363404c` (đường kẻ trên đầu bảng) của nhánh
  `claude/ban-thu-bo-cuc-bang-hang`. Luật đợt 18/12: bản thử là hình mẫu đã chốt; chỗ nó đã trả lời thì theo.

## Hôm nay (main `9b0ef1a9`, đã có BH-1)

Hai dòng trên bảng: dòng một là bảy nút trạng thái («Tất cả hàng» và sáu trạng thái, không số); dòng hai là «Nhóm theo
Toà», «Cột», rồi bên phải nút «Góc nhìn» (và nút lưu khi có thay đổi), «Toàn màn hình». Ở 1024 dãy trạng thái tràn và phải
cuộn ngang (ảnh `evidence/design-pass/truoc-1024.png`).

## Sẽ làm

Một dòng công cụ, theo bản thử:

```
[Trạng thái ▾]                                   [◇ Góc nhìn ▾ | (Lưu…) | ☰ Hiển thị ▾] [⤢]
```

1. **Nút trạng thái** (CC2) đứng đầu dòng. Bấm mở danh sách: «Mọi trạng thái» rồi sáu trạng thái theo thứ tự nhãn, mỗi
   dòng có số căn còn lại ở nơi đang mở dưới các ô lọc khác (không tính chính ô Trạng thái). Chọn một dòng là đặt ô lọc
   Trạng thái của lưới đúng một giá trị ấy (hay bỏ ô lọc khi chọn «Mọi trạng thái») — cùng một bộ lọc với ô lọc cột
   Trạng thái và với `?status=` trên đường dẫn, như dải nút hôm nay. Nút ghi tên trạng thái đang lọc và có nền nhạt; chưa
   lọc thì ghi «Trạng thái»; lọc nhiều trạng thái (tích ở ô lọc cột) thì ghi «Nhiều trạng thái».
2. **Dải «Đang lọc»** không lặp lại chip Trạng thái khi nút đã nói nó (đúng một trạng thái). Lọc nhiều trạng thái thì
   chip vẫn ở dải như hôm nay. «Xoá tất cả» vẫn xoá cả trạng thái.
3. **«Hiển thị»** thay hai nút «Nhóm theo Toà» và «Cột»: một menu, trên là ô tích «Nhóm theo Toà», dưới là «Hiện cột» với
   từng cột (trừ cột đầu), giữ menu mở khi tích.
4. **Góc nhìn và Hiển thị đứng sát nhau** trong một nhóm nút ở cuối dòng (CC1), rồi «Toàn màn hình». Góc nhìn mở, lưu,
   đổi tên, xoá như hôm nay; trạng thái chọn bằng nút mới là một ô lọc như mọi ô lọc nên góc nhìn giữ nó và báo «đã đổi»
   như hôm nay.
5. **Đường kẻ trên đầu bảng** (CC3): đầu cột có đường kẻ trên như đường kẻ trên chân bảng; đường kẻ không thêm chiều cao.
6. **Điện thoại:** nút trạng thái đứng chỗ dải nút hôm nay (trên hàng công cụ của điện thoại), cao 44 px như mọi điều
   khiển chạm; hàng «Lọc», nhóm, góc nhìn của điện thoại giữ như hôm nay.

Ở 1024 và cột hồ sơ mở bên cạnh, chữ «Góc nhìn» và «Hiển thị» thu về biểu tượng (giữ tên đọc được và gợi ý khi rê) — như
nút «Góc nhìn» hôm nay.

## Sẽ không làm

- Thẻ loại hình (Tất cả, Căn hộ, Nhà phố, Biệt thự) của bản thử: mục chờ BHH2, ngoài hàng này.
- Cột tự ẩn theo nơi đang chọn; ô lọc Toà thành danh sách tích chọn; đầu cột «Toà» của dãy thấp tầng: ghi chú lộ trình
  xếp chúng vào câu hỏi chung của đợt, không thuộc CC1–CC3.
- Thứ tự trong bảng lọc của điện thoại (bản thử đặt nơi và loại hình trước, sắp xếp sau): không thuộc CC1–CC3.
- Kéo giãn cột và «Về bề rộng tự tính» trong «Hiển thị» (bản thử `2d58bedf`): hàng BH-5.
- Cột trái (BH-1, BH-3), mã căn trọn (BH-2).

## Đặc tả UX

<!-- UX-SPEC:START -->

### Thẻ việc

Đầu chủ lọc Bảng hàng theo trạng thái, đổi cách xem (nhóm, cột, góc nhìn) mà công cụ chỉ chiếm một dòng, để lưới cao
thêm một dòng.

### Khuôn IA đã chọn + căn cứ

Khuôn `luoi` (`design/patterns/luoi.md`): màn danh sách nhiều dòng xem, lọc, sửa như bảng tính. Thanh công cụ một dòng:
lọc nhanh bên trái, «cách xem» bên phải — cùng hình với khối ReUI `data-grid-columns-4` («Filters» trái, «Settings» phải),
và đúng bản thử chủ kho đã xem.

### Kiểm kê màn

| Màn | Đường | Phần đổi |
| --- | --- | --- |
| Bảng hàng | `/inventory` | thanh công cụ của vùng lưới, đầu bảng, hàng công cụ điện thoại |

### Bảng trạng thái

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Đầu chủ xem, lọc và sửa hàng như bảng tính | từ thanh biểu tượng, cột trái, đường dẫn / tới hồ sơ căn |

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | khung lưới đang tải, chưa có thanh công cụ | chờ |
| ST-inventory-empty | inventory | sàn chưa có căn: khối trống như hôm nay, không có nút trạng thái hay «Hiển thị» | nạp tệp theo liên kết trong câu |
| ST-inventory-error | inventory | khối lỗi như hôm nay, không có thanh công cụ | bấm «Thử lại» |
| ST-inventory-no-results | inventory | nút trạng thái vẫn ghi trạng thái đang lọc; danh sách mở được, các số có thể là 0; khối «không khớp» với «Xoá lọc» | chọn trạng thái khác hay xoá lọc |
| ST-inventory-dang-loc | inventory | một trạng thái: nút ghi tên, nền nhạt, dải «Đang lọc» không có chip Trạng thái; nhiều trạng thái: nút «Nhiều trạng thái», chip ở dải | đổi trạng thái ở nút, gỡ chip hay «Xoá tất cả» |
| ST-inventory-dien-thoai | inventory | nút trạng thái trên hàng công cụ điện thoại, vùng chạm 44 px; «Lọc», nhóm, góc nhìn như hôm nay | chọn trạng thái, mở ngăn Lọc |
| ST-inventory-trang-thai-mo | inventory | danh sách «Mọi trạng thái» và sáu trạng thái, số căn bên phải, dấu chọn ở dòng đang lọc | chọn một dòng hay Esc |
| ST-inventory-hien-thi-mo | inventory | menu: «Nhóm theo Toà» rồi «Hiện cột» với từng cột | tích, bỏ tích; menu không đóng |
<!-- UX-STATE-TABLE>>> -->

### Bàn phím và trợ năng

Nút trạng thái là nút mở menu: Enter hay Space mở, mũi tên lên xuống đi, Enter chọn, Esc đóng; sau khi chọn tiêu điểm về
lại nút. Tên đọc được: «Trạng thái» khi chưa lọc, «Trạng thái: <tên>» khi lọc. «Góc nhìn», «Hiển thị» giữ tên đọc được
khi chỉ còn biểu tượng.

<!-- UX-SPEC:END -->

## Hồ sơ đã ký bị đổi lời (mục 3c của đầu bài, soát lại cho hàng này)

| Hồ sơ | Tiêu chí | Đổi gì |
| --- | --- | --- |
| `cot-thu-hai-chi-noi-chon` (IA-3) | AC-2, AC-3, AC-4 | dải «Tất cả hàng» và sáu nút không số → một nút, danh sách có số căn |
| | AC-5 | chỗ của nút «Góc nhìn»: nay trong nhóm với «Hiển thị» |
| `khung-luoi-va-ngan-chi-tiet-3` | AC-2 | thứ tự nút «Nhóm theo Toà», «Cột», góc nhìn, «Toàn màn hình» → trạng thái, góc nhìn, «Hiển thị», «Toàn màn hình» |
| | AC-1 | chiều cao vùng cuộn: đo lại (bớt một dòng, thêm đường kẻ không chiều cao) |
| `khung-luoi-va-ngan-chi-tiet` | AC-3, AC-6 | nút «Cột» thành mục trong «Hiển thị» |
| `bang-hang-dung-tay-nhu-sheet` | AC-5, AC-6, AC-9 | «Nhóm theo Toà» và «Cột» vào trong «Hiển thị»; thứ tự Tab |
| `bang-hang-the-dien-thoai` | AC-2 | dải trạng thái trên điện thoại thành một nút |
| `chuan-hoa-he-design-3` | AC-1, AC-4 | chip trạng thái trong dải «Đang lọc» chỉ còn khi lọc nhiều trạng thái |

### Từng bài cũ đã đổi lời (AC-10) và chiều đỏ còn giữ

Luật của giám sát (G-1912-30): số phép so mỗi tệp không giảm so với main (E12 đếm), ngưỡng chiều cao lưới không nới
(E12 so), mỗi bài đổi ghi ở đây kèm điều nó vẫn bắt.

| Tệp | Đổi gì | Chiều đỏ còn giữ |
| --- | --- | --- |
| `tests/app-shell-status-shortcuts.test.tsx` | đọc nút trạng thái thay dải | lối tắt trạng thái sai đích vẫn đỏ |
| `tests/cot-thu-hai-chi-noi-chon.test.tsx` | dải → nút, chữ «Mọi …»/«Nhiều …» | nút và cột lệch nhau vẫn đỏ |
| `tests/second-column-views.test.tsx` | chỗ «Góc nhìn» trong nhóm với «Hiển thị» | góc nhìn tách nhóm vẫn đỏ |
| `tests/thue-phi-cot-an.test.tsx` | ẩn cột qua «Hiển thị» | cột thuế phí hiện sai vai vẫn đỏ |
| `tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts` | chọn qua nút; điện thoại: một vùng chạm; danh sách trong màn 360 | bỏ vùng chạm 44 px thì ngón tay trượt — đỏ; danh sách tràn màn — đỏ |
| `tests/e2e/khung-luoi-3.spec.ts` | thứ tự dòng mới; ẩn cột qua «Hiển thị» (mở một lần) | bài phá chiều cao nay cắt xuống dưới sàn 614 px (dải bỏ, lưới cao hơn) — vẫn đỏ, sàn giữ |
| `tests/e2e-db/khung-luoi-3.spec.ts` | thứ tự có nút trạng thái và «Hiển thị» | thiếu «Hiển thị» — đỏ «toolbar has no «Hiển thị» at 1440» |
| `tests/e2e/khung-luoi-nut.spec.ts` | Hỏi-7: nút trạng thái giữ chữ khi ghim (thiết kế mục trên) | nút khác còn chữ — đỏ; nút trạng thái rời dòng — đỏ mới |
| `tests/e2e/loc-loi-thuong.spec.ts` | hai trạng thái thì còn thẻ; bài phá cài nút vào dòng mới | «Xoá lọc» thứ hai — đỏ |
| `tests/e2e-db/loc-loi-thuong.spec.ts` | một trạng thái do nút nói, dải bớt một thẻ (AC-5) | xoá mất nơi — đỏ; thêm phép so nút sáng đúng trạng thái |
| `tests/e2e/sheet.spec.ts` | nhóm và cột qua «Hiển thị»; điện thoại giữ nút nhóm | vi phạm trợ năng ở trạng thái «nhóm» — đỏ |
| `tests/e2e/chuan-hoa-mo-can.spec.ts`, `tests/e2e-db/chuan-hoa-mo-can.spec.ts` | nhóm qua «Hiển thị»; chọn trạng thái qua nút | hồ sơ mở nhảy sai dòng — đỏ |
| `tests/e2e/dan-tu-excel.spec.ts`, `tests/e2e-db/them-can-tren-luoi.spec.ts` | ẩn cột qua «Hiển thị»; điện thoại bấm nền hàng công cụ (góc vùng nay là nút trạng thái) | dán sai cột, thêm căn lặng lẽ — đỏ |
| `tests/e2e/the-dien-thoai.spec.ts`, `tests/e2e/app-shell.spec.ts`, `tests/e2e/ho-so-can.spec.ts` | nút «Hiển thị» thay «Cột»; trạng thái qua nút | như cũ, đổi chỗ đọc |
| `tests/e2e/may-giu-nut.spec.ts`, `tests/e2e/nut-cho-ban-do.ts` | ô «dải trạng thái» đọc nút đầu dòng (giữ mã và nguồn) | nút thiếu chỗ — đỏ |
| `tests/e2e-db/ap-0312.spec.ts`, `bang-hang-that`, `dia-ly`, `goc-nhin`, `thue-phi` | chọn trạng thái qua nút; cột qua «Hiển thị» | như cũ, đổi bước bấm |

Bước dùng chung `tests/e2e/bang-hang-mot-dong-cong-cu-buoc.ts`: mở lại một menu đang đóng dở thì chờ nó đóng hẳn
(Base UI gắn `data-closed`), vì bấm vào dòng của menu đang đi là lỗi chập chờn của lượt đầu.

Mục của `design/behaviors.md` phải sửa: «Nhóm dòng», «Ẩn hiện cột», «Lối tắt trạng thái». Tệp ấy ngoài vùng đã khai của
hàng — báo giám sát trước khi chạm.

## Tệp dự kiến chạm

`src/components/candidate/data-region.tsx`, `src/components/candidate/display-menu.tsx` (mới),
`src/components/candidate/grid-copy.ts`, `src/components/candidate/phone-list.tsx`,
`src/modules/listings/ui/inventory-grid.tsx`, `src/modules/listings/ui/status-strip.tsx` (thay bằng nút),
`design/behaviors.md`, bài thử của các hồ sơ trên. Bản bấm được đã dựng từ chính các tệp ấy (tệp vá ở
`.acceptance-runs/bang-hang-mot-dong-cong-cu/ban-bam-duoc.patch`, chưa commit).
