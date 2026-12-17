---
schema_version: 1
feature: Nạp tệp đọc đúng giá, ngày và số kiểu Việt; ô lệch xa, ô Excel đổi thành ngày, số điện thoại hay địa chỉ lọt ô và mã căn trùng mang dấu «cần người»
slug: nap-tep-doc-dung-gia-tri
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui]
screens: [nhap-tep]
status: approved
approved_by: Phan Le Manh
approved_at: 2026-12-18
design_doc: docs/superpowers/specs/2026-12-17-nap-tep-doc-dung-gia-tri-design.md
---

# Acceptance Contract: nap-tep-doc-dung-gia-tri

## Context

Hàng lộ trình NT-C (đợt `nap-tep-1`, mã GT4–GT7; mốc Ra mắt 21/12). Sau NT-B máy ghép đúng cột, nhưng giá trị trong cột vẫn
đọc sai hoặc không đọc được: số trần trong cột giá bị hỏi từng giá trị, số điện thoại trong cột giá thành 900 triệu đồng, và
một mã căn trùng chặn cả tệp. Hàng này sửa phần đọc giá trị và gắn dấu. Không dùng AI. Hỏi theo nhóm giá trị là NT-C2, tách ô
nhiều nghĩa là NT-C3.

Source input: `_acceptance/nap-tep-doc-dung-gia-tri/opportunity.md` (hàng NT-C của `docs/plan/lo-trinh.json`; bản phạm vi
`docs/plan/pham-vi-nap-tep-1.md`).

## Criteria

- AC-1: Given một cột giá mà quá nửa số ô có chữ viết con số từ 1 tới 100 (không đơn vị, hoặc đơn vị tỷ), When máy đọc cột, Then số trần từ 1 tới 100 đọc là tỷ với dấu «Máy sửa» («12» là 12 tỷ, «4,65» là 4,65 tỷ); số trần nhỏ hơn một triệu nằm ngoài khoảng ấy («450», «4650») mang dấu «Cần người», máy không chia; «4.650» trong cột ấy là 4,65 tỷ vì đọc theo tỷ hay theo triệu đều ra một giá; cột không đủ quá nửa, hay tên cột nói triệu, m², thuê hoặc đô la, đọc như hôm nay.
- AC-2: Given một cột giá có từ 5 giá đọc được, When một giá lớn hơn 5 lần hoặc nhỏ hơn 1/5 giá ở giữa cột, Then ô ấy mang dấu «Cần người» với lý do lệch xa và không thành giá của tin cho tới khi người trả lời; đúng 5 lần thì không hỏi; giá người đã trả lời không bị hỏi lại.
- AC-3: Given một ô của cột giá, cột số hay cột mã căn mà chữ là một ngày (Excel đã đổi), When máy đọc ô, Then ô mang dấu «Cần người» với lý do Excel đổi thành ngày, máy không đoán số gốc; ở cột mã căn, dòng ấy không tạo tin hay căn chờ khớp và mọi ô của dòng được giữ.
- AC-4: Given ngày và số viết kiểu Việt, When máy đọc, Then «07/05» là 7 tháng 5 (năm nay; ngày chốt và ngày xác nhận lùi một năm nếu năm nay cho ra ngày ở tương lai), «07/05/26» là 7 tháng 5 năm 2026, «8,5» là tám phẩy năm, «1.250,5» là một nghìn hai trăm năm mươi phẩy năm, tất cả mang dấu «Máy sửa»; chữ đọc được hai cách (một nhóm chấm ba chữ số ở mọi cột số, như «1.250», diện tích «10.500» hay «75.125») hay không phải ngày («13/25») mang dấu «Cần người».
- AC-5: Given số điện thoại hay địa chỉ có thể nằm trong ô của cột không nói về người (ghi chú, giá, số, mã căn, trường riêng), When người xem trước rồi Áp, Then (a) ô chắc có số điện thoại (đủ số 0 đầu, +84 hay 0084; viết liền hoặc chia cụm theo bảng «cụm quen» của thiết kế, ngăn bằng một loại dấu cách, chấm hay gạch) hay có địa chỉ mang dấu «Cần người», không vào tin và không có nút đưa vào; (b) ô khác mà còn có thể chứa số điện thoại từ 9 chữ số thì mang dấu «Cần người» với lý do «có thể là số điện thoại»: ở cột chữ là cụm từ 9 chữ số không nhận chắc là ngày, giờ hay tiền; ở cột giá, số và ngày là ô có dạng số điện thoại không tận cùng 000; ở cột mã căn là mã không tra ra căn mà có cụm dạng số điện thoại; không trả lời thì ô không vào tin, và người bấm «Đưa vào tin» thì ô được đọc như khi không có luật này (cột chữ nhận nguyên chữ của tệp, cột giá và số nhận giá trị hay câu hỏi của chính cột); cột chọn trong danh sách và cột mã căn không có nút ấy; máy chủ tự xét lại và bỏ qua lựa chọn ấy với ô ở (a); (c) khi chưa ai bấm «Đưa vào tin», không số điện thoại nào từ 9 chữ số, viết liền hay cắt cụm kiểu nào, kể cả mất số 0 đầu, chỉ có 84, hai số liền nhau hay đứng sát chữ khác, trừ các dạng ghi ở Out of scope, có ở tin, trường riêng, lựa chọn của trường riêng, căn chờ khớp, từ điển của sàn hay bản ghi lần nhập; bản ghi giữ vị trí, lý do và chữ đã che, kể cả ở dòng không thành tin; (d) tiền tận cùng 000 viết nhóm nghìn bằng chấm hay phẩy hoặc có đơn vị, một ngày, hai ngày đủ năm, và mã căn viết kèm tầng không bị hỏi; trên các tệp mẫu của kho không quá 2 trên 1.000 ô ở cột chữ bị hỏi hay chặn vì số điện thoại. (cross-layer)
- AC-6: Given một mã căn có ở hai dòng trở lên của tệp, kể cả viết khác nhau hay nằm ở hai lô ghi khác nhau, When người xem trước rồi Áp, Then tệp không bị chặn; bước Giá trị và mã nêu mã và các số dòng, lấy sẵn dòng đầu, một nút để đổi; dòng không lấy mang dấu «Cần người» và không thành tin; sau Áp căn có đúng một tin, lấy giá trị của dòng đã chọn, dòng kia còn trong bản ghi lần nhập. (cross-layer)
- AC-7: Given bộ tệp thử có đáp án viết tay, gồm một tệp hơn 200 dòng, When tệp đi qua cửa xem trước rồi Áp thật, Then mọi ô giá, ngày và số đúng đáp án; giá trị và dấu lúc ghi trùng bản ghim lúc mở lần nhập ở mọi lô, kể cả lô ghi sau nửa đêm giao thừa; mọi ô có chữ thành giá trị của tin hoặc có trong bản ghi lần nhập với một lý do, trừ cột người đã bỏ; tệp không có ô thuộc các luật mới đọc ra giống hệt trước khi sửa. (cross-layer)

