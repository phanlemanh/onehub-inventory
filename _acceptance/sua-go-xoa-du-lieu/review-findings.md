## Trong hợp đồng

- **Hình dạng 5 (tuyên quét lớp nhưng ma trận không toàn phần): «bảng 12 bên đọc: không bên nào còn trả X2» vẫn đếm một bên đọc hai lần và thiếu cửa tải ảnh theo mã ảnh** — `tests/db/sua-go-xoa-du-lieu.db.test.ts:956` · medium · AC: AC-8
  Ca ở dòng 808-964 ghim `expect(READERS).toHaveLength(12)` và E8 hứa «mỗi bên một assert». Dòng «Bảng hàng» (831-836) và dòng «hồ sơ» (870-875) gọi cùng một hàm với cùng người: `asLA((c) => readInventory(c, w.id.LA))`. Bảng vì thế chỉ có 11 bên đọc khác nhau, và con số 12 không chứng được là đủ lớp. Vòng sửa sau vòng 8 thêm ca riêng cho giá đáy và căn so sánh (968-1004), nhưng còn một cửa đọc của căn đã xoá chưa ca nào chạm: GET /api/v1/listing-photos/[photoId]/[variant] (`bytes` trong src/modules/listings/photos-http.ts, đi qua `photoOwner`, tức `listing_photos p join listings l`). Dòng «ảnh» (877-884) chỉ gọi `photos.list` theo mã căn. Fixture có sẵn một ảnh Public của X2, nhưng mã ảnh là `crypto.randomUUID()` không được giữ lại, nên không bài nào gọi được cửa này. Tìm trong tests/db và tests/e2e-db của hàng không thấy `listing-photos` hay `.bytes(`. AC-8 hứa «không lối nào trả X2 … ảnh». Nếu `photoOwner` sau này thôi join `listings`, ảnh của căn đã xoá vẫn tải được mà mọi ca của E8 vẫn xanh. Đọc mã hiện tại thì cửa này đang bị luật đọc che; đây là lỗ của phép đo, chưa phải lỗi sản phẩm.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Cửa sửa chủ nhà không kiểm câu trả lời 409: thiếu `latest` thì phiên bản thành NaN và khối sửa kẹt, không lưu được nữa**
  Người dùng thấy gì: Khi hai người lưu cùng một chủ nhà gần như cùng lúc, hộp báo xung đột có thể thiếu tên người sửa, và bấm «Giữ bản của tôi» rồi Lưu sẽ luôn bị từ chối. Người dùng phải huỷ và gõ lại.
  Căn cứ: Hiếm gặp, không mất dữ liệu đã lưu, người dùng thoát được bằng cách huỷ rồi gõ lại, nhưng sẽ mất chữ đã gõ trong hộp.
  file: `src/modules/contacts/ui/owner-door.tsx`
  severity: medium
  Đề xuất: known-limits

- **Khối sửa chủ nhà trong hồ sơ căn không báo `useRecordLeave`: rời hồ sơ là mất chữ đã gõ mà không hỏi**
  Người dùng thấy gì: Đang sửa tên hay số chủ nhà trong hồ sơ căn mà đóng hồ sơ hoặc chuyển sang căn khác thì chữ đã gõ mất mà không được hỏi trước, khác với màn Liên hệ.
  Căn cứ: Chỉ mất phần chữ chưa lưu, không ảnh hưởng dữ liệu đã có, người dùng gõ lại được; sửa cần chạm nhiều màn.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: medium
  Đề xuất: known-limits

- **Mô-đun contacts đọc thẳng bảng `listings` của mô-đun khác ở hai câu SQL mới**
  Người dùng thấy gì: Người dùng không thấy khác biệt nào; đây là vấn đề cách tổ chức mã bên trong và kết quả hiển thị vẫn đúng.
  Căn cứ: Không ảnh hưởng người dùng, đã có tiền lệ từ trước, sửa đòi đổi cấu trúc giữa các phần của sản phẩm.
  file: `src/modules/contacts/contacts-http.ts`
  severity: low
  Đề xuất: wont-fix

