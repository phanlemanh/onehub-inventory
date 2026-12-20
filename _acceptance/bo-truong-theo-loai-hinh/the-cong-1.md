# Thẻ Cổng Phạm vi (nháp) — Bộ trường theo loại hình (hàng DT-7)

> Bản nháp soạn trước cho chủ kho. Chưa trình, chưa duyệt. Mọi ô trả lời để trống: chỉ anh điền.

## Việc này cho người dùng thấy gì khác

Đầu chủ thêm một căn hay mở hồ sơ một căn và chỉ thấy các trường hợp với loại hình của căn ấy. Căn hộ thấy tầng, phòng
ngủ, hướng. Nhà phố và biệt thự thấy số tầng, hoàn thiện, vị trí lô, loại thấp tầng. Hôm nay mọi căn dùng chung một bộ
trường, nên nhà phố cũng có ô «Tầng» và không thấy số tầng của cả ngôi nhà.

| Loại hình | Hôm nay ở hồ sơ căn | Sau hàng này (theo đề xuất hiện nay của hàng DT-4, xem Hỏi-7) |
| --- | --- | --- |
| Căn hộ | loại căn, phòng ngủ, diện tích, tầng, hướng, toà, dự án, loại hình | như hôm nay, thêm trục |
| Nhà phố, biệt thự | như căn hộ, kể cả «Tầng» | bỏ «Tầng»; thêm số tầng, hoàn thiện, vị trí lô, loại thấp tầng; trường đất và đường chỉ đọc |
| Đất | như căn hộ | vị trí lô, trường đất và đường chỉ đọc |
| Chưa rõ loại hình | như căn hộ | theo Hỏi-3 |

## Sẽ làm

- AC-1 (một bộ trường cho hai màn): màn Thêm căn và hồ sơ căn đọc cùng một bộ trường của loại hình, khai một lần.
- AC-2 (tách căn hộ và thấp tầng): căn hộ không hiện trường của thấp tầng; nhà phố, biệt thự không hiện trường của căn hộ.
- AC-3 (máy điền loại hình): biết dự án hay dãy thì máy điền sẵn loại hình, nói rõ máy lấy từ đâu.
- AC-4 (người đổi được): người chọn loại hình khác; bộ trường đổi ngay; lưu xong là giá trị của sàn.
- AC-5 (không mất giá trị): đổi loại hình qua lại không xoá giá trị đã nhập.
- AC-6 (chưa rõ loại hình): căn chưa rõ loại hình vẫn thêm được, hồ sơ vẫn mở được, chọn loại hình ngay ở đó.
- AC-7 (mức đủ theo loại): «Mức đủ thông tin» đếm theo bộ trường của loại hình.
- AC-8 (không đổi chỗ khác): Bảng hàng, dòng thêm căn cuối bảng, dán từ Sheet, nạp tệp, chép cho khách làm như cũ.

## Sẽ KHÔNG làm

- Trường đất và đường của căn thấp tầng (diện tích đất, mặt tiền, loại đường…): hàng DT-8.
- Khai bộ trường của từng loại hình và tên hiển thị: hàng DT-4 (hàng khai khái niệm), anh trả lời ở cổng của hàng ấy.
- Cột Loại hình, Tầng, Hướng trên Bảng hàng: hàng 3i.
- Sàn sửa riêng số tầng, hoàn thiện, vị trí lô, loại thấp tầng của căn: cần chỗ lưu mới, của hàng NT-D.
- Ô tìm «Căn», chọn dự án, tạo căn theo dự án → dãy → căn: hàng DT-6 và DT-5.

## Hình

Ảnh màn thật của hồ sơ căn hộ, hồ sơ nhà phố và bản nháp «Thêm căn» với căn chưa rõ loại hình sẽ gắn ở đây khi có bản
bấm được (sau khi hàng DT-4 vào nhánh chính).

## Câu hỏi cho anh

### Hỏi-1 — «Mức đủ thông tin» đếm những gì theo loại hình?

Hôm nay mức đủ đếm năm phần của lần chào, chung cho mọi căn: giá, nội thất, pháp lý, tài chính, hiện trạng.

- Máy khuyên (a): giữ năm phần ấy cho mọi loại, cộng các trường của căn mà bộ của loại hình đánh dấu là cần. Vì sao:
  đúng câu «mức đủ tính theo bộ trường của loại».
