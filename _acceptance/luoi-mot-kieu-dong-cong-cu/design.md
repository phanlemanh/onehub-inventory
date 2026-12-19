# Thiết kế — BH-7: một kiểu dòng công cụ cho mọi bảng

## Lời chủ kho

- 19/12, khi xem bản chạy có BH-4: «Tôi thấy logic đang không nhất quán cần xem lại IA hoặc bố cục sắp xếp ví dụ như bảng
  hàng thì "hiển thị", Liên hệ thì "Cột" lúc bên trái lúc bên phải. Thống nhất hết về một nguyên tắc và nằm bên phải.»
- 19/12, về kéo giãn cột, gõ ở phiên giám sát: «Mọi bảng, cùng BH-7» (giám sát xác nhận, G-1912-86).

## Vì sao lệch

Tám bảng dùng chung một khung, nhưng BH-4 chỉ bật kiểu mới cho bảng nào khai nút lọc bên trái, tức chỉ Bảng hàng. Bảy
bảng còn lại rơi vào kiểu cũ: «Cột» bên trái, «Toàn màn hình» bên phải. Sửa ở khung chung thì mọi bảng theo, kể cả bảng
sau này; không sửa từng màn.

## Nguyên tắc (một câu, vào `design/behaviors.md`)

«Mọi bảng có một kiểu: việc chính của màn đứng ở đầu màn bên phải; trên dòng công cụ của bảng, bên trái là thứ lọc dòng
(trống khi bảng không có), bên phải là cách xem, luôn theo thứ tự Góc nhìn, Hiển thị, Toàn màn hình. Ẩn hiện cột và nhóm
dòng chỉ nằm trong «Hiển thị».»

```
                                                        [Việc chính của màn]
[Lọc dòng ▾ | trống]                [Góc nhìn | Hiển thị] [⤢]
```

| Bảng | Đầu màn | Bên trái | Bên phải |
| --- | --- | --- | --- |
| Bảng hàng | Thêm căn | Trạng thái | Góc nhìn · Hiển thị · Toàn màn hình |
| Liên hệ | Thêm liên hệ | trống | Hiển thị · Toàn màn hình |
| Đã gửi | Gửi căn | trống | Hiển thị · Toàn màn hình |
| Nhãn riêng, Trường riêng, Từ điển giá trị | nút thêm của phần | trống | Hiển thị · Toàn màn hình |
| Căn chờ khớp | Khớp với danh mục | trống | Hiển thị · Toàn màn hình |
| Mẫu nhập | không có | trống | Hiển thị · Toàn màn hình |

**Bảng hàng của BH-4 phải đổi gì:** vị trí và cỡ mọi nút giữ nguyên (đo ở bản nháp, 1024 và 1440: trùng số). Chỉ thêm một
điều: vào toàn màn hình thì «Thêm căn» hiện trên dòng công cụ, như Liên hệ và Cài đặt đã làm; hôm nay nút ấy mất theo đầu
màn, trái luật «một nút, hai chỗ» của `design/behaviors.md`. «Gửi căn» ở Đã gửi cũng vậy. Cả hai chưa có trong bản nháp. Điện
thoại cũng giữ nguyên: dạng thẻ không có cột, nên nút nhóm vẫn ở hàng công cụ riêng của nó.

## Màn cùng khối

Luật đợt, lời chủ kho 19/12 «Nhận cả ba» (giám sát ghi): đổi một khối dùng chung thì đổi ở mọi màn dùng khối ấy trong cùng
hàng; chỉ được khác khi màn kia không có dữ liệu hoặc không có việc ấy. Khối đổi ở đây: dòng công cụ của bảng, và kéo
giãn cột.

| Bảng | Dòng công cụ | Nút việc chính khi toàn màn hình | Kéo giãn cột |
| --- | --- | --- | --- |
| Bảng hàng | là mẫu (BH-4) | đổi theo: thêm «Thêm căn» | BH-5 bật |
| Bảng hàng trên điện thoại | khác: là danh sách thẻ, không có cột để ẩn hay kéo | không có toàn màn hình | khác: không có cột |
| Liên hệ | đổi theo | đã có | đổi theo |
| Đã gửi | đổi theo | đổi theo: thêm «Gửi căn» | đổi theo |
| Nhãn riêng | đổi theo | đã có | đổi theo |
| Trường riêng | đổi theo | đã có | đổi theo |
| Từ điển giá trị | đổi theo | đã có | đổi theo |
| Căn chờ khớp | đổi theo | đã có | đổi theo |
| Mẫu nhập | đổi theo | không có việc chính ở màn này | đổi theo |
| Nạp tệp | không có dòng công cụ: chỉ mượn khung làm khung chờ, không có dòng nào | không có | không có |

