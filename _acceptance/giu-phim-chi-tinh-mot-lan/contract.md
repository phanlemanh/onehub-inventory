---
schema_version: 1
feature: Giữ phím Enter ở phần Chủ nhà thì chỉ tính một lần
slug: giu-phim-chi-tinh-mot-lan
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: signed-off
design_doc: _acceptance/giu-phim-chi-tinh-mot-lan/design.md
approved_by: Manh Phan
approved_at: 2027-01-02
---

# Acceptance Contract: giu-phim-chi-tinh-mot-lan

## Context

Hàng phát sinh từ Ngoài-1 và Ngoài-2 của NQ-F, hai điều chủ kho đã nhận là hạn chế khi ký ngày 2/1/2027. Chủ kho trả lời «Mở hàng
riêng» lúc 04:46 cùng ngày. Lời ấy là «có làm». Phạm vi duyệt cùng ngày: «Duyệt như khuyên», cả phần Chủ nhà, làm trước CT-1.

Trong phần Chủ nhà, Enter ở ô chữ và Esc đã được tính một lần. Enter bấm trên một nút thì chưa: nút làm xong việc, tiêu điểm sang nút kế,
và phím còn giữ bấm luôn nút ấy. Lúc ghi mới, bản đang chạy đã như vậy. Lúc sửa thì có từ NQ-F.

Dựng trên NQ-E và NQ-F. Vào nhánh chính trước lần lên bản thật ngày 8/1/2027.

Source input: Ngoài-1, Ngoài-2 của `mot-cho-luu-lien-he-va-chu-nha` · lời chủ kho 2/1/2027 04:46

## Criteria

- AC-1: Given đang ghi mới hay đang sửa một chủ nhà, ở Bảng hàng và ở Hôm nay, When bấm Enter trên «Thôi», «Lưu» hay «Bỏ thay đổi» rồi giữ phím, Then việc của nút ấy chạy đúng một lần và ô đóng; không ô nào tự mở lại, không menu nào tự mở, không số điện thoại nào được hỏi hay hiện ra, và sổ mở số không có dòng nào thêm; tiêu điểm đứng ở «Ghi chủ nhà» sau khi ghi mới, ở «…» của đúng chủ nhà ấy sau khi sửa.
- AC-2: Given phần Chủ nhà, When bấm Enter rồi giữ phím trên một nút khác của phần ấy, Then cũng chỉ tính một lần: «…» mở menu và chờ chọn; «Hiện số» hiện số của một người, một lần; «Thêm số» thêm một ô; «Gỡ chủ nhà» để câu hỏi đứng đó chờ trả lời, và trả lời câu hỏi ấy bằng nút nào thì cũng không mở thêm gì; «Lưu» mà lỗi mạng thì gửi một lần, chữ còn nguyên. «Ghi chủ nhà», «Sửa» và «Ở lại» hôm nay đã tính một lần, và vẫn vậy.
- AC-3: Given vừa giữ phím, When thả ra rồi bấm lại, Then lần bấm ấy có tác dụng ngay, không phải chờ; When chưa thả mà bấm phím khác, Then phím khác chạy như thường. Không nghe thấy lúc thả, như khi rời cửa sổ, thì lần bấm mới vẫn chạy. Giữ Enter trong ô lời chào Zalo vẫn xuống dòng. Chuột, chạm, phím cách, và mọi phím đã ký ở NQ-F giữ nguyên.
- AC-4: Given hồ sơ Liên hệ, When bấm Enter rồi giữ phím trên «Thôi», «Lưu liên hệ», «Bỏ thay đổi», «Sửa» hay «Hiện số», Then việc chạy đúng một lần và không nút nào khác bị bấm theo, như hôm nay.

## Coverage

Quét theo ma trận kiểm thử:

- Trục nút: Thôi | Lưu | Bỏ thay đổi | … | Hiện số | Sửa | Gỡ chủ nhà | Thêm số | Ghi chủ nhà [SUY-TỪ-REPO: src/modules/contacts/ui/owner-part.tsx] [thước CE: mọi nút phần Chủ nhà tự vẽ và mọi mục menu của một chủ nhà, đếm trên NQ-F `e51ce06d3`]
- Trục việc: ghi mới | sửa | đọc [SUY-TỪ-REPO: src/modules/contacts/ui/owner-part.tsx] [thước CE: ba trạng thái của phần ấy]
- Trục nơi: Bảng hàng | Hôm nay | hồ sơ Liên hệ [SUY-TỪ-REPO: src/modules/contacts/ui] [thước CE: các màn vẽ phần Chủ nhà, thêm màn có cùng kiểu nút]
- Trục kết cục: xong | lỗi mạng [SUY-TỪ-REPO: design/states.md] [thước CE: hai lúc nút «Lưu» còn đứng hoặc rời đi]

Core: AC-1 tới AC-4. Later: «…» ở các màn khác. Never: đổi cách phím chạy của mọi nút trong sản phẩm.

## Out of scope

- «…» và menu ở các màn khác: dùng chung một khối, có thể có cùng kiểu, chưa dò.
- Hai nút «Giữ bản của tôi» và «Dùng bản mới» khi người khác vừa sửa, cùng «Thử lại» khi đọc lỗi: nằm trong cách làm chung nhưng không có ca riêng.
- Mục menu của mô-đun Zalo («Nhắn Zalo» và các mục cùng nhóm): nằm trong cách làm chung vì cùng một menu, nhưng không có ca riêng.
- Các giới hạn còn lại của NQ-F (Ngoài-3 tới Ngoài-8).
- Đổi chữ, chỗ nút, quyền, dữ liệu, cửa API: không có.

## Vai × Màn

Không đổi quyền hay đường vào của vai nào.

## Notes

- Sáu lần bấm ở hồ sơ Liên hệ đã thử trong môi trường giả lập ngày 2/1/2027: không nút nào khác bị bấm theo, vì tiêu điểm không sang nút khác.
  AC-4 giữ điều ấy bằng ca kiểm, không đổi mã ở đó.
- Known limits — chọn ở Cổng Bằng chứng 2027-01-02:
  - Ngoài-1: Giữ phím Enter khi bỏ lời chào đang soạn dưới một chủ nhà thì ô lời chào tự mở lại.
  - Ngoài-2: Phép giữ bài cũ của hàng không chạy một phần bài đã ký của Liên hệ.
  - Ngoài-3: Cùng một lỗi với Ngoài-1, do người soát thứ hai nêu.
  - Ngoài-4: Giữ phím Enter trong danh sách chọn vai khi ghi chủ nhà chưa có bài kiểm riêng.
  - Ngoài-5: Phép giữ bài cũ của hàng không chạy bài trình duyệt của hàng lưu chủ nhà.
  - Ngoài-6: Phép «không hỏi số» trên trình duyệt chưa có ca chứng minh nó còn tác dụng.
