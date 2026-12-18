# Review findings: bang-hang-cot-trai-gap (round 2)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **geoSections still takes `words.all` but no longer uses it; its doc comment still describes «Tất cả»**
  Người dùng thấy gì: Người dùng không thấy gì khác: cột trái vẫn hiện đúng tên dự án. Chỉ là người sửa mã sau này có thể hiểu nhầm rằng chữ «Tất cả» vẫn còn hiện ở đâu đó.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ gây nhầm cho người làm tiếp, dọn lúc nào cũng rẻ.
  file: `src/modules/listings/ui/geo-tree.ts`
  severity: low
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình 4): AC-5 (c)/(d) bấm mũi tên P2 nhưng không xác nhận P2 đã mở trước khi kiểm «đã gập»**
  Người dùng thấy gì: Bài kiểm tự động có thể báo xanh dù cú bấm mở dự án không làm gì. Nếu sau này cột quên trạng thái gập khi tải lại, bài kiểm này có thể không phát hiện.
  Căn cứ: Hành vi thật chưa được chứng minh là sai, chỉ là lưới an toàn hơi lỏng; người dùng không bị ảnh hưởng ngay và có thể siết bài kiểm sau.
  file: `tests/e2e-db/bang-hang-cot-trai-gap.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình 4): AC-9 cột Liên hệ chỉ đếm place-fold = 0, không có đối chứng dương rằng cột đã vẽ; Cài đặt và «mục như trên main» không được đo**
  Người dùng thấy gì: Bài kiểm không chứng minh được cột trái của Liên hệ và Cài đặt vẫn giữ nguyên như trước; nếu chúng đổi nhầm, có thể không bị bắt.
  Căn cứ: Rủi ro chỉ là bỏ sót một thay đổi ngoài ý muốn ở màn phụ, thấy được ngay bằng mắt và sửa dễ.
  file: `tests/e2e-db/bang-hang-cot-trai-gap.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình 4): AC-2 «toà không có mũi tên» dò theo tên đọc được, không theo data-slot=place-fold; thông điệp 'building <tên> has a fold' không có chỗ ném**
  Người dùng thấy gì: Một mũi tên không có nhãn đặt nhầm ở toà hay dãy có thể lọt qua bài kiểm tự động và hiện ra cho người dùng.
  Căn cứ: Lỗi nếu có chỉ là mũi tên thừa nhìn thấy ngay, không mất dữ liệu, tải lại hay sửa nhanh.
  file: `tests/e2e-db/bang-hang-cot-trai-gap.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình 4): AC-5 (e) lọc dở chờ cứng 500 ms rồi so cột không đổi, không xác nhận bộ lọc đã áp**
  Người dùng thấy gì: Khi gõ dở bộ lọc, bài kiểm có thể xanh dù bộ lọc chưa kịp áp, nên khó bắt lỗi cột đổi bất ngờ lúc đang gõ.
  Căn cứ: Chỉ làm lưới kiểm lỏng, hành vi người dùng chưa bị chứng minh sai và không mất gì.
  file: `tests/e2e-db/bang-hang-cot-trai-gap.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Assert «có mặt» thay cho QUAN HỆ (hình 3): AC-7 «mặc định của ngăn bằng máy tính» đo bằng vị từ tuyệt đối «không dự án nào mở»**
  Người dùng thấy gì: Trên điện thoại, ngăn cột trái có thể mở khác máy tính khi vào bằng đường dẫn có sẵn nơi mà bài kiểm không phát hiện.
  Căn cứ: Chưa có dấu hiệu lệch thật; nếu có thì người dùng chỉ thấy nhánh gập khác, bấm mũi tên là xong.
  file: `tests/e2e-db/bang-hang-cot-trai-gap.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Assert «có mặt/đếm» thay cho QUAN HỆ (hình 3): bai-cu.sh giữ bài cũ bằng cách đếm số ca và số expect(, không so từng phép kiểm**
  Người dùng thấy gì: Công cụ canh việc không bớt phép kiểm của bài cũ chỉ đếm số lượng, nên một phép kiểm bị thay bằng phép yếu hơn vẫn qua mà không ai biết.
  Căn cứ: Không ảnh hưởng người dùng trực tiếp; là lưới an toàn cho đội làm sau, các thay đổi hiện tại đã được ghi rõ.
  file: `_acceptance/bang-hang-cot-trai-gap/rang/bai-cu.sh`
  severity: medium
  Đề xuất: known-limits

- **Fixture VIẾT TAY đúng khuôn bên đọc (hình 2): ca phá «số đếm» ở AC-1 e2e cắm <span> vào trong <a>, đúng chỗ hàm kiểm duy nhất nhìn**
  Người dùng thấy gì: Nếu cột trái vô tình hiện số đếm ở ngoài chỗ bài kiểm trình duyệt nhìn, bài ấy sẽ không bắt được.
  Căn cứ: Bài kiểm đơn vị đã quét rộng hơn nên rủi ro thấp; số thừa nếu có chỉ là lỗi hiển thị nhỏ, sửa rẻ.
  file: `tests/e2e-db/bang-hang-cot-trai-gap.spec.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