Con số tám là hôm nay, không phải luật: danh sách bảng do phép kiểm của AC-8 tự tìm. Bảng mà hàng khác thêm vào Cài đặt
trước khi hàng này gộp thì đổi theo như trên.

Đã hỏi hàng DT-5 (Chọn và khớp dự án, 19/12): bản viết lại của hàng ấy không thêm bảng nào ở Cài đặt, nên vẫn là tám. Nếu chủ
kho chọn ngược ở Hỏi-3 của DT-5 thì có thêm bảng «Dự án chờ khớp»; bảng ấy đổi theo như trên.

Khi hồ sơ mở, ngăn che nút việc chính ở đầu màn của cả Bảng hàng, Liên hệ và Đã gửi, ở 1024 và 1440, trên main lẫn bản nháp
(đo ngày 19/12). Ba màn giống nhau và hàng này không đổi điều ấy; các nút của dòng công cụ thì không nút nào bị che.

Phần Bảng hàng có mà bảng khác không có, và lý do:

| Phần | Lý do |
| --- | --- |
| Nút lọc «Trạng thái» bên trái | Liên hệ: lọc theo loại đã có ở cột trái của màn. Đã gửi, Nhãn riêng, Trường riêng, Từ điển giá trị, Mẫu nhập: không có trạng thái. **Căn chờ khớp có tình trạng** (chờ khớp, đã khớp), hôm nay lọc ở ô dưới tên cột: nút lọc nhanh của nó ở hàng NQ-C, sau ra mắt |
| Góc nhìn | mô hình dữ liệu chỉ khai góc nhìn lưu cho Bảng hàng: bảng khác không có dữ liệu ấy |
| «Nhóm theo Toà» trong «Hiển thị» | bảng khác không khai trường nào để nhóm; khai thì tự có, đúng chỗ ấy |
| Thẻ trên điện thoại | lượt soát nhất quán 19/12 đã xét và không tính là lệch |

Phép canh của hàng này chỉ giữ dòng công cụ. Phép so mọi thiết lập của bảng là hàng NQ-B, sau ra mắt.

## Bật kéo giãn cột ở từng bảng

Theo BH-5, phạm vi chủ kho đã duyệt ngày 19/12 (`1747896e`; chưa có mã):

- Mỗi bảng truyền `resizeName` cho khung; chuỗi ấy vừa bật vừa là tên chỗ nhớ trên máy, không truyền thì không có mép kéo.
- Tên dự tính: `contacts`, `sent`, và `layer-<phần>` cho năm phần của Cài đặt, vì năm phần vẽ qua một chỗ trong mã; một tên
  chung thì năm bảng ghi đè bề rộng của nhau.
- Cột không phải khai gì thêm; mức hẹp nhất, cột đứng yên, cột «…» khung tự tính. Dòng «Trả bề rộng cột về mặc định» nằm
  sẵn trong «Hiển thị», nên phải có «Hiển thị» ở bảng trước rồi mới có dòng ấy.
- Chủ kho đã chọn nhớ trên máy, nên bảy bảng không có góc nhìn lưu vẫn nhớ được.
- Mỗi cột thêm một chỗ dừng Tab là mép của nó. BH-5 đã nới trần của bài đi Tab ở Bảng hàng theo đúng số cột; bài đi Tab ở
  bảng nào khác mà đếm số lần bấm thì làm cùng cách, và đòi đi qua đủ mép mọi cột.

## Ba dòng của `design/behaviors.md`, viết lại cho mọi bảng

- **Nhóm dòng:** Màn khai trường được nhóm (hôm nay chỉ Bảng hàng, theo Toà). Bật tắt là ô tích đầu tiên của menu «Hiển
  thị», tích xong menu vẫn mở; dòng nhóm có nút gập, tên, số dòng; số dòng đếm liền qua nhóm. Điện thoại có dạng thẻ giữ
  nút nhóm của hàng công cụ, vì ở đó không có «Hiển thị».
- **Ẩn hiện cột:** Mọi bảng: ô tích của từng cột, trừ cột đầu, nằm dưới nhãn «Hiện cột» trong menu «Hiển thị», ở bên phải
  dòng công cụ, ngay trước «Toàn màn hình»; bảng có góc nhìn thì «Hiển thị» đứng sát «Góc nhìn» trong một nhóm viền chung.
  Nút có đủ chữ ở mọi khổ, kể cả điện thoại; chỉ còn biểu tượng khi hồ sơ mở bên cạnh, hay khi đứng chung nhóm với góc
  nhìn ở khổ hẹp; tên đọc được vẫn là «Hiển thị».
