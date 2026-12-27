---
slug: lien-he-da-gui-tim-va-the
at: 2026-12-25T10:55:00Z
route: /contacts (sàn mẫu của bản phát triển, Chromium; 360, 414, 768, 1024 và 1440)
material: scaffold
context: host-embedded
context_scenes: []
reaction: nac-1 (ảnh trên thẻ Cổng Phạm vi)
options: _acceptance/lien-he-da-gui-tim-va-the/evidence/design-pass/
divergence: none
ds_skill: repo-tokens
states: [truoc, o-tim, tim-ten, tim-so-du, so-chua-du, so-khong-co, ho-so-mo, tim-hep, loai, the, tim-ba-so, khong-khop]
breakpoints: [mobile-360, mobile-414, tablet-768, tablet-1024, desktop-1440]
themes: [light, dark]
patched: 5
deferred: 3
---
# design-pass — lien-he-da-gui-tim-va-the

Màn Liên hệ thật với sàn mẫu, chạy từ một bản chép của kho có thêm bản nháp của ô tìm và thẻ người. Chữ, số và cách lọc trong ảnh là chạy thật, không vẽ
đè. `src/` ở nhánh này không đổi. Mọi tên là `[Tên]`, mọi số là số mẫu.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| truoc | desktop-1440 | light | evidence/design-pass/truoc-1440.png |
| truoc | mobile-360 | light | evidence/design-pass/truoc-360.png |
| o-tim | desktop-1440 | light | evidence/design-pass/o-tim-1440.png |
| o-tim | desktop-1440 | dark | evidence/design-pass/o-tim-1440-toi.png |
| tim-ten | desktop-1440 | light | evidence/design-pass/tim-ten-1440.png |
| tim-so-du | desktop-1440 | light | evidence/design-pass/tim-so-du-1440.png |
| so-chua-du | desktop-1440 | light | evidence/design-pass/so-chua-du-1440.png |
| so-khong-co | desktop-1440 | light | evidence/design-pass/so-khong-co-1440.png |
| ho-so-mo | tablet-1024 | light | evidence/design-pass/ho-so-mo-1024.png |
| ho-so-mo | tablet-768 | light | evidence/design-pass/ho-so-mo-768.png |
| tim-hep | tablet-768 | light | evidence/design-pass/tim-hep-768.png |
| loai | mobile-360 | light | evidence/design-pass/loai-360.png |
| the | mobile-360 | light | evidence/design-pass/the-360.png |
| the | mobile-360 | dark | evidence/design-pass/the-360-toi.png |
| the | mobile-414 | light | evidence/design-pass/the-414.png |
| tim-ten | mobile-360 | light | evidence/design-pass/tim-ten-360.png |
| tim-ba-so | mobile-360 | light | evidence/design-pass/tim-ba-so-360.png |
| khong-khop | mobile-360 | light | evidence/design-pass/khong-khop-360.png |

Hai ảnh ghép để xem một lượt: `gop-1-dien-thoai.png` và `gop-2-may-tinh.png`, dựng từ các ảnh ở bảng trên.

## Cảnh ngữ-cảnh

- Khung thật: ô tìm nằm trong dòng công cụ của vùng lưới, trong App Shell (host-embedded), không cần cảnh rời.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token

- Đã vá trong bản nháp: hai tiêu đề không còn ô lọc đứng lệch 2 tới 4 px; hai loại trong một thẻ đẩy tên xuống dòng hai, nay ghi «Chủ bán +1»; số lạ
  đủ mười chữ số từng bị báo là số chưa đủ.
- Ảnh đầu tiên thiếu mục Liên hệ và cột loại, vì sàn mẫu chạy không có vai; chủ kho nhận ra. Đã chụp lại mọi ảnh với vai Đầu chủ.
- Có cột ấy thì ở 768 với hồ sơ mở ô tìm chỉ còn 18 px; nay thu thành nút kính lúp, bấm thì phủ cả dòng.

### Nhóm 2 — đòi-đổi-DS/component (để S3)

- Khung bảng cần khai báo tuỳ chọn `search`, và chỗ cho ô tìm trên hàng công cụ của điện thoại.
- Dòng chờ xoá và cột Zalo chưa có trong sàn mẫu, nên chưa có ảnh.
- Ảnh `so-chua-du` ghi câu cũ «Số chưa đủ»; câu đúng ở `design.md` §4, vì gõ thừa số cũng ra câu này.
- Trong bản nháp hàng «50 dòng» trôi khi cuộn; bản thật nó nằm trong thanh dính, dưới ô tìm. Ảnh đầu màn không khác.
- Điện thoại thật chưa thử; mới đo bằng cửa sổ 360 và 414 của Chromium.
