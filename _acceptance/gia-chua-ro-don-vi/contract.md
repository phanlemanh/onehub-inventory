---
schema_version: 1
feature: Giá máy không đọc chắc được thì hỏi người, không tự ghi — ở mọi nơi gõ giá và khi nạp tệp
slug: gia-chua-ro-don-vi
risk_tier: T2
surfaces: [ui, api]
screens: [inventory, today, nhap-tep]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-26
design_doc: _acceptance/gia-chua-ro-don-vi/design.md
owner: phanlemanh@gmail.com
---

# Acceptance Contract: gia-chua-ro-don-vi

> Chủ kho duyệt ngày 26/12 trên thẻ bản 09:29, nhận cả bốn khuyến nghị. Chưa có mã sản phẩm nào được sửa. Số đo lấy trên bản có hàng giá `cot-gia-hieu-phay-nghin` (`ea9e6747a`) và trên `main` `9796466ff`.
> Mọi số là số của tệp dựng, chưa đo trên tệp thật của sàn. Mã đứng thẳng trên `main`, đi trước hàng giá `cot-gia-hieu-phay-nghin`.
> Chấm và gộp không chờ hàng ấy. Khi hàng ấy vào `main` thì chính hàng ấy đo lại các ô của hàng này; ô nào khác mà đổi nghĩa một tiêu chí thì trình lại.
> Ba chỗ đổi ngày 27/12 (câu này, câu cuối AC-6, đầu AC-8): chủ kho trả lời «Đồng ý cả ba», lúc 17:01.
> Hai chỗ siết thêm ngày 28/12 (câu cuối AC-3, câu cuối AC-10), không nới chỗ nào. Chủ kho gõ ở phiên giám sát, lúc 23:37 ngày 27/12: «Sửa cả hai ngay bằng vòng chấm cuối», về câu hỏi thừa ở AC-10 và lượt bấm «Lưu» thứ hai. Ca giá sai ở lại tìm ra sau lời ấy; giám sát xếp vào mục AC-10.

## Context

Có hai kiểu ô giá mà hôm nay máy ghi theo phỏng đoán.

**Ô lẫn dấu.** `4.650.000,500` là 4,65 triệu với người này và 4,65 tỷ với người kia, vì dấu phẩy có thể là dấu thập phân hoặc dấu nghìn. Bộ đọc giá chung coi cả
chấm lẫn phẩy là dấu nghìn nên luôn ra số cao. Bộ đọc ấy phục vụ mọi nơi gõ giá:

| Nơi gõ giá chào | Hôm nay với `4.650.000,500` | Người gõ thấy gì trước khi lưu |
| --- | --- | --- |
| Hồ sơ căn, chế độ Sửa | lưu 4,65 tỷ, không hỏi dù lệch xa | không có gì |
| Ô giá trên Bảng hàng | lưu 4,65 tỷ | dòng đọc lại giá; lệch quá 20% thì hỏi |
| Phiếu cuộc gọi và chế độ gọi | gửi 4,65 tỷ | dòng đọc lại giá; lệch quá 20% thì hỏi |
| Nạp tệp | ghi 4,65 tỷ khi không nhớ gì, nhớ Đồng, hay người nạp chọn Đồng | Xem trước hiện giá đã đọc |

**Cột không ai nói đơn vị.** Tệp thuê viết `8,000` theo nghìn đồng ra 8 tỷ. Cột ghi số triệu `4650` lẫn một ô `4.650.000` thì các ô nhỏ được hỏi, còn ô lẻ bị ghi 4,65
triệu. Tệp bán viết `4,650` mà người nạp chọn «Triệu» ra 4,65 triệu.

«Ô lẫn dấu» trong hợp đồng này là số có cả chấm lẫn phẩy, các nhóm sau dấu đều đúng ba chữ số, không kèm «tỷ» hay «triệu»; có «đ» hay «VND» vẫn tính. «Tiêu đề trơn» là tiêu đề máy hiểu, không nói đơn vị, không phải giá thuê. «Hỏi» khi nạp tệp là ô thành «Cần người», không ghi giá.

## Criteria

