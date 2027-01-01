---
schema_version: 1
feature: Trên điện thoại, chạm lại chỗ nút «Mở khoá gửi» không thể vô tình xác nhận «Đúng là họ nhắn»
slug: mo-khoa-gui-khong-trung-nut
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inbox]
design_doc: docs/superpowers/specs/2026-12-27-mo-khoa-gui-khong-trung-nut-design.md
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-28
---

# Acceptance Contract: mo-khoa-gui-khong-trung-nut

## Context

Hộp «Mở khoá gửi» của hàng ZL-3 hỏi Trưởng nhóm đã gọi chủ nhà chưa. Bấm «Đúng là họ nhắn» thì máy ghi là đã gọi và mở
khoá gửi; dòng ghi ấy không gỡ được. Trên điện thoại màn thấp, nút ấy hiện đúng chỗ nút vừa bấm để mở hộp. Chạm lại
chỗ ấy hơn 0,6 giây sau khi số hiện ra thì máy ghi một cuộc gọi chưa ai gọi. Không có tin nào bị gửi.

Đo ngày 27/12 với cơ sở dữ liệu thật, bề rộng 360: ghi nhầm ở bề cao 554, 580 và 616, không ghi ở 800. Bài trình duyệt
của hàng này dựng lại lỗi ở 530, 590 và 620, mỗi bề cao một câu lý do. Tuỳ câu ấy, hai nút trùng nhau ở bề cao từ 500 tới 710. Từ bề rộng 640 trở lên không ô nào trùng.

Chủ kho ký ZL-3 lúc 19:05:44 ngày 27/12 và chọn chữa lỗi này ở hàng riêng (sổ ZL-3, dòng `d-20261227T120817Z-250`).
Hạn: xong trước khi bật `MESSAGING_SERVICE_KEY` ở môi trường có người dùng, kể cả bản thử.

## Criteria

- AC-1: Given cuộc đang khoá và Trưởng nhóm đang xem, When mở hộp ở bề rộng 320, 360, 393, 430 với bề cao 500, 580, 616, 710, 900, và ở máy nằm ngang 640×360, với ba câu lý do khoá ngắn, vừa, dài nhất, Then «Đúng là họ nhắn» không chồm lên chỗ «Mở khoá gửi» vừa đứng, và chữ của hai nút không bị cắt hay tràn khỏi hộp, ở cả 63 ô; ở cỡ chữ thường «Đúng là họ nhắn» nằm gọn một dòng. Chữ phóng to 125 % và 150 % ở bề rộng 320 và 360, bề cao 616: hai nút vẫn đủ chữ và đứng ở hai bên.
- AC-2: Given số đã hiện hơn 0,6 giây, When chạm lại đúng chỗ vừa bấm, kể cả ở ba khổ mà bài trình duyệt dựng lại được lỗi (360 × 530, 590, 620), Then không có lời gọi mở khoá nào tới máy chủ; trúng «Chưa chắc» thì hộp đóng. Hơn 0,6 giây sau bấm lại thì hộp mở; chạm «Đúng là họ nhắn» có chủ ý thì gọi đúng một lần.
- AC-3: Given hộp đang đọc số cần gọi, When số chưa hiện, Then chưa bấm được «Đúng là họ nhắn», chỉ có chỗ trống giữ sẵn cho nó. Khi số hiện, nút ấy nằm hẳn bên phải chỗ «Đóng» vừa đứng, và nút đóng hộp giữ nguyên bên; trên điện thoại, ở cỡ chữ thường, nó giữ cả bề rộng. Không đọc được số hay bị từ chối thì chỉ còn «Đóng», không giữ chỗ và không nút nào hiện thêm.
- AC-4: Given hộp này ở màn từ 640 trở lên, When mở, Then nút chính vẫn ở cuối, bên phải, và «Mở khoá gửi» vẫn đứng cuối dòng, cạnh câu lý do. Given nút «Tìm trên Zalo» trong thanh báo của Hộp thư, When xem trên điện thoại, Then nó vẫn đứng cạnh câu. Given một hộp khác dùng chung khung ấy, When mở trên điện thoại, Then hai nút của nó như trước: xếp chồng, nút chính ở trên, rộng bằng nhau.
- AC-5: Given hộp đang mở và đồng nghiệp vừa mở khoá cuộc ấy, When cuộc bị khoá lần nữa, dù số cần gọi đã hiện hay còn đang đọc, Then hộp giữ lời báo đã có thay đổi và chỉ còn «Đóng» tới khi đóng; «Đúng là họ nhắn» không hiện lại. Đóng rồi mở lại thì đọc số mới và xác nhận được.
- AC-6: Given một cuộc dài hơn khung nhìn, When bài kiểm riêng tư của Hộp thư đọc trang, Then nó đọc trọn khung tin: một số giả đặt ở tin cũ nhất bị bắt ở cả hai khổ điện thoại. Given chủ nhà có số trong cơ sở dữ liệu thử, When Trưởng nhóm hoặc người được giao đọc cuộc và gọi mọi cửa của Hộp thư, Then không khung tin nào và không câu trả lời nào chứa số đầy đủ.

