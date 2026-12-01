## Trong hợp đồng

(không có phát hiện nào map được vào AC)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Domain/Design: a held decision claims more than the check holds in this repository (structure-first)**
  Người dùng thấy gì: Sổ quyết định và quy tắc cho tác tử nói cổng giữ cả màn mới lẫn nút mới thêm vào màn, nhưng thực tế chỉ giữ hành động mới của mô hình. Màn mới có thể lọt qua mà không ai báo.
  Căn cứ: Chỉ làm lời mô tả hứa nhiều hơn thực tế, không mất dữ liệu và không ảnh hưởng người dùng cuối; sửa là việc nhỏ ở vòng riêng.
  file: `design/decisions.yaml`
  severity: medium
  Đề xuất: known-limits

- **Criteria and tests: the new FALLS_BACK exemption does not show the shallow-clone proof that the list requires**
  Người dùng thấy gì: Lý do ghi cho ngoại lệ bản sao nông hứa chứng cứ rộng hơn phép đo thật đã làm. Chưa có ai chạy toàn bộ bộ kiểm trên bản sao nông của môi trường thử.
  Căn cứ: Rủi ro thấp vì phép đo hẹp hơn vẫn bắt đúng chỗ cần; chỉ cần ghi rõ phạm vi chứng cứ, và job kiểm trên PR đã xanh.
  file: `tests/ci-ban-sao-nong.test.ts`
  severity: low
  Đề xuất: known-limits

- **Evidence: required checks are not green on HEAD**
  Người dùng thấy gì: Hiện kiểm tra bắt buộc của PR còn đỏ vì chưa có báo cáo bằng chứng; PR chưa thể coi là đạt. Báo cáo này sẽ có sau lượt chấm.
  Căn cứ: Đây là bước chưa làm xong theo đúng quy trình, tự hết khi lượt chấm ghi báo cáo, không cần mở việc riêng.
  file: `_acceptance/upgrade-design-assembly-0-109-0/contract.md`
  severity: low
  Đề xuất: wont-fix

- **Records: the wiki log entry has no link to the PR or the record**
  Người dùng thấy gì: Dòng nhật ký wiki không dẫn tới PR hay hồ sơ nghiệm thu, nên người đọc sau khó lần ra nguồn. Nó còn nói quyết định được giữ mà không nêu giới hạn.
  Căn cứ: Chỉ là thiếu đường dẫn trong ghi chép nội bộ, không ảnh hưởng người dùng; người đọc vẫn tìm được qua lịch sử nhánh.
  file: `wiki/log/2026-12-01-05-design-adopt-with-design-assembly-0-109.md`
  severity: low
  Đề xuất: wont-fix

- **structure-first không thấy màn mới hay nút mới thêm vào màn: mục kiểm không khai keys vao/nut, nên cổng xanh trong im lặng**
  Người dùng thấy gì: Khi thêm một màn mới hoặc thêm nút vào màn có sẵn, cổng kiểm vẫn xanh dù chưa khai cấu trúc cho nó. Lỗi này chỉ lộ ra khi có người để ý.
  Căn cứ: Là chỗ hở của lưới kiểm chứ không làm hỏng sản phẩm, đã được ghi trong hợp đồng; sửa bằng một khai báo dữ liệu nhỏ ở vòng riêng.
  file: `design/theme.json`
  severity: medium
  Đề xuất: known-limits

- **Có dòng nguồn bộ biểu tượng lucide-react nhưng adopt không đặt phép kiểm icon-set-pin; ghim lệch khỏi lockfile thì cổng không bắt**
  Người dùng thấy gì: Nếu bộ biểu tượng được nâng phiên bản sau này, bản ghi nguồn và giấy phép có thể lệch mà kiểm tra tự động không báo.
  Căn cứ: Chỉ lệch ghi chép khi nâng phiên bản, không mất dữ liệu và dễ phát hiện lúc nâng; thêm phép kiểm làm đổi các số ghim nên để vòng riêng.
  file: `design/sources/lucide-react.json`
  severity: medium
  Đề xuất: known-limits

- **Shape 6 (path hardcoded to the author's machine): the 'installed plugin' check reads a folder named after the expected version, so it always passes**
  Người dùng thấy gì: Phép đo xác nhận plugin đã cài đúng bản mới chỉ nhìn thư mục mang tên bản đó, nên không chứng minh được bản đang dùng thật là bản đó.
  Căn cứ: Chỉ làm yếu một phép đo nghiệm thu trên máy chủ kho, không ảnh hưởng người dùng; mã công cụ đã được kiểm bằng nhiều phép khác.
  file: `_acceptance/upgrade-design-assembly-0-109-0/rang/matrix.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
