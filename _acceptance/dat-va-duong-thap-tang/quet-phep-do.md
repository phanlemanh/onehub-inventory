# Quét cả lớp trước lượt chấm 2 (quyết định 0056, L3)

Lượt chấm 1 trả lại và nêu hai dáng lỗi đã gặp hơn một lần, nên sửa từng chỗ là không đủ. Trang này ghi mọi chỗ cùng
dáng, số đếm và lệnh tìm lại.

## Lớp 1: chỗ kê tay các trường của căn bỏ sót trường mới

Gặp bốn lần: hai lần ở DT-7 (căn chờ khớp mất trường theo loại), một lần khi chào lại một căn và một lần ở lịch sử
(hàng này, trước lượt 1), và đường của dãy ở căn chờ đã khớp (lượt 1).

Lệnh: `grep -rlE "bedroomsTotal|bedrooms_total" src --include=*.ts --include=*.tsx | grep -vE "\.test\.|/generated/|/proto/"`,
41 tệp. Tệp nào kê trường cũ thì hoặc phải mang tám trường đất và đường, hoặc đúng là không mang.

| Nhóm | Tệp | Tám trường và đường của dãy |
| --- | --- | --- |
| Đọc danh mục | `catalog/read-units.ts` | mang đủ, kèm đường của dãy |
| Đọc lần chào, dựng căn | `listings/inventory-read.ts`, `inventory-data.ts`, `app/(app)/inventory-view.ts` | mang đủ; chỗ dựng căn chờ đã khớp thiếu đường của dãy, đã sửa |
| Căn tìm được ở «Thêm căn» | `unit-search-types.ts` (kiểu), đọc nguyên căn danh mục | mang tám trường; đường của dãy là hạn chế đã khai ở Notes |
| Ghi | `listings-http.ts`, `create.ts`, `add-listing-body.ts` | mang đủ; chào lại đã sửa trước lượt 1 |
| Lịch sử | `events.ts`, `ui/record-parts/history.tsx` | mang đủ; đã sửa trước lượt 1 |
| Hồ sơ và bản nháp | `ui/listing-record-full.tsx`, `ui/listing-record-edit.tsx`, `ui/unit-fields.ts`, `ui/unit-attribute-copy.ts`, `ui/unit-attributes-edit.tsx`, `ui/draft-unit-fields.tsx`, `ui/draft-unit-values.ts` | mang đủ |
| Luật năm giá trị riêng | `unit-attributes.ts`, `record.ts`, `app/(app)/unit-attribute-words.ts` | đúng là không: tám trường có luật song song ở `land-road.ts` |
| Lưới, dán từ Sheet, Nạp tệp | `ui/inventory-rows.ts`, `ui/attribute-cells.ts`, `ui/listing-paste.ts`, `ui/listing-cell-edit.tsx`, `ui/listing-record.tsx`, `app/(app)/inventory/page.tsx`, bảy tệp `modules/imports/` | đúng là không (AC-10, Ngoài phạm vi) |
| Trang khách, căn để so giá | `sharing/public-unit.ts`, `comparables.ts`, `comparables-read.ts` | đúng là không (Ngoài phạm vi) |
| Dữ liệu mẫu | `sample.ts`, `load-sql.ts`, `catalog/sample.ts`, `catalog/load-sql.ts`, `app/(app)/inventory-sample-data.ts` | đúng là không: mẫu không có giá trị đất riêng; mẫu thấp tầng ghi ở `tests/db/can-mau.ts` |

Mọi đường dựng căn, đo bằng `readInventory` trên cơ sở dữ liệu thật với căn không có đường riêng:

| Đường dựng | Đường của dãy và tám trường |
| --- | --- |
| Lần chào gắn thẳng căn danh mục | có đủ (đối chứng của ca dưới) |
| Căn chờ đã khớp | có đủ, so mọi khoá với căn gắn thẳng |
| Căn chờ chưa khớp | không trường danh mục nào, không đường của dãy |
| Căn chờ khớp về sau (làm giàu) | từ không có gì thành đủ mọi khoá |
| Căn tìm được ở bản nháp «Thêm căn» | tám trường có; đường của dãy chưa có — hạn chế đã khai ở Out of scope |

Máy giữ từ nay: ca cơ sở dữ liệu «a pending unit matched to a unit shows its row's road, and every field that unit's own
listing shows» so MỌI khoá của hai lần đọc, không theo danh sách viết tay. Trường thêm sau này mà chỗ dựng căn chờ quên
thì ca ấy đỏ và gọi tên trường. Ca đỏ trên mã cũ: «matched pending unit lost rowRoad».