- **Lọc nhanh trên dòng công cụ** (thay tên «Lối tắt trạng thái»): Bảng nào lọc nhanh theo một trường thì dùng cùng một
  nút ở đầu dòng, bên trái: nút ghi tên trường, hay giá trị đang lọc trên nền nhạt; danh sách có dòng «Mọi …» rồi từng giá
  trị kèm số dòng. Hôm nay chỉ Bảng hàng khai, theo trạng thái; phần còn lại của dòng cũ (địa chỉ, dải «Đang lọc», điện
  thoại) giữ nguyên chữ và ghi là của trường trạng thái.

## Đối chiếu quyết định cũ

- Quyết định 0024 từng để công cụ bên trái vì ngăn hồ sơ nổi che bên phải. Quyết định 0051 đã cho dòng công cụ dừng
  trước ngăn 16 px, nên lý do ấy hết; AC-6 đo lại điều đó ở Liên hệ và Đã gửi.
- Khung Lưới D1 (27/11) ghi «thanh công cụ trái «Nhóm theo Toà», «Cột»». Lời 19/12 mới hơn và nói thẳng, nên thay.
- `design/behaviors.md` đã có dòng «Nút của vùng: đầu vùng, bên phải»; nguyên tắc mới khớp dòng ấy.

## Câu của `design/behaviors.md` phải sửa

- Thêm mục «Dòng công cụ của bảng» mang câu nguyên tắc.
- Ba dòng «Nhóm dòng», «Ẩn hiện cột», «Lối tắt trạng thái»: thay bằng ba dòng ở mục trên.
- «Khung Lưới và thẻ điện thoại»: vế «thanh công cụ trái …» ghi là đã thay ngày 19/12.
- «Bề rộng cột»: theo câu BH-5 viết, bỏ vế chỉ Bảng hàng.

## Đặc tả UX

<!-- UX-SPEC:START -->

### Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | xem, lọc và sửa danh sách; ở bảng nào cũng tìm công cụ đúng một chỗ |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | hàng trăm trở lên |
| Thiết bị | cả hai |

### Khuôn IA đã chọn + căn cứ

Khuôn `luoi` (`design/patterns/luoi.md`). Cùng hình với khối ReUI `data-grid-columns-4` (lọc trái, cách xem phải) đã soi
ở BH-4. Không cài khối mới: «Hiển thị», nhóm nút và vùng chạm đã có trong kho.

### Kiểm kê màn

| Màn | Đường | Phần đổi |
| --- | --- | --- |
| Bảng hàng | `/inventory` | là mẫu để so; thêm «Thêm căn» khi toàn màn hình |
| Liên hệ | `/contacts` | dòng công cụ, nút «Thêm liên hệ» bỏ biểu tượng, kéo cột |
| Đã gửi | `/sent` | dòng công cụ, nút «Gửi căn» về cùng cỡ và hiện khi toàn màn hình (chỉ vai được gửi), kéo cột |
| Cài đặt, năm phần | `/settings/labels`, `fields`, `aliases`, `pending-units`, `templates` | dòng công cụ, kéo cột |

