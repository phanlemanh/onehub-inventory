---
schema_version: 1
feature: Cột giá đọc như nhau dù viết 4.650.000 hay 4,650,000, kể cả khi máy còn nhớ đơn vị từ lần nạp trước
slug: cot-gia-hieu-phay-nghin
risk_tier: T2
surfaces: [ui, api]
screens: [nhap-tep]
status: implemented
approved_by: Phan Le Manh
approved_at: 2026-12-25
design_doc: _acceptance/cot-gia-hieu-phay-nghin/design.md
owner: phanlemanh@gmail.com
---

# Acceptance Contract: cot-gia-hieu-phay-nghin

> Đo ngày 25/12 trên `main` `7c6e063d9`, đã có hàng giá và hàng tự khớp căn. Bản thử nằm ở `evidence/ban-thu.patch`, chưa có mã sản phẩm nào được sửa.
> Mọi số ở đây đo trên tệp dựng, chưa đo trên tệp thật của sàn. Mã chỉ bắt đầu sau Cổng Phạm vi; lúc ấy đo lại trên `main` mới nhất, ô nào khác
> mà đổi nghĩa một tiêu chí thì trình lại.

## Context

Chủ kho 25/12, khi ký hàng `gia-so-tran-dung-don-vi`: «Ngoài-7: mở hợp đồng mới». Cùng một giá, hai cách viết ra hai kết quả, chỉ vì sàn từng nạp một tệp có đơn vị khác
đồng. Máy nhớ đơn vị ấy và dùng cho tệp sau khi tiêu đề cột không nói đơn vị.

«Nhớ» là đơn vị máy lấy từ lần nạp trước, chưa ai chọn cho tệp này. «Hỏi» là ô thành «Cần người», không ghi giá. «Tiêu đề trơn» là tiêu đề máy hiểu, không nói đơn vị, không
phải giá thuê, và không phải tiêu đề mà hôm nay máy hỏi mọi số trần như «Số tiền thuế đã gồm phí»: «Giá», «Giá bán», «Giá chốt», «Giá đã gồm VAT».

Ở tiêu đề trơn:

| Cột, đơn vị đang nhớ                                            | Ô                      | Hôm nay `4.650.000` | Hôm nay `4,650,000` | Sau hàng này, mọi cách viết |
| --------------------------------------------------------------- | ---------------------- | ------------------- | ------------------- | --------------------------- |
| Giá chào, nhớ Triệu hoặc Tỷ                                     | 1–100 triệu            | ghi                 | hỏi                 | hỏi (Hỏi-1)                 |
| Giá chào, nhớ Triệu mỗi m²                                      | 1–100 triệu            | ghi                 | ghi                 | hỏi (Hỏi-1)                 |
| Giá chào, nhớ Triệu mỗi m²                                      | trên 100 tới 500 triệu | ghi                 | ghi                 | **hỏi** (Hỏi-1)             |
| Giá chốt, nhớ Triệu mỗi m²                                      | tới 500 triệu          | hỏi                 | ghi                 | hỏi                         |
| Giá chốt, nhớ Triệu mỗi m²                                      | trên 500 triệu         | hỏi                 | ghi                 | ghi giá cả căn (Hỏi-2)      |
| Giá chốt cạnh giá chào ghi đủ đồng, nhớ Triệu hoặc Triệu mỗi m² | `75`                   | ghi 75 tỷ           | hỏi                 | hỏi (AC-8)                  |
| Giá chốt cạnh giá chào ghi đủ đồng, nhớ Triệu hoặc Triệu mỗi m² | `4,65`                 | ghi 4,65 tỷ         | hỏi                 | ghi 4,65 tỷ (AC-8)          |
| Giá chốt cạnh giá chào ghi đủ đồng, nhớ Triệu                   | `4650`                 | hỏi                 | ghi 4,65 tỷ         | ghi 4,65 tỷ (AC-8)          |

Viết liền `4650000` hôm nay ra như viết chấm. Viết cách `4 650 000` luôn được hỏi, và giữ như vậy. Không nhớ gì, nhớ Đồng, tiêu đề nói đơn vị, giá thuê, và người đã chọn đơn
vị: không đổi gì.

## Criteria

