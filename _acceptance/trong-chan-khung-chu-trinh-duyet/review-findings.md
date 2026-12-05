# Review findings: trong-chan-khung-chu-trinh-duyet (round 2)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E9 and E11 still point at the old path of the unknown-address page, so changes to its new place are not tied to those checks**
  Người dùng thấy gì: Trang báo địa chỉ lạ vẫn hiện đúng cho người dùng. Chỉ có việc: nếu sau này ai sửa trang đó thì hai bài đo liên quan có thể không tự được chấm lại.
  Căn cứ: Người dùng không thấy hậu quả nào ngay, chỉ là lưới an toàn về sau bị hụt; sửa sau rẻ và không mất dữ liệu.
  file: `_acceptance/trong-chan-khung-chu-trinh-duyet/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **The not-found pictures that E11 grades were taken before the route move that changed what that page sends back**
  Người dùng thấy gì: Ảnh dùng để chấm trang «Không tìm thấy trang» chụp trước lần sửa cuối, nên người chấm có thể đang xem bản cũ. Người dùng thật không bị ảnh hưởng.
  Căn cứ: Không ảnh hưởng người dùng; chụp lại ảnh rẻ và làm được bất cứ lúc nào trước khi chấm.
  file: `_acceptance/trong-chan-khung-chu-trinh-duyet/evidence/E11-network.txt`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (đo có mặt thay vì quan hệ): phép đo chân khung thuế phí bỏ mất mốc tuyệt đối, chỉ còn so các bề rộng với nhau**
  Người dùng thấy gì: Phép kiểm vị trí nút Lưu có thể bỏ sót trường hợp nút cách xa mép phải đều ở mọi khổ màn hình. Hiện nút vẫn nằm đúng chỗ.
  Căn cứ: Nút Lưu hiện đặt đúng, rủi ro chỉ xảy ra nếu sau này ai đó làm lệch mà phép kiểm không báo; người dùng tự thấy và sửa sau rẻ.
  file: `tests/e2e-db/vp13.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Trang bắt mọi địa chỉ lạ trong nhóm (app) trả 404 mềm (mã 200) và nuốt cả đường /api/v1 không tồn tại (r1)**
  Người dùng thấy gì: Người đã đăng nhập mở địa chỉ không có vẫn thấy đúng màn «Không tìm thấy trang», nhưng máy dò hay công cụ theo dõi sẽ tưởng đó là trang thật. Một chương trình gọi nhầm đường dẫn của hệ thống sẽ nhận trang web hoặc bị chuyển sang đăng nhập, thay vì báo không có.
  Căn cứ: Người dùng thường không thấy khác biệt và chỉ ảnh hưởng máy dò hay chương trình gọi sai đường, nên hậu quả nhẹ, không mất dữ liệu; sửa sau không đắt.
  file: `src/app/(app)/[...missing]/page.tsx`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/3 lỗi rơi vào file không bộ đo nào phủ (_acceptance/trong-chan-khung-chu-trinh-duyet/evals.yaml, _acceptance/trong-chan-khung-chu-trinh-duyet/evidence/E11-network.txt) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
