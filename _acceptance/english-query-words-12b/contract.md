---
schema_version: 1
feature: Từ khoá địa chỉ của hàng 12b bằng tiếng Anh — mã của bản nháp thêm căn và vai của trang mẫu
slug: english-query-words-12b
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: signed-off
design_doc: _acceptance/english-query-words-12b/design.md
approved_by: Manh Phan
approved_at: 2026-12-09
---

# Acceptance Contract: english-query-words-12b

## Context

Việc phụ VP-0912-1 của đợt macbook (phiên giám sát giao 09/12/2026, theo phiếu #243 của Mac Studio — chủ hàng 12b):
hàng 12b (`them-can-tren-luoi`, PR #235) để lại hai từ khoá tiếng Việt trên địa chỉ trang, `ma` (mã của bản nháp thêm
căn) và `vai` (vai của trang mẫu `/proto/them-can-tren-luoi`), trái luật đã ký của hàng 1v (`english-query-words`,
AC-7). Phép quét của hồ sơ ấy trên main `701f309a` thoát 1, bốn chỗ chạm. `ma` còn là lỗi người dùng gặp: Bảng hàng
dịch liên kết cũ `?ma=` sang ô tìm theo mã căn, nên tải lại trang đang mở bản nháp kèm mã thì bản nháp mất mã.

Source input: prompt — lời giao VP-0912-1 (G-0912-16, G-0912-17) của phiên giám sát đợt macbook, ngày 09/12/2026.

## Criteria

- AC-1: Given cây sau vòng, When chạy phép quét chữ cũ của hồ sơ đã ký `english-query-words` (`query-words.mjs`, gọi nguyên, không chép), Then phép quét thoát 0 với `cham: 0 · giu: 14` — danh sách giữ đã ghim không đổi; và không chỗ nào trong `src/` đọc một trong chín từ ấy bằng cách tách khoá hay thuộc tính của địa chỉ (kiểu đọc phép quét đã ký không thấy).
- AC-2: Given Bảng hàng, When bản nháp thêm căn mở kèm một mã (Enter ở dòng thêm căn với mã không thêm được ngay), Then địa chỉ mang mã ấy ở từ khoá tiếng Anh `code`, khác mọi từ cũ Bảng hàng dịch và mọi từ Bảng hàng đang đọc; bản nháp hiện mã trong ô mã và tìm nó; đóng bản nháp thì `code` rời địa chỉ.
- AC-3: Given một liên kết cũ mở bản nháp kèm từ `ma`, When Bảng hàng đọc nó, Then `ma` mang đúng nghĩa đã ký ở hàng 1v — ô tìm theo mã căn (`unit`) — và bản nháp không nhận mã; địa chỉ bản nháp tiếng Anh (`code`) không bị dịch như liên kết cũ.
- AC-4: Given trang mẫu `/proto/them-can-tren-luoi`, When mở với `?role=<vai>` hay đổi vai ở ô chọn vai của trang mẫu, Then trang mẫu vẽ đúng vai ấy — địa chỉ ô chọn vai ghi là địa chỉ trang mẫu đọc lại; từ vai cũ không còn tác dụng (trang mẫu về vai mặc định).

## Vai × Màn

Hợp đồng không khai màn sản phẩm: vòng chỉ đổi chữ khoá trên địa chỉ của bản nháp thêm căn (Bảng hàng) và của trang
mẫu, không đổi họ, hướng hay khối của màn nào, không đổi vai nào vào màn nào.

## Coverage

Bỏ quét không gian tiêu chí: chỗ chạm kể bằng hai phép quét (đã ký và tách khoá), mỗi từ một chỗ ghi và một chỗ đọc —
xem dòng `descope` «bỏ coverage-scan» trong `decisions.jsonl`. Trục kiểm: từ {mã bản nháp · vai trang mẫu} × chỗ {ghi · đọc ·
bài kiểm} × địa chỉ {mới tiếng Anh · cũ tiếng Việt}. Đo ở lớp mã (E2) và bằng hai phép quét (E1 chữ, E3 tách khoá); không đo ở trình duyệt — dòng
`descope` «bỏ ui-observed».

## Out of scope

- Không sửa tệp nào dưới `_acceptance/english-query-words/`: danh sách giữ đã ghim; phép quét được gọi như một lệnh.
- Không đọc song song địa chỉ cũ `?ma=` của bản nháp: bỏ hẳn. Căn cứ: 12b gộp 08/12, lần triển khai thành công cuối
  29/11 (`cbd19b5a`) nên địa chỉ ấy chưa lên môi trường nào; và `ma` đã là từ cũ của ô tìm theo mã căn (hàng 1v AC-4),
  đọc thêm cho bản nháp là giẫm lên bảng dịch đã ký.
- `them` và `gui` (mở bản nháp, mở bảng gửi) — chữ Việt ngoài chín từ của luật hàng 1v; đổi là một hàng riêng.
- Không thêm bước CI.

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2026-12-09:
  - Ngoài-1: phép dò từ khoá cũ trên mã (E3) mới chứng được là bắt lỗi ở một kiểu đọc; kiểu đọc qua thuộc tính chưa có ca chứng đỏ.
  - Ngoài-2: phép dò ấy chưa có ma trận hai kiểu đọc × chín từ viết trước, nên từ khoá cũ ở ô chưa thử có thể lọt mà phép dò không báo.