- AC-1: Given tiêu đề trơn và máy nhớ Triệu, Tỷ hay Triệu mỗi m², When các số từ 1 triệu trở lên của cột đổi giữa ba cách viết liền, chấm nghìn và phẩy nghìn, Then mỗi ô của cột cho cùng kết quả: cùng được ghi với cùng một giá, hoặc cùng được hỏi với cùng lý do. Cả giá chào lẫn giá chốt, kể cả số trên trần giá. Riêng số có phần lẻ dưới một đồng thì không: viết liền như `4650000000.5` được làm tròn tới đồng rồi đọc như số nguyên; viết có dấu nghìn như `4.650.000.000,5` thì luôn được hỏi.
- AC-2 (theo Hỏi-1): Given như AC-1, When ô chỉ có số từ 1 triệu tới 100 triệu (gồm hai đầu), Then ô được hỏi, dù phần lớn cột viết đủ số đồng, và cả khi giá chào của tệp ghi theo tỷ như `4,65`. Riêng ô giá chốt đứng cạnh giá chào có tiêu đề tự nói đơn vị, là giá thuê, hoặc có chữ lạ: hỏi khi xa quá 5 lần so với giá chào ở giữa; tệp có dưới 5 giá chào đọc được thì đọc như hôm nay.
- AC-3 (theo Hỏi-2): Given tiêu đề trơn và máy nhớ Triệu mỗi m², When ô chỉ có số từ 1 triệu tới 500 triệu, Then ô được hỏi với lý do «Giá mỗi m² — gõ giá cả căn»; trên 500 triệu tới trần giá thì ô là giá cả căn, trừ ô xa các giá khác thì vẫn hỏi như thường. Khi giá chào của tệp ghi theo tỷ thì vẫn hỏi, nhưng giữ lý do hỏi chung của hàng giá đã ký. Riêng ô giá chốt đứng cạnh giá chào có tiêu đề tự nói đơn vị, là giá thuê, hoặc có chữ lạ: hỏi khi xa quá 5 lần so với giá chào ở giữa; tệp có dưới 5 giá chào đọc được thì đọc như hôm nay.
- AC-4: Given một cột viết liền hay chấm nghìn, When một ô hôm nay được hỏi, Then sau hàng này ô ấy vẫn được hỏi, trừ ba nhóm: ô trên 500 triệu của AC-3; số nhỏ của AC-8; ô hôm nay hỏi vì «xa các giá khác» mà nay không còn xa, vì các số nhỏ cùng cột thôi được tính vào giá ở giữa hoặc được đọc theo đơn vị khác. Ô nhóm hai, và mọi ô hôm nay hỏi vì «xa», kể cả thuộc nhóm một, chỉ được ghi khi không lệch quá 5 lần so với giá chào ở giữa của tệp. Cột có ô viết phẩy nghìn thì theo chính cột ấy khi viết toàn chấm, kể cả câu hỏi «xa các giá khác»; cột lẫn cách viết cũng vậy, trừ ngoại lệ về ô viết hai dấu ở cuối mục này.
- AC-5: Given không nhớ gì, nhớ Đồng, tiêu đề nói đơn vị hay có chữ lạ, tiêu đề mà hôm nay máy hỏi mọi số trần như «Số tiền thuế đã gồm phí», tiêu đề giá thuê, hay người đã chọn đơn vị cho tệp, When đọc, Then giá và câu hỏi ở từng cách viết y như trước hàng này, kể cả chỗ hôm nay ba cách viết còn lệch nhau. Tiêu đề nói ở đây là của chính cột đang đọc; ô giá chốt nêu ở cuối AC-2 và AC-3 là ngoại lệ.
- AC-6 (theo Hỏi-3): Given có ô là số từ 1 triệu trở lên được hỏi vì đơn vị đang nhớ, và giá chào của tệp không ghi theo tỷ, When Đầu chủ mở Xem trước, Then trên bảng có một dòng nói vì sao, bao nhiêu ô, và cách bỏ cả loạt; dòng ấy chỉ đếm các ô này, và nói rõ cách bỏ chỉ dành cho cột giá cả căn ghi đủ số đồng. Làm đúng như dòng ấy, tức quay lại «Chọn tệp» và chọn «Đồng, viết đủ số» dù ô đang hiện sẵn chữ ấy, thì không ô nào còn bị hỏi vì đơn vị nhớ; ô xa các giá khác vẫn được hỏi với lý do ấy. Cột đã ghép và câu đã trả lời vẫn giữ. Tệp có giá chào ghi theo tỷ như `4,65` thì không có dòng này: chọn «Đồng» ở đó làm cả cột giá chào bị hỏi và giá chốt `4.600.000` bị ghi 4,6 triệu. Ô giá chốt được hỏi vì xa giá chào không tính vào dòng này.
- AC-7 (cross-layer): Given một tệp dài hơn một lượt ghi, viết phẩy nghìn, đơn vị nhớ có từ một lần nạp trước thật, When Đầu chủ áp qua đường mạng, Then giá chào trên Bảng hàng và giá chốt giữ ở lần nạp đúng bằng giá đã đọc ở Xem trước, ở mọi lượt; ô chưa trả lời thì không có giá.
- AC-8: Given giá chốt đứng cạnh giá chào ghi đủ đồng, cả hai tiêu đề trơn, nhớ Triệu hay Triệu mỗi m², When ô giá chốt chỉ có số dưới 1 triệu, Then máy chỉ ghi khi đọc theo tỷ (phần lớn cột giá chốt ghi số tỷ) hay theo triệu (máy nhớ Triệu) ra giá từ 1 tới 100 tỷ, không lệch quá 5 lần so với giá chào ở giữa của tệp; còn lại thì hỏi. Khi các số nhỏ bị hỏi làm cột còn dưới năm giá để so, ô còn lại được so với giá chào ấy. Mọi cách viết của cột chào ra như nhau, trừ ngoại lệ về ô viết hai dấu ở cuối mục này.
- AC-9: Given cột diện tích, số phòng và cột số khác, When đọc, Then kết quả y như trước hàng này.
- AC-10 (cross-layer): Given tệp mà máy xác định được một dự án cho cả tệp, và dự án ấy đang nhớ Triệu, Tỷ hay Triệu mỗi m², When tệp có đơn vị giá do máy đoán từ các số trong cột được nạp xong, Then đơn vị đang nhớ giữ nguyên cho lần nạp sau. Chỉ người chọn đơn vị cho tệp, hoặc tiêu đề cột giá chào mà máy đọc ra đơn vị từ chính tiêu đề, thì đơn vị đang nhớ mới đổi. Không nhớ gì hoặc nhớ Đồng thì như trước hàng này.

