# Chứng minh màn — chep-cho-khach

Hàng 16a chỉ đổi thân và chân của ngăn «Gửi cho khách» trên Bảng hàng (`inventory`); mục «Đã gửi» của trình đơn là của App Shell, màn
`sent` không đổi. Chọn dòng ở cột # (lối C2), dải chọn và vỏ ngăn của hàng 16 giữ nguyên. Ảnh các lối của Cổng Phạm vi ở `figures/`.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/da-gui-va-trang-khach.md | link sống gửi qua Zalo, trang khách `wishlist-3` / `product-detail-5`, mọi chữ và ảnh khách thấy dựng từ một luật ẩn ở lõi | luật ẩn ở lõi; khách riêng không thấy mã căn, chỉ toà và tầng cao hay thấp | link sống, trang khách, lượt mở | quyết định 0078: gửi cho khách chỉ còn chép hoặc Zalo; chữ và ảnh vẫn dựng từ luật ẩn |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (design/patterns/luoi.md ghi `Màn: inventory`); hàng 16a chỉ đổi phần thân ngăn theo vỏ ngăn hồ sơ, không đổi khuôn lưới |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | card-9 | evidence/ung-vien/card-9.png | |
| màn | coupon-2 | evidence/ung-vien/coupon-2.png | |
| màn | profile-6 | evidence/ung-vien/profile-6.png | |

Ba ứng viên cho phần «mỗi căn một dòng có nút chép» trong thân ngăn (tra `node tools/reui_catalog/tra.mjs share copy`,
`copy clipboard text`). `card-9` có các ô thông tin mỗi ô một nút chép — gần lối B nhất. `coupon-2` là lưới mã chép một chạm,
mỗi thẻ một nút. `profile-6` là thẻ chép link — đúng phần hàng này bỏ. Khuyến nghị lấy từ `card-9` hàng chữ + nút chép,
hoặc ghép từ thành phần sẵn trong kho (Button, khung viền) nếu chủ kho thấy khối thừa. Chủ kho chọn ở Cổng Phạm vi.

### Ma trận trạng thái

Đo trên phần hàng 16a đổi: thân và chân của ngăn «Gửi cho khách». Các trạng thái của lưới chung đã chứng ở các hồ sơ
trước của Bảng hàng và không đổi; chọn dòng ở cột # giữ căn cứ của hàng 16.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/chep-cho-khach.spec.ts («trạng thái», «đo máy»: share-loading, ảnh chưa xong thì «Gửi» chờ và nói «Đang chuẩn bị ảnh…»); tests/chep-cho-khach-chia-se.test.tsx (c′) |
| Trống | đạt | tests/e2e/gui-link.spec.ts («trang thai · bang hang», ST-inv-none: chưa tích căn nào thì không có dải chọn, ngăn không mở); tests/chep-cho-khach-ngan.test.tsx («ảnh gửi kèm»: căn chưa có ảnh «Gửi được» nói chỉ gửi chữ) |
| Không có dòng nào khớp | đạt | src/components/candidate/data-region-row-selection.test.tsx (lọc ẩn dòng đã tích, dấu tích giữ lại, ngăn mở với các căn đã tích) |
| Lỗi | đạt | tests/e2e/chep-cho-khach.spec.ts (copy-blocked: «Chưa chép được — chọn chữ rồi chép tay.» kèm khối chữ chọn sẵn; share-no-photo: «Chưa tải được ảnh — gửi chữ trước.»); tests/chep-cho-khach-chia-se.test.tsx (c), (e) |
| Một phần hỏng | đạt | tests/e2e/chep-cho-khach.spec.ts (excluded: «Đã bỏ 0905 (…) — không gửi được.», hai căn kia chép được); tests/chep-cho-khach-ngan.test.tsx («không gửi được»); tests/e2e-db/gui-link.spec.ts («can vua thoi san sang») |
| Chữ dài | đạt | tests/e2e/chep-cho-khach.spec.ts («đo máy»: ở bốn khổ không khung chữ nào của căn tràn ngang — tên dự án dài xuống dòng, khối chữ chép tay cũng vậy) |
| Không đủ quyền | đạt | tests/e2e-db/gui-link.spec.ts («bang hang theo vai»: Quản trị sàn không có ô chọn, không có dải, không mở được ngăn); tests/inventory-gui-link.test.tsx |
| Xung đột khi lưu | không áp | Ngăn không lưu gì (quyết định 0078); căn đổi ở phiên khác thì lần nạp sau tự đứng ngoài ngăn (tests/e2e-db/gui-link.spec.ts «can vua thoi san sang») |
| Phiên hết hạn | không áp | Của khung (App Shell), không của ngăn |
| Mất mạng khi lưu | không áp | Ngăn không lưu gì; ảnh không tải được là trạng thái Lỗi ở trên |
| Link hết hạn | không áp | Ngăn không tạo link nữa và trang khách đã bỏ (quyết định 0078) |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Button | trong-kho | | | | |
| Textarea | trong-kho | | | | |
| Label | trong-kho | | | | |
| Item | trong-kho | | | | |
| ItemGroup | trong-kho | | | | |
