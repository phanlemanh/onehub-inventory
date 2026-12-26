# Trích nhật ký chủ kho thử Nạp tệp, 21/12/2026

Trích từ nhật ký phiên chạy thử (bản main 847db93a, chạy trên máy với cơ sở dữ liệu tạm). Phiên ghi nhật ký trong lúc chủ kho
tự đi năm bước Nạp tệp. Bản trích giữ nguyên ba mục: «Tổng hợp», «Phê bình thiết kế» và «Lời chốt». Phần dòng thời gian
từng lần bấm không chép, vì nó nêu tên tệp thật của sàn. Tệp thật của sàn chỉ được nhắc bằng số dòng và số cột; các phép đo
của mục «Phê bình thiết kế» dùng tệp mẫu giả `tests/fixtures/nhap-excel/ghep-cot/dang-that.xlsx`.

Sau mục «Lời chốt», chủ kho gõ tại cùng phiên, nguyên văn: «Yêu cầu GS cắt lượt và đồng bộ cùng với Mac Studio».

---

## Tổng hợp — Phân tích → Đánh giá → Hoàn thiện → Đề xuất (10:10)

### Phân tích — sáu nhóm phát hiện

A. Nạp tệp chưa có khung theo loại hình (gốc lớn nhất). Dãy rơi vào trường riêng (quyết định tạm 11/12 và 16/12 hết điều
   kiện khi NT-G giao, không hàng nào gỡ; rào chặn AI đề xuất Toà vẫn đứng; từ điển tên cột thiếu «dãy»). Không có chỗ nhận
   loại thấp tầng, vị trí lô, đất, lô, đường, số mặt thoáng, giá gốc hợp đồng. Chưa có bối cảnh dự án / loại hình (NT-D).
   Câu hỏi đặt ở tầng chuẩn (Nhà phố) thay vì tầng môi giới (Liền kề). Chủ kho chốt hướng 10:00.
B. Thông tin nằm trong chữ tự do và AI không được đọc: Ghi chú chứa pháp lý, tài chính; luật gửi che cả ô chữ thành
   «[chữ]». Một bảng thứ hai đặt cạnh bảng chính thành 8 trường riêng «Cột 21…28».
C. Bước 3 quá tải: 89 câu, 111 nút, ~10 màn hình; 49 câu cho 68 ô của một trường riêng; câu một ô ngang câu nghìn ô; câu không
   trả lời được (>8, gần 8, K NHỚ). Chủ kho ở bước 3 bảy phút, không trả lời câu nào, bỏ qua cả bước.
D. Chữ trên màn nói sai điều máy làm: «#VALUE!» bày trần ở bước 1; «Giữ nguyên» trên ô số điện thoại chủ nhà (thật ra
   bị bỏ); «gõ cách viết đúng» mà không có ô gõ; ô thả tệp không trông như nút tải lên.
E. Màn Xong dắt người tới chỗ gỡ: nút duy nhất là Hoàn tác, đúng chỗ của Tiếp / Áp; không lối sang Bảng hàng; ngoài màn
   này không chỗ nào hoàn tác được. Chủ kho bấm để xem nút là gì, sau 14 giây; nút làm ngay, gỡ 1.510 căn.
F. Nhỏ: Đầu chủ báo thiếu chỉ sau khi bấm Áp; quay lại bước 2 thì gọi AI lại (6–10 s mỗi lần); tên trường riêng thô
   («mã dãy», «Cột 19»).

### Đánh giá

| Nhóm | Loại | Tác động | Ai quyết |
|---|---|---|---|
| A | lỗ hổng lộ trình + quyết định tạm mồ côi | rất lớn: sàn thấp tầng không dùng được dữ liệu nạp ở bộ lọc, cột trái | hướng đã chốt 10:00; cắt hàng là việc của máy |
| B | thiết kế nên đổi (luật gửi) | lớn: chỗ AI mạnh nhất đang bị khoá | chủ kho (dữ liệu cá nhân) |
| C | màn lệch nhu cầu; phần lớn hết khi A, B xong | lớn: người bỏ qua cả bước | máy, sau A |
| D | màn lệch điều máy làm | vừa: người đoán sai nguyên nhân | máy |
| E | lệch nhận thức, nguy hiểm | lớn: một bấm gỡ cả lần nạp | chủ kho chốt luật hành động chính |
| F | lỗi nhỏ | nhỏ | máy |