### Ngoại lệ về ô viết hai dấu (AC-1, AC-4, AC-8)

Khi máy nhớ Triệu, Tỷ hay Triệu mỗi m² và tiêu đề của mọi cột giá đều trơn:

- Viết liền, chấm nghìn và phẩy nghìn cho kết quả như nhau. Ô viết hai dấu như `4.650,000` thì máy luôn hỏi.
- Khi các ô từ 1 tới 100 triệu viết hai dấu thay vì viết chấm, ô khác trong tệp chỉ được khác khi cột giá chào có ô trên 100 triệu mà ô từ 1 tới 100 triệu nhiều hơn. Chỉ khác ở chỗ ghi hay hỏi, hoặc ở lý do hỏi; không bao giờ ra hai giá.
- Giá chốt: máy không ghi ô nào lệch quá 5 lần so với giá giữa của các giá chào trên 100 triệu mà viết chấm thì máy hỏi.
- Giá chào: máy có thể ghi một giá mà viết chấm thì máy hỏi vì xa các giá khác. Lời bảo đảm 5 lần không áp cho cột này.

Ô giá chốt đứng cạnh giá chào có tiêu đề tự nói đơn vị, là giá thuê hoặc có chữ lạ thì không thuộc mục này. Ô ấy theo cuối AC-2 và AC-3, kể cả khi viết hai dấu: gần giá chào ở giữa, hoặc tệp có dưới 5 giá chào đọc được, thì có thể được ghi mà không hỏi.

Ngoài phạm vi trên, ô viết hai dấu đọc như `main` hôm nay, trừ giá chốt ở cuối AC-2 và AC-3: ô ấy có thể bị hỏi thêm, không bao giờ được ghi khi `main` hỏi.

## Vai × Màn

Hàng này không đổi vai nào vào màn nào.

| Màn      | Đầu chủ                                        | Đầu khách                   | Trưởng nhóm                                    | Quản trị sàn                |
| -------- | ---------------------------------------------- | --------------------------- | ---------------------------------------------- | --------------------------- |
| nhap-tep | được — đọc giá, trả lời ô được hỏi (AC-1…AC-8) | chặn — không có mục Nạp tệp | được — đọc giá, trả lời ô được hỏi (AC-1…AC-8) | chặn — không có mục Nạp tệp |

