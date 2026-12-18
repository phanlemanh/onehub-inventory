---
schema_version: 1
feature: Nạp tệp — giới hạn số lần gọi AI của mỗi sàn và số cột của mỗi lời gọi, đếm đúng trần 20 trường riêng, và đường cho khoá AI vào bản thử và bản chính thức
slug: nap-tep-ai-gioi-han-goi
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, cli]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-17
design_doc: docs/superpowers/specs/2026-12-17-nap-tep-ai-gioi-han-goi-design.md
---

# Acceptance Contract: nap-tep-ai-gioi-han-goi

## Context

Hàng lộ trình NT-K (mã GA1–GA4, mốc «Ra mắt» 21/12). NT-E đã đưa đề xuất nghĩa cột của AI vào bước Ghép cột. Bản ấy chưa
giới hạn số lần gọi, chưa giới hạn số cột, đếm một cột hai lần vào trần 20 trường riêng, và khoá AI chưa có đường vào bản
thử hay bản chính thức. Chủ kho đặt điều kiện: xong bốn chỗ này rồi mới bật AI cho công ty khách thật.

Hàng ghi hạng T2. Vì hàng sửa `tools/deploy/**` và thêm một bảng trong `db/**`, luật hạng của kho xếp T3.

Source input: `_acceptance/nap-tep-ai-gioi-han-goi/opportunity.md`.

## Criteria

- AC-1 (cross-layer): Given một sàn đã dùng hết số lời gọi AI của hôm nay (giờ Việt Nam), When người của sàn mở bước Ghép cột với một tệp còn cột để hỏi, Then cửa `POST /api/v1/imports/suggest` trả 429 `rate-limited` và không có lời gọi nào tới Claude; cùng lúc ấy sàn khác vẫn nhận đề xuất, và sang ngày mới sàn này lại được gọi.
- AC-2 (cross-layer): Given nhiều lời gọi cùng lúc hay từ nhiều máy chủ, When máy chủ đếm, Then số yêu cầu gửi tới Claude của một sàn trong một ngày không bao giờ vượt trần, vì mỗi lượt gửi nhiều nhất một yêu cầu, không tự gửi lại; lời gọi hỏng, quá giờ hay bị từ chối vẫn tính một lượt; tệp không còn cột để hỏi, tệp có dòng tiêu đề chưa chắc, hay máy chủ không có khoá thì không tính; không đếm được thì không gọi; và một sàn không đọc hay sửa được số đếm của sàn khác.
- AC-3 (cross-layer): Given sàn đã hết lượt, When Đầu chủ nạp một tệp, Then bước Ghép cột hiện đúng như khi không có AI, không dải báo lỗi, và người đi hết các bước tới Áp được.
- AC-4: Given một tệp có nhiều cột để ngỏ hơn trần, When máy chủ dựng lời gọi, Then lời gọi mang đúng số cột của trần, là những cột để ngỏ đầu tiên theo thứ tự trong tệp; cột còn lại giữ kết cục của ba tầng và không nhận đề xuất nào.
- AC-5 (cross-layer): Given hai biến `IMPORT_AI_CALLS_PER_DAY` và `IMPORT_AI_MAX_COLUMNS`, When máy chủ đọc, Then số hợp lệ được dùng; giá trị trống hay sai trở về mặc định (50 lời gọi, 40 cột), không bao giờ thành không giới hạn; `IMPORT_AI_CALLS_PER_DAY=0` tắt AI: cửa trả 200 với danh sách rỗng và không gọi Claude.
- AC-6: Given 55 tệp thử và mọi cột được hỏi đều nhận một trường riêng tên mới, When rào kết quả đếm trần 20 trường, Then mỗi cột đếm một lần, với sàn đã có 0, 5, 8, 10, 12 và 19 trường: cột ba tầng đã định thành trường mới luôn giữ được đề xuất, vì nó không thêm trường nào; cột khác giữ được đề xuất tới khi đủ 20, tính cả trường sẵn có và mọi cột sẽ thành trường mới; tổng trường không vượt 20; tên trùng vẫn bị chặn.
- AC-7: Given chủ kho theo sổ tay vận hành, When chạy `make dat-khoa` rồi chạy `make deploy` với các biến đã đặt, Then `make dat-khoa` hỏi được `ANTHROPIC_API_KEY` và cho bỏ trống; `make deploy` ghi khoá AI (mã hoá), `CLAUDE_MODEL` và hai ngưỡng vào dự án Vercel khi nhận được giá trị; biến trống thì không ghi, lần đưa bản lên vẫn chạy, và lệnh in tên biến đã bỏ qua kèm câu nói giá trị cũ trên Vercel, nếu có, còn nguyên; giá trị khoá không hiện ở dòng in nào; sổ tay nói đặt từng biến ở đâu, cách tắt AI, cách về mặc định, và rằng khoá chỉ tới được bản chạy sau khi PR sửa `deploy.yml` đã gộp.