- AC-1: Given người có quyền sửa giá đang gõ hay dán một số tiền ở một trong các ô dưới đây, When chữ là ô lẫn dấu như `4.650.000,500`, `4,650,000.500`, `465.000,500` hay `4.650,000`, kể cả có «đ» hay «VND» theo sau, Then không giá nào được lưu hay gửi, chữ đã gõ còn nguyên, và nơi ấy nói «Chưa hiểu «…»» (dán từ Excel giữ câu báo của bước dán). Các ô: giá chào ở ô Bảng hàng, dán Excel, hồ sơ căn, ngăn «Đổi giá» trên điện thoại, phiếu cuộc gọi, chế độ gọi, bản nháp thêm căn; giá chốt ở phiếu cuộc gọi, chế độ gọi và hộp đổi trạng thái; giá sàn và ô «thực nhận» ở chế độ gọi. Riêng ô «thực nhận»: khi chữ thôi đọc được thì giá chào máy vừa tính từ nó cũng bị bỏ, và chừng nào ô ấy còn là ô gõ sau cùng mà chưa đọc được thì cuộc gọi không được gửi, ở mọi kết quả cuộc gọi kể cả «đã bổ sung thông tin», kèm câu «Chưa hiểu «…»» ở chính ô ấy.
- AC-2: Given mọi cách viết hôm nay đọc được mà không phải ô lẫn dấu, như «4,65 tỷ», «4 tỷ 650», «950 triệu», `4650000000`, `4.650.000.000`, `4,650,000,000`, `4.650.000.000 đ`, «4.650 triệu», When đọc ở các ô của AC-1, Then giá đọc ra y như trước hàng này.
- AC-3 (theo Hỏi-2): Given hồ sơ căn ở chế độ Sửa, When người dùng gõ giá, Then dưới ô có dòng «Hiểu là: …» đổi theo chữ gõ, như ở ô giá trên Bảng hàng; When bấm «Lưu» với giá lệch quá 20% so với giá đang lưu, Then chưa phần nào được lưu, hồ sơ hỏi «Giá đổi …% — đổi chứ?» kèm giá cũ → giá mới; «Đổi giá» lưu một lần đủ mọi phần đã sửa; «Thôi» về lại chế độ Sửa với mọi chữ còn nguyên. Lệch đúng 20%, căn chưa có giá, hay giá không đổi thì không hỏi. Bấm «Lưu» lần thứ hai ở cùng chỗ hay bằng cùng phím, cách lần đầu bao lâu cũng vậy, không bao giờ lưu giá đang được hỏi: không nút nào của câu hỏi đứng chồng lên chỗ «Lưu» vừa đứng.
- AC-4 (theo Hỏi-1; cross-layer): Given một cột giá của tệp nạp, giá chào hay giá chốt, When một ô là ô lẫn dấu, Then ô được hỏi ở mọi tiêu đề, mọi đơn vị đang nhớ, và mọi đơn vị người nạp chọn cho tệp, kể cả «Triệu» và «Đồng»; áp tệp mà chưa trả lời thì căn không có giá ấy trên Bảng hàng. Ô đang được hỏi vì lý do khác thì giữ lý do ấy. Ô lẫn dấu vẫn được tính khi so các ô khác, như luật đã ký, nên không ô nào khác đổi vì nó. Câu người nạp gõ để trả lời mà cũng lẫn dấu thì không được nhận.
- AC-5 (theo Hỏi-3): Given tiêu đề trơn, máy chưa nhớ gì hoặc nhớ Đồng, người nạp chưa chọn đơn vị, When mọi số nhỏ của cột đều viết một nhóm ba chữ số sau dấu phẩy như `8,000`, Then cột ra đúng như cùng cột ấy viết dấu chấm: `8,000 ; 9,000 ; 12,000` thì hỏi cả ba, và khối «Tệp này nói về đâu?» không tự điền «Tỷ đồng». Cột còn số nhỏ viết kiểu khác, như `4,650 ; 4,700 ; 5,2`, thì y như trước: `5,2` đã nói cột tính theo tỷ.
- AC-6: Given tiêu đề trơn, máy chưa nhớ đơn vị nào, người nạp chưa chọn đơn vị, và cột có quá nửa số ô bị hỏi vì chưa rõ đơn vị, When một ô khác của cột là số trần từ 1 triệu tới 100 triệu đồng, viết `4650000`, `4.650.000` hay `4,650,000`, Then ô ấy cũng được hỏi. Khi máy nhớ Đồng, khi người nạp chọn «Đồng», và ở tiêu đề «Giá (đồng)» thì ô ấy vẫn ra 4,65 triệu như đã ký. Máy đang nhớ một đơn vị mà người nạp bỏ trống nó cho tệp này thì AC-5 và AC-6 coi như máy chưa nhớ đơn vị nào.
- AC-7 (theo Hỏi-4): Given tiêu đề trơn và người nạp chọn «Triệu đồng» cho tệp, When ô viết một nhóm ba chữ số sau dấu phẩy như `4,650`, Then ô được hỏi, không ghi 4,65 triệu và không ghi 4,65 tỷ. Tiêu đề giá thuê hay tiêu đề tự nói đơn vị thì y như trước: `8,000` dưới «Giá thuê» vẫn ra 8 triệu.
- AC-8: Given tiêu đề trơn và người nạp chọn «Tỷ đồng» cho tệp, When cột viết `4,650` hay `4.650`, Then cả hai ra 4,65 tỷ, không ô nào bị hỏi vì đơn vị. Một lần chọn là xong cả tệp bán.
- AC-9: Given cột giá có số lẻ một hay hai chữ số như `4,65`; cột ghi đủ số đồng `4.650.000` khi không ô nào của cột bị hỏi vì đơn vị; giá cả căn `4.650.000.000`; tiêu đề tự nói đơn vị; tiêu đề giá thuê; ô tự ghi đơn vị; và các cột không phải giá, When đọc, Then giá và câu hỏi y như trước hàng này, trừ ô lẫn dấu. Mọi đổi của hàng này ở phần nạp tệp chỉ đi từ ghi sang hỏi.
- AC-10: Given một cột giá có từ hai chữ khác nhau đang bị hỏi, đều là số nhỏ viết `8000`, `8.000` hay `8,000`, When người nạp xem các câu hỏi của tệp, Then có một câu cho cả cột, nêu chính ô đầu của tệp: ««8,000» là 8 triệu hay 8 tỷ?», nói rõ áp cho bao nhiêu giá và từ giá nhỏ nhất tới giá lớn nhất, như «áp cho 40 giá, từ 4,650 tới 12,000», với hai nút «8 triệu» và «8 tỷ»; When bấm một nút, Then mọi ô ấy của cột có giá theo cùng cách đọc, không ô nào của nhóm còn hỏi, và trả lời ấy đổi lại được. Câu cho từng giá vẫn mở được ở dưới: cột lẫn căn bán và căn thuê thì trả lời riêng một giá sau khi bấm nút chung, giá ấy theo câu riêng. Người nạp chọn đơn vị cho tệp sau đó thì đơn vị ấy thắng ở mọi ô nó đọc được; câu trả lời chỉ còn dùng cho ô vẫn bị hỏi. Câu trả lời chỉ dùng cho tệp này, máy không nhớ cho lần sau. Giá xa giá ở giữa của nhóm quá 5 lần, theo luật «giá xa» đang có, đứng ngoài câu chung và được hỏi riêng. Ô lẫn dấu và ô `4.650.000` không thuộc nhóm này. Tiêu chí này đứng riêng: chủ kho giữ như hôm nay ở Hỏi-3 hay Hỏi-4 thì nó vẫn phục vụ các ô `8000` và `8.000` hôm nay đã bị hỏi. Giá nào đã nhận câu trả lời chung thì luôn còn một chỗ thấy được để đổi câu trả lời ấy, dù người nạp trả lời riêng giá khác, đổi đơn vị của tệp hay bỏ bớt dòng; câu trả lời chung không áp cho giá đang hỏi vì lý do khác; và không còn câu hỏi nào mà bấm nút nào cũng không đổi gì.

