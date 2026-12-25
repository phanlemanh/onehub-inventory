# ZL-8a khớp với ZL-3 mới và SP-3 ra sao (24/12, 19:55)

Đọc: ZL-3 ở nhánh `claude/zalo-pham-vi-zl5-zl3-0727e7`, `f504e1d6d` (phạm vi chủ kho duyệt 17:37; kế hoạch chốt ở `721b1c8a7`, chưa có mã); ZL-5 cùng nhánh; ZL-2 ở PR 430 `66d11dad7`; ZL-4 ở PR 431 `7c140030d` (chưa có tệp 073); SP-3 ở PR 428 `c83bbabbc` (đã chấm, chưa gộp). ZL-3 đổi thì đọc lại trang này trước.

## Chỗ lệch đã sửa

| Bản nháp trước nói | ZL-3 mới nói | Hồ sơ nay |
| --- | --- | --- |
| Sau khi gộp, chỉ số mà khách được giữ có từ trước mới mở được | Khoá hay mở do một hàm quyết; người chưa từng là chủ nhà thì một bên được tìm ra là đủ | Theo ZL-3, không có luật thứ hai (AC-2, AC-5). Hai hạn chế đã biết ghi ở Notes |
| Ai thấy cuộc cũng thấy «Đã mời kết bạn» | Dấu quan hệ chỉ người giữ căn và Trưởng nhóm đọc | Đầu khách phụ trách và Trưởng nhóm; Quản trị sàn chỉ biết nhắn được hay không (AC-3, AC-8) |
| Sàn đổi Zalo thì tìm lại là nhắn được ở cuộc ấy | Cuộc cũ khoá luôn; tìm lại mở một cuộc mới | Như ZL-3 (AC-2) |
| Khách có hai người Zalo thì mỗi số một dấu | Người đã nhắn từ trước không được gắn vào liên hệ đang có người khác | Cuộc ấy ở «Chưa giao»; ghi số thành liên hệ riêng rồi tìm thì sang Đầu khách (AC-2) |
| Chưa nói tới lối gọi xác nhận | Trưởng nhóm có «Mở khoá gửi», cần số của người đang đứng tên căn | Khách mua không dùng được; Đầu khách thấy một câu chung (AC-2) |
| Bốn loại dòng trong cuộc | Thêm dòng gọi xác nhận | Thuộc phía chủ nhà (AC-12) |
| ZL-5 vào trước hay sau đều được | ZL-3 và ZL-5 sửa cùng các hàm mà hàng này sửa | Đứng sau ZL-5; ZL-6 và ZL-7 cũng trước, theo thứ tự ưu tiên |

Khớp sẵn, không đổi: người lạ ở «Chưa giao» và hạn 30 ngày tính từng dòng; số tự khai không phải bằng chứng; giao tay chỉ cho người có quyền trả lời; ZL-3 ghi sẵn Đầu khách là việc của ZL-8.

SP-3: mọi lần tìm, mời, nhắn của hàng này là một lần bấm tới một người, khớp nguyên câu mới. Hàng này không cần sửa SP-3.

## Luật khoá của ZL-3 chạy với khách mua

Chạy `rang/khoa/{luat,viec}.mjs` không cơ sở dữ liệu: 27 ca, rồi 21 ca thêm sau khi Soát đọc. Chạy cả 48 ca ở `f504e1d6d`, `65749ca1e` và bản chốt `721b1c8a7`: từng ca cùng kết quả, lần cuối 21:25 ngày 24/12. Soát đã nói «được» cho luật khoá ở `65749ca1e`; `luat.mjs` không đổi từ bản ấy tới bản chốt. X là người Zalo đang nhắn.

