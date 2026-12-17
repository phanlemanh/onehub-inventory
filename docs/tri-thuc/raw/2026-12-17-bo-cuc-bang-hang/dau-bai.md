# Đầu bài: bố cục lại Bảng hàng

Máy viết ngày 16/12/2026, lược lại ngày 17/12/2026 cho lượt cắt: giữ phần cần để cắt hàng và mở Cổng Phạm vi, bỏ phần vận
hành. Đây là phân tích và đề nghị của máy, không phải lời chốt; lời chủ kho ở `loi-chu-kho.md`. «Bản thử» là bản bấm được
dựng để xem, dữ liệu tự sinh, tên đường là bịa, chưa qua bộ kiểm nào; mã của nó không vào kho.

**Ba điều cần biết trước**

1. Bản thử không giữ được lời hứa của `thue-phi` ở ba trong bốn thẻ loại hình. Cách giữ: mục 3a.
2. «Chốt như bản thử» lúc 17:24 không phải chốt cả bản thử. Câu hỏi ngay trước là «Chốt mã căn trọn ở cột Căn, Đường là cột
   riêng?», nên lời ấy chỉ chắc cho hai điều đó. Phần chủ kho chưa nói tới ở mục 1b.
3. Tệp thật đầu tiên của sàn không có cột tên đường, xét theo tệp mẫu dựng đúng hình dạng của nó
   (`tests/fixtures/nhap-excel/tao.mjs`, `GHEP_HEADERS`): tệp có «Khu», «mã dãy», «Mã căn».

---

## 1. Điều chủ kho đã nói

### 1a. Đã chốt, có lời

| Giờ 16/12 | Nghĩa là |
| --- | --- |
| 15:59 | Cột trái giữ ba tầng dự án, phân khu, toà; gập được; dòng theo kiểu khối `c-sidebar-2` của ReUI; không có ô tìm trong cột |
| 17:02 | Sáu trạng thái vào một nút; có đường kẻ trên đầu bảng |
| 17:24 | Cột Căn hiện trọn mã (ví dụ LK05-12); Đường là cột riêng. Chủ kho nêu thêm ý kéo giãn cột, dạng câu hỏi |
| 17:34 | Vạch «|» ở mép cột trái: bấm thì gập, kéo thì đổi bề rộng |
| 18:05 | Cột trái của Liên hệ không ghi số; Bảng hàng vốn đã theo luật ấy (C-3 của `design/ia.md`) |
| 21:52 | Kiểu cột trái cho cả ứng dụng: tên nhóm in hoa cỡ 12 px; mỗi mục cấp một có biểu tượng, bốn loại liên hệ có chấm màu; mọi mục cấp một thẳng một lề, không vạch dọc. Kèm ngoại lệ với hai luật «Viết hoa» và `shadcn/no-restyle`, chỉ cho tên nhóm ở cột trái |

Việc kèm theo kiểu cột trái: sửa lời `design/ia.md` C-2 (cột trái là cách chia chính của màn, không chỉ là chỗ), quyết định
`second-column-only-places`, dòng «Viết hoa» của `design/language.md`; ghi một dòng vào `design/decisions.yaml`. Không sửa chữ
trong `ontology/labels.yaml`. Luật `shadcn/no-restyle` không cho đổi kiểu chữ ngay trên `SidebarGroupLabel`, nên chữ in hoa
nằm ở một thẻ bọc bên trong. Cỡ 11 px bị luật `no-arbitrary-text-size` chặn.

### 1b. Có trong bản thử nhưng chủ kho chưa nói tới

Không được ghi là «đã chốt». Đưa lên Cổng 1 bằng ảnh.

