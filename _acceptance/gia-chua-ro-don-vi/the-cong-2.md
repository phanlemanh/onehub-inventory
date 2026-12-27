# Đọc trước khi ký: `gia-chua-ro-don-vi`

> **NHÁP, CHƯA TRÌNH.** Sau bản này đã tìm ra một ca giá sai ở lại (`evidence/gia-xa-hoi-thua.md`). Câu «không thấy ca nào» và lời khuyên lối (a) dưới đây không còn đúng. Viết lại sau khi giám sát quyết vòng ba.

Vòng chấm hai, mã `ff6edbe53`, 27/12. Cả 14 phép đo đạt; bộ kiểm chung, bản dựng và bộ trình duyệt đều đạt. Có một câu cần bạn quyết, gồm hai chỗ chưa trọn. Ba mục ngoài hợp đồng thì máy đề nghị ghi thành giới hạn.

## Việc cần quyết: nhận hai chỗ dưới đây làm giới hạn, hay sửa ngay?

### Chỗ 1: câu hỏi thừa khi nạp tệp (AC-10, một câu cho cả cột, chưa đạt trọn)

**Gặp khi nào.** Cột giá có từ hai giá xa hẳn các giá khác, quá 5 lần. Ví dụ chọn «Triệu đồng», cột có năm giá `3000 ; 3100 ; 3200 ; 25000 ; 26000`.

**Người nạp thấy gì.** Trả lời riêng 25 tỷ và 26 tỷ xong, màn hiện thêm câu ««25000» là 25 triệu hay 25 tỷ?». Bấm nút nào cũng không đổi gì. Nếu cột còn giá khác chưa rõ đơn vị, các giá ấy có thể phải trả lời từng giá thay vì một lần.

**Giá có sai không.** Không thấy ca nào, qua 51.472 lượt trả lời thử, cả riêng trước rồi nút chung lẫn ngược lại. Giới hạn của phép thử: nó gọi thẳng luật tính giá, không đi qua màn; chỉ thử đủ cột «Giá» của giá chào không có ô ghi sẵn «tỷ», các cột khác lấy mẫu. Trong 53 bảng giá bán của bộ mẫu, không giá nào xa quá 5 lần.

### Chỗ 2: bấm «Lưu» hai lần ở hồ sơ căn (ngoài chữ của hợp đồng)

**Gặp khi nào.** Giá đổi quá 20% và người dùng bấm «Lưu» hai lần, cách nhau hơn 0,6 giây.

**Người dùng thấy gì.** Lần bấm thứ hai có thể rơi đúng nút «Đổi giá» và lưu giá vừa gõ, khi chưa kịp đọc câu hỏi. Dưới 0,6 giây thì đã có lớp chặn và bài đo.

**Mức chắc chắn.** Suy từ mã và ảnh màn, chưa bấm thử nhịp chậm. Cùng loại lỗi với hàng `cham-hai-lan-khong-doi-gia` bạn vừa ký; hàng ấy chữa hai bảng khác, chưa gồm hồ sơ căn. Trước hàng này, hồ sơ căn lưu luôn mà không hỏi.

### Hai lối

| Lối | Được gì | Mất gì |
| --- | --- | --- |
| **(a) Nhận cả hai làm giới hạn, chữa cùng một hàng sau 31/12.** Máy khuyên | Không phải chấm lại hàng này | Hai chỗ trên còn đó cho tới khi chữa |
| (b) Sửa cả hai ngay | Hết hai chỗ trên | Thêm vòng ba, là vòng cuối được phép. Lần trước, sửa rồi chấm lại mất 2 giờ 42 phút, trong đó lượt chấm 52 phút |

Ký tức là chọn (a). Muốn (b) thì trả lại và ghi «sửa ngay». Chi tiết chỗ 1: `evidence/gia-xa-hoi-thua.md`.

## Người dùng sẽ thấy khác

1. **Người nạp tệp bị hỏi nhiều hơn.** Trong bảng thử 13.320 ô, 1.185 ô trước đây máy tự ghi thì nay hỏi. Không ô nào đổi sang giá khác. Bảng do máy dựng, không phải tỷ lệ của tệp thật.
2. **Có người bị hỏi dù đã viết đúng.** Tệp bán ghi `8,000` nghĩa là 8 tỷ trước được ghi ngay, nay hỏi một câu cho cả cột. Chọn «Tỷ đồng» ở bước Chọn tệp thì máy nhớ cho cả dự án.
3. **Mặt trái của việc chọn đơn vị.** Dự án đã nhớ «Tỷ đồng» hay «Triệu đồng» thì tệp thuê ghi `8,000` dưới cột «Giá» bị ghi 8 tỷ mà không hỏi, như trước hàng này. Gặp thì để trống đơn vị, hoặc đặt tiêu đề «Giá thuê». Người nạp tự chọn «Tỷ đồng» cho tệp thì cột «Giá thuê» cũng ra 8 tỷ.
4. **Máy đang nhớ đơn vị mà người nạp để trống:** hỏi như lần đầu, như bạn chốt 27/12.
5. **Hồ sơ căn hỏi lại khi giá đổi quá 20%**, nên tốn thêm một lần bấm.
6. **Cột «Giá cọc»** dùng chung câu hỏi đơn vị này.

