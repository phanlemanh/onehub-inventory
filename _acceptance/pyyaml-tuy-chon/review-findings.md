# Review findings: pyyaml-tuy-chon (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **_flow_key_end ends a quoted flow-map key at a comma or } inside its quotes and misreads it with no error**
  Người dùng thấy gì: Một khoá trong dấu nháy có chứa dấu phẩy hoặc dấu } trong ngoặc nhọn sẽ bị đọc sai âm thầm khi máy không có PyYAML. Hiện chưa tệp YAML nào của kho có dạng này nên chưa ai gặp.
  Căn cứ: Hậu quả có thể nặng vì đọc sai mà không báo lỗi, nhưng chỉ xảy ra khi ai đó viết khoá dạng hiếm này vào tệp YAML, mà kho hiện không có tệp nào như vậy; ghi lại để người viết sau biết, sửa sau cũng không đắt.
  file: `tools/repo_ontology.py`
  severity: medium
  Đề xuất: known-limits

- **The approval card points to the wrong questions: Hỏi-2 and Hỏi-3 are swapped**
  Người dùng thấy gì: Thẻ duyệt chỉ nhầm số thứ tự giữa hai câu hỏi, nên người duyệt có thể mở nhầm câu khi đọc. Nội dung hai câu vẫn đúng và chủ kho đã duyệt vòng này rồi.
  Căn cứ: Chỉ là nhầm số trên một tấm thẻ đã được duyệt, không mất hay lộ dữ liệu và không ảnh hưởng người dùng sản phẩm; sửa lại không đem thêm giá trị.
  file: `_acceptance/pyyaml-tuy-chon/card-plain.json`
  severity: low
  Đề xuất: wont-fix

- **Fallback flow-map reader now splits quoted keys at a comma or brace: silent misread (regression)**
  Người dùng thấy gì: Khi máy không có PyYAML, một khoá có dấu nháy chứa dấu phẩy trong ngoặc nhọn bị tách làm hai và ra dữ liệu sai mà không báo lỗi. Các tệp YAML hiện có của kho không dính trường hợp này.
  Căn cứ: Đọc sai âm thầm là loại lỗi đáng ngại, nhưng chỉ chạm tới dạng khoá hiếm mà kho chưa dùng, và người viết có thể tránh bằng cách đặt tên khoá khác; ghi lại là đủ cho đến khi có tệp cần dạng này.
  file: `tools/repo_ontology.py`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims a whole class, measures only point cases): the 'key with no value in a flow map' axis is backed by two trailing-key cases, and the change it should catch is a silent misread of quoted keys**
  Người dùng thấy gì: Bộ kiểm chỉ thử vài ca khoá không giá trị cụ thể, nên không bắt được việc đọc sai khoá có dấu nháy chứa dấu phẩy. Phần này được ghi nhận như một chỗ chưa được kiểm.
  Căn cứ: Đây là chỗ bộ kiểm còn mỏng chứ không phải lỗi mới với người dùng, và cùng gốc với việc khoá có dấu nháy bị đọc sai; ghi lại để lần sau mở rộng bộ kiểm khi cần.
  file: `_acceptance/pyyaml-tuy-chon/rang/kiem.py`
  severity: high
  Đề xuất: known-limits

- **Shape 3 (asserts presence or a count while the promise is a relation between values): AC-3 skips the only file whose reading changed, so 'only what failed before changes' is never checked**
  Người dùng thấy gì: Bộ kiểm không so kết quả của tệp duy nhất mà bộ đọc cũ không đọc được với PyYAML. Kiểm tay thì kết quả hiện đúng, nên chưa có gì sai với người dùng.
  Căn cứ: Không có lỗi thật nào được phát hiện, chỉ là một phép so còn thiếu và kết quả hiện đã đúng; nếu sau này tệp đó đổi thì mới cần bổ sung, nên ghi lại là đủ.
  file: `_acceptance/pyyaml-tuy-chon/rang/kiem.py`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