## Vai × Màn

Hàng này không đổi vai nào vào màn nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — sửa giá căn mình giữ (AC-1…AC-3) | chặn — xem được, không sửa giá | được — sửa giá mọi căn (AC-1…AC-3) | chặn — xem được, không sửa giá |
| today | được — ghi cuộc gọi (AC-1, AC-2) | chặn — không có phiếu cuộc gọi chủ nhà | được — ghi cuộc gọi (AC-1, AC-2) | chặn — không có phiếu cuộc gọi chủ nhà |
| nhap-tep | được — đọc giá, trả lời ô được hỏi (AC-4…AC-10) | chặn — không có mục Nạp tệp | được — đọc giá, trả lời ô được hỏi (AC-4…AC-10) | chặn — không có mục Nạp tệp |

## Coverage

- Trục ô nhập tiền: bảy ô giá chào · ba ô giá chốt · giá sàn · thực nhận · nạp tệp [thước CE: mọi ô có chữ đi vào `readPrice` trong `src`, trừ trang mẫu `proto/`] → AC-1, AC-3, AC-4.
- Trục cách viết: có đơn vị · liền · một loại dấu · lẫn dấu · một nhóm ba số sau phẩy · số lẻ một hai chữ số [thước CE: các dạng bộ đọc nhận và không nhận] → AC-1, AC-2, AC-5, AC-7, AC-9.
- Trục ai nói đơn vị: không ai · nhớ từ lần trước · tiêu đề · người nạp chọn · người nạp để trống [thước CE: các lối trong `file-context.ts`] → AC-4…AC-10.
- Trục cột: giá chào · giá chốt · toàn số nhỏ · số nhỏ lẫn số đủ đồng · cột khác → AC-4, AC-6, AC-9, AC-10.
- Trục độ lệch ở hồ sơ căn: trong 20% · đúng 20% · quá 20% hai phía · chưa có giá → AC-3.

