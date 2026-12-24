---
schema_version: 1
feature: Nạp tệp không ghi giá sai lặng khi tiêu đề cột nói một đơn vị khác đồng — máy đọc đúng hoặc hỏi
slug: gia-so-tran-dung-don-vi
risk_tier: T2
surfaces: [ui, api]
screens: [nhap-tep]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-24
design_doc: _acceptance/gia-so-tran-dung-don-vi/design.md
owner: phanlemanh@gmail.com
---

# Acceptance Contract: gia-so-tran-dung-don-vi

> Đo trên main `0b702d7e9` ngày 24/12: ma trận 56 tiêu đề × 23 ô ở `evidence/ma-tran-main-truoc.txt`. Mã chỉ bắt đầu sau khi NT-H (#407) và NT-J (#419) vào main,
> và sau NT-S (#417) nếu hàng ấy còn chạy; lúc ấy đo lại. Ô nào khác bảng này mà đổi nghĩa một tiêu chí thì trình lại, không tự sửa hợp đồng.

## Context

Chủ kho 23/12: «Mở cả hai». Cột ghi «Giá (nghìn đồng)», ô `4.650.000`: người viết nói 4,65 tỷ, máy ghi 4,65 triệu đồng, thấp hơn
1.000 lần, không hỏi. Cả cột cùng sai một kiểu nên câu hỏi «xa các giá khác» không bắt được. Xem trước chỉ hiện chữ gốc của tệp, không
hiện giá máy đã đọc, nên người nạp chỉ thấy giá sai khi nó đã nằm trên Bảng hàng.

Với mọi tiêu đề ghi đơn vị khác ở bảng dưới, máy chưa tự nhận đó là cột giá: bước «Ghép cột» hỏi «cột này là Giá chào?» («Giá/m2» thì để làm trường riêng). Bảng nói
điều xảy ra SAU KHI người nạp xác nhận cột ấy là giá; từ đó không câu nào hỏi về đơn vị nữa.

«Số trần» là ô chỉ có chữ số, không ghi đơn vị. «Hỏi» là ô thành «Cần người», không ghi giá.

| Tiêu đề cột | Ô trong tệp | Hôm nay máy ghi | Sau hàng này |
| --- | --- | --- | --- |
| Giá (nghìn đồng) | 4.650.000 | 4,65 triệu, sai | 4,65 tỷ (Hỏi-1) |
| Giá (nghìn đồng) | 650.000 | hỏi | hỏi: nhân ra 650 triệu, ngoài khoảng 1–100 tỷ |
| Giá (nghìn đồng), cả cột gõ đủ đồng cho căn thuê | 25.000.000 | 25 triệu, đúng | **25 tỷ, sai: ca máy đoán nhầm** (Hỏi-1) |
| Giá (triệu), Giá (tỷ), Giá USD | 4.650.000 | 4,65 triệu, sai | hỏi |
| Giá (ĐVT: tỷ) | 4,65 | hỏi | 4,65 tỷ |
| Giá/m2 | 75 triệu | 75 triệu cho cả căn, sai | hỏi (Hỏi-2) |
| Giá/m2 | 75.000.000 | hỏi | hỏi |
| Số tiền thuế đã gồm phí | 2 | 2 tỷ, sai | hỏi |
| Giá thuê, Giá thuê (triệu) | 25.000.000 | 25 triệu, đúng | giữ nguyên |
| Giá thuê (nghìn đồng) | 25.000.000 | 25 triệu | hỏi, không nhân |
| Mọi cột không phải mỗi m² | 4,65 tỷ · 75 triệu · 980 triệu | theo đơn vị trong ô | giữ nguyên |
| Giá, Giá bán, Giá (đồng) | 4.650.000.000 · 4,65 | 4,65 tỷ | giữ nguyên |

Một ô khớp nhiều luật thì theo thứ tự: đơn vị người chọn cho cả tệp, rồi mỗi m², rồi tiền thuế và phí, rồi nghìn đồng, rồi đơn vị khác hay chữ lạ. Riêng ô tự ghi
đơn vị ở cột mỗi m² luôn theo AC-3, người chọn gì cũng vậy.

## Criteria

- AC-1: Given cột đang đọc theo triệu, tỷ hay ngoại tệ, kể cả khi đơn vị ấy do người chọn, do máy đoán hay nhớ từ lần nạp trước, When ô là số
  trần từ 1 triệu tới 100 triệu (gồm hai đầu), Then ô được hỏi. Mọi cách viết của cùng một số ra cùng kết quả: `4650000`, `4.650.000`,
  `4,650,000`. Tiêu đề giá thuê theo AC-4.
- AC-2 (theo Hỏi-1): Given tiêu đề ghi nghìn đồng, không có chữ thuê, mọi chữ còn lại máy đều biết, và cột không có số trần nào trên 100 triệu,
  When số trần nhân 1.000 ra từ 1 tới 100 tỷ, Then ô đọc thành giá ấy; ô nhân ra ngoài khoảng thì chỉ ô ấy bị hỏi, và ô «xa các giá khác» của cột vẫn bị hỏi như hôm nay. Tiêu đề có chữ thuê hay chữ
  lạ, hoặc cột có một số trần trên 100 triệu, thì mọi số trần dưới 1 tỷ của cột được hỏi.
- AC-3 (theo Hỏi-2): Given tiêu đề có m², sqm, mét vuông hay đơn giá, dù còn chữ khác, hoặc người chọn «Triệu đồng mỗi m²», When ô tự ghi đơn vị
  mà ra từ 500 triệu đồng trở xuống, Then ô được hỏi với lý do «Giá mỗi m² — gõ giá cả căn», kể cả khi người chọn «Đồng». Số trần cũng được
  hỏi với lý do ấy khi chưa ai chọn đơn vị, hoặc chọn «Triệu đồng mỗi m²». Máy không tự nhân diện tích. Ô tự ghi đơn vị mà ra trên 500 triệu, như «980 triệu» hay «7,5 tỷ», vẫn là giá cả căn như hôm nay.
- AC-4: Given tiêu đề không nói đơn vị mà có chữ máy không biết, When số trần từ 1 triệu tới 100 triệu, Then ô được hỏi. Given tiêu đề giá thuê (danh
  sách chữ ở bản thiết kế), không ghi nghìn, ngoại tệ hay mỗi m², Then số trần từ 1 triệu vẫn là đồng như hôm nay, kể cả «Giá thuê (triệu)».
- AC-5: Given «ĐVT» hay «đơn vị» đứng ngay trước tỷ, triệu, nghìn hay đồng, When đọc, Then như tiêu đề không có chữ ấy; «Giá đơn vị» không phải ca
  này. Tiêu đề gọi tên tiền thuế hay tiền phí («Giá phí chưa gồm thuế», «Số tiền thuế đã gồm phí») thì mọi số trần được hỏi, dù lớn, khi chưa ai chọn đơn vị cho tệp; «Giá gồm
  thuế phí», «Giá VAT chưa KPBT» vẫn đọc như hôm nay.
- AC-6: Given Đầu chủ chọn «Đồng, viết đủ số» cho cả tệp, When đọc, Then mọi số trần từ 1 triệu là đồng ở mọi cột giá, không số trần nào bị hỏi vì
  hàng này. Ở mọi cột, gõ câu trả lời có đơn vị thì ô nhận đúng giá đã gõ, kể cả «25 triệu».
- AC-7: Given một ô không thuộc AC-1…AC-5, When đọc, Then giá và dấu giống hệt trước hàng này. Các bài đã ký của nạp tệp vẫn xanh, không sửa; cột
  không có ô nào bị ảnh hưởng thì không mang thêm dữ kiện.
- AC-8 (cross-layer): Given một tệp dài hơn một lượt ghi, When Đầu chủ áp, Then giá chào trên Bảng hàng và giá chốt giữ ở lần nạp đúng bằng giá đã
  đọc ở Xem trước, ở mọi lượt; ô được hỏi mà chưa trả lời thì không có giá; mỗi cột giá theo tiêu đề của nó.
- AC-9 (theo Hỏi-1): Given một ô số trần ở cột giá mà máy đã đọc thành giá, When Đầu chủ mở Xem trước, Then dưới chữ gốc có dòng «đọc là 4,65 tỷ», lấy
  từ giá sẽ ghi: từ 1 tỷ giữ ba số lẻ của tỷ, dưới 1 tỷ giữ một số lẻ của triệu. Ô số trần được hỏi mà đã trả lời thì hiện giá đã trả lời. Ô đã nhân thì dòng ấy là «nhân 1.000: 4,65 tỷ», chữ đậm hơn. Ô còn chờ trả lời, ô tự ghi đơn vị và cột khác
  không có dòng nào.
- AC-10 (theo Hỏi-1): Given có ô đã nhân, When Đầu chủ mở Xem trước, Then trên bảng có dòng «Máy đã nhân 1.000 cho N ô giá, từ X tới Y». Số ô N, giá thấp nhất X
  và cao nhất Y tính trên cả tệp chứ không chỉ 50 dòng đang vẽ, kể cả khi mọi ô đã nhân nằm sau dòng 50; mọi ô cùng một giá thì chỉ ghi giá ấy. Kèm cách bỏ: «Sai
  thì quay lại «Chọn tệp», đổi Đơn vị giá thành «Đồng, viết đủ số»». Làm đúng như vậy thì không ô nào còn được nhân, dòng tổng mất, còn cột đã ghép và câu đã trả lời
  vẫn giữ. Không có ô nào được nhân thì không có dòng tổng.

## Vai × Màn

Hàng này không đổi vai nào vào màn nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — xem giá đã đọc, dòng tổng, bỏ cả loạt ô nhân (AC-1…AC-10) | chặn — không có mục Nạp tệp | được — xem giá đã đọc, dòng tổng, bỏ cả loạt ô nhân (AC-1…AC-10) | chặn — không có mục Nạp tệp |

## Coverage

- Trục đơn vị của cột: nghìn · triệu · tỷ · ngoại tệ · mỗi m² (đứng một mình, kèm chữ khác, kèm đơn vị khác) · đồng · không ghi · chữ lạ · thuế, phí
  [thước CE: bốn giá trị `PriceUnit` của ontology cộng danh sách tiêu đề lạ trong bài đã ký của NT-D] → AC-1…AC-5, AC-7.
- Trục bán hay thuê: tiêu đề không có chữ thuê · có chữ thuê, kèm từng đơn vị ở trên → AC-2, AC-4.
- Trục độ lớn: dưới 1 triệu · 1 triệu tới 100 triệu · trên 100 triệu · trên trần giá [thước CE: phân hoạch kín của trục số] → AC-1, AC-5, AC-7.
- Trục cách viết: liền · chấm nghìn · phẩy nghìn · thập phân [thước CE: các dạng `readPrice` nhận] → AC-1, AC-3.
- Trục ô tự ghi đơn vị: không · tỷ · triệu · đồng · mỗi m² · chữ khác → AC-3, AC-7.
- Trục ai nói đơn vị: tiêu đề · người chọn (bốn lựa chọn) · lần nạp trước · số trong cột, chéo với tiêu đề nói khác → AC-1, AC-3, AC-6.
- Trục cột trộn: mọi ô cùng cách viết · lẫn số ghi đủ đồng · dưới 5 giá [thước CE: ngưỡng 5 giá của câu hỏi «xa các giá khác»] → AC-1, AC-2.
- Trục chỗ thấy: Xem trước (đã nhân, đọc thường, bị hỏi, tự ghi đơn vị; trong và ngoài 50 dòng đầu) · Bảng hàng · giá chốt giữ ở lần nạp → AC-8, AC-9, AC-10.
- Cắt ngang: hai cột giá, nhiều lượt ghi, câu trả lời → AC-6, AC-8.

## Out of scope

- OOS-1 — Thêm lựa chọn «Nghìn đồng» ở khối «Tệp này nói về đâu?»: cần đổi ontology, nhãn và migration.
- OOS-2 — Đổi ngoại tệ sang đồng.
- OOS-3 — Tự tính giá cả căn từ giá mỗi m².
- OOS-4 — «Giá bán» không ghi đơn vị, cả cột đều là số như 4.650.000: vẫn ghi 4,65 triệu như hôm nay; từ nay Xem trước nói rõ «đọc là 4,7 triệu» (làm tròn theo AC-9; giá ghi vào vẫn đúng 4.650.000).
- OOS-5 — Giá đã ghi sai từ các lần nạp trước: máy không tự sửa.
- OOS-6 — Dán vào Bảng hàng và màn sửa giá: vẫn đọc như hôm nay.

## Notes

- **Hỏi-1, khuyến nghị (a).** Cột «Giá (nghìn đồng)», ô 4.650.000: hôm nay ghi 4,65 triệu, sau này ghi 4,65 tỷ.
  - (a) Máy tự nhân 1.000 khi giá ra từ 1 tới 100 tỷ; Xem trước hiện giá đã đọc ở mọi ô số trần cùng một dòng tổng (AC-2, AC-9, AC-10).
  - (b) Hỏi từng ô, không đổi màn. Giá: mỗi giá khác nhau trong cột là một câu hỏi, vì khối đơn vị giá chưa có lựa chọn «Nghìn đồng».
  - Rủi ro của (a): cột căn thuê ghi «Giá (nghìn đồng)», không có chữ thuê, mà gõ đủ đồng. Ô 25.000.000 thành 25 tỷ thì dòng tổng dễ lộ; ô 8.000.000 thành 8 tỷ thì
    trông như giá bán thật, người nạp phải tự nhận ra. Chọn «Đồng, viết đủ số» là đúng lại.
- **Hỏi-2, khuyến nghị (a): hàng này đổi một câu đã ký ngày 22/12**, ở AC-6 của `nap-tep-boi-canh-va-bo-sung`.
  - Câu cũ, nguyên văn: «ô tự ghi đơn vị thì theo đơn vị của ô».
  - Câu mới: «ô tự ghi đơn vị thì theo đơn vị của ô; riêng ở cột giá mỗi m², ô ra từ 500 triệu đồng trở xuống là «Cần người»».
  - (a) Đổi: cột «Giá/m2» được người nạp chỉ làm cột giá, ô «75 triệu»: hôm nay ghi giá cả căn 75 triệu, sau này hỏi, kể cả khi đã chọn «Đồng» (AC-3). (b) Giữ câu cũ: 75 triệu vẫn thành giá cả căn, không ai được hỏi.
- **Hỏi-3, khuyến nghị (a): hai mốc số do máy chọn.** (a) Hỏi số trần tới 100 triệu ở cột triệu, tỷ, ngoại tệ; hỏi ô tới 500 triệu ở cột mỗi m².
  (b) Hỏi tới 1 tỷ ở cả hai chỗ. Giá của (a): ô 850.000.000 ở cột USD vẫn đọc là 850 triệu đồng, ô «600 triệu» ở cột mỗi m² vẫn là giá cả
  căn. Giá của (b): ô ghi đủ 850.000.000 đang đọc đúng ở cột triệu bị hỏi, và trái bài đã ký ghim 980 triệu ở cột mỗi m² là giá cả căn.
- **Hạn chế của AC-3: lý do hỏi ở cột giá chốt theo m² («Giá/m2», «Giá chốt/m2», «Đơn giá»).** Khi tệp chỉ có cột giá ấy và máy chưa rõ đơn vị giá, ô số trần dưới một triệu
  như 12, 75, 4650, 850000 vẫn được hỏi và không có giá nào ghi sai, nhưng lý do hiện «Chưa đọc ra số tiền» thay vì «Giá mỗi m² — gõ giá cả căn».
  - **Chủ kho đã nhận** ngày 24/12 lúc 18:11, trước vòng 1 («Nhận cả hai», gõ ở phiên giám sát, trả lời câu 252): tệp chỉ có cột giá chốt theo m².
  - Đã đo, đúng lý do của AC-3: số trần từ một triệu; ô tự ghi đơn vị; cột giá rao theo m²; máy nhớ đơn vị từ lần nạp trước; và cột giá chốt
    đi cùng cột giá khác, dù cột ấy có cho biết đơn vị hay không. Phần cuối chủ kho chọn sửa ngày 24/12 lúc 20:26 («Sửa luôn», câu 260).
  - Vì sao giữ: với tệp chỉ có một cột giá, các ca đã ký ở `tests/nhap-tep-gia-tri.test.ts` ghim lý do cũ và AC-7 cấm sửa chúng.
    Tệp có từ hai cột giá thì mọi ô này hiện đúng lý do của AC-3. Tiêu chí và các câu `expected` giữ nguyên.
- **So giá xa ở cột nghìn đồng:** ô tự ghi đơn vị được so với giá đã nhân 1.000, nên khác trước hàng này ở cả hai chiều. «4,8 tỷ» cạnh `4.700.000`
  trước bị hỏi, nay ghi thẳng; «75 triệu» trong cùng cột trước ghi thẳng, nay có thể bị hỏi. Đây là hệ quả của AC-2.
- **Bỏ cả loạt ô nhân sai:** từ Xem trước bấm «Quay lại» ba lần tới bước «Chọn tệp», đổi «Đơn vị giá», rồi «Tiếp» ba lần. Đã chạy thử trên màn thật với bản thử vứt đi: 57 ô nhân còn 0, cột ghép tay và câu đã trả lời giữ nguyên
  (`evidence/thu-duong-lui.txt`). Lời người đứng trên tiêu đề nên phần tự nhân
  tắt cho cả tệp. Hàng này không thêm nút. Năm hạn chế của đường này:
  - Đơn vị chọn áp cho mọi cột giá của tệp: cột khác đang ghi 4,65 theo tỷ thì các ô ấy thành câu hỏi.
  - Chọn «Bỏ trống» không tắt tự nhân: máy đọc lại theo tiêu đề.
  - Máy không nhớ lần sửa này cho lần nạp sau: tệp cùng tiêu đề «nghìn đồng» lại được nhân, vì tiêu đề của tệp đứng trên đơn vị nhớ từ lần trước.
  - Ở bước «Chọn tệp», dòng Đơn vị giá của tệp này vẫn ghi «Tệp không có», dù tiêu đề ghi nghìn đồng và máy sẽ nhân; chỉ Xem trước mới nói.
  - Không sửa riêng được một ô đã đọc ở bước nạp; sửa trên Bảng hàng sau khi áp, hoặc hoàn tác lần nạp.
- Xem trước chỉ vẽ 50 dòng đầu, như hôm nay; ô nhân ở dưới dòng 50 chỉ thấy qua dòng tổng: số ô và khoảng giá. Màn nạp tệp chỉ mở từ khổ 768 trở lên, như hôm nay; điện thoại chỉ thấy
  «Màn này dùng trên máy tính.»
- Cột tiền thuế, tiền phí mà người nạp vừa xác nhận là cột giá, vừa chọn «Tỷ đồng» cho cả tệp, thì ô «2» vẫn thành 2 tỷ: câu đã ký ngày 22/12 nói mọi giá trần đọc theo
  đơn vị người chọn, hàng này không đổi vế ấy. Xem trước nói rõ «đọc là 2 tỷ».
- Vì sao hiện ở mọi ô số trần, không chỉ ô đã nhân: lỗi ngược lại, «Giá bán» ô 4.650.000 đọc là 4,65 triệu (OOS-4), cũng chỉ thấy được ở đây. Ô tự ghi đơn vị thì chữ
  gốc đã nói đủ. Ô đã nhân nói bằng chữ «nhân 1.000», không chỉ bằng màu hay độ đậm.
- Hàng này gỡ ba giới hạn chủ kho đã đọc ở Cổng Bằng chứng của `nap-tep-boi-canh-va-bo-sung`: «Giá (ĐVT: tỷ)» còn bị hỏi; cột thuế, phí đọc 2 thành 2 tỷ;
  số trần từ một triệu đọc là đồng kể cả dưới «$» hay «nghìn đồng». Căn cứ: lời «Mở cả hai» 23/12.
- **Tần suất trên tệp thật: chưa đếm được** (24/12). Kho và ghi chú của đợt không giữ tệp thật nào. Bảng đầu nói điều gì xảy ra khi gặp lỗi, chưa nói lỗi
  thường gặp tới đâu.
- Chữ mới trên màn, ba câu: «đọc là …», «nhân 1.000: …», và dòng tổng kèm cách bỏ. Tên khái niệm trong câu («Đơn vị giá», «Đồng, viết đủ số») lấy từ
  `ontology/labels.yaml`; phần còn lại là lời văn, nằm ở tệp chữ của màn nạp tệp như các câu khác. Không thêm nhãn, quyền, bảng hay migration.
- Bản phác Xem trước: `evidence/phac/xem-truoc-1440.png`, `evidence/phac/xem-truoc-768.png`.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-25:
  - Ngoài-1: Đã chữa ở vòng 4. Bản mô tả luật đọc giá nay nói đúng lúc máy còn hỏi khi người nạp chọn «Triệu đồng mỗi m²» hay «Đồng».
  - Ngoài-2: Đã chữa ở vòng 4. Bài kiểm mới ghim giá đúng của cột giá chốt nghìn đồng; riêng phép quét rộng E2 vẫn chỉ đếm số ô đổi, không so giá mới.
  - Ngoài-3: Đã chữa ở vòng 3. Bản mô tả nay kể đủ các trường hợp máy ghi giá theo phỏng đoán mà không hỏi.
  - Ngoài-4: Đã chữa ở vòng 3. Phép quét rộng E2 nay có cả cột giá chốt và tệp hai cột giá.
  - Ngoài-5: Đã chữa ở vòng 2. Các luật đọc giá mới đã có trong bản mô tả nghiệp vụ.
  - Ngoài-6: Luật «cột nào là giá» viết ở hai nơi trong mã; thêm một loại giá mới mà quên một nơi thì Xem trước không hiện giá đã đọc.
  - Ngoài-8: Bài kiểm chưa quét hết bảng chữ máy biết; một chữ rơi khỏi bảng thì giá bị hỏi thừa mà bài kiểm không báo.
  - Ngoài-9: Phép đo E2 không quét bài nạp tệp chạy với cơ sở dữ liệu và trình duyệt; đêm 25/12 đã chạy riêng 24 tệp ấy trên cùng mã, đều đạt.
  - Hai cách viết: cột «Giá bán» không ghi đơn vị, máy còn nhớ «Triệu» hay «Tỷ» từ lần nạp trước, thì cột giá chào viết `4.650.000` được ghi 4,65 triệu (OOS-4) và Xem trước nói «đọc là 4,7 triệu», còn cột viết `4,650,000` thì bị hỏi. Lệch mặt chữ câu «mọi cách viết» của AC-1; bản trước hàng này ghi 4,65 triệu ở cả hai.
  - E7 xanh nhưng chưa đo được màn Nạp tệp, vì công cụ đọc nhầm một câu chú thích có từ trước. Người soát đã đo riêng: không có khối bị cấm, đủ tiêu đề, thanh bước, thân và chân.
- Ngoài-7, chủ kho chọn mở hàng riêng: máy nhớ «Triệu đồng mỗi m²» từ lần nạp trước thì cột giá chào vẫn ghi 4,65 triệu ở cả hai cách viết; ở cột giá chốt, `4.650.000` bị hỏi còn `4,650,000` được ghi. Giống bản trước hàng này. Hàng riêng sửa luôn chỗ hai cách viết ở trên.