## Coverage

- Trục cách viết: liền · chấm nghìn · phẩy nghìn · cách [thước CE: các dạng `readPrice` nhận, thêm dạng nó không nhận] → AC-1.
- Trục đơn vị đang nhớ: không · Đồng · Triệu · Tỷ · Triệu mỗi m² [thước CE: `PriceUnit` của ontology] → AC-1…AC-5, AC-10.
- Trục tiêu đề: trơn · nói đơn vị · chữ lạ · giá thuê → AC-1, AC-5.
- Trục cột: giá chào · giá chốt một mình · giá chốt cạnh giá chào · cột số khác → AC-1, AC-3, AC-8, AC-9.
- Trục độ lớn: dưới 1 triệu · 1–100 triệu · trên 100 tới 500 triệu · trên 500 triệu tới trần · trên trần giá [thước CE: phân hoạch kín] → AC-1, AC-2, AC-3, AC-8.
- Trục cột trộn: cùng cách viết · lẫn cách viết · lẫn số nhỏ với số đủ đồng · hai cột giá → AC-1, AC-4, AC-8.
- Trục ai nói đơn vị: lần trước · số trong cột · tiêu đề · người chọn → AC-2, AC-5, AC-6, AC-10.

## Out of scope

- OOS-1 — Không nhớ gì mà cả cột là `4.650.000`: vẫn ghi 4,65 triệu, Xem trước nói «đọc là 4,7 triệu» (OOS-4 của hàng trước, đã ký).
- OOS-2 — Nhận cách viết `4 650 000`: hôm nay luôn hỏi, tức là an toàn.
- OOS-3 — Hạn nhớ đơn vị, và mọi đổi khác về cách máy nhớ đơn vị giữa các lần nạp ngoài AC-10.
- OOS-4 — Giá đã ghi sai từ các lần nạp trước: máy không tự sửa.
- OOS-5 — Phẩy nghìn ở cột diện tích, số phòng và cột số khác (AC-9 giữ nguyên).
- OOS-6 — Chỗ ba cách viết còn lệch ở các nhóm AC-5 giữ nguyên: cột «Giá/m2» và «Đơn giá», không nhớ gì, nhớ Đồng, người đã tự chọn đơn vị, và giá chốt có tiêu đề tự nói đơn vị như «Giá chốt (tỷ)».

## Notes