- Thẻ loại hình (Tất cả, Căn hộ, Nhà phố, Biệt thự) và bộ cột riêng của từng thẻ.
- Ở thẻ Nhà phố và Biệt thự, cột Đường đứng vào chỗ cột Toà; Toà ẩn sẵn.
- Đã chọn một dự án thì cột Dự án tự ẩn; đã chọn phân khu thì ẩn thêm cột Phân khu.
- Ô lọc cột Toà là danh sách tích chọn, có ô gõ bên trong.
- Nơi đang chọn ở cột trái không còn là một chip trong dải «Đang lọc».
- Chữ «Tất cả hàng» trên dải trạng thái đổi thành «Mọi trạng thái».
- Ô tìm ở thanh trên tìm thêm phân khu.
- Bảng lọc trên điện thoại mở đầu bằng nơi và loại hình.
- Chi tiết của kéo giãn cột: nhớ theo máy, không lưu vào Góc nhìn; hai cột đứng yên chỉ kéo tới 35% bề ngang lưới; bấm đúp thì về bề rộng tự tính.

## 2. Điều cần chủ kho quyết ở Cổng 1

Xếp theo mức ảnh hưởng. Hỏi 1 và 2 chỉ chặn phần tên đường.

**Hỏi 1. Tên đường lấy từ đâu?** Danh mục dùng chung chưa có, tệp đầu tiên của sàn cũng không có.

| Lối | Được | Mất |
| --- | --- | --- |
| **A. Danh mục dùng chung giữ tên đường, sàn sửa được ở căn của mình (khuyên)** | Nhập một lần cho cả dự án, mọi sàn dùng. Đúng nếp «Danh mục có sẵn, sàn ghi đè» của các trường khác | Phải có người lấy tên đường từ mặt bằng dự án. Thêm trường vào danh mục và một migration |
| B. Chỉ sàn tự có: cột trong tệp nhập, hoặc gõ ở hồ sơ căn | Không chờ danh mục | Mỗi sàn gõ lại cùng một dữ kiện. Tệp hiện có không có cột này nên cột sẽ trống |
| C. Chưa làm cột Đường | Không tốn gì | Trái lời chốt 17:24 |

Cần chủ kho trả lời thêm: ai đưa được bảng «dãy hoặc căn → tên đường» của dự án đầu tiên? Một dãy có thể có hai mặt đường, nên phải hỏi luôn: tên đường ghi theo dãy hay theo từng căn. Khuyên ghi theo căn.

**Hỏi 2. Chưa có tên đường nào thì cột Đường có hiện không?** Khuyên không hiện. Cột chỉ vào bộ cột mặc định khi sàn đã có ít nhất một căn mang tên đường. Không xét theo các dòng đang lọc, vì cột sẽ nhấp nháy khi gõ lọc. Trong lúc ấy thẻ Nhà phố, Biệt thự hiện cột Toà như NT-G.

**Hỏi 3. Cột nào nhường chỗ để Căn tới Về tay vẫn thấy ngay ở 1440?** Khuyên dời cột Loại hình và Loại thấp tầng ra sau Về tay, không ẩn cột nào. Số đo ở mục 3.

**Hỏi 4. Có làm thẻ loại hình và bộ cột theo loại không?** Chủ kho hỏi từ 15:24, đã thấy ở bản thử, chưa chốt. Phần này trùng với hàng 3i «Bảng hàng đủ cột» (Loại hình, Tầng, Hướng). Khuyên để 3i thêm cột, hàng này chia thẻ.

**Hỏi 5. Đầu cột của dãy thấp tầng giữ chữ «Toà» phải không?** Ngày 14/12 chủ kho nhận khuyến nghị giữ «Toà» cho mọi dự án (Hỏi-5 của NT-G). Tôi đã hỏi lại hai lần chiều 16/12; chủ kho trả lời bằng chuyện mã căn và đường, không trả lời thẳng. Khuyên giữ «Toà».

**Hỏi 6. Bề rộng cột đã kéo nhớ ở đâu?** Khuyên nhớ theo máy như bản thử. Lưu vào Góc nhìn thì phải đổi dữ liệu của Góc nhìn và lời hứa `luu-goc-nhin-cot-hai` AC-1.

Máy tự quyết được, chỉ cần một dòng trên thẻ: cách kéo bằng bàn phím, mức 35%, đường kẻ, lề.

## 3. Hồ sơ đã ký bị đổi lời