## Lớp 2: lời phép đo hứa nhiều hơn bài thật đo

Lượt 1 nêu tám chỗ. Đã đọc lại cả 15 phép đo, mỗi vế so với bài.

| Phép đo | Trước | Nay |
| --- | --- | --- |
| E1 | hai loại hình, mức hàm dựng dòng | 4 loại × 8 trường = 32 ô trên hồ sơ thật, ở cả lúc đọc và lúc sửa; chữ so nguyên chuỗi |
| E2 | căn hộ «không có dòng nào» xanh cả khi hồ sơ trống | đòi «Diện tích» và «Tầng» có mặt trước |
| E3, E4 | đủ | giữ nguyên |
| E5 | ma trận ba trường, 36 ô | đủ tám trường, 96 ô, gồm «số mặt thoáng không lấy của dãy»; thêm căn chờ đã khớp ở cơ sở dữ liệu |
| E6 | Nhà phố, một phép so «đứng trước» | mọi loại hình, so với danh sách dòng trước hàng này (viết theo bộ trường ở main 0c9e523a) |
| E7 | cửa thêm không đếm căn chờ, cửa sửa chưa thử; câu lỗi so một phần; trường ẩn chỉ thử giá trị đúng | 10 giá trị sai × hai cửa trả 400 có tên, không thêm lần chào hay căn chờ nào; 17 câu lỗi so nguyên chữ ở bản nháp và hồ sơ; giá trị SAI ở ô đang ẩn không chặn lưu, kèm đối chứng |
| E8 | người của sàn B không có quyền sửa ở sàn nào | người ấy sửa được căn của sàn B và không chạm được căn của sàn A |
| E9 | đủ, thông điệp khác chữ đã hứa | thông điệp theo chữ đã hứa |
| E10 | 5 tệp bài cũ | 53 tệp bài cũ (47 đơn vị, 6 cơ sở dữ liệu; 797 và 89 ca), ghim số ca từng tệp ở `rang/bai-cu.json` |
| E11–E14 | đủ | giữ nguyên |
| E15 | hai ca | ba ca, thêm căn chờ đã khớp |

Máy giữ từ nay: `rang/quet-loi-hua.mjs` (chạy trong E10) đọc mọi thông điệp «Chiều đỏ ghim» của `evals.yaml` và đỏ khi
không bài nào nói được thông điệp ấy. Trước khi sửa, tám trong 31 thông điệp không bài nào nói. Giới hạn khai: nó so chữ của thông
điệp, không biết bài có đo đủ vế hay không; bảng trên là phần đọc tay.

Số ca ghim ở `rang/chay.sh` đã chạy lại từng phép đo trước khi xin lượt chấm: lượt 1 đỏ vì số ghim của E1 cũ một ca.

Phá thử trên mã sản phẩm, mỗi chỗ phá một lần rồi trả lại (21/12):

| Phá | Bài đỏ nói |
| --- | --- |
| Bản nháp kiểm cả ô đang ẩn | hidden lot field blocked the save |
| Hồ sơ đang sửa kiểm cả ô đang ẩn | hidden lot field blocked the save |
| Biệt thự mất dòng chiều sâu | lot field lotDepth of Single Family Residence missing (lúc đọc và lúc sửa) |
| Số mặt thoáng lấy của dãy | open sides took a building value |

## Dấu chấm hàng nghìn đọc thành dấu thập phân

Lượt 1 nêu: gõ «1.250 m²» thì lưu 1,25 mà không báo. Lệnh: `grep -rnE "replace\(\"?/?,|replaceAll\(\"\\.\"" src/modules --include=*.ts | grep -v test`.

| Chỗ đọc số gõ tay | «1.250» đọc thành |
| --- | --- |
| Diện tích đất, diện tích sàn (`land-road.ts`) | 1.250 (đã sửa); từ 10.000 m² có dấu chấm thì từ chối; ô độ dài luôn từ chối |
| Ô số của sàn (`custom-rules.ts`) | 1.250 |
| Giá (`edit-rules.ts`) | theo đơn vị: «1.250 triệu» là 1.250 triệu, «1.250 tỷ» là 1,25 tỷ |
| Nạp tệp (`imports/cell-readers.ts`) | hỏi lại, vì có hai cách hiểu |
| «Diện tích» của căn ở hồ sơ, ô trên lưới, dán từ Sheet (`unit-attributes.ts`) | 1.250 (đã sửa, cùng một hàm với diện tích đất); từ 10.000 m² có dấu chấm thì từ chối |