Chi tiết mục 1 tới 3: `evidence/hoi-them-khi-nao.md`.

## Giới hạn

1. **Phí môi giới ngoài khoảng cũng giữ cuộc gọi, chặt hơn chữ của AC-1** (không gửi giá chưa đọc được). Áp ở mọi kết quả, kể cả «không nghe máy».
2. Ở chế độ gọi, tự xoá trống ô giá chào thì ô «thực nhận» cũng trống, và cuộc gọi không đổi giá. Trước hàng này cũng vậy.
3. Dòng «Hiểu là: …» ở hồ sơ căn chưa đọc lên cho người dùng trình đọc màn hình.
4. Sau khi bấm nút chung, câu riêng của một giá có khi vẫn ghi «chưa đọc được», dù giá được ghi đúng.
5. Dự án nhớ Đồng: cột `12,000 ; 12,000 ; 4,650,000` bị hỏi cả ba ô. Cột cùng số viết bằng dấu chấm thì ô cuối được ghi 4,65 triệu, chỉ hai ô đầu bị hỏi.
6. Hàng giá phẩy nghìn đã lùi sau 31/12; hàng này không làm thay phần của hàng ấy.
7. **Cột viết lẫn cách mà chưa ai nói đơn vị:** `8,000 ; 9,000 ; 12.000` dưới cột «Giá» vẫn được ghi 8, 9 và 12 tỷ mà không hỏi, kể cả khi đó là tệp thuê. Trước hàng này cũng vậy; chỉ cột viết toàn dấu phẩy mới được hỏi.
8. Ba mục ngoài hợp đồng của vòng hai: từ điển nghiệp vụ chưa mô tả đơn vị của lần nạp trước; hai bài kiểm còn sót trường hợp. Người dùng chưa gặp lỗi nào từ ba mục này.

## Phép đo cần biết

- **E8 (so bố cục màn) đạt cả trên mã cũ.** Nó chỉ giữ cho bố cục không hỏng, không chứng minh việc mới.
- **`tests/e2e-db/khuon-tao-moi.spec.ts` chưa chạy** ở vòng này. Bài sẽ chạy ở CI trước khi gộp.
- **Đường tới vòng hai:** hai lượt chấm đầu đã dừng và chạy lại đủ. Vòng một tìm ra một lỗi ghi sai giá ở AC-6 (để trống đơn vị); đã sửa, vòng hai không còn thấy.
- **Trước vòng một,** hàng này tự gây ra bốn lỗi làm mất giá người dùng đã gõ ở chế độ gọi. Đã tìm ra và sửa, có bài kiểm giữ.
- **Bảy ca kiểm cũ nay bấm thêm «Đổi giá» sau «Lưu»,** vì hồ sơ căn hỏi khi giá đổi quá 20%: bốn ca «E6 · một Lưu», hai ca «AC-5 · the project changes in the record», và ca `khuon-tao-moi.spec.ts` ở trên. Không điều kiện nào bị bớt.
- **Số «15 trong 6.000 cột, 23 ô» ở Treo-10 đo ngày 26/12,** khi hàng này còn đứng trên hàng giá phẩy nghìn. Chưa đo lại trên bản chính, đừng dựa vào nó để quyết.
- **Hàng này đổi hai tệp của hồ sơ đã ký `gia-so-tran-dung-don-vi`.** Các phép phá phải tìm chữ mới cho khớp mã; thứ bị bẻ và câu đỏ giữ nguyên, riêng phép «số hai dấu nhân nghìn» nay bẻ cả hai lớp chặn. Bài kiểm thêm hai nhóm ô mới được hỏi và ghim lại hai số: 1.555 thành 1.569, 1.303 thành 1.326. Người soát đã đọc, không thấy nới. Hồ sơ ấy sẽ được đo và ghim lại trước khi gộp.

## Sau khi bạn ký

Máy chờ hàng `cham-hai-lan-khong-doi-gia` vào bản chính, ghép bản chính mới nhất, khai chỗ hỏi giá ở hồ sơ căn vào bài canh của hàng ấy, đo lại hồ sơ đã ký nói trên, đẩy lên và chờ CI xanh rồi mới gộp.