- **Hỏi-1, khuyến nghị (a).** Máy nhớ đơn vị khác đồng, tiêu đề trơn, ô chỉ ghi `4.650.000`: hỏi hay ghi 4,65 triệu?
  - (a) Hỏi ở mọi cách viết. Đúng mặt chữ câu «nhớ từ lần nạp trước … được hỏi» của AC-1 hàng trước. Kèm hai chỗ hỏi thêm: nhớ «Triệu mỗi m²» thì hỏi tới 500 triệu, ví dụ
    `350.000.000`; giá chốt ghi `75` cạnh giá chào 4,65 tỷ thì hỏi, hôm nay máy ghi 75 tỷ. Cột giá chốt toàn `4,65` ở tệp ấy thì ghi đúng, không hỏi; toàn `4650` cũng vậy khi nhớ Triệu, còn nhớ
    «Triệu mỗi m²» thì hỏi như hôm nay với cột chấm.
  - (b) Ghi 4,65 triệu ở mọi cách viết. Ít hỏi hơn; giá thấp hơn thật 1.000 lần có thể lên Bảng hàng, chỉ có dòng «đọc là 4,7 triệu» báo.
  - Số câu hỏi thêm của (a), đo trên tệp dựng 100 dòng, một cột giá: **0** ở tệp bán ghi đủ đồng, tệp ghi số tỷ như 4,65, tệp tự ghi «tỷ», và tệp có cột «Giá thuê». Tệp thuê
    có cột tên «Giá»: 100 ô, 25 giá khác nhau. Tệp bán gõ nghìn đồng mà không ghi đơn vị: 100 ô, 58 giá khác nhau; đây chính là tệp hôm nay bị ghi thấp hơn 1.000 lần.
    Tệp hai cột giá, 29 giá chốt, nhớ Triệu: ghi đủ đồng, `4,65`, `4650` hay «4,65 tỷ» đều 0 ô hỏi, 0 ô sai; `75` thì 29 ô hỏi, hôm nay 20 ô ghi sai.
    Tệp lẫn bán với thuê trong một cột «Giá»: thuê tới một nửa thì không thêm, trừ một ca (viết phẩy, căn bán ghi số tỷ, nhớ mỗi m²: từ 50 lên 100 ô); thuê 80% thì từ 20
    lên 100 ô, chọn «Đồng» thì còn 20 ô bán như hôm nay. Tất cả là tệp dựng, chưa đo tệp thật của sàn.
  - Giới hạn: tệp thuê có cột tên «Giá» được hỏi ở mọi lần nạp, tới khi có người chọn «Đồng, viết đủ số» một lần cho dự án ấy. Sau đó một tệp của cùng dự án ghi số tỷ, hay có
    tiêu đề cột giá chào nói đơn vị khác, thì máy lại nhớ đơn vị ấy và hỏi lại. Tệp có cột «Dự án» ghi theo từng dòng thì máy không đọc đơn vị đang nhớ: `4.650.000` vẫn ra 4,65 triệu,
    không hỏi, và các dự án ấy nhớ thành Đồng. Chưa nhớ gì hoặc đang nhớ Đồng cũng ra 4,65 triệu, không hỏi. Ở các ca ấy Xem trước vẫn nói «đọc là 4,7 triệu».
  - Giới hạn của AC-8: `75` cạnh giá chào 20 tỷ chỉ lệch 3,75 lần nên vẫn ghi 75 tỷ. Nhớ Tỷ hay không nhớ gì, và nhớ Đồng mà giá chào viết chấm, thì `75` vẫn bị ghi 75 tỷ như hôm nay (tệp dựng: 20 trên 29 ô).
  - Hỏi thêm ở ca hiếm: nhớ Tỷ, giá chào viết phẩy nghìn, cột giá chốt phần lớn đủ đồng lẫn vài ô như `5,35`: hôm nay ghi đúng 5,35 tỷ, sau hàng này hỏi, như khi viết chấm. Cột giá
    chốt lẫn đủ đồng với vài ô `4,65`, nhớ Triệu hay mỗi m²: cũng hỏi.
- **Hỏi-2, khuyến nghị (a).** Giá chốt, tiêu đề trơn, nhớ Triệu mỗi m², ô ghi `4.650.000.000`: hôm nay hỏi nếu viết chấm, ghi nếu viết phẩy.
  - (a) Ghi 4,65 tỷ, như giá chào đang làm; mốc 500 triệu lấy từ hàng giá đã ký. Chưa đo có căn nào vượt mốc ấy không; nếu có, như nhà mặt phố trung tâm, giá mỗi m² sẽ bị ghi thành giá cả căn. Đây là một trong ba nhóm ô viết chấm đi từ hỏi sang ghi (AC-4).
  - (b) Hỏi ở mọi cách viết: thêm câu hỏi cho giá chốt viết phẩy, còn giá chào vẫn ghi.
- **Hỏi-3, khuyến nghị (a).** Người nạp bỏ cả loạt câu hỏi bằng cách nào? Khối «Tệp này nói về đâu?» ở bước 1 đang hiện sẵn «Đồng, viết đủ số» do máy đoán; phải quay lại chọn lại
  đúng chữ ấy thì máy mới tính là người chọn. Hôm nay không chỗ nào nói điều đó.
  - (a) Thêm một dòng ở Xem trước, cùng kiểu dòng tổng của ô nhân 1.000: nói máy nhớ đơn vị nào, và cách bỏ cả loạt. Câu chữ:
    «Máy đang nhớ giá theo «Tỷ đồng» từ một lần nạp trước, nên hỏi N ô giá. Nếu cột này là giá cả căn, ghi đủ số đồng, quay lại «Chọn tệp», mở Đơn vị giá và chọn lại «Đồng, viết đủ số».»
    Tệp có giá chào ghi theo tỷ thì không hiện dòng này, vì «Đồng» sai với tệp ấy: người nạp trả lời từng giá chốt khác nhau.
  - (b) Không đổi màn: người nạp trả lời từng giá khác nhau, hoặc tự tìm ra.
- **Hỏi-4, khuyến nghị (a).** Mở hai ca đo đã ký của hàng giá.
  - (a) Mở, chỉ cho đúng các nhóm ô nêu dưới đây. Chọn lối nào ở Hỏi-2 cũng phải mở, vì AC-8.
  - (b) Không mở: phải bỏ Hỏi-1 (a), Hỏi-2 (a) và AC-8, tức là giữ gần hết lỗi hàng này định chữa.
