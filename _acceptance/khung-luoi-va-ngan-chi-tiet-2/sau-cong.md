# Việc thêm sau Cổng Phạm vi (giám sát G-2911-48, 29/11) — không đổi thẻ đang chờ chủ kho

Ghi dưới dạng sửa sau Cổng Phạm vi (dòng sổ sau seal, trình ở Cổng Bằng chứng):

1. Tệp họ có chỗ cho SÁU hàng: thêm 3d `sua-nhanh-tren-dien-thoai` (khe `record-quick-edit` ở phần tóm tắt, tệp
   `record-parts/quick-edit.tsx`; không nút chính, không đổi thứ tự) và 13 `so-chu-nha` (phần 9 Chủ nhà; «Gỡ chủ nhà ghi
   nhầm» theo luật «…»). Đã ghi vào `design/patterns/ho-so-can.md` — không đổi thứ tự, không thêm nút chính, nên không
   chạm hai câu đang chờ chủ kho. Khi dựng: tạo thêm tệp khe `quick-edit.tsx`; AC-4 đếm khe của 15, 19b, 3c, 12, 3d, 13.
2. Thêm eval khuôn (`cmd: config:executors.design.khuon`, kho đã nối) cho nhóm `ho-so-can`, kèm ca phá: một phần dựng
   NGOÀI khe (thêm thẳng `<section data-slot>` vào `listing-record-full.tsx`) thì bước chấm khuôn đỏ, thông điệp ghim
   tên phần. Không có eval này thì lượt chấm không mở (`s4-args` đòi eval khuôn cho hồ sơ chạm vùng một nhóm).