## Vai × Màn

Hàng này không đổi vai nào: chỉ Trưởng nhóm được mở khoá, như ZL-3.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inbox | được — vào màn như cũ, không có nút «Mở khoá gửi» | chặn — «Không đủ quyền» như cũ | được — mở khoá sau khi gọi (AC-1 tới AC-3) | được — vào màn như cũ, không có nút «Mở khoá gửi» |

## Coverage

- Trục khổ màn: bốn bề rộng × năm bề cao · máy nằm ngang · màn rộng [thước CE: bảng đo 27/12, dải trùng 500–710] → AC-1, AC-4.
- Trục cỡ chữ: thường · 125 % · 150 % [thước CE: phép dò 27/12, `evidence/cong-1/do-chu-lon.txt`] → AC-1.
- Trục câu lý do khoá: ngắn · vừa · dài nhất, vì câu dài đẩy nút mở lên cao hơn [thước CE: `lock-copy.ts`] → AC-1.
- Trục lúc chạm lại: sau 0,6 giây · bấm lại sau khi đóng → AC-2; trước 0,6 giây là lời hứa của ZL-3, các ca cũ của nó chạy lại trong E2 [thước CE: `own-press.ts`, `second-press.ts`].
- Trục trạng thái hộp: đang đọc số · đã có số · không đọc được hay bị từ chối · đồng nghiệp đã mở khoá, rồi cuộc lại khoá [thước CE: các bước của `unlock.tsx`] → AC-3, AC-5.
- Trục chỗ đọc số điện thoại: chữ trên trang · trọn khung tin · câu trả lời của mọi cửa [thước CE: danh sách cửa do chính các bộ xử lý khai] → AC-6.
- Trục hộp khác: có và không có nút ghi [thước CE: tham số của `FormDialog`] → AC-4.

## Out of scope

- Đổi mức 0,6 giây, đổi chữ trong hộp, hay đổi việc máy chủ ghi gì.
- Nút gỡ một lần «Đúng là họ nhắn» đã bấm nhầm.
- Nút «Ngắt» ở trang cài đặt Zalo: giới hạn riêng, ghi ở hàng ZL-5.
- Các hộp xác nhận khác của sản phẩm.

## Notes