### Bảng trạng thái

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | xem, lọc và sửa hàng như bảng tính | thanh biểu tượng / hồ sơ căn |
| Contacts (contacts) | xem, lọc và sửa liên hệ của sàn | thanh biểu tượng / hồ sơ liên hệ |
| Sent (sent) | xem khách nào đã mở link | thanh biểu tượng / hồ sơ lần gửi |
| Settings (company-layer) | chỉnh chữ, trường, cách viết, căn chờ và mẫu nhập của sàn | cột Cài đặt / hộp sửa của dòng |

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | khung chờ như hôm nay, chưa có dòng công cụ | chờ |
| ST-inventory-empty | inventory | khối trống như hôm nay, không có «Hiển thị» | nạp tệp theo liên kết trong câu |
| ST-inventory-error | inventory | khối lỗi như hôm nay, không có dòng công cụ | bấm «Thử lại» |
| ST-inventory-no-results | inventory | dòng công cụ vẫn còn đủ nút; khối «không khớp» với «Xoá lọc» | xoá lọc |
| ST-contacts-loading | contacts | khung chờ như hôm nay, chưa có dòng công cụ | chờ |
| ST-contacts-empty | contacts | khối trống như hôm nay, không có «Hiển thị» | thêm liên hệ |
| ST-contacts-error | contacts | khối lỗi như hôm nay, không có dòng công cụ | bấm «Thử lại» |
| ST-contacts-no-results | contacts | dòng công cụ vẫn còn đủ nút; khối «không khớp» với «Xoá lọc» | xoá lọc |
| ST-sent-loading | sent | khung chờ như hôm nay, chưa có dòng công cụ | chờ |
| ST-sent-empty | sent | khối trống như hôm nay, không có «Hiển thị» | gửi căn |
| ST-sent-error | sent | khối lỗi như hôm nay, không có dòng công cụ | bấm «Thử lại» |
| ST-sent-no-results | sent | dòng công cụ vẫn còn đủ nút; khối «không khớp» với «Xoá lọc» | xoá lọc |
| ST-company-layer-loading | company-layer | khung chờ như hôm nay, chưa có dòng công cụ | chờ |
| ST-company-layer-empty | company-layer | khối trống như hôm nay, không có «Hiển thị» | thêm dòng đầu tiên |
| ST-company-layer-error | company-layer | khối lỗi như hôm nay, không có dòng công cụ | bấm «Thử lại» |
| ST-company-layer-no-results | company-layer | dòng công cụ vẫn còn đủ nút; khối «không khớp» với «Xoá lọc» | xoá lọc |
<!-- UX-STATE-TABLE>>> -->

Khi bảng có dòng, cùng một cách ở mọi bảng:

- Máy tính: bên trái trống (Bảng hàng: «Trạng thái»), bên phải «Hiển thị», «Toàn màn hình».
- «Hiển thị» mở: «Hiện cột» với từng cột; tích không đóng menu; đã kéo cột thì có dòng trả bề rộng.
- Hồ sơ mở: công cụ dừng trước ngăn, «Hiển thị» chỉ còn biểu tượng.
- Toàn màn hình: nút việc chính đứng ngay trước nhóm cách xem.
- Điện thoại: «Hiển thị» có chữ, bên phải, vùng bấm 44 px; không có «Toàn màn hình».

### Bàn phím và trợ năng

«Hiển thị» là nút mở menu: Enter hay Space mở, mũi tên đi, Space tích, Esc đóng, tiêu điểm về lại nút. Tên đọc được luôn
là «Hiển thị», kể cả khi chỉ còn biểu tượng.

<!-- UX-SPEC:END -->

## Bài cũ phải đổi lời (quét ngày 19/12 trên main `bc32c803`)

| Tệp | Đang đọc gì | Đổi thành |
| --- | --- | --- |
| `tests/display-menu.test.tsx` | bài phá: bảng không khai lọc thì còn hai nút cũ | bảng không khai lọc cũng có «Hiển thị»; bài phá tự cài lại nút cũ vào dòng |
| `tests/grid-sheet.test.tsx` | nút «Cột», «Nhóm theo Toà», ba tên chỗ cũ khi không khớp lọc | qua «Hiển thị» |
| `tests/grid-saved-view.test.tsx` | ẩn cột, nhóm qua nút cũ | qua «Hiển thị» |
| `tests/grid.test.tsx` | mẫu dương: còn nút «Cột» | mẫu dương: còn «Hiển thị» |
| `tests/thue-phi-cot-an.test.tsx` | menu cột mở bằng «Cột» ở bảng chung | «Hiển thị» |
| `tests/e2e/khung-luoi-3.spec.ts` | thứ tự riêng cho Đã gửi và Liên hệ | một thứ tự cho cả ba màn |
| `tests/e2e/lien-he.spec.ts` | danh sách nút thấp hơn 44 px trên điện thoại có «Cột» | bỏ «Cột» khỏi danh sách; phép đo đang chỉ đọc khung quanh nút nên đọc «Hiển thị» ra 28 px: dạy nó đọc cả phần vùng chạm tràn ra, kèm chiều đỏ khi bỏ vùng chạm |
| `tests/behavior.test.tsx` | nút việc của bảng tìm ở một tên chỗ cũ, nên phép «không quyền thì không có nút» sẽ xanh rỗng | đọc chỗ mới của nút; bài phá giữ và phải đỏ lại |
| `tests/e2e/loc-loi-thuong.spec.ts`, `tests/e2e/ho-so-can.spec.ts` | chỗ dự phòng của kiểu cũ | bỏ chỗ dự phòng |
| `tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts` | lời ghi «bảng khác giữ nút cũ» | bỏ lời ấy, phép so giữ nguyên |
| `tests/e2e/may-giu-nut.mau.json` | bảng mẫu các nút từng có | đọc lại ở lúc dựng: là mẫu cũ lưu để so, có thể giữ |
| `docs/van-hanh/dua-ban-len.md` | câu «bấm «Cột»» | «mở «Hiển thị»» |