- **Vì sao phải mở phép đo đã ký.** Hai ca của E2 ở `tests/gia-so-tran-dung-don-vi.test.ts` so với mã TRƯỚC hàng giá và chỉ cho ô có đơn vị nhớ đổi sang hỏi. Hỏi-2 (a) và AC-8
  cần một chiều nữa: từ hỏi sang ghi. Vì vậy danh sách được phép đổi rộng thêm.
  - Giữ chặt bằng cách: nhóm ô mới mang tên của hàng này, không mượn tên AC của hàng giá; mỗi nhóm giới hạn theo đơn vị nhớ, tiêu đề trơn, khoảng số và chiều đổi. Số đếm đo trên
    bản thử: 1.555 thành 1.672 và 1.303 thành 1.361, đếm từ mã thật. Thẻ Cổng Phạm vi ghi 1.354; lối so giá chốt với giá chào ở cuối AC-2 thêm 7 ô. Bản thử trước ra 1.356; con số xuống 1.354 vì bản sau trả một cột về lý do cũ «Giá mỗi m²»
    và hỏi thêm một ô «4,65 tỷ» đứng cạnh giá chào 46,5 tỷ.
  - Ngoài số đếm, 64 ô (3 ở ca một cột giá, 61 ở ca hai cột giá, trên 6.000 cột) đổi theo chiều mà danh sách đã ký chưa cho: 61 ô nhớ Triệu mỗi m², 3 ô nhớ Triệu chỉ đổi lý do hỏi.
    Trong đó 32 ô từ ghi sang hỏi, 15 ô từ hỏi sang ghi và cả 15 là giá trên 500 triệu của AC-3, 17 ô chỉ đổi lý do. Danh sách phải thêm đúng các nhóm này, không nới chung.
  - Hàng này có ảnh chụp riêng ở commit gốc của nó, so cả giá mới chứ không chỉ đếm ô (E2). Hồ sơ hàng giá ghim lại sau đó.
- **Đổi sau Cổng Phạm vi, chủ kho nhận 25/12 15:38 («A cả bảy», câu 7).** Lúc trả lời, chủ kho đọc bản rút gọn ba dòng; câu chữ đầy đủ nằm ngay trong các tiêu chí ở trên. Thẻ Cổng
  Bằng chứng phải nêu nguyên câu mới của AC-2, AC-3, AC-5, AC-6, AC-10, OOS-3 và câu trên màn ở Hỏi-3.
  - Số ô đổi ngoài danh sách đã ký: 61 thành 64. Ba ô thêm là giá chốt «980 triệu» trong tệp viết phẩy, thấp hơn giá chào ở giữa quá 5 lần: hỏi, đúng câu cuối của AC-4.
  - Đơn vị máy đoán từ các số không thay đơn vị đang nhớ (AC-10, OOS-3, giới hạn ở Hỏi-1). Câu trên màn ở Hỏi-3 đổi phần đầu theo, vì tệp ngay trước có thể đã đọc theo Đồng.
  - Giá chốt cạnh giá chào tự nói đơn vị, là giá thuê, hoặc có chữ lạ: hỏi khi xa quá 5 lần (cuối AC-2, AC-3; ngoại lệ ở AC-5, AC-6).
- **Ca đã ký của NT-D đổi mong đợi** (`tests/db/nap-tep-boi-canh.db.test.ts`, hồ sơ `nap-tep-boi-canh-va-bo-sung`), vì AC-10. Dự án đang nhớ Triệu, tệp ghi `4,65`. Câu cũ: nạp xong máy
  nhớ Tỷ. Câu mới: máy vẫn nhớ Triệu. Ba mong đợi về giá 4,65 tỷ giữ nguyên. Tờ hỏi chủ kho lúc 15:38 không nhắc ca này; thẻ Cổng Bằng chứng nêu nó thành một dòng riêng.
- **Giới hạn của lối so giá chốt ấy,** vẫn ghi như hôm nay: tệp dưới 5 giá chào đọc được; chưa nhớ gì hoặc đang nhớ Đồng; tệp có cột «Dự án» theo từng dòng; ô ngoài khoảng của AC-2 và
  AC-3, như `250.000.000` khi nhớ Tỷ hay `75` cạnh giá chào 4,65 tỷ. Căn thuê có giá chốt hơn 5 lần mức giữa thì bị hỏi thừa.
