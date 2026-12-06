# Review findings: pyyaml-tuy-chon (round 2)

## Trong hợp đồng

(không có finding nào map được vào AC)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **A protected (high-tier) file shares a PR with unrelated low-tier changes, against the AGENTS.md rule that such a change goes in its own PR**
  Người dùng thấy gì: Phần sửa cần chủ kho duyệt kỹ nằm lẫn với nhiều thay đổi nhỏ khác, nên việc duyệt chậm hơn và dễ sót. Người dùng cuối không thấy ảnh hưởng nào.
  Căn cứ: Chỉ làm chậm và khó duyệt hơn, không ảnh hưởng người dùng, và chủ kho đã chủ động chọn gộp một vòng nên tách lại tốn công hơn lợi ích.
  file: `tools/repo_ontology.py`
  severity: medium
  Đề xuất: wont-fix

- **The PR #199 description is out of date for a high-tier decision: it leaves out the quoted-key fix (AC-9) and the import-test change**
  Người dùng thấy gì: Người duyệt có thể quyết dựa trên mô tả cũ, thiếu phần sửa khoá trong nháy, nên có thể duyệt mà chưa biết hết thay đổi. Người dùng cuối không thấy ảnh hưởng.
  Căn cứ: Hậu quả nhẹ và tự sửa được ngay bằng cách cập nhật mô tả trước khi duyệt, không mất hay lộ dữ liệu.
  file: `tools/repo_ontology.py`
  severity: medium
  Đề xuất: known-limits

- **The fallback reader accepts and silently misreads text between a quoted flow-map key's closing quote and its ':' (PyYAML rejects it)**
  Người dùng thấy gì: Nếu một tệp YAML của kho viết sai kiểu này, công cụ đọc dự phòng sẽ đọc lệch lặng lẽ thay vì báo lỗi như PyYAML. Hiện không tệp nào trong kho viết như vậy.
  Căn cứ: Chỉ xảy ra với tệp viết sai cú pháp, hiện không có tệp nào như thế, và nếu gặp thì lỗi lộ ra ở bước kiểm sau đó nên người dùng tự gỡ được.
  file: `tools/repo_ontology.py`
  severity: low
  Đề xuất: known-limits

- **A flow map cut off at the end of a line now raises IndexError instead of YamlError, so callers that report invalid YAML crash with a traceback**
  Người dùng thấy gì: Khi một tệp YAML có flow map bị cắt ngang cuối dòng, các công cụ kiểm tra của kho sẽ chết với một đống dòng lỗi kỹ thuật thay vì báo gọn tệp nào sai. Tệp thiết lập của kho có dạng nhiều dòng này đã đi vào đường lỗi đó.
  Căn cứ: Không mất hay lộ dữ liệu và chỉ ảnh hưởng công cụ kiểm tra của nhà phát triển, nhưng thông báo lỗi khó hiểu hơn trước và sửa sớm thì rẻ, nên đáng mở việc riêng.
  file: `tools/repo_ontology.py`
  severity: medium
  Đề xuất: new-contract

- **Shape 5 (claims to cover a whole class but checks one case): E5 claims no assertion was removed or changed, but it only looks at lines that contain a keyword**
  Người dùng thấy gì: Phép kiểm tự động có thể bỏ sót việc ai đó làm yếu một bài kiểm nhiều dòng bằng cách xoá dòng giá trị kỳ vọng. Người dùng cuối không thấy ảnh hưởng.
  Căn cứ: Chỉ là khe hở của công cụ nghiệm thu, chưa có bài kiểm nào thực sự bị làm yếu và người duyệt vẫn thấy khi xem bản so sánh.
  file: `_acceptance/pyyaml-tuy-chon/rang/kiem.py`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