## Out of scope

- OOS-1 — Thêm lựa chọn «Nghìn đồng» ở Đơn vị giá: cần khái niệm mới và đổi cơ sở dữ liệu (đã để ngoài ở `gia-so-tran-dung-don-vi`).
- OOS-2 — Tệp thuê vẫn bị ghi 8 tỷ ở ba ca, như hôm nay: máy đang nhớ Triệu, Tỷ hay Triệu mỗi m² mà tệp viết `8,000`; người nạp tự chọn «Triệu đồng» mà tệp viết `8.000` hay `8000`, cả dưới «Giá» lẫn «Giá thuê»; người nạp tự chọn «Tỷ đồng». Câu `4.650` chọn «Triệu» ra 4,65 tỷ là câu đã ký cho tệp bán.
- OOS-3 — Cột toàn `4.650.000` khi chưa nhớ gì: vẫn ghi 4,65 triệu (đã ký).
- OOS-4 — Giá đã ghi sai từ trước: máy không tự sửa.
- OOS-5 — Hồ sơ căn đè thay đổi người khác vừa lưu: hàng riêng, đã mở ở `bang-hang-du-cot` Thêm-1.
- OOS-6 — Dòng đọc lại và câu hỏi lệch 20% cho giá chốt ở phiếu gọi và chế độ gọi: hôm nay không có, hàng này không thêm; ô lẫn dấu thì vẫn bị chặn (AC-1).

## Notes

- **Đổi ngày 27/12: hàng này đứng thẳng trên `main`, không có hàng giá.** Các ghi chú dưới đây viết ngày 26/12, khi còn đứng trên hàng `cot-gia-hieu-phay-nghin`; chỗ nào nói mở câu đã duyệt của hàng ấy thì nay chưa có gì trên `main` để mở. Trên `main` chỉ hai ca kiểm đã ký phải đổi số, đều ở `gia-so-tran-dung-don-vi`: một cột giá 1.555 thành 1.569, hai cột giá 1.303 thành 1.326. Cả 14 và 23 ô thêm vào đều là ô lẫn dấu, từ ghi sang hỏi.
- **Hỏi-1, khuyến nghị (a).** Chữa ô lẫn dấu ở đâu?
  - (a) Ở gốc, mọi nơi một luật, kể cả nạp tệp.
    Phải mở câu AC-5 đã duyệt của `cot-gia-hieu-phay-nghin` và AC-6 đã ký của `nap-tep-boi-canh-va-bo-sung` («mọi giá trần đọc theo đơn vị người chọn»), chỉ cho ô lẫn dấu, và năm ca kiểm nêu dưới. Hạn chế đầu tiên trên thẻ của hàng ấy hết theo.
  - (b) Chỉ chữa ở các màn gõ tay, nạp tệp giữ như hôm nay: người nhớ Đồng hay chọn «Đồng» vẫn bị ghi 4,65 tỷ, và hai nơi đọc cùng một ô ra hai kết quả.
