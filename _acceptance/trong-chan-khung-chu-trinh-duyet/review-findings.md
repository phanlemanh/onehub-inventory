## Trong hợp đồng

- **Hình dạng 3 — chỉ kiểm từng khổ dưới một ngưỡng, trong khi lời hứa là các khổ phải BẰNG NHAU (E2, chân khung)** — `tests/e2e-db/vp13.spec.ts:188` · medium · AC: AC-2
  E2 trong evals.yaml hứa: khoảng từ mép phải nút «Lưu» tới mép phải khung phải bằng nhau ở cả bốn khổ 360, 414, 1024, 1440, lệch tối đa 1 px. Lời hứa này là quan hệ giữa bốn giá trị đo. Nhưng bài «chân khung» chạy riêng ở từng khổ, tính `gap = f!.x + f!.width - (b!.x + b!.width)` rồi chỉ kiểm `expect(gap, ...).toBeLessThanOrEqual(25)` (dòng 186–188). Bài không lưu khoảng cách của khổ nào để so với khổ khác. Vì vậy chẳng hạn 2 px ở 360 và 24 px ở 1440 vẫn xanh, dù lời hứa (±1 px) đã sai. Kiểm thêm «nút nằm ở nửa phải khung» (dòng 189) cũng chỉ là ngưỡng trên một khổ. Lời hứa so sánh giữa các khổ hiện không có phép kiểm nào. Thông điệp ghim cũng lệch so với chiều đỏ của E2: bài in 'save button is not at the right end of the frame footer', còn E2 đòi 'footer action not at the frame end at 360'.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Trang bắt mọi địa chỉ lạ trong nhóm (app) trả 404 mềm (mã 200) và nuốt cả đường /api/v1 không tồn tại**
  Người dùng thấy gì: Người đã đăng nhập mở địa chỉ không có vẫn thấy đúng màn «Không tìm thấy trang», nhưng máy dò hay công cụ theo dõi sẽ tưởng đó là trang thật. Một chương trình gọi nhầm đường dẫn của hệ thống sẽ nhận trang web hoặc bị chuyển sang đăng nhập, thay vì báo không có.
  Căn cứ: Người dùng thường không thấy khác biệt và chỉ ảnh hưởng máy dò hay chương trình gọi sai đường, nên hậu quả nhẹ, không mất dữ liệu; sửa sau không đắt.
  file: `src/app/(app)/[...missing]/page.tsx`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
