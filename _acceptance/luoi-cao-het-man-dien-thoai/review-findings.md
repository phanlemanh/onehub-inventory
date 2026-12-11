# Review findings: luoi-cao-het-man-dien-thoai (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Signed eval expectations still count 22 tests and 2 in «edge AC-3», but the spec now has 23 tests and 3 in that group**
  Người dùng thấy gì: Người dùng không thấy gì khác biệt: lưới vẫn cao hết màn như đã hứa. Chỉ là bản ghi kỳ vọng của phép kiểm ghi thiếu một ca, nên người chấm có thể thấy số không khớp và báo đỏ nhầm.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ gây nhầm lẫn khi chấm, sửa lại sau là một dòng chữ rẻ.
  file: `_acceptance/luoi-cao-het-man-dien-thoai/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **giu-dong.mjs prints «2 lines kept» even when lines broke, and a read failure exits 1, the code for broken**
  Người dùng thấy gì: Người dùng cuối không bị ảnh hưởng. Công cụ kiểm có thể in số dòng giữ nguyên sai và nhầm lỗi đọc với lỗi thật, khiến người xem kết quả khó phân biệt.
  Căn cứ: Chỉ làm báo cáo kiểm khó đọc, kết quả vẫn đỏ khi có sự cố; không ảnh hưởng người dùng nên chấp nhận và ghi lại.
  file: `_acceptance/luoi-cao-het-man-dien-thoai/rang/giu-dong.mjs`
  severity: low
  Đề xuất: known-limits

- **E6 expects 2/2, but its filter runs three tests**
  Người dùng thấy gì: Người dùng không thấy khác biệt. Người chấm có thể thấy 3 ca chạy trong khi bản ghi nói 2 và tưởng có lỗi.
  Căn cứ: Hậu quả chỉ là nhầm lẫn lúc chấm, tự hết khi cập nhật bản ghi; không chạm người dùng.
  file: `_acceptance/luoi-cao-het-man-dien-thoai/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **giu-dong always prints "2 lines kept", even when both lines are broken**
  Người dùng thấy gì: Người dùng cuối không bị ảnh hưởng. Dòng tóm tắt của công cụ kiểm có thể tự mâu thuẫn, làm người đọc băn khoăn.
  Căn cứ: Chỉ là chữ in ra gây khó hiểu, tín hiệu đỏ hay xanh vẫn đúng; không ảnh hưởng người dùng.
  file: `_acceptance/luoi-cao-het-man-dien-thoai/rang/giu-dong.mjs`
  severity: low
  Đề xuất: known-limits

- **A git read error in giu-dong exits 1 ("broken") instead of the documented 2 ("cannot read")**
  Người dùng thấy gì: Người dùng cuối không bị ảnh hưởng. Khi công cụ kiểm không đọc được dữ liệu, nó báo như thể lời hứa bị phá, nên khó phân biệt sự cố công cụ với lỗi thật.
  Căn cứ: Kết quả vẫn là đỏ nên không lọt lỗi; chỉ tốn thêm công tìm nguyên nhân, và không chạm người dùng.
  file: `_acceptance/luoi-cao-het-man-dien-thoai/rang/giu-dong.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (khai quét theo số mà không khớp số phần tử): kỳ vọng E1 «22/22» và E6 «2/2» lệch với tệp kiểm thật, 23 ca và 3 ca**
  Người dùng thấy gì: Người dùng không thấy gì. Nếu sau này một ca kiểm bị xoá, số chạy lại khớp bản ghi cũ và không ai nhận ra ca đã mất.
  Căn cứ: Rủi ro chỉ là bỏ sót thay đổi bộ kiểm trong tương lai, không gây hại trực tiếp cho người dùng; sửa lại sau rẻ.
  file: `_acceptance/luoi-cao-het-man-dien-thoai/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (khai giữ cho cả lớp mà chỉ có vài điểm): E4 nói «không lùi cho mọi lưới dùng chung», nhưng không khổ nào rơi vào dải máy tính bảng 768–1023**
  Người dùng thấy gì: Các lưới khác như Liên hệ trên máy tính bảng có thể đổi chiều cao theo bản sửa mà chưa có phép đo nào xác nhận. Nếu có lệch, người dùng sẽ thấy khoảng trống hoặc lưới bị cắt ở màn đó.
  Căn cứ: Lỗi nếu có chỉ là lệch bố cục, tự tải lại không hết nhưng không mất dữ liệu; thêm phép đo cho các lưới khác là việc riêng, đáng ghi để biết.
  file: `_acceptance/luoi-cao-het-man-dien-thoai/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (đòi chuỗi có mặt thay cho đo quan hệ): «2 lines kept» trong dòng kết của giu-dong là hằng số, không phải số đếm**
  Người dùng thấy gì: Người dùng cuối không bị ảnh hưởng. Dòng tóm tắt của công cụ kiểm luôn ghi 2 dòng giữ nguyên dù thực tế đã đổi, nên chỉ mã thoát và số dòng hỏng đáng tin.
  Căn cứ: Tín hiệu thật vẫn có ở phần còn lại nên không lọt lỗi; chỉ gây nhầm khi đọc, không chạm người dùng.
  file: `_acceptance/luoi-cao-het-man-dien-thoai/rang/giu-dong.mjs`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 4/8 lỗi rơi vào file không bộ đo nào phủ (_acceptance/luoi-cao-het-man-dien-thoai/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