### 3a. `thue-phi` AC-6 (T3, đã ký): bản thử KHÔNG giữ được

Lời hứa: «ở khổ 1440, khi cột thứ hai của App Shell mở, cột Về tay nằm trong khung nhìn đầu cạnh Giá chào (không phải cuộn mới thấy)». Bài đo hiện có, `tests/e2e/screens/inventory-width.spec.ts`, đòi Căn tới Về tay hiện trọn cả khi cột trái mở lẫn gập.

Đo ngày 16/12 trên bản thử, khung 1440 × 900, cột trái mở 224 px, lưới rộng 1069 px, không chọn dự án, chưa kéo cột:

| Thẻ | Mép phải Về tay so với mép phải lưới | Kết quả |
| --- | --- | --- |
| Tất cả | quá 67 px | Hỏng, Về tay bị cắt |
| Căn hộ | còn dư 134 px | Đạt |
| Nhà phố | quá 28 px | Hỏng |
| Biệt thự | quá 10 px | Hỏng |

- Đã chọn một dự án: cả bốn thẻ đạt, dư ít nhất 110 px, vì cột Dự án tự ẩn.
- Cột trái gập: cả bốn thẻ đạt, dư ít nhất 149 px.
- Vai Đầu chủ và Quản trị sàn cho cùng số. Trang không cuộn ngang ở lượt nào.
- Ở 1920, ba thẻ đã đo (Tất cả, Căn hộ, Nhà phố) đều đạt.

**Vì sao NT-G đạt mà bản thử hỏng.** NT-G cũng thêm cột Phân khu và vẫn giữ lời hứa (mép Về tay 1245, mép khung 1399; số của NT-G). Bản thử còn chen thêm Loại hình (174 px) hoặc Loại thấp tầng (143 px) vào trước Về tay.

**Cách giữ lời hứa.** Dời hai cột ấy ra sau Về tay. Tính từ số đo, chưa dựng thử: Tất cả dư 107 px, Nhà phố dư 115 px, Biệt thự dư 133 px.

**Phải ghi vào tiêu chí mới:**
- Lời hứa tính ở bề rộng mặc định. Người dùng tự kéo cột rộng ra thì Về tay có thể ra ngoài.
- Đo đủ bốn thẻ × cột trái mở và gập, không chỉ thẻ «Tất cả».
- Tên dự án dài hơn bộ mẫu sẽ làm cột Dự án rộng thêm. Cần đo lại với tên thật dài nhất.
- Cột Căn hiện trọn mã làm nó rộng từ 80 lên 107 px khi có căn thấp tầng.

### 3b. NT-G, `thap-tang-danh-muc-bang-hang`

- **AC-5**, «gõ ở ô lọc cột Phân khu rồi ô lọc cột Toà»: bản thử đổi ô lọc Toà thành danh sách tích chọn và ẩn cột Toà ở hai thẻ thấp tầng. Cần sửa lời, hoặc giữ ô gõ của Toà. Phần cây ba cấp và cột Phân khu thì khớp.
- **Dòng sổ d-20261215T011944Z-43**, cột Căn hiện hai kiểu («01» và «LK01-03»): hàng này thay bằng trọn mã. Yêu cầu kèm theo: ô lọc Căn và ô tìm ở thanh trên nhận mã đầy đủ; gõ «0501» vẫn ra; đường dẫn và góc nhìn cũ lọc bằng số căn trần vẫn chạy.
- **Hệ quả của trọn mã:** thẻ điện thoại và đầu hồ sơ ghép mã với toà, nên sẽ đọc «LK01-01 · LK01». Phải quyết bỏ phần lặp.
- Tên trường: theo NT-G (`Listing.complexName`), không theo bản thử (`Complex.name`).

### 3b-1. Phát hiện của NT-G: gõ mã đầy đủ không ra căn (đầu vào bắt buộc của hàng BH-2)

Nguồn: NT-G đo 16/12 trên trang thật, ở nhánh của nó và ở nhánh chính. Phiên này không đo lại.

