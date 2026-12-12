# Tiếp nhận design-assembly 0.140.2: trang khung và ba plug — thiết kế hồ sơ nghiệm thu

Ngày: 2026-12-12 · Hồ sơ: `_acceptance/adopt-app-frame-and-plugs/` · Nhánh: `chore/design-assembly-adopt`

## Việc gì

Sau khi nâng công cụ design-assembly lên 0.140.2, chủ kho chạy `audit` rồi `adopt` trên `main` mới nhất. Adopt không thêm
dòng sổ nào; nó viết trang khung `design/patterns/app-frame.md` đọc AppShell đang chạy làm nguồn, và đặt câu hỏi giữ
trang (khó đảo) vào `design/waiting/`. Bước plug xếp ba câu hỏi plug; chủ kho trả lời theo khuyến nghị (tokens,
ux-copy, axe). Plugin 0.140.2 sau đó làm cổng của chính nó đỏ tới khi chủ kho xác nhận ba dòng lần hai (tệp trả lời 3).
`make check` xanh ở `11a3716e`.

Trước nhánh, audit `--parts` báo P3 «chưa tới» vì «the repository's own frame in src/components/templates/app-shell.tsx»
không trang nào dưới `design/patterns/` nêu. Sau nhánh, P3 chỉ còn nêu bảy trang mẫu chưa có nguồn.

## Cách chấm

Hồ sơ chấm thay đổi đã làm, không làm lại (dòng sổ approach). Bảy tiêu chí bám từng thứ nhánh đổi:

- cổng của kho (`make check`) xanh với đúng số quyết định và kiểm tra của nhánh;
- trang khung nêu đúng nguồn và chữ giữ của chủ kho đi qua kênh trả lời có dấu;
- ba dòng plug nêu đúng plug và mỗi dòng có câu xác nhận mới nhất có dấu;
- trang luật bảo tác tử dùng `design:ux-copy` và `axe-core`;
- audit của plugin thôi nêu khung ở P3;
- bộ kiểm cổng chứng minh màn giữ xanh (lý do bỏ dòng `before:`);
- nhánh không đổi gì ngoài mười tệp, không chạm `src/`, sổ chỉ thêm ba dòng.

Năm phép đo riêng của hồ sơ ở `rang/kiem.mjs`, đọc giá trị mong đợi từ ma trận viết trước `rang/matrix.mjs`, dùng chính
mã của công cụ kho (`answersMark`, `decisionOf`, `isFiled`, `parseLedger`, `readYaml`) để không viết lại luật dấu.
`rang/hai-chieu.mjs` chứng mỗi phép đo xanh trên kho và đỏ với thông điệp ghim trên bản sao bị phá (21 bài).

## Không làm

Xem mục Out of scope của hợp đồng: ba plug cũ mà trang luật chưa đọc (P5), bảy trang mẫu chưa có nguồn, dòng `before:`,
lỗ xác nhận hai lần của plugin.

## Rủi ro

- Phép đo audit phụ thuộc plugin cài ở máy chấm; vắng thì đỏ có tên.
- Câu «the gate fails without it» của trang luật áp cho màn dựng sau; `make check` xanh cho thấy màn hiện có không bị chặn.
