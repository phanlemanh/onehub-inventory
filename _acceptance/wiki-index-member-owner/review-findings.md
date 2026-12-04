# Review findings: wiki-index-member-owner (round 3)

## Trong hợp đồng

- **rang/e2.sh breaks this record's own rule for probes in rang/ (AC-6 and the evals.yaml header)** — `_acceptance/wiki-index-member-owner/rang/e2.sh:6` · medium · AC: AC-6
  Commit f09b6261 added E2 as a script in this record's rang/. This record sets a rule for every probe in that folder, in two places. The evals.yaml header (lines 3-4) says each probe finds the tree root from its own location, or from --root, and prints a '<name>: root <root>' line. AC-6 in contract.md says every probe in rang/ must be run on the tree under test and on a broken copy, and must print the root it measured. e2.sh does neither of these. It takes the root from `git rev-parse --show-toplevel`, which depends on the folder the command is run from, not on where the script lives. It prints no root line and accepts no --root. two-way.mjs (E6) does not cover it. E6 still pins 'tests 10' / 'pass 10', so it stays green while AC-6 is no longer true for every probe in rang/. Sibling records do keep a .sh in rang/ this way, for example vai-dang-nhap-khong-dat-lai/rang/e5.sh, but those records do not make this promise. Possible fixes (not applied): (a) narrow AC-6 and the evals.yaml header to the .mjs probes, with a supersedes decision line in decisions.jsonl; or (b) give e2.sh a root line and --root, and add it to two-way.mjs.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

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

- **Shape 4: a negative assertion with no positive control (the 'a root line from another tree is caught' test cannot fail) (r1)**
  Người dùng thấy gì: Một bài kiểm tra trong bộ nghiệm thu luôn qua nên không thật sự bảo vệ điều nó tên là bảo vệ, làm con số bài qua trông chắc hơn thực tế một chút. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ là sự thổi phồng nhỏ của một con số trong công cụ nội bộ, phần kiểm tra thật vẫn có chỗ khác, nên chấp nhận và ghi vết là đủ.
  file: `_acceptance/wiki-index-member-owner/rang/two-way.mjs`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
