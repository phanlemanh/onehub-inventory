# Review findings: bang-hang-du-cot (round 3)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Clicking away from an untouched editor no longer behaves like Enter, but the owner-approved rule in design/behaviors.md still says it does**
  Người dùng thấy gì: Bấm ra ngoài một ô chưa gõ gì giờ chỉ đóng ô, khác với Enter, trong khi quy tắc đã được chủ kho duyệt vẫn ghi hai cách giống nhau. Người làm sau có thể dựng hay kiểm theo quy tắc cũ.
  Căn cứ: Người dùng không mất dữ liệu; cái lệch là giữa quy tắc đã ký và cách chạy thật, sửa rẻ nhưng cần chủ kho đồng ý ngoại lệ vì nó thu hẹp một câu trả lời đã ký.
  file: `src/modules/listings/ui/listing-cell-edit.tsx`
  severity: medium
  Đề xuất: known-limits

- **The conflict branch can move a listing's known version backwards, against the invariant stated in the saved branch**
  Người dùng thấy gì: Hiếm khi trang đọc lại đúng lúc một lần lưu bị báo xung đột, lần sửa kế tiếp của người dùng có thể bị từ chối oan là người khác vừa đổi. Làm lại lần nữa thì được.
  Căn cứ: Không mất hay ghi đè dữ liệu, người dùng tự gỡ được bằng cách thử lại, và ca này cần hai việc trùng thời điểm.
  file: `src/modules/listings/ui/use-listing-cell-edit.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 — tuyên quét lớp «mọi cách sửa ô» nhưng ca «ô mở từ trước» bỏ sót đường ghi saveCustom**
  Người dùng thấy gì: Hiện chưa thấy người dùng gặp lỗi, nhưng nếu sau này ô Nội thất hay trường riêng của sàn mở từ trước lại ghi đè bản của người khác thì không bài kiểm nào báo.
  Căn cứ: Rủi ro chỉ xảy ra khi có người sửa hỏng về sau, hậu quả khi đó là mất thay đổi của đồng nghiệp, còn bổ sung bài kiểm thì rẻ.
  file: `tests/bang-hang-du-cot-nguoi-khac.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 — lời báo khối dán chỉ kiểm «có chuỗi "1 "/"2 "», không kiểm quan hệ số ô đã ghi và số ô chưa ghi**
  Người dùng thấy gì: Hiện lời báo sau khi dán chưa thấy sai, nhưng nếu sau này số ô đã ghi và số ô chưa ghi bị đảo cho nhau thì bài kiểm không phát hiện.
  Căn cứ: Chỉ là độ chặt của bài kiểm, người dùng chưa bị ảnh hưởng, không mất dữ liệu và siết thêm rẻ.
  file: `tests/bang-hang-du-cot-nguoi-khac.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Cờ hoàn tác cũ (`undoable`, `cell`) không còn ai đọc, nên luật «hoàn tác được hay không» nằm ở hai nơi (r2)**
  Người dùng thấy gì: Người dùng chưa gặp gì khác thường. Rủi ro là lần sau đổi quy tắc khi nào được Hoàn tác thì có người sửa nhầm chỗ mà nút trên màn không đổi theo.
  Căn cứ: Không ảnh hưởng người dùng và không mất hay lộ dữ liệu hôm nay, chỉ là phần thừa làm khó bảo trì, dọn rẻ ở một lần sau.
  file: `src/modules/listings/ui/listing-paste.ts`
  severity: low
  Đề xuất: known-limits

- **Nạp tệp vẫn giữ một danh sách «đặt chữ riêng» chép tay gồm tám khái niệm, nên không hỏi và không học chữ của sàn cho Loại hình, Tầng, Hướng (r2)**
  Người dùng thấy gì: Khi nạp tệp có cột tên «Loại căn» hay «Lầu», sàn không được hỏi có muốn dùng tên ấy trên bảng, trong khi cột Diện tích hay Phòng ngủ thì được hỏi.
  Căn cứ: Không mất dữ liệu và sàn vẫn tự đặt tên cột ở phần cài đặt, nhưng cách cư xử lệch nhau giữa các cột thuộc màn nạp tệp, đáng làm thành một việc riêng.
  file: `src/modules/imports/mark.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): 'cua-tra-gia-tri-vua-ghi' tuyên «every kind of change a cell of the grid sends» nhưng bỏ hẳn bốn ô chi tiết và hai kiểu trường riêng (r2)**
  Người dùng thấy gì: Chưa thấy lỗi nào trên màn, nhưng bốn ô Nội thất, Pháp lý, Vay, Hiện trạng ở và trường riêng kiểu ngày hay có/không chưa được kiểm tự động là sau khi lưu có hiện đúng giá trị mới.
  Căn cứ: Đây là thiếu sót của phần kiểm chứ chưa phải lỗi người dùng gặp, tải lại trang là thấy giá trị thật, và bổ sung sau khá rẻ.
  file: `tests/db/bang-hang-du-cot-cua-ghi.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, không đếm đủ phần tử): 'luoi-hoan-tac' tuyên chạy mọi «Hoàn tác» các ca mời, nhưng không so số nút được mời với bảng viết trước (r2 · tệp đã đổi)**
  Người dùng thấy gì: Chưa thấy lỗi nào trên màn, nhưng nếu sau này một lần lưu hỏng mà vẫn hiện nút «Hoàn tác» thì phần kiểm tự động có thể không phát hiện.
  Căn cứ: Chỉ là lưới kiểm còn hở, chưa có hậu quả cho người dùng hay dữ liệu, siết thêm sau khá rẻ.
  file: `tests/support/bang-hang-du-cot-chong.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (đối chứng rỗng): 'doi-chu-tren-man' điền sẵn chữ chuẩn cho hộp xem trước và dải lọc khi không thấy «Lầu», nên bản đỏ ở hai chỗ này không đo gì (r2)**
  Người dùng thấy gì: Chưa thấy lỗi nào trên màn, nhưng phần kiểm tự động chưa chắc bắt được trường hợp hộp xem trước khi dán hay dải lọc còn sót chữ «Tầng» sau khi sàn đã đổi tên.
  Căn cứ: Hậu quả nếu có chỉ là sai chữ hiển thị, không mất hay lộ dữ liệu, và siết phần kiểm sau khá rẻ.
  file: `tests/e2e-db/bang-hang-du-cot.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Trường riêng của sàn vẫn được đặt trùng tên ba cột chuẩn mới (r1)**
  Người dùng thấy gì: Quản trị sàn vẫn tạo được trường riêng tên «Tầng», «Hướng» hay «Loại hình», khiến Bảng hàng có hai cột cùng tiêu đề và người dùng khó biết đang lọc hay dán vào cột nào.
  Căn cứ: Chỉ xảy ra khi quản trị sàn tự đặt trùng tên, không mất hay lộ dữ liệu, đổi tên trường là hết; việc soát tên trùng cho mọi cột chuẩn có thể làm sau.
  file: `src/modules/company-config/company-layer-http.ts`
  severity: medium
  Đề xuất: known-limits

- **E7 đo hộp xem trước khi dán nhưng paths không có phần lưới dùng chung (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu sau này sửa hộp xem trước khi dán, phép kiểm việc dán ba cột có thể không được chạy lại và lỗi dán có thể lọt tới người dùng.
  Căn cứ: Người dùng chưa gặp lỗi nào hôm nay; đây là lỗ hổng của việc kiểm thử và bổ sung sau rất rẻ.
  file: `_acceptance/bang-hang-du-cot/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Loại hình lưu lỗi kéo Tầng đang chờ lỗi theo: cột xác nhận gần nhất vẫn hiện «vừa xong» dù không gì được lưu (r1 · tệp đã đổi)**
  Người dùng thấy gì: Khi hai lần sửa liền nhau đều lưu lỗi, căn vẫn hiện là vừa được xác nhận dù không có gì được lưu, cho tới khi tải lại trang.
  Căn cứ: Cần hai lần sửa liên tiếp đúng lúc lưu lỗi, dữ liệu đã lưu không sai và tải lại là hết, nhưng người xem có thể tin nhầm căn vừa được xác nhận.
  file: `src/modules/listings/ui/use-listing-cell-edit.tsx`
  severity: medium
  Đề xuất: known-limits

