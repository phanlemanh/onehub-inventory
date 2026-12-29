# Review findings: tra-loi-thanh-ket-qua-goi (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **OWNER_REPLY_CALLS_PER_DAY có trong .env.example nhưng không nối vào đường đưa bản lên, nên công tắc «0 là tắt» không tới được môi trường chạy**
  Người dùng thấy gì: Người vận hành đặt giới hạn riêng hoặc đặt về 0 để tắt việc đọc tin thì cài đặt ấy không có tác dụng trên bản đang chạy; máy vẫn đọc tối đa 200 lượt mỗi ngày.
  Căn cứ: Hiện chưa tin nào được gửi đi và sàn vẫn tắt được bằng công tắc riêng, nhưng nên ghi lại để nối trước khi cho bật.
  file: `.env.example`
  severity: medium
  Đề xuất: known-limits

- **Nút ghi mới không đi qua PermittedAction như luật «Bộ nút theo quyền», và bộ kiểm không thấy**
  Người dùng thấy gì: Người dùng không thấy khác biệt: các nút mới vẫn chỉ hiện với người được phép và máy chủ vẫn chặn người không có quyền. Đây là lệch khuôn chung của sản phẩm.
  Căn cứ: Không lộ dữ liệu, không mở thêm quyền, chỉ là độ đồng nhất bên trong và sửa sau được.
  file: `src/modules/messaging/ui/reply/reply-block.tsx`
  severity: low
  Đề xuất: known-limits

- **Dòng «Đã ghi cho …» mất mã căn và dẫn tới hồ sơ không mở được, sau khi căn bị gỡ**
  Người dùng thấy gì: Sau khi một căn đã ghi kết quả bị gỡ, Trưởng nhóm hay Quản trị sàn mở lại cuộc trò chuyện sẽ thấy dòng «Đã ghi cho» không có mã căn, kèm một liên kết trống không mở được.
  Căn cứ: Chỉ xảy ra khi gỡ căn sau khi đã ghi, không mất dữ liệu đã ghi và không lộ thêm gì, nhưng người đọc không tự biết đó là căn nào.
  file: `src/modules/messaging/reply/store.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình, không đối chứng dương): ca «judges no round before every message of it is answered» tự đổi kỳ vọng theo kết quả, nên thường xanh mà không chạm luật nó mang tên**
  Người dùng thấy gì: Người dùng không gặp gì ngay. Bài kiểm chưa chắc bắt được lỗi bộ đo chất lượng gợi ý chấm một lượt khi còn tin chưa được trả lời.
  Căn cứ: Chỉ ảnh hưởng độ tin của phép đo nội bộ, không chạm dữ liệu người dùng; nên ghi lại và để ý trước lần đo thật.
  file: `tests/goi-y-tra-loi-cham.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E1 hứa bảng 90 ô trên Postgres và trình duyệt thật, cảnh trình duyệt chỉ đi 20 ô**
  Người dùng thấy gì: Người dùng không gặp lỗi nào đã biết. Khoảng 70 trường hợp máy phải im chưa được thử trên màn thật, mới thử ở tầng luật bên trong.
  Căn cứ: Luật quyết định khi nào gợi ý đã được thử đủ mọi trường hợp, nên rủi ro còn lại thấp; ghi rõ để người ký biết phạm vi đã đo.
  file: `tests/e2e-db/goi-y-tra-loi-hop-thu.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): cảnh «E9 · xoá dữ liệu của chủ nhà» khẳng định bảng bỏ qua rỗng sau khi xoá, trong khi cảnh chưa từng bỏ qua gợi ý nào**
  Người dùng thấy gì: Người dùng không gặp gì: việc xoá các lần bỏ qua khi xoá dữ liệu chủ nhà đã được thử ở bài kiểm khác, chỉ bài kiểm trên trình duyệt là chưa chứng minh phần đó.
  Căn cứ: Phần này đã có phép đo khác che nên sửa thêm gần như không tăng độ an toàn cho người dùng.
  file: `tests/e2e-db/goi-y-tra-loi-dau-vet.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