Dữ liệu cá nhân: đã soát, số và tên chủ nhà không ghi lên căn, không vào bản ghi lần nạp. Không có phát hiện chặn.

### Hoàn thiện — đã kiểm và còn hở

- Đã kiểm bằng mã và cơ sở dữ liệu: đích của cột chủ nhà, hoàn tác gỡ đủ 1.510 căn và căn chờ khớp, nút duy nhất ở màn
  Xong, rào chặn Toà, hai quyết định tạm, NT-G đã giao.
- Đã sửa: số lần gọi AI với tệp của chủ kho là hai, không phải ba.
- Ước, chưa đo: bước 3 xuống ~10 câu khi có A và các luật hỏi theo cột.
- Hở trong nhật ký: thao tác thả tệp trước 09:05 và ba lần bấm 09:10–09:17 không có nội dung.

### Đề xuất

1. Màn Xong (E, kèm chữ ở D): «Hoàn tất» là hành động chính, dẫn vào Bảng hàng lọc theo lần nạp vừa xong; Hoàn tác thành
   việc phụ, hỏi lại kèm số căn sẽ gỡ, và có thêm ở dòng của lần nạp trong «Lần nạp tệp gần đây». Hàng nhỏ, làm ngay.
2. «Nạp tệp theo bộ trường của loại hình» (A): gộp NT-D, gỡ quyết định tạm của dãy và rào chặn Toà, nhận loại thấp tầng
   bằng chữ môi giới, vị trí lô, đất, lô, đường, giá gốc hợp đồng; nối DT-7. Cắt lại lộ trình bằng scope-slice.
3. Bước 3 gọn (C): hỏi theo cột, xếp theo số ô, «giữ chữ gốc cho cả nhóm», ô gõ thật — làm sau 2.
4. AI đọc chữ tự do (B): đổi luật gửi từ che cả ô sang che từng mẩu (tên, số, địa chỉ) — câu hỏi riêng cho chủ kho ở Cổng
   Phạm vi của NT-J / NT-C3.
5. Việc nhỏ (D, F): giải thích ô lỗi ngay bước 1, chữ đúng cho cột bỏ, Đầu chủ chọn trước Áp, không gọi AI lại, tên
   trường riêng chuẩn hoá chữ hoa.

### Rà lại trước khi chủ kho chốt (10:20)

Sửa số và lời:
- Bước 3 có 89 câu (nút «Tiếp (89)»), không phải 111: 111 là số nút. Tỉ lệ câu của «Giá gốc (HDMB)» là 59% (49/83), không
  phải 80%. Ước sau khi sửa: ~89 xuống ~10.
- Chủ kho không bấm nhầm Hoàn tác: ông bấm để xem nút là gì. Lý lẽ «tay đi theo thói quen» là giả thuyết cho người dùng
  khác, không phải điều đã thấy.
- Số lần gọi AI với tệp của chủ kho: 2 — đã kiểm bằng bộ đếm của sàn (import_ai_call_days: 3 lần hôm nay, 1 lần là máy thử
  tệp mẫu).

Phát hiện mới khi rà:
- Đánh giá «không có phát hiện chặn» chưa đúng. Số điện thoại nằm trong ô chữ (Ghi chú, «Cột 20» của tệp thật) vào tin như
  chữ thường — trên màn không có dấu «cần người» nào cho chúng. Bộ dò số điện thoại trong ô (AC-5 của NT-C) đã tách khỏi
  NT-C ngày 18/12 thành hàng `nap-tep-so-dien-thoai-trong-o` (_acceptance/nap-tep-doc-dung-gia-tri/tach-bo-do.md), nhưng
  hàng ấy không có trong docs/plan/lo-trinh.json — quyết định tạm mồ côi thứ hai, lần này về dữ liệu cá nhân. Gửi AI vẫn an
  toàn: đã chạy luật che với số giả, số 9 chữ số mất số 0 đầu bị che thành [STK], số có 0 đầu thành [SĐT].
