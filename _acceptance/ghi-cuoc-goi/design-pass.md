---
slug: ghi-cuoc-goi
at: 2026-12-11T14:05:00Z
route: http://localhost:3485/proto/ghi-cuoc-goi?role=ListAgent&state={dang-goi|hoi-lai|loi|bo|du}
material: scaffold
context: host-embedded
context_scenes: []
reaction: nac-1 (ghim — ảnh gửi kèm thẻ Cổng Phạm vi, chủ kho phản ứng lúc rảnh)
options:
divergence: skipped — bố cục đã chốt ở hàng 14a của lộ trình (hồ sơ căn mở rộng hai cột, Tính giá trái, Kết quả phải); không còn hai hướng mà máy không tự chắc
ds_skill: inventory-ui
states: [dang-goi, hoi-lai, loi, bo, du]
breakpoints: [desktop-1440, desktop-1024]
themes: [light, dark]
patched: 0
deferred: 3
---
# design-pass — ghi-cuoc-goi

Bản bấm được chạy TRONG Bảng hàng thật (trang `/proto/ghi-cuoc-goi` dựng `InventoryPage` của kho với dữ liệu mẫu, tắt
khi build production); ngăn Gọi là bản dựng tạm phủ lên, chưa sửa `RecordPanel` (tệp ngoài vùng hàng, chờ nới ở S3).
Khổ: 375 không áp — màn Gọi chỉ có trên máy tính (điện thoại giữ ngăn kết quả của hàng 14, sổ d-…-19). Đo bằng máy ở mỗi
ảnh: 1440 → vùng 1360, ngăn 768, hai cột, bảng còn 592; 1024 → vùng 944, ngăn 464, một cột, bảng còn đúng 480.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| dang-goi | desktop-1440 | light | evidence/design-pass/dang-goi--1440--light.png |
| dang-goi | desktop-1440 | dark | evidence/design-pass/dang-goi--1440--dark.png |
| dang-goi | desktop-1024 | light | evidence/design-pass/dang-goi--1024--light.png |
| dang-goi | desktop-1024 | dark | evidence/design-pass/dang-goi--1024--dark.png |
| hoi-lai | desktop-1440 | light | evidence/design-pass/hoi-lai--1440--light.png |
| hoi-lai | desktop-1440 | dark | evidence/design-pass/hoi-lai--1440--dark.png |
| hoi-lai | desktop-1024 | light | evidence/design-pass/hoi-lai--1024--light.png |
| hoi-lai | desktop-1024 | dark | evidence/design-pass/hoi-lai--1024--dark.png |
| loi | desktop-1440 | light | evidence/design-pass/loi--1440--light.png |
| loi | desktop-1440 | dark | evidence/design-pass/loi--1440--dark.png |
| loi | desktop-1024 | light | evidence/design-pass/loi--1024--light.png |
| loi | desktop-1024 | dark | evidence/design-pass/loi--1024--dark.png |
| bo | desktop-1440 | light | evidence/design-pass/bo--1440--light.png |
| bo | desktop-1440 | dark | evidence/design-pass/bo--1440--dark.png |
| bo | desktop-1024 | light | evidence/design-pass/bo--1024--light.png |
| bo | desktop-1024 | dark | evidence/design-pass/bo--1024--dark.png |
| du | desktop-1440 | light | evidence/design-pass/du--1440--light.png |
| du | desktop-1440 | dark | evidence/design-pass/du--1440--dark.png |
| du | desktop-1024 | light | evidence/design-pass/du--1024--light.png |
| du | desktop-1024 | dark | evidence/design-pass/du--1024--dark.png |

## Cảnh ngữ-cảnh

- Không cần cảnh riêng: `context: host-embedded` — mọi ảnh đã là Bảng hàng thật với ngăn Gọi bên phải.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token (đã vá tại chỗ)

- (không có — bản dựng tạm viết thẳng bằng token của kho; ba lỗi lint cỡ chữ và kiểu nội dòng sửa trước khi chụp, không phải phản ứng của chủ kho)

### Nhóm 2 — đòi-đổi-DS/component (chờ Gate 1)

- `RecordPanel` chưa có trạng thái thứ ba «Gọi» và luật độ rộng min(768, 3/5 vùng, vùng − 480): S3 thêm vào `src/components/candidate/record-panel.tsx` + `record-pin.ts` (ngoài vùng hàng — đã xin G nới, L-1112-6); dòng `design/decisions.yaml` do G ghi.
- Lời hỏi lại khi giá lệch quá 20 % đang tô màu lỗi (đỏ) ở chân ngăn; đây là câu hỏi, không phải lỗi — đề xuất dùng tông cảnh báo của kho nếu khuôn hồ sơ có, chủ kho chọn khi xem ảnh `hoi-lai`.
- Ở 1024 (một cột) phần Ghi chú nằm dưới nếp gấp, phải cuộn mới thấy; hai cột ở 1440 thì thấy cả. Đề xuất giữ thứ tự Tính giá → Kết quả → Còn thiếu → Ghi chú (sổ d-…-9) và cho Tab tới Ghi chú; chủ kho veto nếu muốn Ghi chú lên trên Còn thiếu.
