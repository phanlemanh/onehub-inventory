# Review findings: dung-he-theo-figma (round 1)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Check 10 (Tier): xoá bộ kiểm cách ly SP-1 không còn bị nâng bậc**
  Người dùng thấy gì: Xoá hoặc sửa bài kiểm cách ly dữ liệu giữa các sàn có thể được xếp vào mức không cần người duyệt kỹ. Hiện vẫn có một bước chữ ký chặn lại nên chưa lọt thật.
  Căn cứ: Hậu quả có thể nặng vì liên quan cách ly dữ liệu giữa các sàn, nhưng hiện còn người chặn và sửa sau không đắt, nên đáng đăng thành việc riêng.
  file: `tools/autonomy.py`
  severity: medium
  Đề xuất: new-contract

- **Check 11 (Records): mô tả PR #161 không khớp HEAD**
  Người dùng thấy gì: Mô tả PR nói chưa đổi giá trị nào và còn 13 câu chờ, trong khi thực tế màu và bo góc đã đổi và chủ kho đã trả lời. Người duyệt có thể hiểu sai phạm vi thay đổi.
  Căn cứ: Chỉ gây hiểu nhầm cho người đọc, không ảnh hưởng người dùng cuối, và viết lại mô tả là việc nhanh, rẻ.
  file: `_acceptance/dung-he-theo-figma/contract.md`
  severity: medium
  Đề xuất: known-limits

- **Check 11 (Records): đổi luật tự chủ mà không có trang quyết định**
  Người dùng thấy gì: Trang quyết định cũ về quản trị tác tử còn ghi mức cao cho các bộ kiểm quan trọng, nay đã sai. Người đọc sau này có thể tin vào luật không còn đúng.
  Căn cứ: Không ảnh hưởng người dùng cuối và dễ bổ sung sau bằng một trang ghi chép.
  file: `wiki/log/2026-12-01-03-autonomy-defaults-follow-the-proposed-st.md`
  severity: low
  Đề xuất: known-limits

- **Check 9 (Design / AGENTS.md): «bậc low tự gộp» không còn đúng**
  Người dùng thấy gì: Tài liệu hướng dẫn tác tử vẫn nói PR bậc thấp tự gộp, nhưng thực tế không có gì tự gộp. Tác tử có thể chờ một việc không bao giờ xảy ra.
  Căn cứ: Chỉ làm tác tử chờ nhầm, không mất dữ liệu, và sửa hai câu là xong.
  file: `AGENTS.md`
  severity: low
  Đề xuất: known-limits

- **Check 8 (CI): bước khôi phục bộ nhớ đệm của job e2e không bao giờ chạy**
  Người dùng thấy gì: Một bước trong quy trình kiểm tự động không bao giờ chạy. Không ảnh hưởng người dùng và không gây lỗi an toàn.
  Căn cứ: Chỉ là mã thừa, không hại gì, và tệp quy trình do chủ mã gộp nên không đáng mở việc riêng.
  file: `.github/workflows/ci.yml`
  severity: low
  Đề xuất: wont-fix

- **Evidence: CI của PR #161 chưa xanh**
  Người dùng thấy gì: Phép kiểm tự động của PR còn đỏ vì lượt chấm chưa viết báo cáo bằng chứng. Chưa thể coi PR là đã đạt.
  Căn cứ: Đây là trạng thái tạm thời, tự hết khi báo cáo được viết và chạy lại.
  file: `_acceptance/dung-he-theo-figma/contract.md`
  severity: low
  Đề xuất: known-limits

- **Shape 1 (measures the instruction, not the output): the acceptance-gate tier is worked out from config.yaml with autonomy.py's glob rule instead of taken from the gate**
  Người dùng thấy gì: Phép đo bậc duyệt tự tính lại thay vì chạy cổng thật, nên có thể báo đúng trong khi cổng thật phân loại khác. Người duyệt có thể tin một kết quả chưa được đo thật.
  Căn cứ: Chỉ làm giảm độ tin cậy của một phép đo nội bộ, không ảnh hưởng người dùng, và sửa cần việc riêng.
  file: `_acceptance/autonomy-defaults/rang/lib.mjs`
  severity: medium
  Đề xuất: new-contract

- **Shape 3 (asserts presence when the promise is a relation): 'every difference has a question' is checked only by the question file existing**
  Người dùng thấy gì: Phép đo chỉ kiểm có tệp câu hỏi, không kiểm câu hỏi có thật sự nhắc đến vai màu. Một vai có thể lọt mà không ai hỏi chủ kho.
  Căn cứ: Rủi ro nhẹ vì chủ kho còn xem phiếu khi ký, và phép đo có thể siết sau mà không ảnh hưởng người dùng.
  file: `_acceptance/dung-he-theo-figma/rang/every-difference-asked.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims to cover a whole class but checks a hand-picked list): the colour-role matrix leaves out 2 of the 40 roles in design/tokens.json and nothing checks that it is complete**
  Người dùng thấy gì: Hai màu nghịch đảo của hệ không nằm trong bảng so với Figma, nên nếu chúng lệch cũng không ai biết.
  Căn cứ: Chỉ hai màu trong bốn mươi, ít dùng, nếu lệch thì nhìn ra và sửa dễ.
  file: `_acceptance/dung-he-theo-figma/rang/matrix.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 1 (measures the instruction, not the output): the screen check reads CSS variables through a probe element, not the colours real surfaces paint**
  Người dùng thấy gì: Phép đo màu trên màn chỉ đọc giá trị khai báo, không đọc màu thật mà nền và chữ hiển thị. Một chỗ dùng sai màu vẫn có thể qua.
  Căn cứ: Nhẹ vì bài axe tương phản và việc xem màn của chủ kho vẫn bắt được lỗi hiển thị, và tự sửa được.
  file: `_acceptance/dung-he-theo-figma/rang/man-mau.pw.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shapes 4/5 (no matching filter alone counts as proof; a fixed keyword list stands for 'no filter'): the whole-suite claim rests on a short keyword list**
  Người dùng thấy gì: Phép kiểm xác nhận chạy đủ bộ bài trình duyệt chỉ dò vài từ khoá nên có thể bỏ sót cách thu hẹp khác. Không ảnh hưởng trực tiếp người dùng.
  Căn cứ: Rủi ro thấp vì chưa có dấu hiệu bộ bài bị thu hẹp, và cách sửa tốn nhiều hơn hậu quả.
  file: `_acceptance/e2e-main-only/rang/suite.py`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