- **Ô lẫn dấu khi nạp tệp: 382 → 64 → 0**, đo trên cùng 864 tổ hợp (sáu cách viết lẫn dấu; hai cột giá; ba kiểu cột; ở tiêu đề «Giá» thì năm trạng thái nhớ và bốn lối chọn, ở bốn tiêu đề khác thì khi không nhớ, không chọn), số tổ hợp máy tự ghi một giá: hôm nay · sau khi chữa mỗi bộ đọc chung · sau khi hỏi thêm ngay tại ô lẫn dấu. 64 tổ hợp còn lại đều
  là khi đơn vị là «Triệu»: `465.000,500` đứng một mình ra 465 tỷ. Vì vậy phần nạp tệp có luật riêng. Cùng 864 tổ hợp viết thêm «đ»: 558 → 0.
- **Năm ca kiểm đã ký phải đổi** khi đứng trên hàng giá (trên `main` chỉ còn hai, xem ghi chú đầu), đo trên bản thử ghép đủ mọi luật của hàng này. Cả năm đổi vì một ô lẫn dấu trước được ghi, nay được hỏi. Ba ca quét cột trong đó đổi thêm vì ô đủ đồng đứng lẻ ở lần nạp đầu (AC-6). Hỏi-3 và Hỏi-4 không làm đổi thêm ca nào. Danh sách được phép đổi chỉ thêm đúng hai nhóm này.
  - `cot-gia-hieu-phay-nghin-quet` · «a cell changes only as the contract says…»: quét cột, ô `4.650,000` và `4,650.000`.
  - `cot-gia-hieu-phay-nghin-quet` · «a column of mixed spellings reads as the same column with dots»: ca này đòi ô lẫn dấu ra như ô viết toàn chấm.
  - `cot-gia-hieu-phay-nghin` · «reads as before this row where no unit of an earlier import speaks (AC-5)»: `4.650.000,500` ghim ở 4,65 tỷ.
  - `gia-so-tran-dung-don-vi` · «every cell of a whole column outside the promise is the same», hai ca, một cột và hai cột giá: số đếm 1.672 thành 1.681, và 1.361 đổi theo.
- **Hỏi-2, khuyến nghị (a).** Hồ sơ căn có thêm dòng đọc lại giá và câu hỏi khi lệch quá 20% không?
  - (a) Có. Năm nơi khác đổi giá chào của một căn đã hỏi (ô bảng, dán, ngăn «Đổi giá», phiếu gọi, chế độ gọi); với giá chào, hồ sơ căn là nơi duy nhất lưu luôn. Gõ nhầm `46,5 tỷ` thay `4,65 tỷ` ở đó hôm nay không ai hỏi. Dùng lại nguyên câu chữ đang có.
  - (b) Không: chỉ chặn ô lẫn dấu. Hàng nhỏ hơn; gõ nhầm số không ở hồ sơ căn vẫn lưu luôn.
- **Hỏi-3, khuyến nghị (a).** Tệp viết `4,650` hay `8,000` mà không ai nói đơn vị?
  - (a) Hỏi, như khi viết chấm. Giá phải trả: tệp bán viết `4,650` trước đây ghi đúng 4,65 tỷ, nay hỏi; trả lời một câu cho cả cột (AC-10) hay chọn «Tỷ đồng» một lần là xong. Tệp thuê hôm nay ra 8 tỷ, nay cũng trả lời một câu. Phải mở AC-1 đã ký của `nap-tep-doc-dung-gia-tri`, chỉ
    cho nhóm ô này; và AC-5 đã duyệt của `cot-gia-hieu-phay-nghin` cho cùng nhóm.
  - (b) Giữ như hôm nay: tệp thuê viết `8,000` ra 8 tỷ, không ai được hỏi.
  - Bộ tệp mẫu không có ô giá nào viết kiểu này và không có tệp thuê nào, nên 0 ô bị hỏi thêm trên tệp mẫu KHÔNG nói lên cái giá. Viết lại giá của 53 bảng giá bán trong bộ mẫu theo kiểu phẩy, 2.400 ô: lần đầu nạp hay nhớ Đồng thì cả 2.400 ô từ ghi sang hỏi; nhớ Triệu hay Tỷ thì 0 ô.
