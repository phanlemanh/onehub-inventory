# english-query-words-12b — từ khoá địa chỉ của hàng 12b bằng tiếng Anh

## Vì sao

Hàng 12b (`them-can-tren-luoi`, PR #235, gộp 08/12) để lại hai từ khoá tiếng Việt trên địa chỉ trang, trái luật đã ký
của hàng 1v (`english-query-words`, AC-7: không chỗ nào đọc hay ghi chín từ cũ ngoài danh sách giữ). Phép quét của hồ
sơ ấy trên main `701f309a` thoát 1 với bốn chỗ chạm:

- `src/components/candidate/record-panel.tsx`: từ khoá mã của bản nháp thêm căn là `ma`.
- `src/app/(app)/proto/[slug]/them-can-tren-luoi-showcase.tsx`: trang mẫu ghi vai vào `vai` (cùng chỗ đọc ở
  `them-can-tren-luoi.tsx`, phép quét không bắt vì đọc bằng cách tách khoá).
- `tests/them-can-tren-luoi.test.ts`: bài kiểm ghim `ma`.

`ma` còn là lỗi thật, không chỉ chữ: nó là một trong sáu từ liên kết cũ mà Bảng hàng dịch sang ô tìm theo mã căn
(`ma` → `unit`, hàng 1v AC-4). Trên main, tải lại trang đang mở bản nháp kèm mã thì trang dịch `?ma=` thành
`?unit=`: bản nháp mất mã, lưới lọc theo mã ấy.

## Cách làm

- Mã bản nháp: `?ma=` → `?code=` (`DRAFT_SEED_PARAM`). `unit` không dùng được vì đã là từ của ô tìm; `code` trùng chữ
  mà API danh bạ dùng cho cùng việc (`GET /api/v1/catalog/units?code=`).
- Vai của trang mẫu: `?vai=` → `?role=`, từ Bảng hàng và các trang mẫu khác đã dùng (`QUERY_WORD.role`).
- Địa chỉ cũ `?ma=` của bản nháp **bỏ hẳn**, không đọc song song. Căn cứ: (1) 12b gộp 08/12, lần triển khai thành công
  cuối là 29/11 (`cbd19b5a`), nên địa chỉ ấy chưa lên môi trường nào, không có liên kết nào đang lưu hành; (2) đọc
  `ma` cho bản nháp sẽ giẫm lên bảng dịch đã ký (`ma` → `unit`). Liên kết cũ mang `ma` giữ đúng nghĩa đã ký: ô tìm.
- `?vai=` chỉ là công tắc của trang mẫu lúc phát triển: không đọc lại. Địa chỉ của ô chọn vai dựng ở một chỗ
  (`protoHref` trong `them-can-tren-luoi-data.ts`) để bài kiểm khép được vòng ghi rồi đọc.
- Thêm phép dò kiểu đọc tách khoá (`rang/doc-tach-khoa.mjs`) cho chín từ của luật hàng 1v, vì phép quét đã ký không
  thấy chỗ đọc vai của trang mẫu.

## Đặc tả UX

Bỏ: vòng không thêm màn, chữ, khối hay trạng thái; mọi màn giữ hình đã duyệt ở 12b — dòng `descope` «bỏ đặc-tả-UX»
trong sổ.

## Không làm

- Không sửa tệp nào dưới `_acceptance/english-query-words/` (danh sách giữ đã ghim); phép quét của hồ sơ ấy được gọi
  nguyên như một lệnh.
- `them` (mở bản nháp) và `gui` (mở bảng gửi) cũng là chữ Việt trên địa chỉ, nhưng không thuộc chín từ của luật hàng 1v
  nên phép quét không xét: đổi chúng là một hàng riêng, báo giám sát, không làm ở đây.
- Không thêm bước CI.