- Cách khác (b): giữ năm phần, chỉ bỏ phần không hợp với loại hình (ví dụ đất không có nội thất).
- Giá của (a): số đếm của mọi căn đang có đổi (ví dụ 5/5 thành 5/8). Bài kiểm cũ của hồ sơ căn đếm «/5» phải đổi đáp án.
  Nghĩa của «Mức đủ thông tin» trong từ điển cũng đổi; chính hàng này ghi luật mới vào mô hình dữ liệu (hạng T3, thêm một cổng duyệt kế hoạch).
- Giá của (b): ít đổi hơn, nhưng mức đủ của nhà phố vẫn không nói thiếu số tầng hay diện tích.

Trả lời: Hỏi-1 ___

### Hỏi-2 — Lúc «Lưu căn», trường đang bị ẩn vì đổi loại hình thì sao?

Ví dụ: gõ «Tầng 12» khi đang là căn hộ, rồi đổi sang nhà phố. Ô Tầng bị ẩn.

- Máy khuyên (a): khi đổi qua lại thì giữ giá trị và hiện lại khi đổi về; khi lưu thì chỉ lưu trường của loại đang
  chọn. Vì sao: căn lưu ra đúng với cái người đang nhìn; nhà phố không mang «Tầng 12» lên Bảng hàng.
- Cách khác (b): lưu mọi giá trị đã gõ, kể cả trường đang ẩn.
- Giá của (a): giá trị gõ dưới loại cũ rồi đổi loại thì không được lưu. Ở hồ sơ căn đã lưu thì không mất gì: giá trị cũ
  giữ nguyên, chỉ ẩn đi.
- Giá của (b): căn có thể mang giá trị không hợp loại; cột Tầng của hàng 3i sau này sẽ hiện nó.

Trả lời: Hỏi-2 ___

### Hỏi-3 — Căn chưa rõ loại hình hiện những trường nào?

- Máy khuyên (a): chỉ phần chung của mọi loại (diện tích, hướng, toà hay dãy, dự án) và ô Loại hình trống; mức đủ nêu
  «Loại hình» là phần thiếu đầu tiên. Vì sao: không đoán sai bộ trường; nhắc người chọn loại hình.
- Cách khác (b): hiện như căn hộ hôm nay.
- Giá của (a): căn chưa rõ loại hình đang có (từ tệp cũ) sẽ mất các dòng tầng, phòng ngủ trên hồ sơ tới khi có loại hình.
- Giá của (b): nhà phố chưa rõ loại hình vẫn hiện ô «Tầng» như hôm nay.

Trả lời: Hỏi-3 ___

### Hỏi-4 — Máy điền loại hình theo luật nào, và nói nguồn bằng chữ gì?

- Máy khuyên (a): điền khi mọi căn của dãy trong danh mục cùng một loại hình; dãy chưa rõ thì xét cả dự án, cùng điều
  kiện; không thì để trống. Dòng nguồn ghi «Theo danh mục» (chữ đã có). Vì sao: không bao giờ điền sai khi dãy có hai
  loại; không cần chữ mới.
- Cách khác (b): lấy loại hình nhiều căn nhất của dãy hay dự án; nguồn ghi «Máy bổ sung» (chữ đã có, nhưng đang dành cho
  giá trị máy lưu lại, việc của hàng NT-D).
- Giá của (a): dự án lẫn căn hộ và nhà phố, dãy chưa rõ, thì không điền.
- Giá của (b): có lúc điền sai mà người không để ý.

Trả lời: Hỏi-4 ___

### Hỏi-5 — Màn Thêm căn nhập được những trường nào?

Hôm nay màn Thêm căn chỉ nhập mã căn, giá và người giữ; các trường của căn chỉ đọc từ danh mục.

- Máy khuyên (a): nhập được Loại hình và các trường của loại mà lần chào lưu được hôm nay (diện tích, tầng, phòng ngủ,
  hướng); bốn trường thấp tầng chỉ đọc từ danh mục tới khi hàng NT-D có chỗ lưu. Vì sao: căn tạo tay có ngay loại hình
  và diện tích; không cần đổi cơ sở dữ liệu nên hàng giữ hạng chuẩn.
- Cách khác (b): màn Thêm căn chỉ nhập Loại hình; các trường khác sửa ở hồ sơ sau khi lưu.
- Giá của (a): cửa thêm căn nhận thêm giá trị; bài chấm thêm ca. Bốn trường thấp tầng chưa sửa được ở hàng này.
- Giá của (b): người phải lưu rồi mở hồ sơ để nhập diện tích của căn tạo tay.

Trả lời: Hỏi-5 ___