## Vai × Màn

Hàng này không đổi vai nào vào màn nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — trả lời câu hỏi, chọn dòng | chặn — không có mục Nạp tệp | được — trả lời câu hỏi, chọn dòng | chặn — không có mục Nạp tệp |

## Coverage

Trục suy từ bốn mã GT4–GT7 và nơi dữ liệu đi qua; không chạy quét hình thái (dòng `descope` trong sổ).

- Trục cách viết giá: có đơn vị · số trần 1–100 · số trần ngoài khoảng · đủ số đồng · «4.650» [thước CE: ma trận E1] → AC-1.
- Trục tỉ lệ cột: dưới nửa · đúng nửa · quá nửa · tên cột nói đơn vị khác [thước CE: ma trận E1] → AC-1.
- Trục độ lệch: trong ngưỡng · đúng ngưỡng · quá ngưỡng hai phía · cột dưới 5 giá [thước CE: ma trận E1] → AC-2.
- Trục loại cột: giá · số chuẩn · ngày chuẩn · mã căn · trường riêng năm kiểu · cột tạo mới · cột bỏ [thước CE: ma trận E1, E2] → AC-3, AC-4, AC-5.
- Trục cách viết số điện thoại: di động và bàn · đủ số 0, mất số 0, 84, +84, 0084 · chín dấu ngăn · mọi cách cắt cụm · chữ đứng trước và sau · hai số liền nhau [thước CE: lưới E2 và lưới độc lập E12] → AC-5.
- Trục câu trả lời cho ô không chắc: chưa trả lời · đưa vào tin · gửi lựa chọn ấy cho một ô chắc · trả lời rồi đổi ý · đổi đích của cột sau khi trả lời [thước CE: E3, E4] → AC-5.
- Trục nơi dữ liệu người có thể nằm lại: tin · trường riêng · lựa chọn · căn chờ · từ điển · bản ghi lần nhập [thước CE: E4 quét mọi bảng] → AC-5.
- Trục mã trùng: cùng chữ · khác chữ cùng căn · căn danh mục · căn chờ · căn đã có tin · khác lô · một dòng đã bị bỏ [thước CE: E2, E5] → AC-6.
- Trục lớp: hàm thuần · màn (jsdom) · máy chủ (Postgres) · trình duyệt 1024 và 1440 [thước CE: E1–E8] → mọi AC.

