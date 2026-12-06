# Review findings: so-chu-nha (round 1)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The contacts module queries the listings table directly, although it does not declare a dependency on listings**
  Người dùng thấy gì: Phần chủ nhà kiểm tra căn có tồn tại bằng cách đọc thẳng dữ liệu của phần tin rao, trái với sơ đồ phụ thuộc đã ghi. Người dùng không thấy khác biệt nào, chỉ khó bảo trì về sau.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu hiện tại, chỉ là nợ cấu trúc; sửa sau không đắt nhưng cần cân nhắc vòng phụ thuộc.
  file: `src/modules/contacts/owners-http.ts`
  severity: medium
  Đề xuất: known-limits

- **The owner roles (Seller/Landlord) and the phone separator are defined twice in the same module**
  Người dùng thấy gì: Danh sách vai chủ nhà và dấu ngăn giữa các số được khai hai lần. Người dùng không thấy gì sai, nhưng sau này sửa một nơi có thể quên nơi kia.
  Căn cứ: Hai bản hiện đang giống nhau nên không lỗi gì với người dùng; chỉ là rủi ro lệch khi sửa về sau, sửa rẻ.
  file: `src/modules/contacts/owners.ts`
  severity: low
  Đề xuất: known-limits

- **The new OwnerPhoneReveal glossary row sits outside the glossary table**
  Người dùng thấy gì: Thuật ngữ «Dấu mở số» trong bảng thuật ngữ có thể hiển thị như dòng chữ rời thay vì một hàng của bảng. Chỉ ảnh hưởng người đọc tài liệu.
  Căn cứ: Chỉ là lỗi trình bày tài liệu nội bộ, không mất dữ liệu và không chạm người dùng cuối; sửa rất rẻ.
  file: `ontology/glossary.md`
  severity: low
  Đề xuất: known-limits

- **«Hoàn tác» sau khi ghi chủ nhà bỏ qua kết quả gỡ: hoàn tác thất bại mà không báo gì**
  Người dùng thấy gì: Nếu bấm «Hoàn tác» lúc mất mạng hoặc bị từ chối, chủ nhà vẫn còn gắn ở căn nhưng không có thông báo nào, người dùng tưởng đã gỡ xong.
  Căn cứ: Tình huống chỉ xảy ra khi có lỗi mạng hay quyền, không mất dữ liệu và người dùng thấy lại danh sách còn dòng đó để gỡ lại; sửa không đắt.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: medium
  Đề xuất: new-contract

- **Mọi lỗi 42501 đều bị đổi thành 403 «forbidden», nên khung chủ nhà biến mất mà không ghi lỗi máy chủ**
  Người dùng thấy gì: Nếu cấu hình quyền triển khai sai, phần chủ nhà biến mất với mọi người như thể họ không có quyền và không có dấu vết lỗi để người vận hành phát hiện.
  Căn cứ: Chỉ xảy ra khi triển khai sai cấu hình, không lộ hay mất dữ liệu; tải lại không khỏi nhưng người vận hành sẽ thấy ngay khi kiểm thử sau triển khai.
  file: `src/modules/contacts/owners-http.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 2: the database test checks a hand-written copy of the owner commands, not the real /api/v1 handlers**
  Người dùng thấy gì: Bài kiểm tra cơ sở dữ liệu chạy bản chép tay của các lệnh chủ nhà thay vì mã thật, nên nếu mã thật mất một điều kiện lọc theo sàn hay theo người giữ thì bài vẫn xanh và có thể lộ số chủ nhà.
  Căn cứ: Nếu lỗi lọt thì hậu quả là lộ số điện thoại chủ nhà giữa các đầu chủ hoặc giữa các sàn, nặng, nhưng hiện chưa có lỗi thật; việc viết lại bài kiểm tra là việc riêng vừa phải.
  file: `tests/db/so-chu-nha.db.test.ts`
  severity: high
  Đề xuất: new-contract

- **Shape 4: E3 grading runs only the refusal cases; the phone normalization table is filtered out**
  Người dùng thấy gì: Phép chấm chỉ thử các số sai, không thử các dạng số đúng, nên một bộ đọc số từ chối hết cũng qua. Người dùng có thể không ghi được chủ nhà mà không ai biết sớm.
  Căn cứ: Nếu hỏng thì người dùng không ghi được số hợp lệ, thấy ngay và thử lại được; sửa bộ lọc chấm rất rẻ.
  file: `_acceptance/so-chu-nha/rang/chay.sh`
  severity: medium
  Đề xuất: new-contract

- **Shape 3: the «số sai» cases promise to name the bad field but only check that the error is «invalid»**
  Người dùng thấy gì: Bài kiểm tra không xác nhận máy chủ chỉ đúng ô nào sai. Nếu chỉ sai ô, người dùng có thể thấy thông báo lỗi lệch chỗ.
  Căn cứ: Lỗi nhẹ, người dùng vẫn bị chặn nhập sai và tự sửa được; không mất dữ liệu.
  file: `src/modules/contacts/owners-http.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4: after reopening the record, the e2e-db test only checks that no call link exists**
  Người dùng thấy gì: Bài kiểm tra trên cơ sở dữ liệu thật không xác nhận dòng chủ nhà hiện lại với số che sau khi mở lại hồ sơ, nên một lỗi vẽ lại sẽ lọt qua.
  Căn cứ: Đường chạy trên trang mẫu đã kiểm điều này, nên rủi ro thực thấp; sửa là thêm một dòng kiểm tra.
  file: `tests/e2e-db/so-chu-nha.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4: «a listing another agent keeps» checks only absences, and the «no owner door is asked» claim is never asserted**
  Người dùng thấy gì: Bài kiểm tra căn do người khác giữ chỉ xem không thấy phần chủ nhà, không xác nhận trang đã vẽ xong hay máy chủ không bị hỏi, nên có thể xanh giả.
  Căn cứ: Chỉ làm yếu bài kiểm tra, không làm người dùng mất gì; sửa rẻ nhưng chưa có lỗi thật.
  file: `tests/e2e/so-chu-nha.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4: «number masked» asserts the absence of a number the fixture never contains**
  Người dùng thấy gì: Một dòng kiểm tra «số được che» không thể đỏ vì dữ liệu mẫu không có số đầy đủ. Người dùng không bị ảnh hưởng.
  Căn cứ: Việc che số đã được kiểm ở các bài khác, nên dòng này thừa chứ không mất an toàn; không đáng mở việc riêng.
  file: `src/modules/contacts/ui/owner-part.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Shape 4: the number-scan control in e2e-db tests the normalizer on literal strings, not the page and response reader**
  Người dùng thấy gì: Phép quét tìm số trên trang chưa được thử với số thật đặt trên trang, và bỏ sót một số dạng như 84900000012, nên một đường rò số có thể không bị phát hiện.
  Căn cứ: Nếu rò thật thì lộ số chủ nhà, nặng, nhưng chưa có bằng chứng rò; dạng số bị sót hiếm và sửa phép quét không đắt.
  file: `tests/e2e-db/so-chu-nha.spec.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
