# Đang gõ trong hồ sơ thì chữ còn nguyên

## Người dùng thấy gì

| Đang gõ dở, rồi | Trước hàng này | Sau |
| --- | --- | --- |
| Chọn trạng thái ở danh sách | Hồ sơ còn mở, chữ mất, không hỏi | Hồ sơ đứng yên, chữ còn |
| Xoay ngang điện thoại khi ghi cuộc gọi | Ngăn đóng, chữ mất | Ngăn còn mở, chữ còn |
| Căn mở bằng liên kết, bấm một dự án | Chữ mất, không hỏi | Hỏi trước |
| Căn bị người khác gỡ | Hồ sơ đóng, chữ mất, một dòng ở góc | Khung nói lý do, chữ nằm lại để chép |

Bấm thử ngày 31/12/2026 ở `b24c7536a`, Chromium.

## Gốc lỗi

- **Trạng thái.** Chọn trạng thái đổi khoá của vùng bảng nên cả vùng, gồm hồ sơ, được dựng mới. Thẻ loại hình cùng thanh ấy lọc ngay trên bảng
  đang mở và không mất gì.
- **Xoay.** Ngăn gọi của điện thoại sống ở chân hồ sơ. Qua mốc 768 chân được vẽ ở chỗ khác, còn ruột hồ sơ thì được giữ.
- **Liên kết.** Mục ở cột trái mang theo căn đang mở. Khi địa chỉ ấy trùng địa chỉ đang hiện thì phép hỏi coi là không đi đâu, nhưng mục ấy vẫn mở
  lại danh sách.
- **Căn bị gỡ.** Hồ sơ chỉ vẽ khi dữ liệu còn dòng của căn.

## Cách sửa

1. `inventory-grid.tsx`: nút trạng thái đi qua cửa `narrow` của bảng, như thẻ loại hình, và đóng ô bảng đang hỏi (`overEditor`). Bỏ phần chỉ phục vụ việc dựng lại.
   `use-geo-place.ts` bỏ `pickStatus`.
2. Khi còn một ngăn dưới đáy đang mở trên hồ sơ, hồ sơ giữ nguyên khung nó đang có; đóng ngăn rồi mới đổi sang khung của bề rộng mới
   (`record-panel.tsx`, `bottom-sheet.tsx`). Nhờ vậy ngăn không bị vẽ lại, và khung mới không đè lên ngăn. Nút ở chân đang có bàn phím thì giữ
   bàn phím qua lúc đổi khung. Lần đo bề rộng đầu tiên luôn được nhận, kể cả khi ngăn đã mở sẵn lúc màn vừa vẽ. Ngăn này và ô sửa nhanh giá khai chữ đang gõ với khung hồ sơ. Xoay xong thì bảng phía sau đo lại bề rộng
   (`data-region.tsx`).
3. `second-column.tsx` khai trên mục của cột trái rằng bấm nó là mở lại danh sách; `leave-page.ts` đọc lời khai ấy và hỏi, dù địa chỉ trùng.
4. `data-region.tsx`: màn được khai khung cho căn không còn. Căn đang mở rời dữ liệu thì vùng vẽ khung ấy thay vì đóng. Màn không khai thì như
   cũ. Bảng hàng khai bằng khối `RecordGone` có sẵn của màn Hôm nay. Đóng khung thì bàn phím về vùng bảng, vì dòng không còn.

Khung ở mục 4 chỉ vẽ khi trang còn thuộc đúng người và đúng sàn lúc mở hồ sơ. Trang đưa dấu ấy (`tabOwner`) cho bảng; không có dấu thì không vẽ khung. Lần
đọc hỏng không phải là căn bị gỡ.

Hai hướng đã bỏ:

- Đưa cả hồ sơ ra khỏi vùng bảng: chữa được mọi đường một lần, nhưng chạm năm khối của `data-region.tsx`, gồm đúng khối NQ-I phải sửa.
- Nhớ chữ ở ngoài rồi điền lại sau khi dựng mới: mỗi việc phải tự khai cách nhớ, việc mới thêm sau sẽ lại mất chữ.

## Tệp chạm

| Tệp | Việc |
| --- | --- |
| `src/modules/listings/ui/inventory-grid.tsx` | nút trạng thái; khung căn không còn |
| `src/modules/listings/ui/use-geo-place.ts` | bỏ `pickStatus` |
| `src/components/candidate/data-region.tsx` | `RegionRecord`, `PanelFor`, `RegionDoor.narrow`, chỗ trả bàn phím |
| `src/components/candidate/leave-page.ts` | `askBeforeLinks` |
| `src/components/templates/app-shell/second-column.tsx` | `anchorOf` |
| `src/components/candidate/record-panel.tsx`, `bottom-sheet.tsx` | giữ khung hồ sơ khi ngăn còn mở |
| `src/modules/listings/ui/record-parts/call-footer.tsx` | bàn phím về nút theo tên |
| `src/modules/listings/ui/record-parts/call-result.tsx`, `quick-edit.tsx` | khai chữ đang gõ với khung |
| `src/app/(app)/inventory/page.tsx` | dấu người và sàn |
| `tests/giu-chu-dang-go/**`, `tests/e2e-db/giu-chu-dang-go.spec.ts` (mới) | bài của hàng |

`grid-visit.tsx` có trong bảng hàm gửi tối 31/12 nhưng trang duyệt để đường ấy ra ngoài, nên không chạm.

Bài cũ đổi lời đòi: `tests/cot-thu-hai-chi-noi-chon.test.tsx` gọi thẳng `pickStatus` ở ba ca, và ca đầu của `tests/status-menu-focus.test.tsx` đòi
bảng phải dựng lại. Viết lại ở mức màn, giữ đủ điều chúng canh: cách sắp đặt của góc nhìn, không theo sang góc nhìn khác, bấm sớm không bị bỏ qua,
tiêu điểm ở lại nút.

Một ca của `tests/bam-quay-lai/page.test.tsx` (hàng BL-1, đã ký) tách thành hai. Ca ấy mượn việc chọn trạng thái để bảng dựng lại giữa chừng; nay chọn
trạng thái không dựng lại bảng nữa. Từng câu cũ, câu mới: `bai-cu-da-sua.md`. Ca thứ nhất giữ thao tác cũ, ca thứ hai giữ điều cũ canh bằng cách mở lại danh sách.