- **Lỗi:** gõ mã đầy đủ («LK01-01», «S1.01-0501») ở ô lọc Căn hay ô tìm ở thanh trên thì **không ra căn gắn thẳng vào danh mục**. Lọc Toà rồi gõ số căn thì ra. Có sẵn trên main, căn hộ cũng vậy, không do NT-G.
- **Vì sao:** căn gắn thẳng vào danh mục chỉ mang số căn («01», «0501»); căn vào bằng căn chờ khớp mang mã của sàn («LK01-03», «S1.01-0502»), và giữ nguyên sau khi tự khớp.
- **Một căn có thể hiện hai kiểu** sau khi nhập lại cùng mã: tin mới «03», tin cũ «LK01-03». NT-G đọc từ mã, chưa đo trên trang.
- **Nơi sửa:** chữ sinh ở `src/modules/listings/inventory-read.ts` (`readInventory`, `toListing`); ô tìm ở `src/modules/listings/ui/inventory-rows.ts` (`findByCode`, `searchSuggestions`); ô lọc ở `src/components/candidate/grid-view.ts` (`columnMatches`, dùng chung cho mọi lưới).

Hàng BH-2 đạt khi, với cả căn hộ và căn thấp tầng, cả căn danh mục và căn chờ khớp:

1. Cột Căn hiện trọn mã.
2. Gõ mã đầy đủ ở ô lọc Căn và ở ô tìm đều ra đúng căn.
3. Gõ số căn trần («0501») vẫn ra; đường dẫn và góc nhìn cũ lọc bằng số căn trần vẫn chạy.
4. Thẻ điện thoại và hồ sơ căn không lặp dãy («LK01-01 · LK01»).
5. Nhập lại cùng mã thì tin cũ và tin mới hiện một kiểu.

Còn phải xét: mã dài bị cắt ở cột hẹp; toà ghi tay trong tệp có thể khác tên toà của danh mục, khi đó ghép mã sẽ sai.

### 3c. Các hồ sơ khác, đều đã ký

| Hồ sơ | Tiêu chí | Đổi gì |
| --- | --- | --- |
| `cot-thu-hai-chi-noi-chon` (IA-3) | AC-1 | Cột liệt kê thẳng mọi toà, không cuộn ở 1440 × 900 → ba tầng gập được |
| | AC-2, AC-3, AC-4 | Dải «Tất cả hàng» và sáu trạng thái, không số → một nút, có số căn |
| | AC-5 | Chỗ của nút «Góc nhìn» |
| | AC-7 | Kéo ở mép → kéo được cả ở vạch «\|». Khoảng 192–320 px giữ nguyên |
| `bang-hang-theo-dia-ly` | AC-1 | Nhóm luôn bày hết → gập được |
| | AC-3, AC-4 | Chọn nơi thì điền ô lọc Dự án, Toà → nơi là phạm vi riêng (`place=`), không điền ô lọc |
| `chuan-hoa-he-design-3` | AC-1, AC-4, AC-7 | Chip của nơi và của trạng thái trong dải «Đang lọc»; «Xoá tất cả» giữ nơi, xoá trạng thái; địa chỉ trang |
| `bo-chip-cho-nha-dia-chi` | AC-1, AC-4 | Chip Dự án, Toà khi lọc bằng `place=` |
| `dang-nhap-giu-du-bo-loc` | AC-2 | Đường dẫn mang hai `place=` giữ đủ qua đăng nhập → bản thử chỉ giữ một nơi, và có thêm `type=` |
| `khung-luoi-va-ngan-chi-tiet-3` | AC-2 | Thứ tự nút: «Nhóm theo Toà», «Cột», góc nhìn, «Toàn màn hình» → loại hình, trạng thái, góc nhìn, «Hiển thị» |
| | AC-1 | Chiều cao vùng cuộn và khung: phải đo lại, vì thêm đường kẻ và đổi thanh công cụ |
| | AC-4 | Dòng hai của thẻ điện thoại «toà · dự án»: lặp khi hiện trọn mã |
| `khung-luoi-va-ngan-chi-tiet` | AC-3, AC-6 | Nút «Cột» thành «Hiển thị»; hàng công cụ điện thoại |
| `bang-hang-dung-tay-nhu-sheet` | AC-5, AC-6, AC-9 | «Nhóm theo Toà» và «Cột» vào trong «Hiển thị»; thứ tự Tab |
| `luoi-va-o-theo-kieu` | AC-2, AC-3 | «Màn không khai được bề rộng riêng» và công thức bề rộng → vẫn là mặc định, người dùng kéo đổi được |
| `bang-hang-ban-doc` | AC-2, AC-11 | Bộ cột, thứ tự và bề rộng cố định |
| `luu-goc-nhin-cot-hai` | AC-1, AC-3, AC-4 | Góc nhìn có giữ nơi và loại hình không; khi nào báo «đã đổi». Bề rộng cột không lưu |
| `bang-hang-the-dien-thoai` | AC-2, AC-4 | Tên nút «Cột»; ngăn Lọc đang mở đầu bằng «Sắp theo» |
| `bo-o-tim-cua-vung` | AC-1 | Không đổi nếu ô gõ trong danh sách tích chọn không mang vai «searchbox». Cần kiểm |
| `loi-vao-ho-so` | AC-5 | Gợi ý ô tìm thêm phân khu; nhận mã đầy đủ |
| `luoi-cao-het-man-dien-thoai` | AC-2, AC-3 | Lời còn đúng, phải đo lại ở 768 |