- **Sửa giá hai lần liền, lần đầu lỗi và lần sau lưu được: ô hiện giá cũ, máy chủ giữ giá mới (r1 · tệp đã đổi)**
  Người dùng thấy gì: Sửa giá hai lần liền khi mạng trục trặc thì màn có thể hiện giá cũ trong khi hệ thống đã lưu giá mới, và Hoàn tác có thể đưa về một giá chưa từng được lưu.
  Căn cứ: Hậu quả nặng vì liên quan giá và người dùng không được báo màn đang sai, dù chỉ xảy ra khi lần lưu đầu lỗi; đáng làm thành một việc riêng cho mọi ô sửa nhanh.
  file: `src/modules/listings/ui/use-listing-cell-edit.tsx`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 3 (assert 'chuỗi có mặt' thay cho quan hệ bằng nhau): hồ sơ căn đọc Hướng bằng toContainText("Đông") trong khi giá trị cũ là «Đông Nam» (r1)**
  Người dùng thấy gì: Phép kiểm tự động không phát hiện được nếu hồ sơ căn vẫn hiện Hướng cũ sau khi sửa, nên lỗi ấy có thể lọt tới người dùng mà không ai biết.
  Căn cứ: Chưa thấy người dùng gặp lỗi nào; đây là lỗ hổng kiểm thử, siết lại sau rất rẻ.
  file: `tests/e2e-db/bang-hang-du-cot.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): 'doi-chu-giu-loc' hứa mọi chỗ hiện chữ mới nhưng chỉ đo ô và dải lọc (r1)**
  Người dùng thấy gì: Sau khi đổi tên một loại hình, danh sách lọc, nhóm và bản chép chưa được kiểm tự động, nên nếu chúng còn hiện tên cũ thì không ai phát hiện trước.
  Căn cứ: Chưa có bằng chứng người dùng thấy sai, sàn cũng chưa có màn đổi tên loại hình; bổ sung phép kiểm sau rất rẻ.
  file: `tests/bang-hang-du-cot.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): góc nhìn của 'doi-chu-giu-loc' được gõ sẵn mã chuẩn rồi assert là «mang mã» (r1)**
  Người dùng thấy gì: Một phép kiểm nhỏ không tự chứng minh được góc nhìn lưu đúng, nhưng việc này đã được một phép kiểm khác đo trên đường thật.
  Căn cứ: Người dùng không chịu hậu quả nào vì đã có phép kiểm khác phủ, sửa thêm không đem lại gì đáng kể.
  file: `tests/bang-hang-du-cot.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion âm một mình, không ghim thông điệp): bản phá của 'sap-tang' và 'loc-dung-gia-tri' không chứng minh phép đo đỏ được (r1)**
  Người dùng thấy gì: Phép kiểm lọc Hướng và sắp Tầng chưa chứng minh được là sẽ báo đỏ khi hỏng, nên một lỗi về sau ở hai việc này có thể lọt qua.
  Căn cứ: Người dùng chưa gặp lỗi nào hôm nay; đây là lỗ hổng kiểm thử và siết sau rất rẻ.
  file: `tests/bang-hang-du-cot.test.tsx`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
