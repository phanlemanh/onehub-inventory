---
schema_version: 1
feature: Gắn căn khi nạp tệp — máy chỉ hỏi về đúng tin đang gắn, không hỏi lại mọi tin của sàn
slug: gan-can-tra-mot-tin
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api]
status: draft
approved_by:
approved_at:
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

- AC-1: Given một sàn có 1.200 tin của cùng một Đầu chủ, và thống kê của bảng tin được lập khi sàn ấy chưa có tin nào, When Đầu chủ thêm liên kết căn danh mục hay căn chờ khớp, Then mỗi liên kết hỏi quyền nhiều nhất 3 lần, kể cả khi bảng tin chỉ còn chỉ mục theo sàn để tra.
- AC-2: Given mọi luật thêm dòng trong cơ sở dữ liệu, When đọc chữ của chúng, Then không luật nào tự tra bảng tin; luật cần biết tin có phải của người gọi thì hỏi `app.listing_kept_by_me`.
- AC-3: Given bốn vai của sàn, một người là thành viên của hai sàn, và các tin của mình, của người khác, đã gỡ, đã chuyển khỏi căn chờ, When từng người thêm liên kết vào từng tin ở cả hai bảng, Then ai được và ai không được giống hệt trước khi có migration này, và không sàn nào ghi được vào sàn khác.
- AC-4: Given một cơ sở dữ liệu đã có các migration tới 048, có hay chưa có 049–052, When áp migration 053, hai lần, Then lần đầu đổi đúng hai luật, lần hai không đổi gì.
- AC-5 (cross-layer): Given tệp `ghep-cot/dang-that.xlsx`, When Đầu chủ nạp tệp ở khổ 1440 từ chọn tệp tới Áp, Then màn báo «Xong» và Bảng hàng có căn của tệp, như trước.

## Coverage

Bỏ quét hình thái, theo dòng `descope` «bỏ coverage-scan» trong `decisions.jsonl`. Các trục viết tay:

- Thống kê của bảng tin: vừa lập · lập trước khi sàn có tin · chỉ còn chỉ mục theo sàn → AC-1.
- Bảng ghi: liên kết căn danh mục · liên kết căn chờ khớp → AC-1, AC-3.
- Người: Đầu chủ · Môi giới · Trưởng nhóm · Quản trị sàn · thành viên hai sàn → AC-3.
- Tin: của mình · của người khác · đã gỡ · đã chuyển khỏi căn chờ → AC-3.

## Đường đo

- Thước: số lần hỏi quyền cho một liên kết không theo số tin của sàn · số từ: bộ đếm hàm của PostgreSQL trong bài E1 · bảo đảm bởi: AC-1
- Thước: không ai thêm hay mất quyền gắn căn · số từ: bảng vai × tin × bảng ghi trong bài E1 và bộ cách ly E2 · bảo đảm bởi: AC-3

## Out of scope

- Bọc hàm hỏi quyền ở luật đọc của bảng tin. Đọc 1.204 tin hỏi quyền 1.204 lần; bọc lại thì còn 1 lần (đo 17/12). Lợi ích
  riêng cho mọi màn đọc tin, không cần cho lỗi này, và đổi luật của một bảng mà mọi màn dùng.
- Nhánh «căn chờ đã chuyển» trong luật thêm căn danh mục: cùng dạng `EXISTS`, nhưng chỉ chạy một câu cho một lần bấm «Gắn
  sang căn».
- Giảm số câu ghi của một lần nạp tệp.

## Chưa chứng

- Chưa chứng các lần đỏ trên CI là do chỗ này. Kiểu lúc nhanh lúc rất chậm khớp, nhưng chưa có kế hoạch câu lệnh lấy từ CI.