| Ca | Kết quả |
| --- | --- |
| Tìm ra M rồi M nhắn; M nhắn rồi mới tìm | mở |
| M đổi số, chưa tìm lại · tìm lại ra đúng X | khoá · mở |
| X đã kiểm ở liên hệ B, gộp B với M, giữ bên nào cũng vậy | mở |
| Như trên, số cũ của M không còn Zalo, hay ra người khác | mở |
| X đã kiểm ở B, B gộp với người từng là chủ nhà U hay đang là chủ nhà | khoá tới khi số của chính bên ấy ra đúng X; bên ấy đang đứng tên căn mà tìm không gỡ được thì Trưởng nhóm còn lối gọi |
| Như trên, số cũ của U không còn Zalo | khoá, không có lối mở |
| M đã nhắn, đã từng được gộp, rồi mới đổi số, tìm lại ra đúng X | khoá; gỡ M, ghi liên hệ mới bằng số mới, tìm lại thì mở |
| M đã từng được gộp; X nhắn lần đầu từ số lạ; ghi thẳng số ấy vào M rồi tìm ra đúng X | khoá, không có lối mở: bỏ số, gỡ rồi tạo lại, gộp lại, đổi Zalo của sàn đều vẫn khoá |
| Như trên nhưng M chưa từng gộp | mở |
| Như trên, M đã gộp, nhưng ghi số ấy thành liên hệ riêng, tìm, rồi mới gộp vào M | mở |
| M đã gộp mà đổi số: ghi số mới thành liên hệ riêng, tìm, gộp, bỏ số cũ, tìm lại | mở |
| M có hai số ra X và Y; số ra X đổi, tìm lại ra đúng X | khoá; gỡ M, ghi liên hệ mới, tìm lại thì mở |
| X gộp với người từng là chủ nhà, rồi gỡ và tạo lại | vẫn khoá |
| M đang gắn X; số thứ hai của M ra Y đã nhắn từ trước | cuộc của Y vẫn là người chưa nhận ra, chỉ Trưởng nhóm trả lời |
| Bỏ số ấy khỏi M, ghi thành liên hệ K2, tìm | cuộc của Y mở, theo K2. M phải tìm lại một lần, vì danh sách số vừa đổi |
| Rồi gộp K2 vào M | cả hai cuộc đều mở |
| Sàn đổi Zalo, tìm lại M, M chưa nhắn số mới | chỉ gửi được khi đã là bạn |
| Người lạ khai số của M | Trưởng nhóm trả lời được; Đầu khách chưa thấy |

## Gộp hai khách mua: thành Hỏi-7 trên thẻ

**Điều chủ kho đã duyệt và chưa duyệt.** AC-7 của ZL-3 chỉ nói về chủ nhà: gộp với chủ nhà thì khoá gửi. Hai khách mua gộp với nhau thì phạm vi ấy không nói gì; «mở» ở bảng trên là kết quả của hàm khoá trong kế hoạch. Vì vậy Hỏi-7 là câu mới, không phải điều đã duyệt.

Giám sát trả lời 24/12: viết theo hàm khoá của ZL-3, và để chủ kho quyết vì tin có thể tới nhầm người. Đã đọc mã để viết câu hỏi:

- **Người gửi thấy gì trước khi bấm** (ZL-2, `66d11dad7`): tên liên hệ, tin cũ trong cuộc, «Nhắn cho [Tên]…» trong ô viết. Không có số, không có dấu của lần gộp. Hàng này thêm câu nhắc (AC-2).
- **Máy ghi gì** (`src/modules/contacts/contacts-http.ts`, `merge`): liên hệ bị gộp giữ `merged_into`, `removed_by`, `removed_at`. Chưa màn nào hiện. Hộp gộp hôm nay nói «việc gộp không hoàn tác được».
- **Ai được xem số** (`ontology/actions.yaml`, `updateContact`, `viewContacts`; `db/migrations/044_sua_go_xoa_du_lieu.sql`, `app.contact_phones`): Đầu khách mở được cả số của khách mình phụ trách, Trưởng nhóm mở được của cả sàn, mỗi lần mở ghi một dấu. Quản trị sàn không có quyền xem Liên hệ. Vì vậy câu nhắc giấu số đuôi với Quản trị sàn.
- **Người phụ trách sau khi gộp** (cùng tệp): giữ của bên được giữ. Nên gộp nhầm hai khách của hai Đầu khách thì một người lấy khách của người kia, chọn lối nào ở Hỏi-7 cũng vậy. Hôm nay: mở được số, vì lần gộp ghép số vào bên được giữ. Hàng này thêm: đọc được tin và ghi chú trong cuộc trò chuyện.
- Luật khoá của ZL-3 đã chốt ở `721b1c8a7`. Đổi sau bản ấy thì chạy lại 48 ca trước khi viết mã.