- **Sau vòng ba, chủ kho chọn sửa rồi chấm vòng bốn, vượt mức ba vòng (27/12 06:00, «Đồng ý theo khuyên»).** Chỉ sửa một chỗ, đúng câu AC-4 đã ký: giá chào gõ lẫn hai dấu như `4.650,000`, cột giá chốt
  lẫn số nhỏ, thì ô giá chốt xa quá 5 lần lại được hỏi. Không tiêu chí nào đổi chữ. Máy hỏi thêm ở vài tệp hôm nay ghi mà không hỏi; ô nào thêm cũng xa giá chào quá 5 lần (tệp dựng).
- **Còn sau lần sửa ấy, câu hỏi 27/12 đã nêu:** hoàn tác lần nạp chọn nhầm đơn vị mà đã nạp thêm tệp khác thì máy vẫn nhớ đơn vị nhầm, sửa ở hàng riêng sau 31/12; giá chốt `46.000.000.000` cạnh giá chào khoảng
  5 tỷ, khi nhớ Triệu mỗi m², vẫn ghi 46 tỷ theo Hỏi-2 (a). Cột viết phẩy theo chính cột ấy khi viết chấm (AC-4), nên ở vài tệp phẩy ô xa bản đang chạy hỏi thì
  nay ghi, vì viết chấm nó vốn đã ghi.
- **Soát trước vòng bốn (27/12) thấy lần sửa trên còn hở hai chỗ, cùng loại tệp, cùng câu AC-4, nên sửa tiếp:** cột giá chào cũng dính, không cần có giá chốt; và cột giá chốt còn đủ năm giá vẫn lọt.
  Nay ở tệp có ô giá gõ lẫn hai dấu, hoặc có số từ 1 đến 100 triệu như `4.650.000`, mỗi cột giá còn được so thêm theo đơn vị đang nhớ. Hai loại ô đi cùng nhau vì cột lẫn cách viết phải đọc như cột
  viết chấm. Tệp không có hai loại ô ấy ra đúng từng ô như trước lần sửa: 24.862 tệp dựng, 323.217 ô, 0 ô khác. Ở 95.138 tệp dựng còn lại, 10.071 ô khác:
  10.069 ô từ ghi sang hỏi, 2 ô từ hỏi sang ghi đúng giá mà hôm nay cũng ghi; không ô nào đổi giá. Các số này so với bản trước lần sửa, không phải với hôm nay.
- **Hai giới hạn của lần sửa này:** (1) tệp có hai loại ô ấy thì máy hỏi thêm vài ô giá mà hôm nay ghi, ô nào cũng lệch giá chào ở giữa quá 5 lần. Chủ kho đã nhận, 27/12 08:19, «Đồng ý theo khuyên»: cho máy hỏi lại những
  giá lệch quá 5 lần so với giá chào ở giữa, ở cả tệp ghi giá theo nghìn đồng như `4.650.000`, khi tệp đủ giá để so. (2) Ở tệp gõ lẫn hai dấu, giá đúng vẫn có thể bị hỏi oan: nhớ Triệu, cột `4.650,000 ; 4.650,000 ; 4.800.000.000 ; 5.200.000.000 ; 450.000.000 ; 4650 ; 4650 ; 4650` thì 4,8 tỷ, 5,2 tỷ
  và `4650` bị hỏi, hôm nay máy ghi. Vòng ba đã hỏi như vậy; viết `4.650.000` thì hôm nay cũng hỏi.
- **Bảng giá thuê có cột tên «Giá», cũng do soát thấy:** một căn 15 triệu gõ nhầm thành 150 triệu ở cột giá chào làm máy lấy 150 triệu làm giá ở giữa, và ô giá chốt 150 triệu được ghi, hôm nay thì hỏi.
  Nay giá trên 100 triệu chỉ làm giá ở giữa khi không ít hơn số từ 1 đến 100 triệu; ô gõ lẫn hai dấu không đếm ở bên nào. Đo 40.000 tệp thuê dựng, 805.289 ô: ô hôm nay hỏi «xa» ở cả cách đang gõ lẫn
  cách viết chấm mà nay ghi, từ 7.195 còn 781, trong đó 780 ở tệp trộn thuê với bán trong một cột. Một ô hôm nay ghi mà nay hỏi: tệp viết phẩy, viết chấm thì hôm nay cũng hỏi.
  - **Giá ở giữa tính thế nào:** lấy số ở giữa của các giá chào trên 100 triệu, không tính tiền thuê. Theo cách ấy 781 ô nói trên lệch nhiều nhất 2,1 lần, nên không trái AC-4. Tính cả tiền thuê thì
    khoảng 310 ô thành xa.
  - Hai ô trong số ấy, 250 và 160 triệu, nhiều khả năng là tiền thuê gõ thừa một số 0 mà vẫn được ghi.