## Đường đo

- Thước: mọi ô giá, ngày và số đọc đúng đáp án trên bộ tệp thử · số từ: `tests/fixtures/nhap-excel/gia-tri/dap-an.json` qua E6 · bảo đảm bởi: AC-7
- Thước: giá lệch xa, ô Excel đổi thành ngày, số điện thoại, địa chỉ và mã trùng đều mang dấu «cần người» · số từ: ma trận E1, E2 và đáp án E6 · bảo đảm bởi: AC-2, AC-3, AC-5, AC-6
- Lệch chữ ngưỡng, chờ người: ngưỡng [đề xuất] của ô cơ hội ghi mã trùng «thành một căn hai tin»; hợp đồng này đo «một căn một tin, hai dòng của tệp đều thấy» vì kho chỉ cho một tin đang mở mỗi căn. Chủ kho trả lời ở Cổng Phạm vi; chọn hai tin thì AC-6, E2, E5, E7 viết lại.
- Thước: không ô nào mất · số từ: E6 đếm độc lập mọi ô có chữ · bảo đảm bởi: AC-7

## Out of scope

- Gộp biến thể viết và hỏi một lần cho mỗi nhóm giá trị — NT-C2.
- Số điện thoại viết bằng chữ, chẻ qua hai ô, có chữ cái chen giữa các chữ số, hay dưới 9 chữ số: máy không dò.
- Số mất số 0 đầu hay chỉ có 84 mà tận cùng 000 và viết như tiền («900.000.000»), số mà các chữ số đọc ra một ngày đủ năm có thật: máy coi là tiền, là ngày.
- Mã 10 chữ số viết liền có dạng di động, như một mã số thuế 03…: máy coi là số điện thoại, không có nút đưa vào tin.
- Số điện thoại trong tên cột và tên tệp: không dò.
- Hộp dán vào Bảng hàng không có bước trả lời: dòng có ô bị hỏi không được thêm, hộp nêu lý do; người sửa chữ rồi dán lại, hoặc dùng Nạp tệp.
- Tách ô nhiều nghĩa, đưa phần chữ còn lại vào ghi chú của tin — NT-C3; ở hàng này ô có số điện thoại không vào tin cả ô.
- Đoán số gốc của ô Excel đã đổi thành ngày.
- Dò ngày bị Excel kiểu Mỹ đảo ngày và tháng trước khi lưu: tệp không còn dấu vết.
- Dò lại số điện thoại trong các lần nhập đã ghi trước hàng này.
- Nạp lại tệp để cập nhật căn đã có tin — một trong bảy việc để sau của đợt.

## Notes

- Đổi một hành vi đã ký ở hàng 11 (`nhap-excel`): mã trùng trong tệp đang chặn Áp, nay thành dấu «cần người». Chủ kho quyết ở Cổng Phạm vi.
- Số có một nhóm chấm ba chữ số («75.125») hôm nay được đọc thập phân không hỏi; nay hỏi người. Tệp Excel có diện tích ba chữ số thập phân sẽ thấy thêm câu hỏi.
- AC-5 viết lại sau vòng chấm 2: hai vòng đều không đạt vì máy phải tự đoán dãy số nào là số điện thoại. Nay máy hỏi khi không chắc. Người bấm «Đưa vào tin» cho một ô thật ra có số điện thoại thì số ấy vào tin: đó là lựa chọn của người.
- Đường lui ghi trước, chờ chủ kho ký cùng hợp đồng: vòng 3 còn không đạt vì bộ dò (AC-5) thì tách bộ dò thành một hàng riêng và không xin vòng 4 cho nó; phần còn lại (AC-1 tới AC-4, AC-6, AC-7) bỏ mã của bộ dò ra rồi chấm một lượt của riêng nó. Khi ấy ô có số điện thoại vào tin như main hôm nay, tới khi hàng riêng xong.
- Không migration. Không sửa `imports-http.ts`, `suggest.ts`, `redact.ts`.
- Tệp ngoài vùng của hàng cần xin giám sát trước bước làm: liệt ở bảng cuối của thiết kế.
