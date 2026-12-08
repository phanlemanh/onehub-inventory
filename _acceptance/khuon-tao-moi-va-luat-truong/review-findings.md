# Review findings: khuon-tao-moi-va-luat-truong (round 2)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Ctrl/Cmd+Enter still saves after a conflict, and brings «Lưu» back**
  Người dùng thấy gì: Sau khi báo xung đột, người dùng vẫn có thể bấm phím tắt Ctrl/Cmd+Enter để lưu lần nữa, và nút «Lưu» hiện lại. Lần lưu này ghi các ô họ đã sửa đè lên giá trị người khác vừa lưu.
  Căn cứ: Chỉ xảy ra khi người dùng chủ động bấm phím tắt sau khi đã thấy báo xung đột, và chỉ đè các ô chính họ đã sửa; người dùng tránh được bằng cách bấm «Thôi», còn sửa thì rẻ nhưng không gấp.
  file: `src/modules/listings/ui/listing-record-edit.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 — tuyên quét LỚP («chỉ gửi ô người đã đổi») nhưng chỉ có một điểm-case, và điểm ấy không đỏ khi bỏ cơ chế touchedOnly**
  Người dùng thấy gì: Hiện không có phép kiểm nào báo đỏ nếu một lần lưu vô tình gửi cả những ô người dùng không đụng tới. Người dùng chưa gặp lỗi gì, nhưng nếu sau này cơ chế ấy hỏng thì có thể không ai biết ngay.
  Căn cứ: Không ảnh hưởng người dùng hiện tại và không mất dữ liệu; rủi ro chỉ là lỗi tương lai khó bị phát hiện, và bổ sung bài kiểm sau này rẻ.
  file: `tests/sua-ca-ho-so.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Two new plugin marketplaces are added without a fixed version, unlike delivery-loop (r1)**
  Người dùng thấy gì: Hai bộ tiện ích mở rộng cho phiên làm việc của AI sẽ tự lấy bản mới nhất, nên hành vi của AI có thể đổi mà kho không đổi gì. Người dùng cuối của sản phẩm không thấy gì.
  Căn cứ: Chỉ ảnh hưởng công cụ làm việc nội bộ, không mất hay lộ dữ liệu của khách, và ghim lại phiên bản sau này rẻ và dễ.
  file: `.claude/settings.json`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (a negative assertion with no positive control): at 768 and 1024 the 'x tren tam' case only checks that things are absent, on locators that could match nothing (r1)**
  Người dùng thấy gì: Một bài kiểm tra tự động về nút Đóng trên thanh bên ở khổ máy tính bảng có thể vẫn xanh dù màn hình đó hỏng hẳn. Người dùng không gặp lỗi trực tiếp, chỉ là lưới an toàn ở chỗ này yếu hơn vẻ ngoài.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu hôm nay, chỉ làm bài kiểm tra kém chắc; có thể bổ sung sau với chi phí thấp.
  file: `tests/e2e/thanh-duoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
