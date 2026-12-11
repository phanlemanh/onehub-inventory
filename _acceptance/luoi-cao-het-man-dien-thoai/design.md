# luoi-cao-het-man-dien-thoai — lưới cao hết màn dưới 1024

## Vì sao

Chủ kho mở bản thử ngày 09/12/2026 trên điện thoại: lưới «Đã gửi» dừng ở 384 px, phía dưới trống tới thanh tab. Lưới
dùng chung (`src/components/candidate/data-region.tsx`) có hai chiều cao: từ 1024 nó lấy chiều cao màn trừ phần quanh
lưới (282 px, hằng số), dưới 1024 nó đứng cố định `h-96`. Đo trên bản đang chạy:

| Khổ | Màn | Đỉnh lưới | Lưới | Trống dưới khung |
| --- | --- | --- | --- | --- |
| 375×812 | Đã gửi | 220 | 384 | 113 px tới thanh tab |
| 768×1024 | Đã gửi | 216 | 384 | 374 px |
| 768×1024 | Bảng hàng | 280 | 384 | 310 px |

Bảng hàng trên điện thoại là danh sách thẻ (hàng 2b), không bị.

## Cách làm

- Hai dòng MỚI trong bảng chiều cao của vùng (`REGION_HEIGHTS`): một cho điện thoại, một cho máy tính bảng; hai dòng sẵn
  có (từ 1024 và toàn màn hình) giữ nguyên từng chữ — lời đã thống nhất với Mac Studio ở phiếu #243.
- Đỉnh lưới đo trên màn, không trừ hằng số: vùng đọc vị trí đỉnh của khung cuộn và ghi `--grid-top`, đọc lại khi cỡ vùng
  hay cửa sổ đổi. Lý do: ở 768 thanh công cụ của Bảng hàng xuống hai dòng (đỉnh lưới 280, không phải 216) — một hằng số
  kiểu 1024 làm trang cuộn 64 px. Dải «Đang lọc» nằm trên lưới nên đã ở trong `--grid-top`; trừ thêm `--strip-height`
  là trừ hai lần.
- Phần dưới lưới là hằng số theo App Shell: điện thoại 122 px (chân lưới và đáy khung 42, lề nội dung 16, chỗ giữ cho thanh
  tab 64), máy tính bảng 66 px (42, 16, lề vùng làm việc 8) — như dòng 1024 đang làm.
- Sàn 16rem: màn thấp (xoay ngang) giữ ít nhất 256 px hàng, trang cuộn thay vì lưới mỏng còn 90 px.
- Từ 1024 không đổi gì.

Đỉnh lưới đo trước lần vẽ đầu, nên một link hay một lần tải lại cuộn hàng của nó vào khung đã có chiều cao. Phần trên lưới
còn có thể cao thêm sau đó (ở 768, mở hồ sơ từ link làm đỉnh lưới đi 280 → 316 px sau khi hàng đã cuộn tới). Khi ấy khung
thu lại, và hàng của ô đang chọn — đang trong tầm nhìn trước lần đổi — được cuộn lại cho đủ trong tầm nhìn (AC-6, lỗi mà
#249 gặp ở vòng 5 với `--strip-height`). Hàm cuộn tới hàng (`scrollRowIntoView`) không bị chạm: #249 đang sửa nó.

## Đặc tả UX

Không màn mới, không khối mới. Trạng thái chạm: lưới có hàng · lưới trống · đang lọc (dải hiện) ở 375, 768; màn thấp.
Bảng trạng thái của màn không đổi — chỉ chiều cao khung cuộn. Ảnh trước/sau: `evidence/pham-vi/`.

## Không làm

- App Shell (khoảng 27 px giữa khung và thanh tab là chỗ App Shell giữ).
- Chân lưới hai dòng trên điện thoại.
- `tests/e2e/gui-link.spec.ts` (#249 của Mac Studio).
