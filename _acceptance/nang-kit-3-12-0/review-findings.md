# Review findings: nang-kit-3-12-0 (round 1)

## Trong hợp đồng

Không có finding nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Mất mạng thì phép đo thoát 1 (đỏ) thay vì 2 (không chạy được)**
  Người dùng thấy gì: Khi mạng chập chờn, lượt kiểm báo trượt thay vì báo chưa chạy được. Người đọc có thể tưởng bản nâng hỏng.
  Căn cứ: Chỉ gây báo trượt oan lúc mạng lỗi, không đụng dữ liệu hay người dùng sản phẩm, và chạy lại khi có mạng là hết.
  file: `_acceptance/nang-kit-3-12-0/rang/kit.mjs`
  severity: medium
  Đề xuất: known-limits

- **Ca check-dropped ghim cứng 47/48 trong khi evals và kế hoạch nói so theo merge-base**
  Người dùng thấy gì: Nếu nhánh chính thêm hay bớt một phép soát thiết kế rồi được gộp về, bài tự kiểm của hồ sơ nâng cấp này sẽ báo đỏ dù không có gì hỏng.
  Căn cứ: Chỉ gây báo đỏ oan cho người làm, không chạm người dùng hay dữ liệu, và dễ nhận ra khi xảy ra.
  file: `_acceptance/nang-kit-3-12-0/rang/two-way.mjs`
  severity: low
  Đề xuất: known-limits

- **Bộ đệm kit dùng chung chỉ soát HEAD, không soát tệp trên đĩa trước khi chạy**
  Người dùng thấy gì: Nếu bản kit tải tạm trên máy bị sửa hay bị dọn mất vài tệp, phép đo vẫn có thể báo là đã đo đúng bản phát hành.
  Căn cứ: Chưa xảy ra kết quả sai nào, không lộ dữ liệu, và xoá thư mục tạm là gỡ được.
  file: `_acceptance/nang-kit-3-12-0/rang/kit.mjs`
  severity: low
  Đề xuất: known-limits

- **Chốt «this tree is inside a batch» của E8 không bao giờ nổ: inBatch hỏi bản clone tạm, không hỏi cây thật**
  Người dùng thấy gì: Hồ sơ hứa rằng chạy phép đo từ một phiên đang thuộc dãy của đợt thì bị dừng, nhưng thực tế nó vẫn chạy tiếp và có thể báo xanh.
  Căn cứ: Phép đo vẫn chạy trên bản chép tách khỏi đợt nên kết quả không bị lệch theo, không chạm người dùng hay dữ liệu.
  file: `_acceptance/nang-kit-3-12-0/rang/s4-args.mjs`
  severity: medium
  Đề xuất: known-limits

- **Bộ đệm kit được dùng lại khi cây tệp đã hỏng: chỉ kiểm HEAD và thẻ, nên phép đo có thể xanh giả**
  Người dùng thấy gì: Khi bản kit tải tạm trên máy bị mất tệp, một phép đo vẫn báo xanh còn phép khác báo đỏ oan, và bản tải không tự dựng lại.
  Căn cứ: Cần hỏng tệp tạm mới gặp, không chạm người dùng hay dữ liệu, và xoá bản tải tạm rồi chạy lại là gỡ được.
  file: `_acceptance/nang-kit-3-12-0/rang/kit.mjs`
  severity: medium
  Đề xuất: known-limits

- **tagProps âm thầm bỏ mọi prop còn lại khi không tìm được ngoặc đóng, rồi template-use coi như đã đọc đủ**
  Người dùng thấy gì: Khi trang mẫu bắt đầu khai thuộc tính khuôn, một chữ có dấu nháy đơn trên màn có thể làm cổng thiết kế báo đỏ oan hoặc bỏ lọt một chỗ lệch mà không nói gì.
  Căn cứ: Chưa trang nào khai nên hôm nay chưa ảnh hưởng ai, không chạm dữ liệu, và sửa lỗi công cụ này đã được để ngoài phạm vi.
  file: `tools/design-assembly/template-uses.mjs`
  severity: medium
  Đề xuất: known-limits