- Màn Xong lệch luật có sẵn của kho, không chỉ lệch nhận thức: design/behaviors.md — «Việc xoá luôn qua hộp xác nhận ngắn
  (X1)» và «đảo được thì làm ngay và cho hoàn tác; không đảo được thì xác nhận». Hoàn tác một lần nạp gỡ 1.510 căn và không
  đảo lại được, nên theo luật kho phải hỏi lại. Việc có nút Hoàn tác sau khi nạp thì đúng luật (kết quả thao tác đảo được thì
  có hoàn tác); sai ở chỗ nó là nút duy nhất, đứng chỗ hành động chính, và không hỏi.
- «Bảng hàng lọc theo lần nạp vừa xong» chưa có: Bảng hàng không có bộ lọc theo lần nạp (tin có import_run_id nhưng màn
  không lọc theo đó). Đề xuất 1 phải tính phần này, hoặc chỉ mở Bảng hàng.
- Đã kiểm đúng: rào chặn đề xuất Toà cho cột «dãy» (isHouseRowHeader, src/modules/imports/suggest.ts:97–113); tin có cột
  import_run_id; hoàn tác chỉ có ở màn Xong và ở hộp dán vào Bảng hàng.

Đề xuất sau khi rà:
1. Màn Xong: «Hoàn tất» mở Bảng hàng (lọc theo lần nạp là phần thêm, nằm trong cùng hàng); «Hoàn tác lần nạp tệp» thành
   việc phụ, qua hộp xác nhận X1 nói số căn sẽ gỡ; thêm hoàn tác ở dòng của lần nạp trong «Lần nạp tệp gần đây». Phần hỏi
   lại là theo luật kho, không cần chủ kho quyết; chỉ chỗ đặt hành động chính là của chủ kho (decision:primary-action).
2. Đưa lại hàng `nap-tep-so-dien-thoai-trong-o` vào lộ trình, đứng trước các hàng AI đọc chữ tự do — vì đề xuất 4 mở ô chữ
   cho AI, mà chính ô chữ đang mang số điện thoại vào tin.
3–6. Như cũ: Nạp tệp theo bộ trường của loại hình; Bước 3 gọn; AI đọc chữ tự do (câu dữ liệu cá nhân của chủ kho); việc nhỏ.

## Phê bình thiết kế năm bước (design-critique, ~10:30)

Máy đi lại năm bước bằng tệp mẫu tests/fixtures/nhap-excel/ghep-cot/dang-that.xlsx (1.515 dòng, dữ liệu giả) trong thẻ
riêng, chụp và đo từng màn, áp rồi hoàn tác trên cơ sở dữ liệu tạm (còn đúng 90 tin mẫu). Ảnh: phe-binh-buoc-2-ghep-cot.jpg,
phe-binh-buoc-3-gia-tri.jpg, phe-binh-buoc-5-xong.jpg cùng thư mục.

Đo được:
- Màn Xong cao 30.977 điểm ảnh ≈ 29 màn hình: danh sách «Vừa học cho lần sau» có 1.527 mục, gần hết là «Căn chờ khớp:
  <mã>». Nút duy nhất «Hoàn tác lần nạp tệp» ở cuối (y = 30.910), kiểu viền, không có nút chính nào. Màn không dính chân.
- Bước 2: tệp mẫu tạo 3 nhãn riêng của sàn («Mã căn», «Giá bán», «Tình trạng căn») qua ô «Gọi cột này là … trên bảng»
  tích sẵn, và 7 trường riêng mới; tệp thật của chủ kho: 18 trường riêng — trần là 20 cho cả sàn (ADR-0018). Cả hai tác
  dụng lâu dài nằm trong ô dày chữ hay nhóm gập.