- **Một ô viết chấm và viết phẩy ra khác nhau (AC-1), thấy trước vòng bốn và đã sửa.** Nhớ Triệu mỗi m², ô `46.000.000.000` được ghi khi viết chấm, bị hỏi khi viết phẩy. Nay số từ 1 triệu trở lên lấy đúng giá trị
  đủ đồng ở mọi cách viết. Đo 18.000 tệp dựng bán, thuê và trộn, mỗi tệp viết lại theo năm kiểu: 0 ô lệch giữa viết liền, chấm và phẩy. Cũng chữa một ca 60 tỷ cạnh giá chào 4,8 tỷ được ghi mà không hỏi.
- **Viết chấm `4.650.000` và viết hai dấu `4.650,000` còn cho kết quả khác nhau ở vài ô.** Chủ kho đã nhận, 27/12 10:00, «Hàng giá: nhận ngoại lệ»;
  lời đầy đủ ở «Ngoại lệ về ô viết hai dấu». Đo 18.000 tệp dựng, 260.969 ô: 3.733 ô khác, trong đó 3.628 ô giá chốt và 105 ô giá chào; 805 ô thì bản đang chạy cũng khác
  y như vậy. 0 ô ra hai giá khác nhau. Mọi ô đều ở tệp mà cột giá chào có ô trên 100 triệu nhưng số ô từ 1 đến 100 triệu nhiều hơn. Chính ô viết hai dấu thì luôn được hỏi: 136.311 ô, 0 ô được ghi.
  Các số này đo ở tệp mà mọi cột giá có tiêu đề trơn. Cạnh giá chào có tiêu đề tự nói đơn vị thì ô giá chốt viết hai dấu vẫn có thể được ghi khi gần giá chào, như `465.000,500` thành 465 triệu khi nhớ
  Triệu mỗi m²; đó là cuối AC-2 và AC-3 chủ kho đã nhận 25/12. Phiên của hàng gia-chua-ro-don-vi so `f1546b5a6` với `main` `868eafaa6` trên 8.832 ô viết hai dấu, tệp một và hai cột giá:
  0 ô `main` hỏi mà bản này ghi, 0 ô ra hai giá, 659 ô `main` ghi mà bản này hỏi. Ở tệp hai cột giá,
  trong 720 ô viết hai dấu nằm ở cột tiêu đề trơn, 87 ô vẫn được ghi như `main`, tất cả thuộc loại giá chốt vừa nêu.
  - Trong 3.733 ô, 1.176 ô là giá chốt viết tắt như `4600`: viết chấm thì hỏi, viết hai dấu thì ghi; 2.557 ô thuộc các dạng khác.
  - 185 ô là câu hỏi thêm: viết chấm thì hôm nay ghi, nay hỏi, dù gần giá chào. Ví dụ nhớ Triệu, cột `450.000.000 ; 4.650.000 ; 5.200.000 ; 1.000.000 ; 4600` thì 450 triệu bị hỏi.
  - 169 ô xa giá chào quá 5 lần mà viết chấm thì vẫn ghi, như hôm nay; viết hai dấu thì hỏi.
- **Cột có quá ít giá để so thì máy không so và ghi luôn, như hôm nay:** hai giá chào 4,9 và 5,2 tỷ, giá chốt `450.000.000` thì ghi 450 triệu.
- **Một lối đã thử và bỏ:** coi `4.650.000` là phần nghìn của giá bán để hai kiểu viết `4.650.000` và `4.650,000` ra như nhau. Nó ghi tiền thuê thành giá bán: giá thuê 4 đến 6 triệu, một căn bán 5 tỷ, giá chốt
  `5000` thì ghi 5 tỷ, hôm nay hỏi. Ở bảng thuê có 5.973 ô được ghi theo lối ấy.