Nút nhóm trên điện thoại (`goc-nhin`, `the-dien-thoai`, `ap-0312`) không đổi.

## Hồ sơ đã ký bị đổi lời

| Hồ sơ | Tiêu chí | Lời cũ → lời mới |
| --- | --- | --- |
| `khung-luoi-va-ngan-chi-tiet-3` | AC-2 | Đã gửi, Liên hệ: «Nhóm theo Toà», «Cột» ở bên trái → «Hiển thị» ở bên phải |
| `khung-luoi-va-ngan-chi-tiet` | AC-3 | nút «Cột» rộng tối đa 40 px khi hồ sơ mở → «Hiển thị», cùng mức |
| `bang-hang-dung-tay-nhu-sheet` | AC-6 | mở nút «Cột» → mở «Hiển thị» (BH-4 đã đổi cho Bảng hàng, hàng này đổi nốt khung chung) |
| `bang-hang-the-dien-thoai` | AC nói bảng trên máy tính có nút «Cột» | như trên |
| `sua-thong-tin-can` | tiêu chí nói ẩn được bằng «Cột» | ẩn được bằng «Hiển thị» |
| `bang-hang-keo-gian-cot` (BH-5) | AC-7 | «bảng chưa khai kéo cột (bảy bảng) không có mép kéo» → bảy bảng đã khai, từ hàng này; phép đo «chưa khai thì không có» chuyển sang một bảng thử |

Không hồ sơ nào bị sửa chữ; bảng này nói hàng nào đã thay lời ấy. Quyết định 0024 thêm một dòng «đã thay».

## Giá phải trả (đo, không ước)

- **Hồ sơ cũ phải ghim lại trong hàng này: 0**, đo trên bản nháp lúc chưa sửa bài thử nào; đo lại trước khi gộp. Lưới chỉ xét
  hồ sơ có tệp nằm trong chính PR, và hàng này không sửa tệp trong hồ sơ khác.
- **Làn đang mở phải ghim lại nếu hàng này gộp trước chúng: tối đa 6** — DT-5, nâng bộ công cụ 3.10, nhắc cọc của Hôm nay,
  NT-C2, DT-2, BH-3. Làn nào chấm xong trước lúc ấy mới phải ghim. Trung vị một lượt ghim lại là 36 phút (535 lượt trong
  sổ chạy của kho), nên tối đa khoảng 3 giờ 40 phút máy.
- **Thời gian của một hàng cỡ này:** BH-4 đi từ chữ ký phạm vi 07:16 tới lúc gộp 21:17 cùng ngày, 14 giờ, gồm cả giờ chờ
  lượt máy. BH-7 chỉ bắt đầu viết mã sau khi BH-5 gộp.

## Tệp dự kiến chạm

`src/components/candidate/data-region.tsx`, `src/components/candidate/display-menu.tsx`,
`src/modules/contacts/ui/contacts-grid.tsx`, `src/modules/sharing/ui/sent-grid.tsx`,
`src/modules/company-config/ui/layer-screen.tsx`, `src/app/(app)/sent/page.tsx`, `src/components/candidate/region-header.tsx` và chữ «Cột» ở `grid-copy.ts` (bỏ hai cửa của
kiểu cũ), `src/modules/listings/ui/inventory-grid.tsx` và `src/app/(app)/inventory/page.tsx` («Thêm căn» khi toàn màn hình),
`design/screens.yaml` (nút chung «Cột» → «Hiển thị»), `wiki/decisions/0024-…` (ghi chú đã thay), `design/behaviors.md`,
`docs/van-hanh/dua-ban-len.md`, `docs/plan/lo-trinh.json`, các bài ở bảng trên, và ba bài mới
`tests/luoi-mot-kieu.test.tsx`, `tests/e2e/luoi-mot-kieu.spec.ts`, `tests/e2e-db/luoi-mot-kieu.spec.ts`.

## Mã nháp trên nhánh

Ba commit `afe48540`, `1bb9c11d`, `a008e098` là bản nháp để chụp ảnh trước và sau cho Cổng Phạm vi, chưa chạy bộ bài thử; bài cũ
còn bấm nút «Cột» sẽ đỏ trên chúng. Mã thật viết lại từ kế hoạch sau khi BH-5 gộp.