- Số trên nút: bước 2 ghi «Còn 1 câu» mà nút «Tiếp (8)»; trả lời xong thành «Không còn câu nào» và «Tiếp (12)».
- Bước 3: không tiêu đề, không số đếm; thẻ câu xếp xen kẽ hai cột; trả lời một câu thì thẻ biến mất và thẻ dưới trượt lên
  đúng chỗ con trỏ (đã thấy: sau «Nhà phố» cho «LK», chỗ ấy thành nút «Chưa đủ để rao» của câu «T»).
- Bước 4: bốn số đếm theo ô (Giữ nguyên 19.191 · Máy sửa 5.618 · Cần người 3.976 · Chặn 0), vẫn Áp được khi «Cần người»
  gần 4.000; cột theo tên của tệp, cuộn ngang; nút «Áp 1515 dòng · 4545 ô giữ chữ gốc».
- Tiếp cận: mọi chữ đo được tương phản ≥ 4,5:1 (tính trên nền đã trộn); không điều khiển nào thấp dưới 24 px; chữ 12–14 px.
  Chưa đo bàn phím và trình đọc màn.

Đối chiếu luật kho: design/patterns/luong-nhieu-buoc.md (chân bước «Quay lại» «Tiếp», chưa nói bước cuối);
design/behaviors.md (X1 xoá qua hộp xác nhận; kết quả thao tác báo bằng toast, đảo được thì có hoàn tác — đường dán vào
Bảng hàng làm đúng như vậy, đường Nạp tệp thì không: cùng một việc, hai cách).

Đề xuất cuối — gói bảy việc, xếp theo tác động:
1. Màn Xong: tóm tắt theo điều người quan tâm (đã thêm N căn, M căn chờ khớp, K trường riêng mới, nhãn đã đổi), danh sách
   chi tiết gập; hành động chính «Mở Bảng hàng» (lọc lần nạp là phần thêm); «Hoàn tác lần nạp» phụ, qua hộp X1 nói số căn;
   thêm hoàn tác ở «Lần nạp tệp gần đây».
2. Bước 2 lộ tác dụng lâu dài: khối «Sàn sẽ thay đổi» luôn mở — trường riêng mới (x/20), nhãn sẽ đổi; ô đổi nhãn không tích
   sẵn.
3. Bước 3: tiêu đề và số đếm; gom theo cột, xếp theo số ô; câu đã trả lời ở lại dạng thu gọn, đổi được; «giữ chữ gốc cho cả
   cột»; một câu cho cả cột về số «x.xxx»; ô gõ thật; chữ môi giới (Liền kề…) khi có bộ trường theo loại hình.
4. Bước 4: đếm theo căn (sẽ thêm, thành căn chờ khớp, ô cần xem); Đầu chủ đánh dấu bắt buộc, chặn trước khi Áp; cột theo
   tên sản phẩm; cột bỏ ghi «Không nhập».
5. Bước 1: ô thả có biểu tượng và nút «Chọn tệp»; chọn xong thì thu thành dòng tên tệp + «Đổi tệp»; xem nhanh dạng bảng;
   giải thích ô lỗi và tiêu đề hỏng tại chỗ.
6. Số trên nút «Tiếp»: bỏ, hoặc ghi rõ «Tiếp · 12 câu ở bước sau».
7. Gốc dữ liệu (từ phần tổng hợp): bộ trường theo loại hình; hàng số điện thoại trong ô; AI đọc chữ tự do (câu dữ liệu cá
   nhân của chủ kho).

## Lời chốt

10:40 — Máy hỏi: «Chốt gói bảy đề xuất cuối để đưa vào lộ trình?» (gói ở mục «Phê bình thiết kế», việc 1 khuyên «Mở Bảng
hàng» là hành động chính của màn Xong, Hoàn tác là việc phụ qua hộp X1). Chủ kho trả lời, nguyên văn: «Chốt cả gói».
