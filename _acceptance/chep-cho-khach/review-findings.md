# Review findings: chep-cho-khach (round 4)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New redaction rule and the FloorBand concept were added to the code but not to ontology/**
  Người dùng thấy gì: Cách khách được cho biết tầng theo nấc chạy đúng, nhưng định nghĩa nghiệp vụ của nấc tầng chưa được ghi vào bộ khái niệm chung. Người sau có thể hiểu sai hoặc đặt tên trùng.
  Căn cứ: Không ảnh hưởng gì tới khách hay người dùng hiện tại, chỉ là thiếu tài liệu; bổ sung sau rẻ và không mất dữ liệu.
  file: `src/modules/sharing/public-unit.ts`
  severity: medium
  Đề xuất: known-limits

- **Copy/share is gated by the createShareLink action, but nothing in the ontology was updated**
  Người dùng thấy gì: Quyền chép hoặc gửi căn vẫn dùng tên cũ là tạo link, dù không còn link nào được tạo. Người đọc bảng quyền có thể hiểu nhầm quyền này làm gì.
  Căn cứ: Người dùng vẫn chép và gửi bình thường, chỉ là tên quyền gây hiểu nhầm cho người quản trị; đổi tên sau không mất dữ liệu.
  file: `src/modules/sharing/ui/inventory-send.tsx`
  severity: medium
  Đề xuất: known-limits

- **A failed share is shown as if the person had closed the share sheet**
  Người dùng thấy gì: Trên điện thoại, nếu máy từ chối gửi ảnh thật, màn không báo gì và không gợi ý chép tay. Người dùng tưởng bấm chưa ăn và phải tự đoán cách khác.
  Căn cứ: Không mất dữ liệu và người dùng vẫn tự bấm «Chép» được, nhưng họ không được báo; sửa thêm câu báo lỗi khá rẻ.
  file: `src/modules/sharing/ui/copy-panel.tsx`
  severity: medium
  Đề xuất: new-contract

- **Photos download as soon as units are ticked, before the panel opens, then download again when it opens**
  Người dùng thấy gì: Mỗi lần tích căn, máy đã tải ảnh ngầm rồi bỏ đi và tải lại khi mở ngăn. Trên mạng yếu, trang có thể chậm và tốn dữ liệu di động.
  Căn cứ: Chỉ gây chậm và tốn băng thông, không sai kết quả hay lộ dữ liệu; tải lại trang là hết, sửa sau không đắt.
  file: `src/modules/sharing/ui/copy-panel.tsx`
  severity: medium
  Đề xuất: known-limits

- **Photo preview addresses are never released**
  Người dùng thấy gì: Khi để trang Bảng hàng mở lâu và tích nhiều căn, bộ nhớ trình duyệt đầy dần và máy yếu có thể chậm.
  Căn cứ: Chỉ ảnh hưởng khi mở rất lâu, không mất dữ liệu và tải lại trang là hết.
  file: `src/modules/sharing/ui/copy-panel.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert chuỗi/đếm trong khi lời hứa là QUAN HỆ): đo nút điện thoại so tổng số nút với số thẻ căn, không so từng thẻ có nút riêng**
  Người dùng thấy gì: Phép kiểm nút đủ cao trên điện thoại có thể bỏ sót nút của một căn nếu căn khác có đủ nút. Một nút quá nhỏ ở một căn có thể lọt mà không bị bắt.
  Căn cứ: Chưa có bằng chứng nút nào thực sự nhỏ; rủi ro chỉ là kiểm sót, người dùng gõ nhầm nút nhỏ thì tự thử lại được, siết phép kiểm sau không đắt.
  file: `tests/e2e/chep-cho-khach-nut.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