## Coverage

Bỏ quét hình thái, theo dòng `descope` «bỏ coverage-scan» trong `decisions.jsonl`. Các trục viết tay để người duyệt soi:

- Lượt gọi: còn lượt · lượt cuối · hết lượt · ngày mới · sàn khác · cùng lúc → AC-1, AC-2.
- Kết cục lời gọi: được · lỗi · quá giờ · từ chối · không cột để hỏi · dòng tiêu đề chưa chắc · không khoá · không đếm được → AC-2.
- Số cột để ngỏ: dưới trần · đúng trần · trên trần → AC-4.
- Giá trị cấu hình: đúng · trống · chữ · âm · lẻ · 0 → AC-5.
- Trường riêng sẵn có của sàn: 0 · 5 · 8 · 10 · 12 · 19 → AC-6.
- Biến lúc đưa bản lên: có · trống · trống mà Vercel còn giá trị cũ, ở bản thử và bản chính thức → AC-7.

## Đường đo

- Thước: số tiền AI của một sàn một ngày có trần · số từ: bảng `import_ai_call_days` và dòng nhật ký `[nap-tep-ai]` · bảo đảm bởi: AC-1, AC-2, AC-4
- Thước: sàn hết lượt vẫn nạp được tệp · số từ: bài trình duyệt E4 · bảo đảm bởi: AC-3
- Thước: số tệp mất đề xuất oan vì trần 20 trường · số từ: bài đếm trên 55 tệp thử, mốc trước khi sửa là 5 tới 34 tệp ở 0 tới 12 trường sẵn có · bảo đảm bởi: AC-6
- Thước: khoá AI đặt được theo sổ tay, không sửa mã · số từ: bài của công cụ đưa bản lên, rồi lần đưa bản lên thật do chủ kho chạy · bảo đảm bởi: AC-7

## Out of scope

- Sửa `.github/workflows/deploy.yml` để truyền bốn biến: PR riêng, chờ chủ kho gộp. PR ấy là điều kiện trước khi bật AI: chưa gộp thì khoá đã đặt vẫn chưa tới bản thử hay bản chính thức, và `make deploy` in rằng khoá bị bỏ qua.
- Đặt khoá thật và bật AI cho một công ty khách: việc của chủ kho.
- Câu báo «hết lượt hôm nay» trên màn, và ngưỡng riêng cho từng sàn.
- Siết bài kiểm canh dữ liệu gửi AI: hàng NT-K2.
- Nghĩa của giá trị trong cột: hàng NT-J.

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2026-12-18:
  - Ngoài-1: Bài kiểm cho trường hợp AI trả lời quá chậm không báo đỏ nếu sau này ai đó bật lại việc tự gửi lại; hôm nay mỗi lần hỏi vẫn chỉ tính một lượt, và ca lỗi, ca từ chối vẫn có bài kiểm chặt.
  - Ngoài-2: Bài kiểm cách ly số lượt giữa các sàn chạy một bản chép tay của câu đếm lượt; câu thật đổi sau này thì bài kiểm có thể vẫn xanh trên bản chép cũ.
  - SP-1 (chấp nhận có tên): Tệp phá thử `db/tests/pha-thu/luot-goi-ai-khong-ep.sql` cố ý tắt cách ly bắt buộc của bảng đếm lượt trên cơ sở dữ liệu thử, để chứng bộ kiểm cách ly báo đỏ; bảng thật vẫn bật cách ly bắt buộc.
