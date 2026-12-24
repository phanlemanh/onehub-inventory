---
schema_version: 1
feature: Đầu chủ nạp tệp có những chữ nghĩa rõ như «Full», «ĐN», «South», «Townhouse» ở cột Nội thất, Loại nhà, Hướng thì máy đọc luôn, không hỏi; chữ trạng thái, chữ viết tắt loại nhà và chữ tuỳ sàn vẫn hỏi
slug: nap-tep-ai-gia-tri
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [api]
status: signed-off
design_doc: _acceptance/nap-tep-ai-gia-tri/design.md
approved_by: Phan Le Manh
approved_at: 2026-12-22
---

# Acceptance Contract: nap-tep-ai-gia-tri

## Context

Hàng NT-J của `docs/plan/lo-trinh.json`, mốc «Đưa hàng vào» 25/12; chủ kho mở hàng ngày 22/12 (`opportunity.md`).

Đo ngày 22/12 trên `aa56d4bde`, 55 tệp, cột ghép đúng: máy còn hỏi 247 nhóm chữ, 4,49 mỗi tệp. Hơn bốn phần mười là chữ nghĩa rõ mà từ điển chung chưa có.
Hợp đồng này viết theo khuyến nghị: chỉ làm phần từ điển [Hỏi-1]. «Bảng từ» là 46 từ ở ba cột, kê trong `design.md` [Hỏi-2].

## Criteria

- AC-1: Given một ô ở cột Nội thất, Loại nhà hay Hướng mang một từ của bảng từ cho đúng cột ấy, viết hoa hay thường, có dấu hay không, có dấu câu ở mép hay không, When máy đọc ô, Then
  ô nhận đúng giá trị của bảng, mang dấu máy đã sửa và không thành câu hỏi. Trong ô nhiều phần, từ ấy được đọc như chữ chuẩn theo luật tách của NT-C3. Cùng từ ở cột khác thì không
  đọc theo bảng. Dán thêm căn trên Bảng hàng thì như trước hàng này: cột Loại nhà và Hướng không được ghi, và bước xem trước nêu tên cột kèm chữ đã dán.
- AC-2 (cross-layer): Given sàn A có sẵn nghĩa riêng cho một từ của bảng (dạy khi nạp tệp trước, hay thêm ở Cài đặt), When A nạp tệp có từ ấy, Then nghĩa của A thắng ở bản xem trước
  và ở dữ liệu đã ghi; sàn B vẫn đọc theo bảng.
- AC-3: Given 55 tệp thử với cột ghép theo đáp án, When đếm lại sau khi có bảng, Then còn không quá 141 nhóm chữ phải hỏi, tức 2,56 mỗi tệp; kết cục ghép cột và thân lời gọi AI của
  từng tệp đúng bằng băm ghim ở mã gốc.
- AC-4: Given một chữ để ngoài bảng, When máy đọc ô, Then kết quả như trước hàng này. Gồm cột trạng thái («Còn», «Còn hàng», «Available», «Active»), kể cả khi ô hay dòng ấy có chữ «đã bán»;
  bảy chữ viết tắt loại nhà; «Đã gồm», «Chưa gồm»; «N», «Cơ bản», «CB», «House».
- AC-5 (cross-layer): Given lần nạp cũ chưa đọc lại, có ô giữ nguyên văn mang một từ của bảng, When chạy lượt đọc lại, Then ô ấy vẫn để nguyên, không được điền theo bảng.
- AC-6: Given các bài đã ký của phần nạp tệp, When hàng này xong, Then mọi bài xanh, số ca không ít hơn trước, và chỉ ba ca «ĐN» kê ở `design.md` được đổi [Hỏi-3].

## Coverage

- Cột đóng: Nội thất, Loại nhà, Hướng có từ mới; trạng thái, phí, tình trạng ở, lý do ngừng không có [CE: `VALUE_CONCEPTS` cùng hướng nhà] (AC-1, AC-4)
- Loại chữ: trong bảng, tuỳ sàn, trạng thái, viết tắt, một chữ cái hai nghĩa [CE: 95 từ khác nhau ở `do/hom-nay.txt`] (AC-1, AC-4)
- Dạng ô: cả ô là từ, có dấu câu ở mép, nhiều phần có một hay hai phần đọc được, có phần báo bán [CE: các kết cục của `split-cell.ts`] (AC-1, AC-4)
- Nguồn nghĩa: nhãn chuẩn, từ chung đang có, từ của sàn, bảng mới, người chọn [CE: thứ tự đọc trong `closedValue`] (AC-1, AC-2)
- Nơi dùng bộ đọc: xem trước, lượt ghi, dán nhiều dòng, đọc lại lần nạp cũ [CE: mọi chỗ gọi `markValue` trong `src/`] (AC-1, AC-2, AC-5)
- Nơi dùng từ điển chung: đọc ô, đoán cột, luật gửi AI [CE: mọi chỗ gọi `VALUE_DICTIONARY` trong `src/`] (AC-3)

## Out of scope

- Phần AI: đề xuất nghĩa cho nhóm chữ, gửi kèm bối cảnh, gợi ý cách tách ô nhiều nghĩa. Thành một hàng khác, chờ ít nhất ba tệp thật của ba sàn [Hỏi-1].
- Cột trạng thái: «Còn», «Available» vẫn hỏi một lần rồi sàn nhớ; «Đã cọc», «Đã bán», «Sold» là việc của hàng NT-S [Hỏi-2].
- Bảy chữ viết tắt loại nhà (LK, LK góc, LK-XK, NP, SH, SL, TL): vẫn hỏi một lần rồi sàn nhớ [Hỏi-2].
- Hiện giá trị máy đã đọc cạnh chữ gốc ở bản xem trước.
- Giúp máy đoán nghĩa cột bằng các từ mới, và cho các từ ấy rời máy.
- Từ điển chung tự học từ câu trả lời của các sàn.

