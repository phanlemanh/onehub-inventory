## Trong hợp đồng

- **Hình dạng 2 và 1 (fixture viết tay thay cho writer thật, đối chiếu bằng đọc mã nguồn): cột lưới Liên hệ trong E11 là bản chép, chỉ so tên trường** — `tests/support/luoi-khac-quan-sat.ts:46` · medium · AC: AC-10
  Bảy cột «contacts» được gõ lại tay (dòng 46-54), không lấy từ columnsOf của src/modules/contacts/ui/contacts-grid.tsx. Phép neo duy nhất với lưới thật là contactsFieldsDeclared() (dòng 62-72): đọc tệp .tsx bằng regex rồi chỉ rút `field` và `code`. Phép so ở tests/bang-hang-loc-nguoi-giu.test.ts:61-65 vì thế chỉ so tên cột. Nếu contacts-grid.tsx đổi `kind` của một cột, thêm readingCh, hay khai valueLabels cho leadSource hoặc ownerMember, thì chữ ô, danh sách lọc, thứ tự và bề rộng thật của lưới Liên hệ đổi. Bộ quan sát vẫn đo bản chép cũ, so với bảng gốc cũng ghi từ bản chép ấy, nên vẫn xanh. AC-10 hứa về lưới Liên hệ thật, còn phép đo chạy trên bản sao của nó.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Mã người giữ mẫu không mang tiền tố MAU của bản ghi mẫu**
  Người dùng thấy gì: Trên bảng mẫu, mã của người giữ không theo cùng kiểu đặt tên với các dữ liệu mẫu khác. Người dùng không thấy gì khác, chỉ người đọc địa chỉ mới thấy lạ.
  Căn cứ: Chỉ là chuyện đặt tên bên trong dữ liệu mẫu, người dùng không bị mất hay lộ gì và cột vẫn chạy đúng, nên ghi lại là đủ.
  file: `src/modules/listings/sample.ts`
  severity: low
  Đề xuất: known-limits

- **Luật bề rộng cột trong design/behaviors.md không còn đúng với mã**
  Người dùng thấy gì: Tài liệu mô tả cách tính bề rộng cột và cách lọc theo người đã cũ so với hành vi thật. Người dựng màn sau có thể hiểu sai và làm cột lệch.
  Căn cứ: Người dùng cuối không bị ảnh hưởng ngay, hậu quả chỉ đến khi có màn mới dựng theo tài liệu cũ, và sửa chỉ là cập nhật vài dòng chữ.
  file: `src/components/candidate/column-kind.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (quét lớp nhưng thiếu phần tử): E11 tuyên lưới «Đã gửi» không đổi mà không quan sát cột nào của lưới ấy**
  Người dùng thấy gì: Màn Đã gửi có thể đổi chữ, thứ tự hay bề rộng cột mà bộ kiểm không báo. Người dùng có thể thấy bảng Đã gửi khác đi mà không ai hay.
  Căn cứ: Thay đổi nếu có chỉ là hiển thị, không mất hay lộ dữ liệu, người dùng tải lại không sửa được nhưng không gây hại; thêm phép đo là việc nhỏ có thể làm sau.
  file: `tests/support/luoi-khac-quan-sat.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (lời tuyên không có phép đo): E11 nói «không dòng kỳ vọng nào đổi» ở các bài của src/components/candidate/ nhưng không bước nào soát**
  Người dùng thấy gì: Nếu sau này có người sửa hay bỏ một kiểm tra cũ của thành phần lưới dùng chung, bộ kiểm vẫn báo xanh. Hiện chưa có kiểm tra nào bị sửa.
  Căn cứ: Chưa có hậu quả nào với người dùng ở bản này, rủi ro chỉ ở các lần sửa sau và có thể bổ sung phép soát riêng.
  file: `_acceptance/bang-hang-loc-nguoi-giu/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (bản đỏ viết tay đúng khuôn bên đọc): «bản đỏ là ô cũ vẽ thẳng mã» của khong-lo-ma không dựng ô nào**
  Người dùng thấy gì: Bộ dò mã lộ ra trên bảng được thử bằng một mẫu giả chứ chưa bằng ô thật. Nếu lưới sau này vẽ lộ mã ra ngoài, bộ dò có thể không bắt được.
  Căn cứ: Hiện không có mã nào lộ ra cho người dùng, rủi ro chỉ là bộ dò kém nhạy, và sửa tốn công dựng ô thật nhưng không gấp.
  file: `tests/bang-hang-loc-nguoi-giu.test.tsx`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
