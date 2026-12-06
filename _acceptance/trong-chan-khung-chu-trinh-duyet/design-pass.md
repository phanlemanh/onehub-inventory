---
slug: trong-chan-khung-chu-trinh-duyet
at: 2026-12-05T00:20:00Z
route: http://localhost:3493 (app riêng của dãy VP13, Postgres 5598, dữ liệu mẫu [Sàn thử local])
material: real-screen-mockups
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-trang)
options: figures/hoi-1-cot-thu-hai.png · figures/hoi-2-khong-tim-thay.png · figures/hoi-4-vung-trong.png
divergence: closed
ds_skill: inventory-ui
states: [thanh-vien, hom-nay, khong-tim-thay, nhan-rieng-trong, thue-phi, nap-tep]
breakpoints: [mobile-360, desktop-1440]
themes: [light]
patched: 0
deferred: 0
---
# design-pass — trong-chan-khung-chu-trinh-duyet

Bước thiết kế chạy trên app thật của dãy, dữ liệu mẫu, tài khoản giữ đủ bốn vai. Ảnh «trước» chụp màn như nay. Lối A của
Hỏi-1 và Hỏi-2 dựng tạm trên chính app (cột thứ hai không vẽ khi màn không có mục con; một trang bắt mọi địa chỉ lạ trong
nhóm màn App Shell), chụp, rồi hoàn lại: chưa commit dòng mã nào. Sáu chỗ sửa còn lại đã có lời sổ, không cần lối.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| thanh-vien (B, như nay) | 1440, 360 | light | figures/truoc/thanh-vien-1440.png, thanh-vien-360.png |
| thanh-vien (A) | 1440, 360 | light | figures/loi-a/thanh-vien-1440.png, thanh-vien-360.png |
| hom-nay (B / A) | 1440 | light | figures/truoc/hom-nay-1440.png · figures/loi-a/hom-nay-1440.png |
| khong-tim-thay (B / A) | 1440, 360 | light | figures/truoc/khong-tim-thay-*.png · figures/loi-a/khong-tim-thay-*.png |
| nhan-rieng-trong (như nay) | 1440 | light | figures/truoc/nhan-rieng-trong-1440.png |
| thue-phi (như nay) | 360 | light | figures/truoc/thue-phi-360.png |
| nap-tep (như nay) | 1440 | light | figures/truoc/nap-tep-1440.png |

## Findings

- Lối A của Hỏi-2 lần dựng đầu làm cả người chưa đăng nhập thấy App Shell ở địa chỉ lạ. Đó cũng là cách mọi màn trong khung
  cư xử hôm nay. Riêng trang khách `/s/**`, khi được dựng, cần trang không tìm thấy của nó (OOS-6).
- Lối A của Hỏi-2 trả mã 200, không phải 404 (nhóm màn có `loading.tsx`). Ghi ở giá của lối.
- Lối A của Hỏi-1: nội dung Thành viên rộng ra, cột email không còn bị cắt «…».
