# Review findings: wiki-index-member-owner (round 4)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **decisions.jsonl entry d-20261204T062941Z-28 is stamped 10 minutes after the commit that adds it**
  Người dùng thấy gì: Một dòng trong sổ quyết định của đợt nghiệm thu ghi giờ muộn hơn khoảng 10 phút so với thời điểm thật. Người dùng cuối không thấy gì. Chỉ người đọc sổ để sắp thứ tự các quyết định mới có thể xếp nhầm một dòng.
  Căn cứ: Hậu quả nhẹ: chỉ lệch giờ ghi chép nội bộ, không mất hay lộ dữ liệu, không ảnh hưởng người dùng, và người đọc sổ vẫn đối chiếu được qua mã dòng; ghi lại là đủ.
  file: `_acceptance/wiki-index-member-owner/decisions.jsonl`
  severity: low
  Đề xuất: known-limits

- **Decision d-20261204T052155Z-17 cites a precedent file that does not exist (_acceptance/mau-trang-thai/evals.yaml) (r2 · tệp đã đổi)**
  Người dùng thấy gì: Một ghi chú lý do trong sổ quyết định trỏ tới một tệp không tồn tại. Người dùng cuối không bị ảnh hưởng gì; chỉ người duyệt phải tìm thêm để kiểm chứng tiền lệ.
  Căn cứ: Nhẹ: chỉ là chú thích sai đường dẫn, không mất hay lộ dữ liệu, bản sửa kỹ thuật vẫn đúng, và người duyệt tự tra ra tiền lệ thật được.
  file: `_acceptance/wiki-index-member-owner/decisions.jsonl`
  severity: low
  Đề xuất: known-limits

- **Decision d-…-17 cites a precedent file that does not exist (_acceptance/mau-trang-thai/evals.yaml) (r2 · tệp đã đổi)**
  Người dùng thấy gì: Ghi chú lý do của một quyết định trỏ nhầm sang tệp không có thật, trong khi tiền lệ thật nằm ở tệp khác. Người dùng cuối không thấy gì khác đi.
  Căn cứ: Nhẹ: chỉ sai một dòng dẫn chứng trong hồ sơ nội bộ, không ảnh hưởng dữ liệu hay hành vi sản phẩm, và có thể đính chính bất cứ lúc nào.
  file: `_acceptance/wiki-index-member-owner/decisions.jsonl`
  severity: low
  Đề xuất: known-limits

- **Making identity the owner of Member turns the direct read in imports/store.ts into a cross-module table read, and decision 0062 contradicts itself about it (r1)**
  Người dùng thấy gì: Một phần của hệ thống vẫn đọc thẳng dữ liệu thành viên của công ty thay vì đi qua cửa chính thức. Người dùng không thấy khác gì, nhưng trang ghi quyết định có một câu nói chưa đúng với thực tế và việc dọn nợ này chưa có chỗ nào theo dõi.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu hiện tại, việc này có từ trước và chỉ là nợ về cách tổ chức, sửa lúc nào cũng được và rẻ nếu gộp vào vòng dọn riêng đã nêu.
  file: `wiki/decisions/0062-member-thuoc-identity.md`
  severity: medium
  Đề xuất: known-limits

- **Shape 3: the probe checks that a string is present, but the promise is a relation (Member's owner is the module whose code reads company_members) (r1)**
  Người dùng thấy gì: Phép kiểm tra xem module nào sở hữu dữ liệu thành viên khá lỏng. Nếu sau này ai đó xoá hết phần mã đọc dữ liệu mà còn để lại một dòng ghi chú, phép kiểm tra vẫn báo xanh.
  Căn cứ: Chỉ là lưới an toàn kiểm tra yếu hơn lời hứa, không gây lỗi cho người dùng, và kiểu phá này hiếm vì các kiểm tra khác của kho vẫn chạy.
  file: `_acceptance/wiki-index-member-owner/rang/owner-of-member.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 4: a negative assertion with no positive control (the 'a root line from another tree is caught' test cannot fail) (r1 · tệp đã đổi)**
  Người dùng thấy gì: Một bài kiểm tra trong bộ nghiệm thu luôn qua nên không thật sự bảo vệ điều nó tên là bảo vệ, làm con số bài qua trông chắc hơn thực tế một chút. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ là sự thổi phồng nhỏ của một con số trong công cụ nội bộ, phần kiểm tra thật vẫn có chỗ khác, nên chấp nhận và ghi vết là đủ.
  file: `_acceptance/wiki-index-member-owner/rang/two-way.mjs`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