- **`vnToday` chép lại luật «ngày ở Việt Nam» đã có ở `vnDay`**
  Người dùng thấy gì: Người dùng không thấy khác biệt; ngày mặc định ở hộp xoá vẫn đúng giờ Việt Nam.
  Căn cứ: Hiện cho kết quả giống hệt nhau nên không gây hại, chỉ có nguy cơ lệch nếu sau này sửa một bản.
  file: `src/modules/contacts/vn-day.ts`
  severity: low
  Đề xuất: wont-fix

- **Câu trả lời xoá bị mất rồi bấm «Thử lại»: màn chỉ nói «đã xoá từ trước», nuốt mất các liên hệ đã gỡ còn cùng số**
  Người dùng thấy gì: Nếu mạng đứt đúng lúc xoá rồi bấm Thử lại, màn báo đã xoá từ trước và không nhắc rằng còn một liên hệ đã gỡ mang cùng số. Tên và số ấy vẫn nằm trong dữ liệu mà không ai được nhắc.
  Căn cứ: Chỉ xảy ra khi đứt mạng đúng lúc và có liên hệ đã gỡ cùng số; dữ liệu cá nhân còn sót nhưng trưởng nhóm có thể tự kiểm lại sau.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: medium
  Đề xuất: known-limits

- **Sửa chủ nhà: 409 conflict không kèm `latest` làm version thành NaN, «Giữ bản của tôi» rồi «Lưu» luôn bị từ chối**
  Người dùng thấy gì: Khi hai người lưu cùng một chủ nhà cùng lúc, bấm «Giữ bản của tôi» rồi Lưu sẽ báo dữ liệu không hợp lệ mãi, và tên người sửa hiện trống. Phải huỷ và gõ lại.
  Căn cứ: Hiếm gặp, không mất dữ liệu đã lưu, người dùng thoát được bằng cách huỷ và gõ lại.
  file: `src/modules/contacts/ui/owner-door.tsx`
  severity: low
  Đề xuất: known-limits

- **Số chỉ còn ở liên hệ đã gộp bị xoá theo chuỗi nhưng không được tra, cũng không được đếm vào `unchecked`**
  Người dùng thấy gì: Trong một tình huống hiếm về liên hệ đã gộp, màn báo đã xoá xong trong khi một liên hệ đã gỡ khác vẫn giữ cùng số mà không có lời nhắc kiểm.
  Căn cứ: Chỉ xảy ra với chuỗi gộp phức tạp hiếm gặp; tên và số của người bị xoá vẫn đã xoá đúng, chỉ thiếu lời nhắc kiểm lại.
  file: `src/modules/contacts/contacts-http.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên hai ca nhưng chỉ đo một điểm): «căn bị xoá khi người khác đang mở: lần sửa kế cũng 404» không có assert nào cho lần sửa**
  Người dùng thấy gì: Chưa có bài kiểm chứng rằng sửa một căn vừa bị người khác xoá sẽ báo không tìm thấy; sản phẩm có thể báo lỗi khác nhưng chưa ai kiểm.
  Căn cứ: Chỉ là lỗ hổng của phép đo, chưa thấy sản phẩm sai; không mất dữ liệu và người dùng chỉ gặp thông báo lỗi.
  file: `src/modules/listings/remove.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp, không đối chứng dương cùng lượt): pha-thu.mjs tính «đỏ đúng» khi bài bị ghim hỏng vì bất kỳ lý do gì**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng trực tiếp; chỉ là bước thử phá của đội có thể coi một bài đỏ vì lý do khác là đỏ đúng.
  Căn cứ: Không chạm người dùng cuối, chỉ làm phép thử kém chặt hơn mong muốn, nên ghi lại là đủ.
  file: `_acceptance/sua-go-xoa-du-lieu/rang/pha-thu.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): ca «the source of both pages … holds the edit word» đòi khoá `edit` trong mã nguồn trang Hôm nay, nơi không thành phần nào đọc khoá ấy**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; chỉ có một bài kiểm tra kiểm một thứ không ứng với điều người dùng thấy ở trang Hôm nay.
  Căn cứ: Không có hậu quả nào với người dùng, chỉ làm bài kiểm kém ý nghĩa, sửa không đáng công.
  file: `src/modules/contacts/ui/owner-part.test.tsx`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