Ngoài hồ sơ: các mục của `design/behaviors.md` phải sửa là «Bề rộng cột», «Ẩn hiện cột», «Nhóm dòng», «Lối tắt trạng thái», «Theo địa lý», «Lọc từng cột», «Danh sách thẻ điện thoại».

Danh sách này dò bằng từ khoá rồi đọc tiêu chí, không phải lượt soát máy; khi mở hàng phải soát lại.

---

## 4. Cần nhớ khi làm thật

Cách cắt thành hàng nằm ở `docs/plan/lo-trinh.json`, đợt `bo-cuc-bang-hang`.

- Cột trái dùng chung cho mọi màn có cột thứ hai. Hàng sửa nó phải chạy lại các bài `cot-thu-hai-chi-noi-chon`,
  `khung-luoi-nut`, `app-shell`.
- Không dùng được chế độ kéo cột có sẵn của ReUI: nó đặt tên biến CSS theo mã cột, mã cột của kho có dấu chấm, nên mọi cột
  thành rộng bằng nhau mà không báo lỗi.
- Bản thử chỉ kéo cột của bảng được bằng chuột. Làm thật phải có lối bàn phím.
- Ở 768, phần phải của vùng bấm vạch «|» bị lưới che một chút (có từ trước bản thử).

---

## 5. Từ điển: đề nghị, chưa sửa gì

`ontology/labels.yaml` dòng 70–74: `Building` có `pref: Toà`, `alt: [Dãy]`.

1. **Giữ `alt: [Dãy]`.** «Dãy» chỉ nửa đầu của mã căn (LK05 trong LK05-12), cùng cấp với toà. Tệp mẫu theo tệp thật có cột tên «mã dãy», nên chữ này sàn đang dùng. Câu của chủ kho lúc 17:07 là về tên đường, không phải về cấp này.
2. **Không thêm «Đường» làm tên khác của Toà.** Tên đường là dữ kiện khác.
3. **Thêm khái niệm mới `StreetName`, `pref: Đường`.** RESO có sẵn tên này và đúng nghĩa, nên không phải khái niệm riêng của ta. Phải vào `ontology/` và từ điển trong cùng thay đổi, và nêu rõ ở mô tả PR. Khái niệm vào hàng DT-4 của đợt `dung-thu-1512`.
4. **Để riêng:** nếu sau này có bề rộng mặt đường thì đầu cột ghi «Đường rộng», không ghi «Đường».
5. **Ngoài đợt này:** chưa có trường diện tích đất; diện tích của căn thấp tầng đang ghi chung trường với căn hộ. Phần này ở đợt `dung-thu-1512`.
