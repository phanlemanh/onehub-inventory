---
schema_version: 1
feature: Đầu chủ nạp một bảng tính viết bằng Excel 365 và thấy ô lỗi kiểu mới được coi như ô lỗi công thức — ô trống có dấu, giữ nguyên chữ lỗi — thay vì thành chữ thường sinh câu hỏi hay căn thừa
slug: nap-tep-loi-excel-moi
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [nhap-tep]
design_doc: docs/superpowers/specs/2026-12-22-nap-tep-loi-excel-moi-design.md
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-22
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

- AC-1: Given một tệp .csv có ô mang đúng một chữ lỗi mới, hoặc một tệp .xlsx có ô lỗi ghi thẳng chữ ấy, When Đầu chủ đi tới Xem trước rồi Áp, Then ô ấy được xử như ô lỗi công thức ở NT-A: hiện trống với dấu «Giữ nguyên — ô lỗi trong tệp», không sinh câu hỏi, không chặn Áp; sau Áp tin không mang giá trị nào từ ô ấy và bản ghi lần nạp giữ nguyên chữ lỗi (cột người dùng bỏ thì không giữ gì, như hôm nay). (cross-layer)
- AC-2: Given ô mang chữ lỗi, cũ hay mới, ở cột mã căn, hoặc ở cột Toà, Tầng hay Căn mà máy ghép thành mã căn, When đọc tệp rồi Áp, Then dòng ấy không thành tin và được đếm riêng kèm lý do ô lỗi, không căn hay câu hỏi nào mang chữ lỗi, và các dòng khác vẫn ghép được mã và Áp được, kể cả khi ô lỗi nằm trong mười dòng đầu. (cross-layer)
- AC-3: Given một tệp .xlsx theo cách Excel 365 lưu — ô lỗi ghi #VALUE! kèm dấu trỏ tới lỗi thật — When máy đọc tệp, Then chữ hiện và chữ giữ lại là đúng tên lỗi theo bảng mã của Microsoft ở design doc; mã không có trong bảng, thiếu phần hay phần hỏng thì ô vẫn là ô lỗi với chữ #VALUE! như hôm nay và tệp vẫn đọc được.
- AC-4: Given tệp đã đọc xong có ô lỗi mới, When người nhìn bước Chọn tệp, Then ô lỗi mang dấu trong bảng xem nhanh, và dưới bảng mỗi chữ lỗi có mặt một dòng nêu chữ lỗi, số ô trên cả trang và nghĩa riêng của nó đúng bảng nghĩa ở design doc.
- AC-5: Given ô chỉ giống lỗi («#SPILL! xem lại», «SPILL!», «#CALC»), cột lẫn ô lỗi với giá trị thường, tệp không có ô lỗi, và các lần nạp đã có, When máy đọc, Then ô chỉ giống lỗi vẫn là chữ; cột được đoán y như khi các ô lỗi ấy để trống, trừ một ngoại lệ: cột chạy liền số có ô lỗi mà tên cột không nói là số thứ tự thì được giữ, không tự bỏ; và không lựa chọn nào của trường mới mang chữ lỗi; tệp không có ô lỗi đọc y như trước; và các bài đã có đều xanh mà không điều khẳng định nào bị đổi, chỉ một bài được thêm dòng dữ liệu, nêu ở Notes.

## Đường đo

- Thước: ô lỗi mới từ .xlsx hay .csv thành ô trống mang dấu, giữ nguyên chữ lỗi · số từ: E1, E3 · bảo đảm bởi: AC-1, AC-3
- Thước: không sinh câu hỏi giá trị, không thành căn hay tên căn · số từ: E1, E3 · bảo đảm bởi: AC-1, AC-2
- Thước: chữ chỉ giống lỗi vẫn là chữ · số từ: E1 · bảo đảm bởi: AC-5
- Thước: tệp thử có ô lỗi mới không mất ô nào · số từ: E1 ca (6) · bảo đảm bởi: AC-1, AC-5

## Vai × Màn

Hàng này không đổi vai nào vào màn nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — thấy ô lỗi mới có dấu và lời giải thích | chặn — không có mục Nạp tệp | được — thấy ô lỗi mới có dấu và lời giải thích | chặn — không có mục Nạp tệp |

## Coverage

- Trục chữ lỗi: mười một chữ mới, #ERROR! theo Hỏi-1, và bảy chữ cũ làm đối chứng [thước CE: ma trận của E1] → AC-1, AC-4.
- Trục đường vào: .csv · .xlsx ghi thẳng chữ lỗi · .xlsx theo cách Excel lưu · dán vào Bảng hàng [thước CE: ma trận của E1] → AC-1, AC-3.
- Trục cột: mã căn · Toà · Tầng · Căn khi ghép mã · giá · điện thoại chủ đã bỏ · diện tích · cột máy chưa biết [thước CE: ma trận của E1] → AC-1, AC-2, AC-5.
- Trục chỗ của dòng lỗi khi ghép mã: trong mười dòng đầu · sau mười dòng đầu [thước CE: E1 ca (3)] → AC-2.
- Trục phần dữ liệu riêng: mười mã có trong bảng · mã 18 và mã lạ · thiếu từng phần · hỏng · khoá đổi chỗ · dấu trỏ ra ngoài [thước CE: ma trận của E1] → AC-3.
- Trục chữ giống lỗi: thêm chữ sau · thiếu dấu · chữ thường · khoảng trắng hai đầu [thước CE: ma trận của E1] → AC-5.
- Trục khổ và nền: 1024 · 1440 × sáng · tối [thước CE: E4] → AC-4.

## Out of scope

- Tên lỗi của dịch vụ ngoài (mã 18, như #PYTHON!) trong tệp do Excel lưu: tệp không ghi chữ Excel hiện, ô giữ #VALUE!.
- Ô tiêu đề mang chữ lỗi: vẫn thành tên cột như chữ ấy, như hôm nay.
- Đổi lời giải thích của bảy lỗi cũ, hay cách xử lý chúng ngoài hai chỗ hở ở AC-2 và AC-5.
- Đổi chữ đã giữ trong các lần nạp trước hàng này.
- Sửa ô lỗi ngay trên màn.

## Notes

- Nhánh còn lại của Hỏi-1: chủ kho chọn không gồm thì #ERROR! vẫn là chữ, E1 đưa nó sang nhóm chữ giống lỗi, câu nghĩa và câu «sửa trong Google Sheets» của nó không viết.
- Bảng hàng: hộp «dán từ Excel» dùng chung luật đọc ô, nên dòng dán có giá là lỗi mới đổi từ bị giữ lại sang được thêm với giá trống, như bảy lỗi cũ hôm nay. Không đổi chữ hay bố cục của hộp; E1 ca (8) ghim kết quả.
- Bài cũ thêm dòng dữ liệu (một chỗ): `tests/nap-tep-chon-tep-ro.test.ts`, ca «%s, %i cells» của hàng NT-P, tệp dựng từ 12 lên 24 dòng. Ca ấy chạy trên cả danh sách chữ lỗi nên cần đủ dòng cho các chữ mới; không điều khẳng định nào đổi.
- Mã viết sau khi NT-D và NT-I vào main (thứ tự giám sát chốt 22/12), vì cả ba cùng sửa `read-file.ts`.
- Giới hạn: chưa có tệp do chính Excel 365 lưu để thử; tệp thử dựng theo đặc tả của Microsoft và ba báo cáo công khai. Ghi vào Known limits ở Cổng Bằng chứng nếu tới lúc ấy vẫn chưa có.
- Thực tế thứ tự: mã đã viết trên nhánh đứng trên NT-D và NT-I khi hai hàng ấy chưa vào main. NT-D vào main ngày 23/12; hàng này vào main sau NT-I và ZL-1.
- Cho thẻ Cổng Bằng chứng — phép đo E5 (bài cũ giữ nguyên) đổi sau khi duyệt phạm vi. Đổi gì: mốc so là nhánh chính có ghép thêm NT-I và ZL-1 khi hai hàng ấy chưa vào nhánh chính, rồi tự về so với nhánh chính khi cả hai đã vào. Vì sao: hàng này đứng trên hai hàng ấy, so thẳng với nhánh chính thì bài của chúng bị tính là bài cũ bị đổi. Điều bị cấm không đổi: chỉ một tệp bài cũ được thêm dòng dữ liệu; sửa thử một bài cũ khác thì phép đo vẫn đỏ. Mốc dời một lần ngày 23/12, trước vòng 1: từ bản gộp NT-D và NT-I sang nhánh chính có thêm NT-I và ZL-1, vì NT-D đã vào nhánh chính còn ZL-1 vào trước hàng này. Lệnh đo sửa một chỗ: ghép lần lượt từng hàng vào nhánh chính thay vì ghép đúng hai hàng với nhau; bảy cách làm hỏng thử (sửa bài của nhánh chính, của NT-I, của ZL-1, xoá một bài, bỏ sót một hàng, sha lạ, danh sách rỗng) đều đỏ.
- Cho thẻ Cổng Bằng chứng — phép đo E1, E2 và E4 khai rộng thêm sau khi duyệt phạm vi. Đổi gì: E1 và E2 chạy lại khi bất kỳ mã nào của phần nạp tệp hay tệp mẫu của bài đổi; E4 chạy lại khi bài chụp ảnh đổi. Vì sao: bản khai lúc duyệt thiếu một số tệp mà phép đo thật sự dùng. Đây là siết thêm; điều phép đo đòi không đổi.
- Cho thẻ Cổng Bằng chứng — thêm ca (12) vào phép đo E1 ngày 23/12, trước vòng 1, cùng một chỗ sửa mã. Đổi gì: ô lỗi ở cột trạng thái không còn bị coi là chữ trái với «đã bán» ở cùng dòng; người nhận đề xuất bán thì dòng thành Ngừng hẳn, máy không hỏi về chữ lỗi và bản ghi giữ chữ ấy. Vì sao: soát lại trước vòng 1 thì thấy máy hỏi về chính chữ lỗi rồi bản ghi mất nó, trái AC-1; bảy chữ lỗi cũ cũng bị như vậy trên nhánh chính từ trước hàng này.
- Cho thẻ Cổng Bằng chứng — thêm ca (6) vào phép đo E3 ngày 23/12, trước vòng 1. Đổi gì: Áp thật một dòng có ô trạng thái lỗi và chữ «đã bán», người nhận đề xuất bán, rồi đọc lại bản ghi lần nạp thấy còn nguyên chữ lỗi. Vì sao: ca (12) của E1 chỉ gọi luật giữ chữ, còn chỗ từng mất chữ là bản ghi sau Áp. Đây là siết thêm; danh sách phá thử có thêm hai chỗ phá đúng nơi vừa sửa, một cho E1 và một cho E3.
- Giới hạn, cho thẻ Cổng Bằng chứng: sau khi hàng này vào nhánh chính, phần «không sửa bài cũ» của E5 so nhánh chính với chính nó nên không còn gì để bắt; phần chạy bài của mô-đun nạp tệp vẫn đo thật. Trước khi gộp thì phần so có hiệu lực. Không ghim mốc cố định vào lệnh, vì khi ghim lại trên nhánh chính mới, bài do hàng khác đổi sẽ bị báo nhầm.
- Cho thẻ Cổng Bằng chứng — sửa sau vòng 1 (23/12): không luật nào của dòng được ghi đè ô lỗi. Đổi gì: hai chỗ. Ô trạng thái lỗi trên dòng ghi «đã bán» mà tệp có lý do ngừng khác thì máy không hỏi về chữ lỗi và bản ghi giữ chữ ấy; đề xuất bán không được nhận cho dòng đó, lý do của tệp giữ nguyên, và khối đề xuất vẫn nêu dòng đó «máy không chọn bên nào». Dòng có căn đã có tin mở thì ô lỗi vẫn ghi là ô lỗi, trước đây bản ghi gọi nó là «đã có tin rao đang mở». Phép đo thêm: E1 ca (13) và (14), E2 ca (6), E3 ca (7) và (8). Vì sao: vòng 1 tìm ra chỗ thứ nhất, soát cả lớp ra chỗ thứ hai.
- Cho thẻ Cổng Bằng chứng — siết phép thử gửi AI trong E1 ca (7) sau vòng 1: bài cũ chạy trên danh sách rỗng nên không đỏ được; nay đọc đúng gói chữ gửi đi và so với gói khi ô để trống. Sản phẩm không đổi: chữ lỗi chưa từng được gửi đi.
- Giới hạn, cho thẻ Cổng Bằng chứng: khi Toà hoặc Tầng là ô lỗi mà ô Căn trống, bước Xem trước đếm số ô giữ chữ gốc dư một ô mỗi dòng; bản ghi sau Áp đúng.
- Cho thẻ Cổng Bằng chứng — đã chốt, không phải câu hỏi: AC-5 thêm một ngoại lệ sau khi duyệt phạm vi. Chủ kho chốt «Xét tên cột» (phiên giám sát, 23/12, 22:11, câu h-20261223T144619Z-82); lời ấy không phải chữ ký cổng. Giới hạn còn lại: chữ lỗi trong cột số thứ tự bị máy tự bỏ thì không được giữ. Giới hạn này cũng áp cho vế «bản ghi lần nạp giữ nguyên chữ lỗi» của AC-1, riêng với cột ấy: câu trình chủ kho đã nêu chữ lỗi trong cột ấy không giữ, nên AC-1 giữ nguyên câu chữ. Vì sao: hai vế của AC-5 trái nhau ở cột chạy liền số có ô lỗi. «Đoán y như khi ô ấy để trống» đòi bỏ cột; «các bài đã có đều xanh» đòi giữ, vì tệp mẫu của NT-A có một cột diện tích chạy liền số với một ô lỗi và bỏ cột ấy là mất 1.500 giá trị. Nay máy nhìn tên cột: «STT», «Số TT», «Số thứ tự», «Thứ tự», «No.», «#» thì bỏ như khi không có ô lỗi; tên khác thì giữ, thành diện tích của tin khi tên cột nói vậy và tệp chưa có cột diện tích khác, còn lại thành trường của sàn. Người dùng thấy gì: bước ghép cột không hỏi về hai loại cột này; cột bị bỏ được nêu ở nhóm gập «1 cột số thứ tự», cột giữ thành trường của sàn nằm ở nhóm gập «1 cột giữ làm trường riêng của sàn», mở ra thì có nút «Bỏ cột». Không có ô lỗi thì mọi cột đọc như trước. Phép đo: E1 ca (7), E2 ca (7).
- Ngoài-1 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Khi Toà hoặc Tầng là ô lỗi mà ô Căn để trống, màn Xem trước báo số ô giữ chữ gốc nhiều hơn một ô cho mỗi dòng như vậy so với bản ghi sau khi Áp. — `src/modules/imports/compose.ts`
- Ngoài-2 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Màn Xem trước có thể báo số ô giữ chữ gốc dư so với bản ghi lần nạp khi Toà hoặc Tầng bị lỗi mà ô Căn để trống. — `src/modules/imports/compose.ts`
- Ngoài-4 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Tính năng đọc đúng tên lỗi trong tệp Excel 365 chưa được thử với tệp do chính Excel lưu; nếu Excel ghi khác đặc tả, người dùng vẫn thấy lỗi chung #VALUE!. — `tests/nhap-tep-loi-excel-moi.test.ts`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-24:
  - Ngoài-1: khi Toà hoặc Tầng là ô lỗi mà ô Căn trống, bước Xem trước đếm dư một ô giữ chữ gốc cho mỗi dòng; bản ghi sau Áp đúng.
  - Ngoài-2: cùng một lỗi với Ngoài-1, do hai người soát ghi riêng.
  - Ngoài-3: phép thử «chữ lỗi không gửi cho AI» của vòng 1 không báo đỏ được; đã siết và chạy đạt ở vòng 2, nhưng lần cố ý làm hỏng để thấy nó báo đỏ do máy tự chạy, người chấm không chạy lại.
  - Ngoài-4: chưa thử với tệp do chính Excel 365 lưu; nếu Excel ghi khác đặc tả thì người dùng thấy #VALUE! như trước hàng này.
