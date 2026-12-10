---
slug: trang-khach
at: 2026-12-10T10:00:00Z
route: /s/proto/a và /s/proto/b (bản phát triển, dữ liệu mẫu, không cơ sở dữ liệu); ?can=<vị trí> mở một căn, &kieu=doc ảnh xếp dọc, ?trang=khong-mo trang link không mở được
material: real-components
context: standalone
reaction: nac-1 (anh-gui-kem-the)
options: hai lối danh sách (A wishlist-3 · B thẻ ngang ListingCard của kho) và hai lối chi tiết (dải ảnh nhỏ · ảnh xếp dọc)
divergence: none
ds_skill: inventory-ui
states: [list, unavailable, no-photo, unit-detail, not-openable]
breakpoints: [phone-360, phone-414]
themes: [light, dark]
patched: 0
deferred: 3
---
# design-pass — trang-khach

Trang khách là bản bấm được, dựng từ khối của kho (Badge, cách xếp ảnh của PhotoHead) theo cách xếp của ReUI `wishlist-3`
(lối A) và thẻ ngang `ListingCard` của kho (lối B, gốc `product-grid-4`). Trang chạy trên dữ liệu mẫu: bốn căn, căn 3 không
còn bán, căn 4 không có ảnh; ảnh là phòng vẽ, không ảnh thật. Cửa đọc thật (hàm `app.share_page`), route ảnh theo vị trí và
thẻ xem trước làm sau Cổng Phạm vi.

Zalo: chưa đo trên Zalo thật. Bài AC-8 giả chuỗi nhận dạng của trình duyệt trong Zalo; mở bằng điện thoại thật là việc chủ
kho làm một lần qua yêu cầu `can-nguoi` sau khi trang chạy trên bản thử.

## Ma trận capture

| Trạng thái | 360 | 414 |
|---|---|---|
| Danh sách lối A | figures/loi-a-danh-sach-360.png | figures/loi-a-danh-sach-414.png |
| Danh sách lối B | figures/loi-b-danh-sach-360.png | figures/loi-b-danh-sach-414.png |
| Danh sách lối A, tối | figures/loi-a-danh-sach-toi-360.png | figures/loi-a-danh-sach-toi-414.png |
| Danh sách lối B, tối | figures/loi-b-danh-sach-toi-360.png | figures/loi-b-danh-sach-toi-414.png |
| Chi tiết, dải ảnh nhỏ | figures/chi-tiet-dai-anh-360.png | figures/chi-tiet-dai-anh-414.png |
| Chi tiết, ảnh xếp dọc | figures/chi-tiet-anh-doc-360.png | figures/chi-tiet-anh-doc-414.png |
| Link không mở được | figures/khong-mo-duoc-360.png | figures/khong-mo-duoc-414.png |

## Findings

- Để S3: trang lỗi máy chủ («Chưa mở được — thử lại sau») và trạng thái đang tải chưa có ở bản mẫu, vì cần cửa đọc thật.
  AC-8 và E11 đo hai trạng thái này ở bản dựng.
- Để S3: khổ 1024 và 1440 chưa chụp; trang là một cột hẹp tối đa 576 px giữa màn, E11 chụp đủ bốn khổ.
- Để S3: thẻ xem trước trên Zalo (Hỏi-5) chưa dựng.