- **Prop viết trước một spread được tính là «read alike» dù spread phía sau có thể ghi đè**
  Người dùng thấy gì: Cổng thiết kế có thể báo các chỗ dùng một khuôn giống nhau trong khi thực tế một chỗ có thể hiển thị khác.
  Căn cứ: Chỉ tác động khi có trang khai thuộc tính khuôn mà hôm nay chưa trang nào khai, không chạm dữ liệu người dùng.
  file: `tools/design-assembly/template-use.mjs`
  severity: low
  Đề xuất: known-limits

- **isTemplate ghi nhớ kết quả false sai khi các tệp export lại thành vòng, làm mất chỗ dùng**
  Người dùng thấy gì: Trong trường hợp hiếm khi các tệp xuất lại lẫn nhau thành vòng, cổng thiết kế có thể bỏ sót một chỗ dùng khuôn và để lọt chỗ lệch.
  Căn cứ: Cần một cách tổ chức mã bất thường mới gặp, không chạm dữ liệu, và sửa công cụ này đã để ngoài phạm vi.
  file: `tools/design-assembly/template-uses.mjs`
  severity: low
  Đề xuất: known-limits

- **template-uses --files với đường dẫn không khớp trả «0 templates this change touches», thoát 0**
  Người dùng thấy gì: Người hỏi thay đổi của mình chạm khuôn nào, nếu gõ tên tệp theo kiểu khác, sẽ được trả lời là không chạm khuôn nào dù thực tế có.
  Căn cứ: Đây là lệnh chỉ đọc để tham khảo, gõ lại tên tệp cho đúng là có kết quả, không mất hay lộ dữ liệu.
  file: `tools/design-assembly/template-uses.mjs`
  severity: low
  Đề xuất: known-limits

- **kindCounts nuốt mọi lỗi đọc nguồn và trả về số 0 như một số đo thật**
  Người dùng thấy gì: Khi công cụ không đọc được mã nguồn, dòng về khuôn biến mất khỏi bản kiểm tra thiết kế như thể kho không có khuôn nào.
  Căn cứ: Chỉ mất một dòng thông tin trong báo cáo khi có lỗi đọc, không chạm người dùng cuối hay dữ liệu.
  file: `tools/design-assembly/template-uses.mjs`
  severity: low
  Đề xuất: known-limits

- **Lời từ chối của --base bị báo nhầm thành «this repository cannot be read»**
  Người dùng thấy gì: Gõ sai mốc so sánh thì công cụ báo là không đọc được kho, thay vì nói mốc ấy không tồn tại.
  Căn cứ: Lệnh vẫn từ chối đúng và lời kèm theo vẫn nêu mốc sai, người dùng gõ lại là xong.
  file: `tools/design-assembly/template-uses.mjs`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 2 (fixture viết tay, không round-trip) + 4 (âm tính một mình): chốt «phiên thuộc một dãy» của E8 không bao giờ đỏ được**
  Người dùng thấy gì: Bài tự kiểm không thật sự chứng minh được phép đo biết mình đang chạy trong một dãy của đợt, và thực tế nó không nhận ra.
  Căn cứ: Không đổi kết quả so hai kit trên bản chép tách riêng, không chạm người dùng hay dữ liệu.
  file: `_acceptance/nang-kit-3-12-0/rang/two-way.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ đo điểm): «tệp kit mà executor chạy không đổi» chỉ so bốn tệp vào, bỏ thư viện chúng nạp, trong đó có một tệp đã đổi**
  Người dùng thấy gì: Một phần mã mà công cụ bản đồ sản phẩm dùng đã đổi giữa hai bản kit, và hồ sơ không so kết quả của nó trước và sau khi nâng.
  Căn cứ: Ảnh hưởng tới bản đồ sản phẩm nội bộ, không chạm dữ liệu khách, và nếu lệch thì thấy được rồi sửa hay lùi bản sau.
  file: `_acceptance/nang-kit-3-12-0/rang/kit-diff.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
