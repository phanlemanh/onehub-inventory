# Review findings: wiki-index-member-owner

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Making identity the owner of Member turns the direct read in imports/store.ts into a cross-module table read, and decision 0062 contradicts itself about it**
  Người dùng thấy gì: Một phần của hệ thống vẫn đọc thẳng dữ liệu thành viên của công ty thay vì đi qua cửa chính thức. Người dùng không thấy khác gì, nhưng trang ghi quyết định có một câu nói chưa đúng với thực tế và việc dọn nợ này chưa có chỗ nào theo dõi.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu hiện tại, việc này có từ trước và chỉ là nợ về cách tổ chức, sửa lúc nào cũng được và rẻ nếu gộp vào vòng dọn riêng đã nêu.
  file: `wiki/decisions/0062-member-thuoc-identity.md`
  severity: medium
  Đề xuất: known-limits

- **Shape 3: the probe checks that a string is present, but the promise is a relation (Member's owner is the module whose code reads company_members)**
  Người dùng thấy gì: Phép kiểm tra xem module nào sở hữu dữ liệu thành viên khá lỏng. Nếu sau này ai đó xoá hết phần mã đọc dữ liệu mà còn để lại một dòng ghi chú, phép kiểm tra vẫn báo xanh.
  Căn cứ: Chỉ là lưới an toàn kiểm tra yếu hơn lời hứa, không gây lỗi cho người dùng, và kiểu phá này hiếm vì các kiểm tra khác của kho vẫn chạy.
  file: `_acceptance/wiki-index-member-owner/rang/owner-of-member.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 4: a negative assertion with no positive control (the 'a root line from another tree is caught' test cannot fail)**
  Người dùng thấy gì: Một bài kiểm tra trong bộ nghiệm thu luôn qua nên không thật sự bảo vệ điều nó tên là bảo vệ, làm con số bài qua trông chắc hơn thực tế một chút. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ là sự thổi phồng nhỏ của một con số trong công cụ nội bộ, phần kiểm tra thật vẫn có chỗ khác, nên chấp nhận và ghi vết là đủ.
  file: `_acceptance/wiki-index-member-owner/rang/two-way.mjs`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
