---
schema_version: 1
feature: Đầu chủ nạp một bảng tính viết bằng Excel 365 và thấy ô lỗi kiểu mới được coi như ô lỗi công thức — ô trống có dấu, giữ nguyên chữ lỗi — thay vì thành chữ thường sinh câu hỏi hay căn thừa
slug: nap-tep-loi-excel-moi
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [nhap-tep]
design_doc: docs/superpowers/specs/2026-12-22-nap-tep-loi-excel-moi-design.md
status: draft
approved_by:
approved_at:
---

# Acceptance Contract: nap-tep-loi-excel-moi

## Context

Hàng lộ trình NT-H. Máy chỉ biết bảy chữ lỗi công thức cũ, nên #SPILL!, #CALC! và các lỗi mới của Excel 365 trong tệp .csv đi vào lần nạp
như chữ; trong tệp .xlsx do Excel 365 lưu thì ô ấy hiện thành #VALUE!, một lỗi khác. Chủ kho chọn mở hợp đồng mới cho mục này khi ký Cổng
Bằng chứng của NT-A (11/12/2026).

«Chữ lỗi mới» trong hợp đồng: #SPILL!, #CALC!, #FIELD!, #BLOCKED!, #CONNECT!, #UNKNOWN!, #BUSY!, #PYTHON!, #GETTING_DATA, #EXTERNAL!,
#TIMEOUT!, và #ERROR! của Google Sheets khi chủ kho chọn gồm ở Hỏi-1.

Source input: `_acceptance/nap-tep-loi-excel-moi/opportunity.md` (hàng NT-H của `docs/plan/lo-trinh.json`).

## Criteria

- AC-1: Given một tệp .csv có ô mang đúng một chữ lỗi mới, hoặc một tệp .xlsx có ô lỗi ghi thẳng chữ ấy, When Đầu chủ đi tới Xem trước rồi Áp, Then ô ấy được xử như ô lỗi công thức ở NT-A: hiện trống với dấu «Giữ nguyên — ô lỗi trong tệp», không sinh câu hỏi, không chặn Áp, không thành căn hay tên căn; sau Áp tin không mang giá trị nào từ ô ấy và bản ghi lần nạp giữ nguyên chữ lỗi. (cross-layer)
- AC-2: Given một tệp .xlsx theo cách Excel 365 lưu — ô lỗi ghi #VALUE! kèm dấu trỏ tới lỗi thật — When máy đọc tệp, Then lỗi thật là #SPILL! hay #CALC! thì chữ hiện và chữ giữ lại là #SPILL! hay #CALC!; mã lỗi khác, thiếu phần hay phần hỏng thì ô vẫn là ô lỗi với chữ #VALUE! như hôm nay và tệp vẫn đọc được.
- AC-3: Given tệp ở AC-1 hay AC-2 đã đọc xong, When người nhìn bước Chọn tệp, Then ô lỗi mang dấu trong bảng xem nhanh, và dưới bảng mỗi chữ lỗi có mặt một dòng nêu chữ lỗi, số ô trên cả trang và nghĩa riêng của nó bằng lời thường.
- AC-4: Given ô chỉ giống lỗi («#SPILL! xem lại», «SPILL!», «#CALC»), tệp không có chữ lỗi mới, và các lần nạp đã có, When máy đọc, Then ô ấy vẫn là chữ, tệp đọc y như trước, và các bài đã có của Nạp tệp đều xanh mà không điều khẳng định nào bị đổi; chỉ một bài được thêm dòng dữ liệu, nêu ở Notes.

## Đường đo

- Thước: ô lỗi mới từ .xlsx hay .csv thành ô trống mang dấu, giữ nguyên chữ lỗi · số từ: E1, E3 · bảo đảm bởi: AC-1, AC-2
- Thước: không sinh câu hỏi giá trị, không thành căn hay tên căn · số từ: E1, E3 · bảo đảm bởi: AC-1
- Thước: chữ chỉ giống lỗi vẫn là chữ · số từ: E1 · bảo đảm bởi: AC-4
- Thước: tệp thử có ô lỗi mới không mất ô nào · số từ: E1 ca (5) · bảo đảm bởi: AC-1, AC-4

## Vai × Màn

Hàng này không đổi vai nào vào màn nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — thấy ô lỗi mới có dấu và lời giải thích | chặn — không có mục Nạp tệp | được — thấy ô lỗi mới có dấu và lời giải thích | chặn — không có mục Nạp tệp |

## Coverage

- Trục chữ lỗi: mười một chữ mới, #ERROR! theo Hỏi-1, và bảy chữ cũ làm đối chứng [thước CE: ma trận của E1] → AC-1, AC-3.
- Trục đường vào: .csv · .xlsx ghi thẳng chữ lỗi · .xlsx theo cách Excel lưu [thước CE: ma trận của E1] → AC-1, AC-2.
- Trục cột: mã căn · giá · điện thoại chủ đã bỏ · diện tích [thước CE: ma trận của E1] → AC-1.
- Trục phần dữ liệu riêng: mã 8 · mã 13 · mã khác · thiếu từng phần · hỏng · khoá đổi chỗ · dấu trỏ ra ngoài [thước CE: ma trận của E1] → AC-2.
- Trục chữ giống lỗi: thêm chữ sau · thiếu dấu · chữ thường · khoảng trắng hai đầu [thước CE: ma trận của E1] → AC-4.
- Trục khổ và nền: 1024 · 1440 × sáng · tối [thước CE: E4] → AC-3.

## Out of scope

- Mã của chín lỗi mới còn lại trong tệp do Excel lưu: chưa có nguồn của Microsoft, ô giữ #VALUE!.
- Đổi cách xử lý hay lời giải thích của bảy lỗi cũ.
- Đổi chữ đã giữ trong các lần nạp trước hàng này.
- Sửa ô lỗi ngay trên màn.

## Notes

- Nhánh còn lại của Hỏi-1: chủ kho chọn không gồm thì #ERROR! vẫn là chữ, E1 đưa nó sang nhóm chữ giống lỗi, câu nghĩa của nó không viết.
- Bài cũ thêm dòng dữ liệu (một chỗ): `tests/nap-tep-chon-tep-ro.test.ts`, ca «%s, %i cells» của hàng NT-P, tệp dựng từ 12 lên 24 dòng. Ca ấy chạy trên cả danh sách chữ lỗi nên cần đủ dòng cho các chữ mới; không điều khẳng định nào đổi.
- Mã viết sau khi NT-D và NT-I vào main (thứ tự giám sát chốt 22/12), vì cả ba cùng sửa `read-file.ts`.
- Giới hạn: chưa có tệp do chính Excel 365 lưu để thử; tệp thử dựng theo đặc tả của Microsoft và ba báo cáo công khai. Ghi vào Known limits ở Cổng Bằng chứng nếu tới lúc ấy vẫn chưa có.
