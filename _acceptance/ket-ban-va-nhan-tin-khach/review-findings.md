# Review findings: ket-ban-va-nhan-tin-khach (vòng 3)

## Trong hợp đồng

Vòng 3 không có phát hiện mới trong hợp đồng. Hai mục dưới đây mang từ vòng 2, chưa sửa, chờ chủ kho quyết ở Cổng Bằng chứng (d-20261230T115358Z-141).

- **BOTH_SIDES chép lại luật «từng là chủ nhà» và đã lệch với app.messaging_person_now** — `src/modules/messaging/conversation-store.ts:233` · medium · AC: AC-12 · source: vòng 2
  BOTH_SIDES đi chuỗi gộp chỉ một bậc (`m.merged_into = $2`), trong khi app.messaging_person_now (migration 082, 083) đi hết chuỗi. Ví dụ A từng đứng tên căn, A gộp vào B, B gộp vào C là khách mua: cơ sở dữ liệu nói C «từng là chủ nhà», BOTH_SIDES trả false. Khi Trưởng nhóm xếp nhầm một dòng rồi mở lại cuộc, SideMenu không hiện nếu cuộc chưa có dòng ở cả hai phía. Lỗi suy từ đọc mã, chưa chạy lại trên cơ sở dữ liệu.
- **«Xong» luôn bị 409 với người vừa Đầu chủ vừa Đầu khách khi cuộc chỉ có dòng họ tự viết, chưa rõ phía** — `src/modules/messaging/conversation-store.ts:725` · medium · AC: AC-8 · source: vòng 2
  Hai policy của conversation_sides (083) không cho vai phạm vi own đụng tới hàng 'unclear', nên markConversation đổi 0 hàng và trả "conflict" dù không có tin mới. Màn báo người kia vừa nhắn thêm, điều này sai, và cuộc nằm ở «Đang mở» tới khi có dòng ở phía họ đọc được hoặc Trưởng nhóm xếp phía. Vòng 2 đã chạy lại lỗi này trên Postgres riêng. Ca trong khach-cua.db.test.ts không đo «Xong».

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **messaging viết thêm SQL đọc thẳng bảng của contacts và listings, trái luật ranh giới mô-đun (r2)**
  Người dùng thấy gì: Người dùng không thấy khác gì hôm nay. Về sau, nếu cách ghi liên hệ hay căn thay đổi, Hộp thư có thể trả lời sai ai là khách mua mà không được báo trước.
  Căn cứ: Chưa gây hại cho người dùng và không lộ hay mất dữ liệu; đây là nợ bảo trì, ghi lại để dọn sau.
  file: `src/modules/messaging/conversation-store.ts`
  severity: medium
  Đề xuất: known-limits

- **Trần độ dài lời chào viết cứng lần hai thay vì dùng LIMITS.greetingChars (r2)**
  Người dùng thấy gì: Hôm nay không ảnh hưởng gì. Nếu sau này đổi giới hạn độ dài lời chào, ô mời khách mua có thể mở ra với câu đã dài quá mức cho phép.
  Căn cứ: Chỉ xảy ra khi có người đổi giới hạn, người dùng tự rút ngắn câu được, không mất hay lộ dữ liệu.
  file: `src/modules/messaging/buyer-greeting.ts`
  severity: low
  Đề xuất: known-limits

- **Bộ mẫu của khách mua dùng lời chào của chủ nhà (r2)**
  Người dùng thấy gì: Trên bản dùng dữ liệu mẫu, bấm mời một khách mua sẽ thấy lời chào viết cho chủ nhà. Dữ liệu và tin thật không bị ảnh hưởng.
  Căn cứ: Chỉ ở bản mẫu và ảnh chụp dựng từ nó, không có lời mời thật nào đi sai; sửa sau rẻ.
  file: `src/modules/messaging/sample.ts`
  severity: low
  Đề xuất: known-limits

