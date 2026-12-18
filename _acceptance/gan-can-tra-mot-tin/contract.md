---
schema_version: 1
feature: Gắn căn khi nạp tệp — máy chỉ hỏi về đúng tin đang gắn, không hỏi lại mọi tin của sàn
slug: gan-can-tra-mot-tin
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-17
design_doc: docs/superpowers/specs/2026-12-17-gan-can-tra-mot-tin-design.md
---

# Acceptance Contract: gan-can-tra-mot-tin

## Context

Hai luật thêm liên kết căn (migration 019 và 025) tự tra bảng tin bằng một câu `EXISTS` riêng. Tuỳ thống kê của bảng,
PostgreSQL có lúc trả lời câu ấy bằng cách đọc mọi tin của sàn cho mỗi liên kết, và luật đọc của bảng tin hỏi quyền một lần
cho mỗi tin. Bản sửa cho hai luật dùng hàm `app.listing_kept_by_me`, hàm mà mọi luật theo tin viết từ migration 022 đã dùng.

Hồ sơ sửa `db/**`, nên luật hạng của kho xếp T3.

Source input: `_acceptance/gan-can-tra-mot-tin/opportunity.md`.

## Criteria

- AC-1: Given một sàn có 1.200 tin của cùng một Đầu chủ, thống kê của bảng tin được lập khi sàn ấy chưa có tin nào, và tin của các sàn khác nằm xen kẽ, When Đầu chủ thêm liên kết căn danh mục hay căn chờ khớp, Then mỗi liên kết hỏi quyền nhiều nhất 3 lần, kể cả khi bảng tin chỉ còn chỉ mục theo sàn để tra.
- AC-2: Given mọi luật thêm dòng của các bảng khác bảng tin, When đọc danh sách vật mà PostgreSQL ghi là luật ấy dựa vào, Then không luật nào tự tra bảng tin, và đúng hai luật gắn căn có hỏi `app.listing_kept_by_me`.
- AC-3: Given bốn vai của sàn, một người là thành viên của hai sàn, và sáu loại tin (của Đầu chủ, của Trưởng nhóm, của người hai sàn, đã gỡ, đã chuyển khỏi căn chờ, của sàn khác), When từng người thêm liên kết vào từng tin ở cả hai bảng, Then ai được và ai không được giống hệt trước khi có migration này, và không ai đứng ở sàn này thêm được liên kết cho tin của sàn khác.
- AC-4: Given một cơ sở dữ liệu dừng ở migration 048, hay đã có thêm những tệp 049–052 đang có trong kho, When áp migration 053 hai lần, Then lần đầu đổi đúng hai luật gắn căn và không đổi luật nào khác, lần hai không đổi gì.
- AC-5 (cross-layer): Given tệp `ghep-cot/dang-that.xlsx`, When Đầu chủ nạp tệp ở khổ 1440 từ chọn tệp tới Áp, Then màn báo «Xong» và Bảng hàng có căn của tệp, như trước.

## Coverage

Bỏ quét hình thái, theo dòng `descope` «bỏ coverage-scan» trong `decisions.jsonl`. Các trục viết tay:

- Tình trạng của bảng tin: thống kê lập trước khi sàn có tin, tin các sàn xen kẽ · như thế và chỉ còn chỉ mục theo sàn → AC-1.
- Bảng ghi: liên kết căn danh mục · liên kết căn chờ khớp → AC-1, AC-3.
- Người: Đầu chủ · Môi giới · Trưởng nhóm · Quản trị sàn · thành viên hai sàn → AC-3.
- Tin: của mình · của người khác · đã gỡ · đã chuyển khỏi căn chờ · của sàn khác → AC-3.

## Đường đo

- Thước: số lần hỏi quyền cho một liên kết không theo số tin của sàn · số từ: bộ đếm hàm của PostgreSQL trong bài E1 · bảo đảm bởi: AC-1
- Đo một lần, không phải điều kiện đạt: tổng số lần hỏi quyền của cả lượt nạp tệp sau khi sửa, đo như lượt chẩn đoán ngày 17/12, đặt cạnh 37.926 và 750.144 trên thẻ Cổng Bằng chứng.
- Thước: không ai thêm hay mất quyền gắn căn · số từ: bảng vai × tin × bảng ghi trong bài E1 và bộ cách ly E2 · bảo đảm bởi: AC-3

## Out of scope

- Bọc hàm hỏi quyền ở luật đọc của bảng tin. Đọc 1.204 tin hỏi quyền 1.204 lần; bọc lại thì còn 1 lần (đo 17/12). Lợi ích
  riêng cho mọi màn đọc tin, không cần cho lỗi này, và đổi luật của một bảng mà mọi màn dùng.
- Nhánh «căn chờ đã chuyển» trong luật thêm căn danh mục: cùng dạng `EXISTS`, nhưng chỉ chạy một câu cho một lần bấm «Gắn
  sang căn».
- Giảm số câu ghi của một lần nạp tệp.
- Số dòng đọc khi thống kê cũ. Câu tra vẫn có thể đọc qua dòng của tin khác (trung bình 401 dòng một liên kết ở sàn 1.204
  tin), không hỏi quyền cho chúng; 400 liên kết mất khoảng 0,35 giây, bằng lúc thống kê mới.

## Điểm dừng trước khi viết migration

Trên luật cũ, phép đếm của E1 phải đỏ cho cả hai bảng. Luật cũ vẫn đạt ngưỡng 3 lần thì phép đo chưa chứng gì: dừng, dựng lại
tình trạng của lượt chậm, và báo chủ kho nếu không dựng được.

## Chưa chứng

- Chưa chứng các lần đỏ trên CI là do chỗ này. Kiểu lúc nhanh lúc rất chậm khớp, và lượt chậm trên mini đúng là chỗ này, nhưng
  chưa có kế hoạch câu lệnh lấy từ CI. Cách kiểm: trên PR của bản sửa, chạy phần CI `co-phien-1440-2` (có bài
  `nhap-excel.spec.ts:1293`) nhiều lượt, đọc số lần hỏi quyền cùng giờ chạy. Còn lượt chậm thì CI đỏ vì chỗ khác, và thẻ Cổng
  Bằng chứng phải nói vậy.
- Phép đo E1 của hồ sơ chưa chạy lần nào. Luật cũ đã đỏ trong bài đo thử, dựng cùng một tình trạng; E1 phải đỏ như vậy trước
  khi viết migration.

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2026-12-18:
  - Ngoài-1: Bài thử phá quyền gắn căn chỉ nêu tên một phần các ô quyền bị mở thêm, nên một lỗi quyền sau này có thể lọt qua đúng bài thử ấy; người dùng không thấy khác, bài chiều xanh vẫn so đủ ma trận quyền.
  - Ngoài-2: Cùng chỗ với Ngoài-1, thấy ở lượt chấm 1.