## Đường đo

- Số nhóm chữ còn hỏi mỗi tệp: `do/dem-ntj.ts`, eval E3, AC-3 bảo đảm. Nền 4,49.
- Tỉ lệ nhóm AI đoán đúng: không đo ở hàng này, đi theo phần AI.

## Notes

- Hạng T2: chỉ chạm `src/modules/imports/` và bài thử, không tệp nào thuộc danh sách T3. Lộ trình ghi dự kiến T3 vì có phần AI.
- Luật sản phẩm: SP-1 — từ của sàn này không tới sàn khác (AC-2). Không từ nào mới rời máy (AC-3).
- Known limits:
  - Máy đọc sai một từ thì màn không hỏi ai: bản xem trước vẫn in chữ của tệp, chỉ có dấu «Máy sửa». Sàn hiểu khác thì thêm từ ở Cài đặt trước khi nạp, hoặc hoàn tác lần nạp. Từ điển chung hôm nay cũng vậy.
  - Từ chung đã có từ trước («chung cư», «KBP»…) vẫn thắng từ của sàn; hàng này không đổi.
- Known limits — máy ghi sau vòng chấm 3, 2026-12-24, chờ người ký đọc ở Cổng Bằng chứng:
  - Ô ghi hai từ mà máy đều biết thì máy hỏi, kể cả khi trước đây nó chỉ biết một: «Đông, T», «Đông, T, L10», «Căn hộ - Villa», «Căn hộ / Apartment».
    Trước hàng này máy ghi từ nó biết và để phần kia ở ghi chú.
  - Hướng viết tắt đứng cạnh số phòng ngủ viết tắt («ĐN, 2N») vẫn hỏi, như hôm nay.
  - «Đầy đủ, nội thất» đọc đúng như trước, chỉ có thêm chữ «nội thất» ở ghi chú.
  - Chữ cái lạ mà bảng quy đổi Unicode không biết («🅽», chữ Hy Lạp hay Nga trông giống chữ Latinh) vẫn có thể che một chữ để ngoài bảng.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-24:
  - Ngoài-1: Người dùng không thấy gì khác khi nạp tệp. Người sửa phần đọc tệp sau này sẽ không tìm thấy luật đọc mới trong tài liệu nghiệp vụ, nên dễ làm sai lại chỗ chữ phải hỏi.
  - Ngoài-2: Người dùng chưa gặp gì ngay. Nhưng nếu sau này phần chuẩn hoá chữ dùng chung bị sửa, kết quả kiểm cũ có thể vẫn được coi là đạt mà không chạy lại, và một chữ để ngoài bảng có thể bị đọc sai mà không ai biết.
  - Ngoài-3: Người dùng chưa gặp lỗi nào. Bài kiểm chỉ thử một phần các cách viết chữ để ngoài bảng so với lời đã hứa, nên một lần sửa sau có thể khiến máy tự đọc một ô đáng lẽ phải hỏi mà bài kiểm không bắt được.
  - Ngoài-4: Người dùng chưa gặp gì. Rủi ro là về sau, nếu chỉ thước đo hay mốc so bài cũ bị sửa, kết quả đạt cũ có thể được dùng lại mà không đo lại.
  - Ngoài-5: Ô ghi cùng một nghĩa bằng hai thứ tiếng, ví dụ «Căn hộ / Apartment», trước đây máy tự điền thì nay hỏi lại người nạp tệp.
  - Ngoài-6: Người dùng chưa gặp gì. Nếu sau này chỉ cách so bài cũ bị đổi, kết quả đạt cũ có thể được giữ nguyên mà không kiểm lại.
  - Ngoài-7: Với tệp chỉ có một loại nhà ghi bằng từ mới như «Villa» hay «Townhouse», từng ô vẫn được đọc đúng nhưng phần tóm tắt chung của tệp có thể không ghi được loại nhà.
  - Ngoài-8: Hôm nay người dùng không gặp gì; nhưng nếu sau này máy thôi nhận ra một loại ô lỗi công thức thì bài kiểm tra có thể không phát hiện, và người nạp tệp sẽ bị hỏi thêm về ô lỗi đó.
- Số ở AC-3 và `do/bam-goc.json` đo trên `aa56d4bde`. Lúc viết mã thì đo lại trên main mới nhất, trước khi thêm từ; ngưỡng không được nới.
- Chọn «chỉ từ điển» ở Hỏi-1 thì giám sát sửa lời hàng NT-J trên lộ trình và mở hàng mới cho phần AI, để hàng này không bị coi là đã giao phần AI.

### Nếu chọn khác khuyến nghị

| Câu | Chọn | Hợp đồng đổi gì |
| --- | --- | --- |
| Hỏi-1 | cả hai phần | viết lại: thêm khoảng 5 tiêu chí, hạng lên T3, nới luật gửi của 0082, xin tiền 2–3 lượt `make eval`; không kịp 25/12 |
| Hỏi-2 | thêm từ trạng thái | thêm tiêu chí chặn dòng có chữ đã bán, sửa thêm `table.ts`; còn khoảng 2,1 câu mỗi tệp |
| Hỏi-2 | thêm bảy chữ viết tắt | thêm bảy từ, sửa thêm ít nhất 18 ca đã ký; bớt 8 câu trên 55 tệp, tệp theo dạng thật từ 6 câu xuống 0 |
| Hỏi-3 | không đổi bài đã ký | bỏ «ĐN» khỏi bảng; AC-3 là 144 nhóm, 2,62 mỗi tệp |
