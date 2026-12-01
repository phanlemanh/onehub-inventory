# Dựng hệ thiết kế theo Figma — kế hoạch thi công (02/12/2026)

Hồ sơ: `_acceptance/dung-he-theo-figma/` (T2, Cổng Phạm vi duyệt 02/12). Lời chủ kho trên phiếu, 02/12: «giữ hết trừ: bo
góc lấy 8px» — mười ba câu theo khuyến nghị, câu bo góc lấy 8px của Figma.

## Việc

1. **Ma trận viết trước** — `_acceptance/dung-he-theo-figma/rang/matrix.mjs`. Đọc tệp `.fig` bằng bộ đọc của
   design-assembly 0.110.0, giải tên biến Figma theo bảng vai → biến (bộ sưu tập Theme, rồi Theme dự phòng), đọc lời
   từng câu trên `design/waiting/`, in giá trị đích của từng vai ở hai chế độ (`--bang`) và tỉ lệ tương phản. Giá trị
   `main` đọc từ `design/tokens.json` ở `5f7fc488` (`git show`).
2. **Phép đo** — `screen-sizes.mjs`, `every-difference-asked.mjs`, `tokens-follow-answers.mjs`, `contrast-holds.mjs`,
   `logo-row.mjs`, và `two-way.mjs` (mỗi ca: chép kho sang thư mục tạm, phá đúng một chỗ, chạy phép đo, đòi đỏ với
   thông điệp ghim). Viết và chạy trên `HEAD` trước khi sửa stylesheet: `tokens-follow-answers` phải đỏ ở đó.
3. **Stylesheet** — `src/app/globals.css`, `src/styles/dark.css`: vai xám, ba tông, năm màu biểu đồ theo Figma; độ đậm
   450/550 (`--font-weight-normal`, `--font-weight-semibold`, chữ thân 450); `--radius: 8px`. Giữ: màu chính tối,
   vòng tiêu điểm sáng, màu lỗi tối, tím hồng «Đang giao dịch», vai Figma không có giá trị (giữ của kho).
4. **Sổ** — ba dòng `design/decisions.yaml` cho ba chỗ giữ vì tương phản; dòng logo bằng `logo-source.mjs` (giấy phép là
   chữ của người: dòng chờ, không tự viết).
5. **Sinh lại** — `make design-tokens`, `make design-exports`; `make design-assembly`, `make check`.
6. **S4** — xin máy với G, Workflow acceptance-verify từ bản chép ngoài kho.

## Không làm

Như mục «Out of scope» của hợp đồng.
