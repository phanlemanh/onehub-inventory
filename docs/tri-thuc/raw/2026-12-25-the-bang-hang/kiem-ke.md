# Kiểm kê thẻ và nút trên Bảng hàng

Máy viết ngày 25/12/2026, đọc và chụp ở `98c51066e` (dữ liệu mẫu, vai Đầu chủ). Đây là phân tích của máy, không phải lời chốt.

## Đang có trong sản phẩm

| Thứ | Việc | Tệp | Hồ sơ đã ký đang giữ |
| --- | --- | --- | --- |
| Cột trái: Tất cả hàng, dự án, phân khu, toà | Chọn nơi | `src/components/templates/app-shell/second-column.tsx`, `src/modules/listings/ui/geo-tree.ts` | `bang-hang-cot-trai-gap`, `cot-thu-hai-chi-noi-chon`, `bang-hang-theo-dia-ly` |
| Nút Trạng thái | Lọc một trong sáu trạng thái, kèm số căn | `src/modules/listings/ui/status-menu.tsx`, `status-strip.tsx` | `bang-hang-mot-dong-cong-cu` (AC-1 đến AC-5, AC-9) |
| Góc nhìn | Mở, đổi tên, xoá cách xem đã lưu | `src/modules/listings/ui/views-button.tsx`, `saved-view-menu.tsx` | `luu-goc-nhin-cot-hai`, `cot-thu-hai-chi-noi-chon` AC-5, `bang-hang-mot-dong-cong-cu` AC-7 |
| Thêm góc nhìn | Lưu cách xem đang có | `src/modules/listings/ui/save-view-buttons.tsx` | như trên |
| Hiển thị | Nhóm theo Toà, ẩn hiện cột, trả bề rộng cột | `src/components/candidate/display-menu.tsx` | `bang-hang-mot-dong-cong-cu` AC-6, `luoi-mot-kieu-dong-cong-cu` AC-1, AC-2 |
| Toàn màn hình | Phóng bảng | `src/components/candidate/data-region.tsx` | `khung-luoi-va-ngan-chi-tiet-3`, `luoi-mot-kieu-dong-cong-cu` AC-1 |
| Ô lọc dưới tên cột | Lọc từng cột, có cả Loại hình | `src/components/candidate/column-filter-cell.tsx` | `bang-hang-du-cot` AC-3, AC-4; `bang-hang-loc-nguoi-giu` |
| Dải «Đang lọc» | Nói đang lọc gì, bỏ từng cái | `src/components/candidate/filter-strip.tsx` | `chuan-hoa-he-design-3` |
| Điện thoại: hàng nút | Trạng thái, Lọc, nhóm, góc nhìn, lưu | `src/components/candidate/phone-list.tsx` | `bang-hang-the-dien-thoai`, `bang-hang-mot-dong-cong-cu` AC-9 |
| Điện thoại: thẻ căn | Mỗi căn một thẻ, chạm để mở hồ sơ | `src/modules/listings/ui/listing-record.tsx` (`ListingCard`) | `bang-hang-the-dien-thoai` |

## Chưa có trong sản phẩm

Thẻ loại nhà (Tất cả, Căn hộ, Nhà phố, Biệt thự) và bộ cột theo loại chỉ có ở nhánh `claude/ban-thu-bo-cuc-bang-hang`
(`trial-layout.tsx`, `trial-columns.ts`).

## Chỗ chưa ổn

1. Lọc theo loại nhà đã làm được nhưng khuất: ở 1440, cột trái mở, mép phải cột Loại hình ở 1824, khung bảng dừng ở 1399.
2. Mọi loại nhà chung 18 cột. Tầng luôn trống ở nhà phố và biệt thự.
3. Bốn cột thấp tầng của bản thử chưa là cột hôm nay. Trong bốn cột ấy tin rao chỉ tự giữ Số tầng (migration 066); Loại thấp tầng,
   Vị trí lô, Hoàn thiện chỉ có ở căn đã khớp danh mục, nên cột sẽ trống ở căn chưa khớp. Không thêm cột thì thẻ Nhà phố và
   Biệt thự chỉ bớt cột, chưa có gì riêng.
4. Đất và căn chưa rõ loại hình không thuộc thẻ nào ngoài Tất cả, nên ba thẻ cộng lại có thể ít hơn Tất cả.
5. `luoi-mot-kieu-dong-cong-cu` AC-1 ghi bên trái dòng công cụ của Bảng hàng chỉ có «Trạng thái». Thêm thẻ thì phải đổi lời ấy.
6. Tin rao còn tự giữ tám thông tin đất và đường (migration 059), trong đó có Diện tích đất và Mặt tiền; hồ sơ căn và «Thêm căn»
   gõ được. Nhưng hôm nay hai thông tin ấy chỉ tới bằng gõ tay: 18 đích của nạp tệp (`src/modules/imports/targets.ts`) không có
   chúng, ba tệp `db/danh-muc/*.json` chưa có căn thấp tầng nào, và mẫu tệp danh mục (`src/modules/catalog/catalog-file.ts`) chưa
   có chỗ ghi. Số tầng thì ngược lại: đọc từ cột hoàn thiện của tệp nạp, hồ sơ căn chưa có ô gõ. Soát lúc 11:32.

## Ba cách hiểu câu của chủ kho lúc 09:45

«Muốn lại» có thể là «muốn lấy lại» (như bản thử 16/12), «muốn xem lại» hay «muốn làm lại». Chưa có lời chọn.
Bản thử khác nháp phạm vi của dãy U ở chỗ: ghi số căn trên thẻ, có thẻ Đất khi có căn đất, chỉ hiện thẻ của loại đang có,
thêm bốn cột thấp tầng và cột Đường.

## Đo lại bản thử 16/12

Mép phải cột Về tay ở 1440, cột trái mở, khung dừng ở 1399: Tất cả 1466, Căn hộ 1265, Nhà phố 1427, Biệt thự 1409. Khớp số đo ở
mục 3a của đầu bài 16/12. Bảng hôm nay: 1263.
