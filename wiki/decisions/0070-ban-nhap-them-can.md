---
type: decision
title: Thêm căn bằng bản nháp trong ngăn hồ sơ, gợi ý mã cách một ký tự, lấy lại lần chào trước
links:
  [
    src/modules/listings/ui/record-parts/draft-unit.tsx,
    src/modules/listings/ui/record-parts/draft-state.ts,
    src/modules/listings/ui/record-parts/draft-save.tsx,
    src/modules/listings/ui/record-parts/reuse.tsx,
    src/modules/listings/reuse.ts,
    src/modules/listings/unit-search.ts,
    _acceptance/them-can/contract.md,
  ]
sources: [_acceptance/them-can/decisions.jsonl, docs/superpowers/plans/2026-11-29-them-can.md]
---

# Thêm căn bằng bản nháp trong ngăn hồ sơ, gợi ý mã cách một ký tự, lấy lại lần chào trước

## Status

Accepted — 2026-11-29 (lối A và luật trường, Cổng Phạm vi hàng 12); dựng 2026-12-06. Chủ kho chọn chữ nút đáy «Lưu
căn» ngày 06/12 (câu A-2 của đợt Mac Studio).

## Context

Hàng 12 đưa từng căn vào Bảng hàng ngoài đường nhập tệp. Trước đó chỉ có nhập Excel; một căn lẻ phải làm một tệp. Chủ
kho xem ảnh ba lối — A · bản nháp trong ngăn hồ sơ, B · ngăn tạo riêng, C · hộp giữa màn — và sáu nhóm ảnh của lối A
trước khi chốt.

## Decision

- **Bản nháp là một trạng thái của khuôn hồ sơ căn** (`design/patterns/ho-so-can.md`): «Thêm căn» ở đầu Bảng hàng mở
  địa chỉ `?them=1`, cùng ngăn với hồ sơ đọc. Bốn khe của hàng 12 lấp phần «Căn», phần «Lần chào đang mở», «Lấy lại thông
  tin lần chào trước» và nút đáy «Lưu căn». Thân và đáy bản nháp là hai cây React riêng, nên bốn khe đọc một kho nhỏ
  chung (`draft-state.ts`), không qua context. Lưu xong, địa chỉ của bản nháp được thay bằng địa chỉ hồ sơ của lần chào
  mới: cùng ngăn hiện hồ sơ, nút lùi của trình duyệt về chỗ trước bản nháp.
- **«Có phải căn này?»**: mã gõ không ra căn nào thì gợi ý các mã cách một lần gõ (thêm, bớt, thay, đảo một ký tự) trong
  danh mục và căn chờ khớp của chính sàn, đọc trong giao dịch `withCompany` của sàn ấy. Đó là một nhóm của danh sách
  gợi ý, không phải hộp riêng; không chọn thì vẫn «Tạo căn tay».
- **Lấy lại thông tin lần chào trước**: lần chào đã đóng gần nhất của căn trong sàn mang giá, pháp lý, nội thất, tài
  chính, tình trạng sử dụng, giá trị riêng. Ô bật sẵn khi lần ấy «Đã rút», tắt sẵn khi «Đã bán» (căn đã bán thường đổi
  chủ); giá cũ vẫn hiện để Đầu chủ thấy.
- **Nút đáy không tắt**, theo luật nút gửi của cả kho: chỉ «Đang lưu…» khi đang chạy; bấm khi còn thiếu hay khi căn đã
  có tin mở thì nói đúng câu, không gửi yêu cầu.

Lối bị loại: B và C (chủ kho không chọn sau ảnh so). Một hộp «Có phải căn này?» riêng trước khi tạo căn tay: thêm một
bước cho mọi lần gõ sai, trong khi nhóm gợi ý đã hiện đúng chỗ người đang nhìn.

## Consequences

- Cửa thêm nằm ở `src/modules/listings/add-listing.ts`; thân yêu cầu ở `add-listing-body.ts`, không nhập gì của máy chủ,
  để bản nháp ở trình duyệt gọi tên kiểu mà không chạm cửa máy chủ (bộ kiểm SP-1 `tests/dia-ly.test.tsx` đi theo mọi
  dòng nhập).
- «Gắn sang căn khác» trong «…» đầu hồ sơ dùng chính ô tìm mã của bản nháp; khung «…» đặt hộp ấy một lần.
- Hai bản mẫu `/proto/them-can`, `/proto/tao-moi-a` đã gỡ; ảnh của chúng còn ở `_acceptance/them-can/figures/`.