### Hỏi-6 — Căn thấp tầng gọi chỗ đứng của nó là «Dãy» hay «Toà»?

- Máy khuyên (a): «Dãy» cho nhà phố và biệt thự, «Toà» cho căn hộ, trên cả hai màn. Vì sao: «Dãy» đã là chữ thay thế
  của khái niệm Toà trong bảng nhãn; người làm thấp tầng nói «dãy».
- Cách khác (b): giữ «Toà» cho mọi căn như hôm nay.
- Giá của (a): một nhãn đổi theo loại hình; bài kiểm chữ của hồ sơ thêm ca.
- Giá của (b): nhà phố vẫn ghi «Toà».

Trả lời: Hỏi-6 ___

### Hỏi-7 — Duyệt hàng này trên bộ trường hàng DT-4 đang đề xuất, trước khi DT-4 chốt?

Ngày 10/12 anh đã chọn «bộ trường chung» cho đợt ra mắt: mọi loại hình dùng chung một bộ trường, ô không áp dụng để
trống, bộ trường riêng theo loại hình là việc sau ra mắt (sổ của hồ sơ `nap-tep-khai-niem-moi`, dòng
`d-20261210T084343Z-36`). Lộ trình 18/12 đưa hàng này vào mốc 21/12, tức là đổi lại quyết định ấy. Duyệt hàng này là xác
nhận đổi lại; giữ quyết định 10/12 là lối (c) dưới đây.

Bộ trường của từng loại hình là câu hỏi của hàng DT-4 (Hỏi-2 của DT-4); anh trả lời nó ở thẻ của DT-4, không ở đây.
Hàng này dựng trên đề xuất hiện nay của DT-4:

- mọi loại: toà, mã căn, loại hình, diện tích, hướng;
- căn hộ thêm tầng, trục, phòng ngủ;
- nhà phố, biệt thự thêm số tầng, hoàn thiện, vị trí lô, loại thấp tầng, phòng ngủ, cùng các trường đất và đường;
- đất thêm vị trí lô và các trường đất và đường;
- căn chưa rõ loại hình chỉ có phần chung.

Các trường đất và đường (diện tích đất, mặt tiền, loại đường, số nhà…) ở hàng này chỉ đọc từ danh mục và chỉ hiện khi danh
mục có giá trị; sửa chúng là việc của hàng DT-8.

- Máy khuyên (a): duyệt hàng này trên giả định ấy. DT-4 chốt khác chỉ ở danh sách trường của một loại thì hàng này theo bộ
  đã chốt, máy báo anh một dòng, không trình lại. DT-4 chốt khác cách khai (không có một bộ trường chung cho hai màn, hay
  căn chưa rõ loại hình không có bộ riêng) thì máy trình lại thẻ này. Vì sao: Cổng Phạm vi của hai hàng họp song song,
  hàng này không lùi theo DT-4 trước mốc 21/12.
- Cách khác (b): chờ DT-4 qua Cổng Phạm vi rồi mới trình thẻ này.
- Cách khác (c): giữ bộ trường chung như quyết 10/12; hàng này không làm trong mốc 21/12, và Hỏi-2 của DT-4 chọn cùng
  lối ấy.
- Giá của (a): DT-4 đổi cách khai thì anh duyệt thẻ này hai lần.
- Giá của (b): thẻ này lùi tới sau khi anh duyệt DT-4; hàng này vẫn chỉ viết mã được khi DT-4 vào nhánh chính.
- Giá của (c): nhà phố vẫn hiện ô «Tầng» và không thấy số tầng, hoàn thiện, vị trí lô khi ra mắt (issue #327 mục 2, 3).

Trả lời: Hỏi-7 ___

## Điều anh nên biết trước

- Hàng này đổi lại quyết định «bộ trường chung» anh chọn 10/12 cho đợt ra mắt (Hỏi-7).
- Việc này hạng T3: nó đổi nghĩa «Mức đủ thông tin» và thêm luật máy đoán loại hình vào mô hình dữ liệu, nên có thêm một cổng duyệt kế hoạch trước khi viết mã. Bộ trường của từng loại hình lấy nguyên từ hàng DT-4, không khai lại.

- Hàng này chờ hàng DT-4 (khai bộ trường của từng loại hình) vào nhánh chính trước khi viết mã. DT-4 đang soạn thẻ Cổng Phạm vi ở dãy U (18/12), chưa duyệt.
- Hàng này sửa cùng màn Thêm căn với hàng DT-6, nên hai hàng chạy lần lượt.
