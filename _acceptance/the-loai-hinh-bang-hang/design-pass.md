---
slug: the-loai-hinh-bang-hang
at: 2026-12-25T06:40:00Z
route: /inventory (sàn mẫu của bản phát triển, Chromium, cao 640; 360, 1024, 1440 và 1920)
material: scaffold
context: host-embedded
context_scenes: []
reaction: nac-1 (ảnh trên thẻ Cổng Phạm vi)
options: _acceptance/the-loai-hinh-bang-hang/evidence/design-pass/
divergence: none
ds_skill: repo-tokens
states: [truoc, tat-ca, nha-pho, ho-so-mo, nhuong-cho, mot-nut, mot-nut-dang-loc, bon-the, bon-the-dang-loc]
breakpoints: [mobile-360, tablet-1024, desktop-1440, desktop-1920]
themes: [light, dark]
patched: 0
deferred: 3
---
# design-pass — the-loai-hinh-bang-hang

Bảng hàng thật đang chạy với sàn mẫu; phần loại hình vẽ thêm lên trang bằng đúng lớp kiểu của `Tabs` và nút trạng thái trong kho. Không
tệp nào trong `src/` bị đổi. Sàn mẫu chỉ có căn hộ, nên vài dòng nhà phố, biệt thự trong ảnh máy tính là chữ vẽ thêm, toà ghi [MAU]; số trên thẻ
cũng là số giả (60, 41, 12, 7). Ảnh để duyệt chỗ đứng, cột và dáng của thẻ; việc thẻ lọc đúng căn do bài đo E1 chứng.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| truoc | desktop-1440 | light | evidence/design-pass/truoc-1440.png |
| truoc | mobile-360 | light | evidence/design-pass/truoc-360.png |
| tat-ca | desktop-1440 | light | evidence/design-pass/tat-ca-1440.png |
| nha-pho | desktop-1440 | light | evidence/design-pass/nha-pho-1440.png |
| nha-pho | desktop-1440 | dark | evidence/design-pass/nha-pho-1440-toi.png |
| tat-ca | desktop-1920 | light | evidence/design-pass/tat-ca-1920.png |
| nha-pho | desktop-1920 | light | evidence/design-pass/nha-pho-1920.png |
| nha-pho | tablet-1024 | light | evidence/design-pass/nha-pho-1024.png |
| ho-so-mo | desktop-1440 | light | evidence/design-pass/ho-so-mo-1440.png |
| ho-so-mo | tablet-1024 | light | evidence/design-pass/ho-so-mo-1024.png |
| nhuong-cho | tablet-1024 | light | evidence/design-pass/nhuong-cho-1024.png |
| mot-nut | mobile-360 | light | evidence/design-pass/mot-nut-360.png |
| mot-nut-dang-loc | mobile-360 | light | evidence/design-pass/mot-nut-dang-loc-360.png |
| bon-the | mobile-360 | light | evidence/design-pass/bon-the-360.png |
| bon-the-dang-loc | mobile-360 | light | evidence/design-pass/bon-the-dang-loc-360.png |

Hai ảnh ghép để xem một lượt: `gop-1-may-tinh.png` (Hỏi-1, Hỏi-3) và `gop-2-cho-hep.png` (Hỏi-4), dựng từ các ảnh ở bảng trên.

`mot-nut` là lối khuyên cho điện thoại, `bon-the` là lối kia của Hỏi-4. `ho-so-mo` ở 1024 chụp khi cột trái đã gập; `nhuong-cho` là cùng khổ, cột
trái mở: phần loại hình nhường chỗ, dòng công cụ y như hôm nay. Hồ sơ ghim thành cột thì chỉ đo số (`design.md` §3), không chụp.

## Cảnh ngữ-cảnh

- Khung thật: thanh công cụ nằm trong vùng lưới của Bảng hàng, trong App Shell (host-embedded), không cần cảnh rời.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token

- Không có. axe trên hình vẽ ở 1440 và 1024 có hồ sơ, sáng và tối: không lỗi; tương phản thấp nhất 4,89 (thẻ không chọn, nền sáng).

### Nhóm 2 — đòi-đổi-DS/component (để S3)

- Thẻ của kho cao 25 px, đỉnh lệch nút trạng thái 1,5 px. Bài cũ cho lệch tới 2 px nên không đỏ; S3 giữ nguyên cỡ của kho.
- Hai nút lưu góc nhìn trong phép đo là nút dựng tay đúng chữ thật, vì sàn mẫu không có cơ sở dữ liệu. E3d đo lại bằng nút thật.
- Điện thoại thật chưa thử; mới đo bằng cửa sổ 360 và 414 của Chromium.