- **Cuộc đã «Xong» tự mở lại khi được giao hoặc có ghi chú, dù không có tin nào tới (r2)**
  Người dùng thấy gì: Cuộc đã bấm Xong có thể quay lại mục Đang mở khi Trưởng nhóm giao cuộc hoặc viết ghi chú, dù khách không nhắn gì. Người xem có thể tưởng còn việc chờ.
  Căn cứ: Không mất hay lộ dữ liệu và bấm Xong lại là được, nhưng làm danh sách việc đang chờ bớt tin cậy nên cần người quyết biết.
  file: `db/migrations/083_dau_khach_trong_hop_thu.sql`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): E8 hứa ma trận 7 người x 6 việc x 3 lớp, lớp màn chỉ có 3 ca điểm (r2)**
  Người dùng thấy gì: Bảng quyền đã được đo đủ ở máy chủ và cơ sở dữ liệu, nhưng trên màn hình chỉ thử vài trường hợp. Một nút hiện sai cho sai vai có thể không bị phát hiện trước khi người dùng thấy.
  Căn cứ: Quyền thật vẫn được chặn ở hai lớp dưới nên nguy cơ lộ dữ liệu thấp; người ký cần biết lời hứa đo ba lớp chưa trọn ở lớp màn.
  file: `tests/e2e-db/khach-quyen.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): 12 ô của bảng quyền chờ 0 dòng ở mọi vai rồi trả về chính phạm vi đã khai (r2)**
  Người dùng thấy gì: Một phần bảng kiểm quyền báo đạt dù không thật sự đo được ai đọc được gì. Người dùng chưa gặp lỗi nào từ chỗ này.
  Căn cứ: Các chức năng ấy đã được đo riêng ở bài khác, nên chỉ là số đếm ô đã đo bị phóng lên; sửa sau được.
  file: `tests/db/bang-quyen.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): «admin 0 chữ số» chỉ dò TÊN khoá "tail", không dò chữ số và không có đối chứng dương ở cửa (r2)**
  Người dùng thấy gì: Bài kiểm việc Quản trị sàn không nhận được số của khách còn lỏng. Nếu sau này có thay đổi làm lọt vài chữ số cho Quản trị sàn, bài này có thể không báo.
  Căn cứ: Chưa thấy lộ dữ liệu thật, nhưng đây là chỗ gác dữ liệu cá nhân nên nên ghi rõ để siết sau.
  file: `tests/e2e-db/khach-tim.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): «Trưởng nhóm và Quản trị sàn không đọc dòng nào» không ghim trạng thái, không chứng minh họ từng đọc được (r2)**
  Người dùng thấy gì: Bài kiểm việc không ai đọc được cuộc của liên hệ đã gỡ vẫn đạt kể cả khi trang đang báo lỗi. Người dùng chưa gặp vấn đề nào từ chỗ này.
  Căn cứ: Cơ sở dữ liệu đã được đo đủ trước và sau khi gỡ, nên rủi ro còn lại nhỏ.
  file: `tests/e2e-db/khach-doi-tay.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt»): trạng thái «khung xương của danh sách» chỉ được kiểm bằng chữ «Hộp thư» vốn có ở mọi trạng thái (r2)**
  Người dùng thấy gì: Bài kiểm trên trình duyệt không nhận ra nếu khung chờ lúc đang tải danh sách biến mất. Hiện khung vẫn được kiểm ở một bài khác.
  Căn cứ: Hậu quả nhẹ, không liên quan dữ liệu, đã có bài khác giữ.
  file: `tests/e2e/khach-trang-thai.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): tên test hứa sửa, xoá, tạo tin đi, đụng ghi chú; bảng `refused` chỉ thử một câu UPDATE (r2)**
  Người dùng thấy gì: Bài kiểm nói đã chứng minh dịch vụ Zalo không xoá hay tạo được tin ở cơ sở dữ liệu, nhưng thực ra chỉ thử việc sửa. Người dùng chưa gặp lỗi nào từ chỗ này.
  Căn cứ: Các việc ấy đã được thử qua đường của dịch vụ ở bài khác, phần thiếu chỉ là lớp gác thứ hai.
  file: `tests/db/khach-du-lieu.db.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
