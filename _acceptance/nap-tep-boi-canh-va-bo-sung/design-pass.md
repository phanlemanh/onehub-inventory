---
slug: nap-tep-boi-canh-va-bo-sung
at: 2026-12-22T02:30:00Z
route: /proto/nap-tep-boi-canh-va-bo-sung?ca=chac|hoi|nho|nhieu|trong&buoc=1|2|4
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-the)
options: figures/hoi-2-bang-hang.png
divergence: skipped — bố cục hai khối chủ kho đã chốt 09/12; chỉ câu «dấu trên Bảng hàng» còn hai lối, có hình
ds_skill: inventory-ui
states: [chac, hoi, nho, nhieu, trong, may-bo-sung, xem-truoc]
breakpoints: [mobile-360, desktop-1024, desktop-1440]
themes: [light, dark]
patched: 4
deferred: 2
---
# design-pass — nap-tep-boi-canh-va-bo-sung

Dựng lại từ mô tả của mẫu chốt 09/12, không phải tệp gốc. Bản bấm được nằm trong App Shell thật, dùng Frame, Stepper, Badge,
Button, Select và ô Dự án thật; dữ liệu hư cấu, không ghi gì. Mã bản mẫu chưa vào nhánh vì nằm ngoài vùng của hàng. Chụp bằng
`phac/chup.mjs`.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| Máy chưa chắc dự án | 1440, 1024, 360 | light | phac/b1-hoi.png, b1-hoi-1024.png, b1-360.png |
| Máy chưa chắc dự án | 1440 | dark | phac/b1-hoi-toi.png |
| Máy chắc cả bốn | 1440 | light | phac/b1-chac.png |
| Nhớ lần trước | 1440 | light | phac/b1-nho.png |
| Mỗi trang một dự án | 1440 | light | phac/b1-nhieu.png |
| Tệp không nói gì | 1440 | light | phac/b1-trong.png |
| Khối máy bổ sung | 1440, 1024 | light | phac/b2.png, b2-1024.png |
| Xem trước | 1440 | light | phac/b4.png |

Mọi ảnh không cuộn ngang cả trang. Nút «N» là công cụ của máy dựng, không thuộc màn.

## Findings

- Đã sửa: nút «Để trống» đứng cuối cột lý do, xa giá trị nó xoá. Nay đứng ngay cạnh giá trị.
- Đã sửa: bản đầu bỏ vùng thả tệp nên khối trông như một bước riêng. Nay đủ cả bước 1.
- Đã sửa: ô dự án là ô chọn sẵn, khác ô Dự án của kho. Nay là đúng ô gợi ý ấy.
- Đã sửa: hình lối B của câu Bảng hàng dùng nhãn chữ, đẩy tên dự án thành «…». Nay là chấm nhỏ, hai lối so được ngang nhau.
- Để lại cho lúc thi công: ở bản mẫu, danh sách dự án không mở được vì không có cơ sở dữ liệu; E2 và E12 đo trên màn thật.
- Để lại cho lúc thi công: ở bước Ghép cột, khối bổ sung nằm dưới bảng ghép; bản mẫu chỉ vẽ khối, không vẽ lại bảng.

## Bản mẫu nằm ở đâu

Màn bản mẫu đã gỡ khỏi `src/` sau khi chụp, vì tệp của nó ngoài vùng của hàng và bài kiểm chữ không cho nhãn viết cứng. Ảnh ở `phac/`; mã nguồn giữ ở ghi chú chung của đợt, thư mục `nt-d-ban-mau`. `phac/chup.mjs` chỉ chạy lại được khi đặt màn ấy về chỗ cũ.
