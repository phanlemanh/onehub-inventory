---
type: decision
title: Mỗi sàn có số lượt gọi AI một ngày khi nạp tệp, đếm trong Postgres trước khi gọi
links:
  [
    wiki/decisions/0082-nap-tep-goi-ai-qua-mot-cua.md,
    db/migrations/052_dem_luot_goi_ai.sql,
    src/modules/imports/call-days.ts,
    src/modules/imports/suggest.ts,
  ]
sources:
  [
    "_acceptance/nap-tep-ai-gioi-han-goi/contract.md",
    "docs/superpowers/specs/2026-12-17-nap-tep-ai-gioi-han-goi-design.md",
    "user, 2026-12-17 (Cổng Phạm vi của hàng NT-K «Duyệt»; Cổng kế hoạch «duyệt kế hoạch»)",
  ]
---

# 0084 Mỗi sàn có số lượt gọi AI một ngày khi nạp tệp, đếm trong Postgres trước khi gọi

## Status

Accepted, 2026-12-17. Chủ kho duyệt hai ngưỡng ở Cổng Phạm vi của hàng NT-K (`nap-tep-ai-gioi-han-goi`) và kế hoạch thi
công ở Cổng kế hoạch. Trang này thêm giới hạn vào cửa của quyết định 0082, không đổi quyết định ấy.

## Context

Theo quyết định 0082, bước Ghép cột hỏi Claude nghĩa của những cột còn để ngỏ, qua đúng một cửa. Cửa ấy chưa giới hạn số
lần gọi hay số cột, nên một sàn nạp nhiều tệp có thể tốn tiền không có điểm dừng. Thư viện của Anthropic còn tự gửi lại tối
đa hai lần khi lỗi. Phải có giới hạn trước khi bật khoá AI ở bản thử và bản chính thức.

## Decision

- Mỗi sàn có 50 lời gọi một ngày, theo ngày giờ Việt Nam. Bảng `import_ai_call_days` giữ một con số cho một sàn một ngày,
  cách ly theo sàn; chỉ người có quyền `importListings` đọc và ghi. Bảng không giữ tên tệp, nội dung hay người gọi.
- Máy chủ lấy lượt bằng một câu lệnh, trong một giao dịch ngắn đóng trước khi gọi Claude. Postgres khoá dòng của ngày, nên
  nhiều lời gọi cùng lúc từ nhiều máy chủ không vượt giới hạn. Không ghi được số đếm thì không gọi.
- Lời gọi hỏng vẫn tính một lượt, vì vẫn có thể tốn tiền. Không có gì để hỏi, không có khoá hay AI đang tắt thì không tính.
- Một lượt gửi đúng một yêu cầu: thư viện không tự gửi lại. Một lời gọi mang nhiều nhất 40 cột để ngỏ đầu tiên của tệp.
- Hết lượt thì cửa trả 429. Màn không báo lỗi: bước Ghép cột chạy bằng ba tầng như khi không có AI, và tệp vẫn áp được.
- Hai ngưỡng là cấu hình máy chủ, `IMPORT_AI_CALLS_PER_DAY` và `IMPORT_AI_MAX_COLUMNS`. Giá trị trống hay sai trở về mặc
  định, không bao giờ thành không giới hạn. Đặt số lời gọi bằng `0` là tắt AI.

Căn cứ của hai số: 50 lời gọi tốn khoảng 1 USD một sàn một ngày theo hai lượt đo ngày 16/12; ca đắt nhất ước khoảng 7 USD,
chưa đo trực tiếp. 40 cột mất khoảng 16 giây; hơn khoảng 46 cột thì chạm hạn 20 giây, mất tiền mà không có đề xuất.

Lối đã bỏ: đếm trong bộ nhớ máy chủ (Vercel chạy nhiều máy chủ và khởi động lại); đếm từ `import_runs` (AI được hỏi trước
khi có dòng ấy); một dòng cho mỗi lời gọi (phải dọn dòng cũ mà không trả lời thêm câu hỏi nào); ngưỡng riêng cho từng sàn
(cần màn cài đặt, để khi có sàn cần số khác).

## Consequences

- Nhà cung cấp lỗi thoáng qua thì tệp ấy không có đề xuất, vì không còn lần gửi lại.
- Một sàn hết lượt không ảnh hưởng sàn khác. Người trong cùng sàn dùng chung một số đếm.
- Hạ ngưỡng xuống dưới số đã dùng có hiệu lực ngay ở lời gọi kế.
- Mỗi sàn thêm nhiều nhất một dòng một ngày; chưa cần dọn.
- Màn không nói cho người dùng biết sàn đã hết lượt. Cần nói thì là một hàng riêng.
