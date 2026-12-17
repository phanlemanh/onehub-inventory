# Bản phạm vi đợt phat-sinh-1612: việc phát sinh ở hai Cổng Bằng chứng ngày 16/12

Ngày 16/12/2026 chủ kho ký Cổng Bằng chứng của hàng NT-E (hồ sơ `nap-tep-ai-de-xuat`) và hàng 18b (hồ sơ
`sua-go-xoa-du-lieu`). Hai lời ký đưa một số mục sang hàng sau: «trần 20 trường: nhận ở bản này, sửa trong NT-K trước khi
bật AI», «bài kiểm cũ: làm cùng NT-K trước khi bật AI», ba mục «mở hợp đồng mới» của NT-E, và «Ngoài-6: mở hợp đồng mới»
cùng «đếm số: nhận, sửa cùng hàng của Ngoài-6» của 18b. Sáng 17/12, ở phiên giám sát của đợt studio, chủ kho trả lời
bảng mười việc cắt lại mốc «Ra mắt 21/12»: «Đồng ý cách cắt».

Bản này chỉ cấp mã cho ba việc của bảng ấy chưa có mã ở bản phạm vi nào: giới hạn gọi AI (`GA`), siết bài kiểm canh dữ
liệu gửi AI (`KC`), và xoá dữ liệu cá nhân không còn sót ở liên hệ đã gỡ (`XD`). Bảy việc còn lại của bảng cắt từ mã đã
có: `GT1`–`GT7` của `docs/plan/pham-vi-nap-tep-1.md` và `R2`, `R3` của `docs/plan/pham-vi-mvp-dot-1.md`; hai lát của hàng
18c không mang mã nào, như hàng 18c trước đó.

Mọi mã là việc phát triển. Ba việc không đứng trên dữ liệu của nhau nên dáng cắt là làn vá; riêng hàng của nhóm `KC` đứng
sau hàng của nhóm `GA` vì hai hàng sửa cùng bài kiểm ma trận chọn cột.

<!-- <<<PHAM-VI-MA -->

```
dot: phat-sinh-1612
dang: lan-va
nguon: wiki/dot/phat-sinh-1612.md#903c339b0d28c3f9432af4b4549837f25564524f

- `GA1` — cửa POST /api/v1/imports/suggest giới hạn số lần gọi theo công ty trong một khoảng thời gian; vượt thì cửa trả lỗi rõ và màn chạy bằng ba tầng không AI
- `GA2` — một lời gọi AI gửi tối đa số cột đã định; cột thừa đi theo ba tầng kia
- `GA3` — rào của đề xuất không còn đếm một cột hai lần vào trần 20 trường riêng (mục t3 của vòng 13, AC-4 của NT-E)
- `GA4` — ANTHROPIC_API_KEY và CLAUDE_MODEL có đường vào bản thử và bản chính thức qua công cụ đưa bản lên; người đặt khoá vẫn là chủ kho
- `KC1` — bài thử luật che chạy đủ 16 họ mà luật nhận, không chỉ hai họ
- `KC2` — bài về dấu ngăn giữa các nhóm số đòi có dấu che, có đối chứng dương, và thử đủ các dấu ở mỗi khe
- `KC3` — giá trị của chữ số lạ trong bài lấy từ nguồn độc lập với bảng của luật
- `KC4` — bài che tên xét cả chữ gốc đã mất hẳn, không chỉ xét có dấu che
- `KC5` — bài về tên cột giữ nguyên chữ chạy trên mọi tên cột mà bộ tệp thử gửi đi
- `KC6` — «Ghi chú / Note» không còn bị che thừa thành «Ghi chú / [Tên]»
- `KC7` — phép đo chạy bảng quyền của mọi cửa kể cả mã quyết định quyền trong danh sách tệp nó canh
- `KC8` — hai luật của lần nhập có trong ontology: cái gì được rời máy để gửi cho AI, và khi nào một cột số có tên được coi là giá hay diện tích (Ngoài-1 của NT-E)
- `KC9` — ma trận chọn cột gửi đi phủ đủ 20 kết cục của ba tầng đoán (Ngoài-4 của NT-E)
- `KC10` — bài về nguồn của từ được gửi phủ cả từ của trường số, và bộ đọc độc lập không lấy chính danh sách ấy làm chuẩn (Ngoài-6 của NT-E)
- `KC11` — chú thích trong tệp đo của hồ sơ NT-E nói đúng lệnh nào đặt khoá AI
- `KC12` — hoàn tác một lần nhập lớn không chậm theo bình phương số căn chờ
- `XD1` — sau khi xoá dữ liệu cá nhân theo yêu cầu mà câu trả lời bị mất trên đường về, màn vẫn nhắc mọi liên hệ đã gỡ mang cùng số, qua một hàm trả mọi liên hệ đã gỡ của một số (Ngoài-6 của 18b)
- `XD2` — hai số trùng ba chữ số cuối không còn bị coi là một, nên lời nhắc không sót số nào (mục «đếm số» của 18b)
```

<!-- PHAM-VI-MA>>> -->

## Sửa đổi

Mỗi dòng một lần đổi phạm vi sau khi bản này chốt; không sửa dòng cũ, chỉ thêm.