- **Ràng buộc:** `MESSAGING_SERVICE_KEY` không bật ở môi trường nào có người dùng, kể cả bản thử, tới khi hàng này vào nhánh chính. Ngoại lệ duy nhất là buổi thử của chính chủ kho trên máy Studio.
- **Theo quyết định đã có:** `design/decisions.yaml`, dòng `commit-place-by-container` (3/12): nút chính đứng ở cuối, bên phải. Trên điện thoại, hộp này đặt nút chính bên phải và dời nút mở hộp sang trái (Hỏi-1).
- **Đổi hình thanh báo khoá của ZL-3 trên điện thoại:** «Mở khoá gửi» xuống dưới câu lý do, bên trái. Từ 640 trở lên hai nút và thanh báo giữ nguyên chỗ.
- **Khoảng trống lúc đọc số có ở mọi bề rộng:** trên màn rộng «Đóng» đứng bên trái khoảng trống thay vì sát mép phải, để nút ghi không hiện ra đúng chỗ «Đóng».
- **Giá hằng ngày của lối khuyên:** chạm lại chỗ cũ có thể trúng «Chưa chắc»: hộp đóng, phải mở lại. Không có gì bị ghi.
- **Giới hạn đã biết:** bấm «Chưa chắc» rồi trong 0,6 giây bấm lại «Mở khoá gửi» ở gần như cùng một chỗ thì phải bấm thêm lần nữa. Đó là luật chống chạm hai lần dùng chung cho cả sản phẩm.
- **Giới hạn đã biết:** trên điện thoại, các hộp khác vẫn xếp hai nút chồng lên nhau, nên hộp này trông khác chúng.
- **Giới hạn đã biết, do hàng này gây ra:** chữ phóng to 200 % thì nút «Đúng là họ nhắn» tràn một phần khỏi hộp ở bề rộng 360 (51 điểm) và 393 (18 điểm); mã trước hàng này không tràn ở hai bề rộng ấy. Ở 320 mã trước đã tràn 35 điểm, nay 91. Từ 430 không tràn. Nút vẫn không nằm ở chỗ «Mở khoá gửi» (đo 28/12, `evidence/cong-1/do-chu-200.txt`). Đã thử hai lối chữa ngày 28/12 và bỏ cả hai: xếp dọc, hay ngắt chữ cả hai nút. Hết tràn ngang, nhưng hộp cao thêm và ở 360×616 cả hai nút nằm dưới mép màn; khung hộp dùng chung không cuộn được.
- **Giới hạn đã biết, nêu trên thẻ ký 30/12:** chữ 200 %, máy cao 616, câu lý do dài nhất thì khoảng 45 trên 122 điểm chiều cao của nút «Đúng là họ nhắn» nằm dưới mép màn và không cuộn tới được; trước hàng này đáy nút còn trong màn. Đo bằng toạ độ, chưa bấm thử.
- **Giới hạn đã biết:** chưa thử trên máy thật. Bề cao dưới 500 chỉ đo ở máy nằm ngang 640×360.
- **Lỗi thứ hai, đã nằm ở nhánh chính từ khi ZL-3 gộp (27/12, `b2fa5ee9c`):** trong ca của AC-5, «Đúng là họ nhắn» hiện lại đè lên «Đóng». Chỉ gặp được khi `MESSAGING_SERVICE_KEY` đã bật, nên ràng buộc ở trên che cả lỗi này.
- **Sửa bài của ZL-3, câu hứa giữ nguyên:** ca «nothing can be confirmed while the card is on its way» trong `unlock.test.tsx` nay chỉ đếm nút bấm được, và đòi thêm chỗ trống ở AC-3.
- Phần giữ chỗ trống lấy nguyên từ bản vá của hàng ZL-7. Hàng nào vào nhánh chính sau thì phần ấy đã có sẵn.
- Lời gọi tới máy chủ được đếm ở trình duyệt. Hàng này không đổi máy chủ; một lời gọi ghi đúng một dòng là phép đo đã ký của ZL-3.
- **Đi kèm, không đổi màn hay mã sản phẩm (AC-6):** hai bài kiểm riêng tư của ZL-2 và ZL-3 nay đọc trọn khung tin. Chạy trên nhánh chính `b2fa5ee9c` ngày 28/12: không có số nào lộ. Hồ sơ đã ký của hai hàng ấy giữ nguyên, ghim lại ở cuối đợt.
- Hồ sơ và ảnh chỉ lên GitHub cùng lượt với bản chữa.
- Ngoài-1 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng sản phẩm không gặp gì khác. Người duyệt hồ sơ sẽ thấy phần mô tả của phép kiểm lộ số điện thoại ghi ít trường hợp hơn thực tế đang kiểm, nên một lần chạy đạt trông như bị lệch. — `_acceptance/mo-khoa-gui-khong-trung-nut/evals.yaml`
- Ngoài-2 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng sản phẩm không bị ảnh hưởng. Người duyệt hồ sơ sẽ thấy một lần chạy đạt không khớp với kết quả đã khai trước. — `_acceptance/mo-khoa-gui-khong-trung-nut/evals.yaml`
- Ngoài-3 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Trên màn rộng hoặc khi phóng to chữ, chưa có phép kiểm tự động nào xác nhận nút «Đúng là họ nhắn» không hiện ra đúng chỗ nút «Đóng» vừa đứng. Nếu sau này bố cục đổi làm hai nút trùng chỗ ở đó, người dùng có thể bấm nhầm xác nhận mà không ai được báo trước. — `tests/e2e/mo-khoa-cho-bam.spec.ts`
- Ngoài-4 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng chưa gặp gì. Nếu sau này phần kiểm đọc trọn khung tin bị hỏng, bài tự thử có thể vẫn báo đạt và một số điện thoại đầy đủ ở tin cũ có thể lọt qua mà không ai biết. — `tests/e2e/hop-thu.spec.ts`
- Ngoài-5 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng sản phẩm không bị ảnh hưởng. Hồ sơ khai ít trường hợp hơn phép kiểm đang chạy, nên nếu sau này một trường hợp bị bỏ đi, hồ sơ vẫn trông như khớp. — `_acceptance/mo-khoa-gui-khong-trung-nut/evals.yaml`
- Ngoài-6 (máy định tuyến 2026-12-29, đề xuất S4 known-limits): Người dùng chưa gặp gì. Nếu sau này phép kiểm không còn đọc được khung tin, nó vẫn báo đạt dù nội dung đáng lẽ phải ẩn còn hiện trong tin nhắn. — `tests/e2e/hop-thu.spec.ts`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-30:
  - Ngoài-1: câu mô tả của phép E9 ghi một bản phá, phép đo thật có hai; kiểm nhiều hơn lời khai.
  - Ngoài-2: cùng chuyện với Ngoài-1: lượt chạy đạt không khớp câu mô tả cũ.
  - Ngoài-3: chỗ của nút xác nhận so với «Đóng» chỉ có máy canh ở bốn khổ điện thoại, chữ thường; lệch ở màn rộng hay chữ phóng to thì máy không báo.
  - Ngoài-4: ca gieo số giả vào tin cũ không nói rõ phép đọc nào trong hai phép đã bắt được số.
  - Ngoài-5: câu mô tả của phép E9 ghi bốn số thử, phép đo thật dùng năm.
  - Ngoài-6: chữ đáng lẽ đã ẩn mà còn sót trong tin chưa vẽ ra màn thì bài kiểm có thể không thấy.
