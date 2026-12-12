---
slug: can-cu-tra-gia
at: 2026-12-11T23:40:00Z
route: http://localhost:3489/proto/can-cu-tra-gia?so-gia={du|tai|trong|mot|loi|phong-ngu}
material: scaffold
context: host-embedded
context_scenes: []
reaction: nac-1 (ghim — ảnh gửi kèm thẻ Cổng Phạm vi)
options: none
divergence: closed
ds_skill: inventory-ui
states: [so-gia, tinh-gia, tai, trong, mot, loi, phong-ngu, go-day, khong-nghe, danh-sach]
breakpoints: [desktop-1440, desktop-1024]
themes: [light, dark]
patched: 6
deferred: 2
---
# design-pass — can-cu-tra-gia

Bản bấm được đứng trên **mã chưa gộp của hàng 14a**: nhánh hồ sơ gộp ref cục bộ `claude/ghi-cuoc-goi-l14a` (đỉnh
`76242c84`, commit gộp `9a45c4c1`) chỉ để dựng mẫu, không đẩy. Trang `/proto/can-cu-tra-gia` dựng `InventoryPage` thật
của sàn mẫu và phủ ngăn Gọi của 14a ở bố cục B, không sửa tệp nào của 14a: tệp `call-proto-14b.tsx` là bản chép của
`call-proto.tsx` (14a) chỉ khác chỗ cắm khối So giá, còn `CallBody` bố cục B dùng nguyên của 14a với tab So giá bật.
Dữ liệu mẫu, không ghi gì; tắt khi build production. Phần dựng thật cắt nhánh mới sau khi 14a gộp.

Khổ: 375 không áp — trạng thái Gọi chỉ có trên máy tính (hàng 14a). Mọi ảnh chụp ở 1440 và 1024, sáng và tối; ở 1024
ngăn Gọi rộng 464, ở 1440 rộng 768 và Tính giá có bản gọn bên phải.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| so-gia (đủ, mở tab) | desktop-1440 / desktop-1024 | light / dark | evidence/design-pass/so-gia--{1440,1024}--{light,dark}.png |
| tinh-gia (bản gọn) | desktop-1440 / desktop-1024 | light / dark | evidence/design-pass/tinh-gia--{1440,1024}--{light,dark}.png |
| tai | desktop-1440 / desktop-1024 | light / dark | evidence/design-pass/tai--{1440,1024}--{light,dark}.png |
| trong | desktop-1440 / desktop-1024 | light / dark | evidence/design-pass/trong--{1440,1024}--{light,dark}.png |
| mot | desktop-1440 / desktop-1024 | light / dark | evidence/design-pass/mot--{1440,1024}--{light,dark}.png |
| loi | desktop-1440 / desktop-1024 | light / dark | evidence/design-pass/loi--{1440,1024}--{light,dark}.png |
| phong-ngu | desktop-1440 / desktop-1024 | light / dark | evidence/design-pass/phong-ngu--{1440,1024}--{light,dark}.png |
| go-day («4,1 tỷ») | desktop-1440 / desktop-1024 | light / dark | evidence/design-pass/go-day--{1440,1024}--{light,dark}.png |
| khong-nghe | desktop-1440 / desktop-1024 | light / dark | evidence/design-pass/khong-nghe--{1440,1024}--{light,dark}.png |
| danh-sach (cuộn tới danh sách) | desktop-1440 / desktop-1024 | light / dark | evidence/design-pass/danh-sach--{1440,1024}--{light,dark}.png |

40 ảnh. Phép dò cuộn ngang trong ngăn ở mỗi ảnh: hai phần tử bị báo đều của 14a và cố ý (dòng «Gọi lần trước» cắt chữ
bằng `truncate`, tiêu đề `sr-only` của tab Tính giá); không phần tử nào của tab So giá tràn ngang.

## Cảnh ngữ-cảnh

- Không cần cảnh riêng: `context: host-embedded` — mọi ảnh là Bảng hàng thật với ngăn Gọi bên phải.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token (đã vá tại chỗ)

- Bỏ khối «Dải đề xuất cho N m²», nút «Tính với giá giữa» và dòng giá thị trường của bản xem trước 14a: tab chỉ đặt số
  cạnh nhau (câu «bật khi», 0065 điểm 3; Hỏi-2).
- Dải tính trên tổng về tay, không chia m²; danh sách có cột Diện tích (Hỏi-3). Căn không đọc được mức thuế phí nằm cuối
  với «chưa tính được», không vào dải.
- Danh sách dựng theo mẫu bảng nhẹ của 14a (`role="table"` trên khối, không `<table>` thô — luật `onehub-ui/no-raw-table`);
  nhãn cột lấy từ `labels.yaml` (Unit, LivingArea, NetToSeller, StandardStatus).
- Thanh dải và chấm «căn này» đặt vị trí bằng biến CSS (`left-(--x)`), không style thô.
- Ô Giá đáy mới bọc trong khối rộng tối đa 16rem; dòng «Hiểu là …» bỏ chữ «đ» thừa sau «tỷ».
- «Không nghe máy»: ô khoá, chữ lý do thay chữ gợi ý; Lưu cuộc gọi không mang giá đáy.

### Nhóm 2 — đòi-đổi-DS/component (chờ Gate 1)

- Thanh dải trên nền tối có rãnh mờ (ảnh `danh-sach--1024--dark.png`): ở S3 dùng thanh dải của khối Tính giá nếu 14a đã
  có token cho nó, nếu không giữ `bg-muted` và kiểm tương phản bằng axe (E1A).
- Ở 1024 cột Giá chào xuống hai dòng với «không bao phí»: chấp nhận ở bản mẫu; S3 có thể rút thành «không phí» nếu
  `labels.yaml` có nhãn ngắn — câu chữ lấy từ nhãn, không tự đặt.
