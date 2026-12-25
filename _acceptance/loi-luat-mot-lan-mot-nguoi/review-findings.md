# Review findings: loi-luat-mot-lan-mot-nguoi (round 1)

## Trong hợp đồng

- **Phép đo luat đối chiếu ba lệnh của «Dấu hiệu» với dòng sổ đã bị chính sổ đính chính, không đọc dòng chủ kho thật sự nhận** — `_acceptance/loi-luat-mot-lan-mot-nguoi/rang/do.mjs:47` · medium · AC: AC-1
  source() ghim cứng dòng d-20261224T043144Z-3 và luat (dòng 90-91) dùng dòng ấy làm bằng chứng cho cả câu lẫn ba lệnh gọi, với thông điệp 'the calls differ from the ones the owner approved'. Dòng d-20261224T090447Z-12 của cùng sổ đã đính chính: dòng -3 viết sai, trang chủ kho duyệt không nói lệnh chuyển tiếp và không in dòng dấu hiệu, chỉ câu luật là nguyên văn. Lời nhận thật là dòng d-20261224T090707Z-13 («Nhận cả ba»), và AC-1 đã sửa để viện đúng lời ấy ('dấu hiệu thêm đúng ba lệnh chủ kho đã nhận («Nhận cả ba»)'). do.mjs không được sửa theo: không phép nào đọc dòng -13. Xoá dòng -13 hoặc đổi nó thành lời từ chối thì E1 vẫn xanh, nên vế dấu hiệu của AC-1 không được đo. Chú thích ở dòng 17 và dòng 40 ('What the owner approved', 'from the page he approved') cũng còn nói điều đã đính chính. Tiền lệ loi-luat-zalo-cua-san/rang/do.mjs lấy lời chủ kho từ dòng gate1 có decided_by và bắt nó nêu đúng dòng câu hỏi; bản này bỏ mất ràng buộc đó. Hướng sửa: phần dấu hiệu kiểm dòng gate1 có decided_by mang «Nhận cả ba», phần câu luật giữ dòng -3, và thêm một bản phá cho dòng -13 trong hai-chieu.mjs.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Thay đổi luật SP-3 không có mục nhật ký wiki, dù AGENTS.md đòi và thiết kế của vòng ghi là một bước**
  Người dùng thấy gì: Người dùng sản phẩm không thấy gì khác. Người tra lại lịch sử sau này sẽ không thấy trong nhật ký của kho rằng luật «người bấm gửi» đã thêm vế không gửi hàng loạt.
  Căn cứ: Không ảnh hưởng người dùng và không mất hay lộ dữ liệu; chỉ thiếu vết ghi chép, bổ sung sau rất rẻ.
  file: `PRODUCT-INVARIANTS.md`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
