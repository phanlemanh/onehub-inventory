---
slug: lich-su-muc-thue-phi
at: 2026-11-29T04:10:00Z
route: /proto/lich-su-muc-thue-phi?san=A|C|D (dev server dãy V, cổng 3489, không cơ sở dữ liệu; dữ liệu mẫu trong bản mẫu)
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-the)
options: cong/reui-solution-users-8.webp (lối A, gốc của FramedList) · cong/reui-c-timeline-6.webp (lối B) — máy đã quyết: danh sách khung
divergence: opened
ds_skill: inventory-ui
states: [A-ba-muc, C-chua-doi, D-12-muc, ho-so-X-muc-cu, ho-so-Y-dang-ap, ho-so-V-tu-truoc, ho-so-Z-khong-bao-phi, ho-so-W-thieu-gia]
breakpoints: [mobile-360, desktop-1440]
themes: [light, dark]
patched: 2
deferred: 1
---

# design-pass — lich-su-muc-thue-phi

- Khung «Các mức đã áp» dựng bằng khối chung `FramedList` thật (lối A của máy đã quyết: danh sách khung), trong App Shell thật; lối B (dòng thời gian
  ReUI `c-timeline-6`) trình bằng ảnh của ReUI vì kho chưa cài thành phần Timeline.
- Khối giá của hồ sơ căn là bản mẫu đứng riêng: ngăn chi tiết đang được hàng 3h (PR #137) sửa, dáng cuối theo bản của 3h sau
  khi gộp. Bản mẫu chỉ chứng chữ của dòng Về tay và chỗ đặt chữ «mức cũ».
- Ảnh chụp bằng Playwright, 1440 × 900 và 360 × 800, sáng và tối, trang trọn.

## Ma trận capture

| state | breakpoint | theme | file |
| --- | --- | --- | --- |
| Sàn A ba mức + năm khối giá | 1440, 360 | light, dark | cong/proto-A-<khổ>-<nền>.png |
| Sàn C chưa đổi lần nào | 1440, 360 | light, dark | cong/proto-C-<khổ>-<nền>.png |
| Sàn D 12 mức (10 dòng + «Xem thêm 2 mức») | 1440, 360 | light, dark | cong/proto-D-<khổ>-<nền>.png |

## Findings

1. (đã sửa) Dòng phụ kê khoản bị cắt «Lệ phí trước bạ 0,5…» ở 360 vì `ListFace` cắt chữ một dòng — khung mức dùng phần chính
   tự xuống dòng; bản dựng giữ cách này.
2. (đã sửa) Cột người đổi lệch giữa dòng có nhãn «Đang áp» và dòng không có — giữ cột nhãn ở mọi dòng.
3. (để sau) Ô tiền làm tròn hai số lẻ như mọi ô tiền: 2.895.000.000 hiện «2,9 tỷ» ở dòng Về tay (quyết định 0037). Dòng
   «theo mức» có thể cần ba số lẻ như dòng ví dụ của phần Thuế phí — nêu ở Cổng Phạm vi, không đổi luật làm tròn ở hàng này.