- **Hỏi-4, khuyến nghị (a).** Người nạp chọn «Triệu đồng» mà cột viết `4,650`?
  - (a) Hỏi một câu cho cả cột. Trên cùng 2.400 ô: hôm nay cả 2.400 ô bị ghi thấp hơn 1.000 lần mà không ai hay; nay hỏi, một câu trả lời là xong. Giá phải trả: tệp thuê `8,000` chọn «Triệu» hôm nay ra đúng 8 triệu, là lối duy nhất đọc đúng cả cột; nay phải trả lời thêm một câu. Phải mở AC-6 đã ký của
    `nap-tep-boi-canh-va-bo-sung` («số trần đọc theo đơn vị người chọn»), chỉ cho nhóm ô này.
  - (b) Giữ như hôm nay: tệp bán chọn «Triệu» bị ghi thấp hơn thật 1.000 lần.
- **Phần đã ký bị chạm ở AC-6.** AC-5 đã duyệt của `cot-gia-hieu-phay-nghin` mở thêm cho ô này, chỉ ở lần nạp đầu. Bản thử rộng hơn, kể cả khi nhớ Đồng, làm đỏ hai ca đã ký nói rõ `4,65 ; 4,7 ; 4,8 ; 4.650.000` nhớ Đồng thì ô cuối ra 4,65 triệu, nên bỏ phần ấy.
- **Một câu cho cả cột (AC-10), đo trên bản thử.** 53 bảng giá bán (2.400 ô, 1.797 giá khác nhau) và một cột thuê tự dựng 60 giá, ba cách viết, năm trạng thái đơn vị: sau một câu trả lời, 0 ô còn hỏi, 0 ô sai. Không giá nào của 53 bảng xa giá ở giữa quá 5 lần. Cột lẫn `4,650 ; 8,000 ; 5,200`: bấm «tỷ» rồi trả lời riêng `8,000` thì ra 4,65 tỷ · 8 triệu · 5,2 tỷ. Bản thử đo cách đọc, chưa có màn hỏi.
- Ngoài-1 (máy định tuyến 2026-12-28, đề xuất S4 known-limits): Khi nạp tệp, sau khi đã trả lời câu chung, câu hỏi riêng của một giá vẫn có thể báo «Chưa đọc ra số tiền» nếu dòng đầu mang giá ấy bị bỏ ra hoặc là căn đã có tin. Máy vẫn ghi đúng giá theo câu trả lời, nhưng người nạp có thể tưởng chưa xong và gõ lại. — `src/modules/imports/ui/value-questions.tsx`
- Ngoài-2 (máy định tuyến 2026-12-28, đề xuất S4 known-limits): Hôm nay người dùng không gặp gì: phí môi giới ngoài khoảng vẫn bị chặn gửi và có báo. Nhưng nếu sau này luật chặn ấy bị hỏng ở vài trường hợp, bài kiểm không phát hiện, và cuộc gọi có thể được gửi mà bỏ mất giá thực nhận vừa gõ. — `tests/gia-chua-ro-don-vi-man.test.tsx`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-28:
  - Ngoài-1: đã trả lời câu chung mà câu riêng của một giá vẫn có thể ghi «Chưa đọc ra số tiền»; giá ghi vào vẫn đúng.
  - Ngoài-2: bài kiểm thiếu ca phí môi giới ngoài khoảng khi chưa gõ giá chào, và ở bốn kết quả cuộc gọi khác.
  - Thêm-1: trình đọc màn hình không đọc dòng «Hiểu là: …» ở hồ sơ căn.
  - Thêm-2: tài liệu khuôn của hồ sơ căn chưa tả câu hỏi giá mới.
  - Bảy giới hạn khác, trong đó hai chỗ nạp tệp còn có thể ghi sai giá, nằm ở mục «Giới hạn đã biết» của `the-cong-2.md`.
- Đo-1, chủ kho chọn ngày 2026-12-28: phép E2 của `gia-so-tran-dung-don-vi` được cho phép đúng 9 dòng bài nạp cũ đã đổi trên `main`, nêu ở `rang/dong-da-doi.tsv` của hồ sơ ấy. Chữ đã duyệt trong `evals.yaml` giữ nguyên.
- Bước `repin-lane` trước chữ ký ngày 2026-12-28 không chạy, vì khoá máy chấm thuộc dãy khác. Thay bằng phép chỉ đọc `pr-san-sang.mjs --chi-xet` (mã 0, «0 tệp vật đổi so verified_commit 314c2ab»).
