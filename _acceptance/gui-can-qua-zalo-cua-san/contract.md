---
schema_version: 1
feature: Đầu khách gửi các căn đã chọn bằng chữ cho một khách qua Zalo của sàn, ngay trong ngăn «Gửi cho khách», và thấy các lần gửi ở Đã gửi
slug: gui-can-qua-zalo-cua-san
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, db]
screens: [inventory, sent]
status: signed-off
design_doc: _acceptance/gui-can-qua-zalo-cua-san/design.md
approved_by: Phan Le Manh
approved_at: 2026-12-25
---

# Acceptance Contract: gui-can-qua-zalo-cua-san

## Context

Phần thứ hai của việc gửi căn qua Zalo của sàn. Chủ kho nhận chia ba phần ở Hỏi-2 của ZL-8a, ngày 24/12: kết bạn và nhắn tin (ZL-8a), **gửi căn bằng chữ (trang này)**, kèm ảnh (ZL-8b).

Hôm nay Đầu khách tích căn trên Bảng hàng, mở ngăn «Gửi cho khách», rồi chép chữ sang Zalo riêng hay dùng bảng chia sẻ của điện thoại (hàng 16a). Sản phẩm không biết đã gửi gì cho ai. Hàng này thêm một lối vào chính ngăn ấy: gửi thẳng bằng Zalo của sàn, cho một khách trong Liên hệ.

Dùng lại, không dựng cái thứ hai:

| Việc | Của hàng nào | Ở đây |
| --- | --- | --- |
| Chữ khách nhận, dựng từ luật che | 16a: `customerCopies`, `copyAllText` | tin gửi đi trùng từng ký tự với thứ «Chép tất cả» chép ra |
| Tin có căn, so lại căn trước khi cho đi | ZL-7: thẻ căn trong tin với chủ nhà | mở từ một căn thành nhiều căn, và cho khách mua |
| Tìm, kết bạn, khi nào nhắn được, ai đọc được | ZL-8a | hỏi đúng các hàm ấy, không thêm luật |
| Gửi một tin nhiều nhất một lần, ba kết cục | ZL-2 | giữ nguyên |
| Lưu khách | 13a: cửa thêm liên hệ | mở ngay trong ngăn |

Hợp đồng viết theo lối khuyên của các câu hỏi trên thẻ; chọn khác thì xem bảng cuối trang.

Trong mọi tiêu chí: S là một sàn đã nối Zalo; K, K2 là hai Đầu khách; T là Trưởng nhóm; D là Đầu chủ. «Khách của K» có nghĩa như ở ZL-8a. M và M2 là khách của K, đã là bạn; N là khách của K, chưa tìm trên Zalo; Q là khách của K2. Căn 1, 2, 3 gửi được, do D giữ; căn 4 đang giao dịch; căn 5 thiếu điều kiện. «Dấu của căn» là mã so mà ZL-7 lưu lúc bấm để biết căn có đổi không. Zalo giả là máy chủ giả ghi lại mọi lời gọi. Mọi tên, số là dữ liệu mẫu.

## Criteria

- **AC-1 — Khách chỉ nhận phần gửi được (SP-4).** (cross-layer) Given mọi trường của căn 1, của căn gốc trong danh mục, của chủ nhà và của giá đáy đều mang một chuỗi đánh dấu riêng · When K gửi căn 1 cho M với lời nhắn điền sẵn; gửi một căn thiếu hướng và nội thất; mỗi nhánh lỗi của AC-3 và AC-6 · Then tin ở Zalo giả chỉ có lời nhắn và chín phần đã duyệt ở hàng 16a: loại hình, phòng ngủ, diện tích, toà, dự án, hướng, nội thất, nấc tầng, giá chào; 0 chuỗi đánh dấu của mã căn, số tầng, giá đáy, tên và số chủ nhà, ghi chú, pháp lý, trạng thái, người giữ căn, trường riêng của sàn, ở cả lời gọi gửi, câu trả lời dịch vụ nhận và nhật ký hai phía; căn có thêm một trường mới mà chưa kể ở bài đo thì bài đỏ; phần thiếu bỏ trống, không gạch; mã nguồn chỉ có một luật che, và lối Zalo thành một lớp đo mới trong bài đo đầu ra của hàng DT-10. Cửa không nhận chữ của căn do trình duyệt gửi lên.
- **AC-2 — Một lần bấm, một tin, một khách (SP-3).** (cross-layer) Given K tích căn 3, 1, 2 rồi mở ngăn, chọn M · When xem «Khách sẽ nhận»; sửa lời nhắn, xoá trống lời nhắn; bỏ căn 1; bấm «Gửi»; sửa lời thành «Chào chị [Tên] M…», gửi M rồi chọn M2; bấm đúp; trình duyệt gọi lại; bấm Enter trong ô lời nhắn; gọi thẳng cửa với hai khách, với nhóm, không có người bấm · Then thứ hiện trước, thứ «Chép tất cả» chép ra và tin Zalo giả nhận trùng từng ký tự: lời nhắn, rồi các căn đánh số theo thứ tự tích; mỗi lần bấm ra đúng một lời gọi gửi tới đúng M; Enter xuống dòng; lời nhắn trống thì tin bắt đầu ở căn số 1; nút ghi rõ số căn và tên khách; gửi xong hay đổi khách thì lời nhắn về câu có sẵn, lời viết cho M không theo sang M2; đã sửa lời mà số căn đổi thì ngăn nhắc xem lại lời; ba lần gọi thẳng bị từ chối với 0 lời gọi. Không màn nào có nút gửi cho nhiều khách.
- **AC-3 — Không gửi thứ đã khác thứ vừa xem.** (cross-layer) Given K đã xem tin có căn 1, 2, 3 · When trước lúc bấm, và sau lúc bấm mà dịch vụ chưa nhận, một trong ba căn: đổi giá chào; đổi bất kỳ phần nào trong chín phần; phần lấy từ danh mục đổi trong danh mục; thôi đang chào; thiếu điều kiện; đổi một trường nội bộ mà khách không thấy, hay đổi người giữ; căn bị xoá khỏi sàn trước lúc bấm; giá đổi đúng lúc máy chủ đang ghi tin; K bấm «Gửi lại» tin ấy ở Hộp thư · Then trước lúc bấm, chữ khách thấy có đổi: 0 lời gọi, ngăn nói căn nào đổi, đưa chữ mới, giữ khách và lời nhắn, bấm lần nữa thì đi; căn không gửi được nữa thì rời tin kèm lý do; sau lúc bấm: cả tin «Chưa đi», người trong sàn thấy đúng căn nào (dịch vụ Zalo không biết), 0 lời gọi, không gửi bớt phần còn lại; trường nội bộ và người giữ đổi thì vẫn đi; danh mục đổi thì trước lúc bấm như mọi phần khác, trong lúc chờ tin vẫn đi với chữ người gửi đã xem (chủ kho, 26/12); riêng số tầng, giá, diện tích sửa mà chữ khách thấy vẫn như cũ thì trước lúc bấm tin đi, trong lúc chờ tin dừng; lệnh xoá căn trong lúc chờ bị từ chối (AC-8); chữ của tin và dấu của căn luôn từ cùng một lần đọc; «Gửi lại» khi căn đã đổi thì không gửi, có «Soạn lại» mở ngăn với đúng khách và các căn ấy. Tin đã đi giữ nguyên văn khi căn đổi về sau.
- **AC-4 — Chọn đúng khách, và chỉ khách nhắn được.** (cross-layer) Given M, N, Q và một người K phụ trách đang là chủ nhà · When K gõ tên, gõ ba số cuối ở ô «Gửi cho ai»; chọn N; tìm trên Zalo ra từng kết cục của ZL-8a; bấm «Kết bạn»; khách bị khoá gửi sau khi gộp; M đổi sang K2 lúc ngăn đang mở, ngay sau khi bấm · Then danh sách có đúng M và N, không có Q hay người đang là chủ nhà, không nói vì sao; mỗi kết cục hiện đúng câu và đúng nút của ZL-8a ngay trong ngăn, tính vào cùng phần lượt; chưa nhắn được thì chỗ nút «Gửi» là câu nói lý do kèm lối «Chép hoặc chia sẻ», không nút mờ; kết bạn hay tìm xong thì các căn đã tích và lời nhắn còn nguyên; khách đổi tay thì 0 lời gọi, theo AC-7 của ZL-8a. T thấy mọi khách mua của sàn.
- **AC-5 — Lưu khách mới ngay trong ngăn.** (cross-layer) Given một người chưa có trong Liên hệ · When K bấm «Lưu khách mới», nhập tên, số, chọn Người mua hay Người thuê; bấm đúp; bỏ trống từng ô; nhập số sai; nhập số của M, của Q, của một chủ nhà; đóng khối giữa chừng · Then có đúng một liên hệ mới, K phụ trách, và người ấy được chọn sẵn ở «Gửi cho ai» với «Tìm trên Zalo»; các căn đã tích còn nguyên; lỗi nhập ra đúng câu của màn Liên hệ; số của M thì có nút chọn M; số của Q hay của chủ nhà ra cùng một câu của màn Liên hệ hôm nay, không thêm điều gì, không tạo gì. Lưu khách không tự tìm, không tự gửi gì.
- **AC-6 — Quá trần, căn không gửi được, và ba kết cục.** (cross-layer) Given K tích căn 1 đến 5; tích 10 và 11 căn gửi được; tin dài 2.000 và 2.001 ký tự · When mở ngăn, gửi; Zalo giả nhận, từ chối, im; dịch vụ chết giữa chừng; K đóng ngăn hay mất mạng ngay sau khi bấm; một căn đổi giá ngay sau lần bấm ấy; sàn chưa nối hay đã ngắt, mất kết nối, hết phiên · Then căn 4 và 5 ở câu «… không gửi được» với lý do, vắng khỏi tin; 10 căn và 2.000 ký tự gửi được, 11 căn hay 2.001 ký tự thì nói bớt mấy căn, hay rút lời nhắn, và 0 lời gọi, cả khi gọi thẳng cửa; mỗi tin ra đúng một kết cục «Đã chuyển», «Chưa đi» kèm lý do, hay «Chưa rõ», không bao giờ tự gửi lại; đóng ngăn không dừng tin; bấm lại sau khi mất mạng thì thấy kết cục của lần bấm trước, vẫn một tin, kể cả khi căn vừa đổi giá hay đã đóng rồi mở lại ngăn; mã lần bấm gắn với đúng bộ khách, căn, lời nhắn và chỉ được giữ khi màn chưa biết kết cục: đã thấy kết cục thì lần bấm kế là tin mới dù bộ ấy y nguyên, quay lại đúng bộ còn chưa rõ kết cục thì vẫn là lần bấm cũ; mã cũ đi với khách khác thì bị từ chối, không bao giờ báo «Đã chuyển» cho người chưa nhận; sàn chưa nối hay đã ngắt thì ngăn y như hàng 16a; hai tình trạng kia mở sẵn lối «Chép hoặc chia sẻ» và lối Zalo nói đúng lý do. Lối chép và chia sẻ cho cùng kết quả như trước hàng này, vẫn không ghi gì.
- **AC-7 — Đã gửi là các lần gửi thật.** (cross-layer) Given K gửi M ba căn, gửi M2 một căn bị Zalo từ chối; K2 gửi Q; M trả lời hai lần, một câu viết trước lúc gửi mà tới muộn; sàn có link cũ của hàng 16 · When K, T mở Đã gửi, lọc, sắp xếp, mở một dòng; giá căn đổi sau khi gửi; T đổi người phụ trách M sang K2; M thành chủ nhà; T xoá dữ liệu cá nhân của M · Then K thấy đúng hai dòng, T thấy cả ba, mới nhất trước; mỗi dòng có khách, kết quả, giờ khách viết câu trả lời đầu tiên, lúc gửi, số căn, người gửi; mở dòng thấy nguyên văn tin đã đi, mã từng căn theo đúng số thứ tự để biết khách nói «căn 2» là căn nào, và «Mở cuộc trò chuyện»; mã căn chỉ người trong sàn thấy; giá đổi không đổi tin cũ; dòng đi theo đúng luật ai đọc được tin ấy của ZL-8a: sang K2 thì K2 thấy, K không; xoá dữ liệu cá nhân thì dòng mất cùng cuộc trò chuyện; giờ trả lời chỉ tính câu khách viết sau tin ấy và trước lần gửi kế tiếp, dòng «Chưa đi» để trống; link cũ không còn hiện (Hỏi-4); lần chép không ghi. Trình đơn có lại «Đã gửi» cho Đầu khách và Trưởng nhóm.
- **AC-8 — Quyền, và sàn này không chạm sàn khác (SP-1).** (cross-layer) Given bốn vai, người có hai vai, một Đầu khách của sàn khác · When từng người gửi, đọc Đã gửi, qua màn, qua cửa và thẳng ở cơ sở dữ liệu dưới vai API; gửi căn của sàn khác, cho khách của sàn khác; D hay T xoá một căn đã gửi · Then khớp bảng Vai × Màn ở cả ba lớp; Đầu chủ mở ngăn thấy đúng như trước, không có lối Zalo; căn hay khách của sàn khác trả lời như không tồn tại; dịch vụ Zalo chỉ hỏi được câu «các căn của tin này còn như lúc bấm không», không đọc được bảng căn, và câu trả lời chỉ là có hay không kèm lý do; căn có trong một tin đang gửi, đã chuyển hay chưa rõ thì không xoá được, với câu «căn đã gửi cho khách qua Zalo của sàn. Hỏi Trưởng nhóm để biết lần gửi nào.»; tin chưa đi thì không giữ căn lại.
- **AC-9 — Bốn khổ, trạng thái, sáng tối, mô hình.** Given ngăn và Đã gửi trên dữ liệu mẫu · When mở ở 360, 414, 1024, 1440, sáng và tối · Then mỗi trạng thái của bảng ở `design.md` hiện đúng câu viết trước; không cuộn ngang, không vi phạm axe; chọn khách, lưu khách, tìm, kết bạn, bỏ căn, sửa lời nhắn, gửi làm trọn bằng bàn phím; ở điện thoại nút cao ít nhất 44 px và «Gửi» luôn trong tầm nhìn; dáng giống ảnh đã duyệt. Quan hệ, thao tác, vòng đời, nhãn, sổ màn, trang quyết định khai đủ; `make ontology` xanh.
- **AC-10 — Zalo thật.** (cross-layer) Given số Zalo thử của sàn và một số thứ hai đóng vai khách, đã là bạn · When chủ kho gửi ba căn, rồi mười căn, từ ngăn; số thứ hai trả lời · Then điện thoại nhận đúng một tin mỗi lần bấm, đủ số căn, đúng chữ, đúng chỗ xuống dòng, không thấy mã căn hay tên người bấm; câu trả lời làm Đã gửi có giờ trả lời. Nhật ký thử ghi mỗi bước: tên, giờ, đạt hay không, số tin điện thoại nhận được, commit; không có số điện thoại, tên hay nội dung tin.

## Coverage

Quét bằng morphological-scan (entity-feature cho một lần gửi, test-matrix cho người nhận và kết cục).

- Trục trường của căn: gửi được | nội bộ của căn | của danh mục | của chủ nhà, giá đáy | thiếu | trường mới thêm → AC-1 ×6.
- Trục nội dung tin: lời nhắn sẵn | sửa | trống | một căn | nhiều căn | thứ tự | bỏ căn → AC-2 ×7.
- Trục căn đổi: từng phần khách thấy | phần từ danh mục | thôi chào | thiếu điều kiện | bị xoá | phần khách không thấy | người giữ × trước bấm | sau bấm | gửi lại → AC-3.
- Trục người nhận: khách của mình nhắn được | chưa tìm | chưa là bạn | đã mời | không có Zalo | bị khoá | của người khác | đang là chủ nhà | chưa có trong Liên hệ | đổi tay lúc đang gửi → AC-4 ×9 | AC-5.
- Trục số nhập khi lưu khách: mới | của khách mình | của khách người khác | của chủ nhà | sai | trống → AC-5 ×6.
- Trục độ lớn: 1 | 10 | 11 căn, 2.000 | 2.001 ký tự → AC-6 ×5. Kết cục: chuyển | từ chối | im | chết → AC-6 ×4. Kết nối: chưa nối hay đã ngắt | mất | hết phiên → AC-6 ×3.
- Trục đời của một lần gửi ở Đã gửi: vừa gửi | khách trả lời | giá đổi | đổi người phụ trách | thành chủ nhà | xoá dữ liệu | link cũ | lần chép → AC-7 ×8.
- Trục vai × lớp: bốn vai, hai vai, sàn khác × màn, cửa, cơ sở dữ liệu → AC-8.
- Trục khổ × trạng thái × sáng tối, hai màn → AC-9. Trục Zalo: giả | thật → AC-1–AC-8 | AC-10. [CE chưa kiểm chứng: Zalo giữ chỗ xuống dòng và nhận trọn 2.000 ký tự; AC-10 đối chứng]

## Đường đo

- Tin chỉ mang phần gửi được: AC-1. Thấy trước đúng thứ người nhận sẽ thấy: AC-2, AC-3. Mỗi khách một lần bấm, không gửi nhóm: AC-2.
- Người chưa là bạn thì sang kết bạn: AC-4. Quá ngưỡng thì nói rõ; chưa nối thì chỉ có lối 16a: AC-6.
- Lưu được khách thành liên hệ: AC-5. Lần gửi hiện ở Đã gửi, có dấu tới hay chưa: AC-7.
- Có đáng dùng tiếp không: hai tuần sau khi lên bản chính, đếm số lần gửi, số khách nhận, số lần khách trả lời. Đọc từ chính Đã gửi, không cần tên ai. Đọc trước khi ZL-8b lên bản chính để biết phần chữ một mình có ai dùng.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — chép hay chia sẻ căn như hàng 16a, không có lối Zalo (AC-8) | được — thêm lối gửi qua Zalo của sàn cho khách của mình (AC-2, AC-4) | được — thêm lối gửi qua Zalo của sàn cho mọi khách mua của sàn (AC-4) | được — mở Bảng hàng như hôm nay, không có «Gửi cho khách» (AC-8) |
| sent | chặn — vai này không gửi qua Zalo của sàn (AC-8) | được — lần gửi cho khách của mình (AC-7) | được — lần gửi của cả sàn (AC-7) | chặn — như hôm nay (AC-8) |

Hộp thư chưa có trong sổ màn của nhánh chính. Khi ZL-2 vào, máy thêm `inbox`: dưới một tin có căn, người mở được Bảng hàng thấy mã từng căn theo số thứ tự (AC-7); không vai nào thêm quyền ở đó.

## Out of scope

- OOS-1 — Kèm ảnh vào tin gửi qua Zalo của sàn: ZL-8b. Tới lúc ấy, muốn gửi ảnh thì dùng «Chép hoặc chia sẻ».
- OOS-2 — Gửi cho nhiều khách một lần, gửi nhóm, hẹn giờ (SP-3).
- OOS-3 — Kèm căn từ trong Hộp thư khi đang nói chuyện với khách: chọn căn ở Bảng hàng, nơi có đủ kho để lọc.
- OOS-4 — Dò chữ người gõ tay: người tự gõ mã căn hay số điện thoại vào lời nhắn, hay gõ số nhà vào ô Toà, ô Dự án của căn, thì chữ ấy vẫn ra, như giới hạn đã nhận ở hàng DT-10.
- OOS-5 — Ghi lại lần chép và lần chia sẻ bằng Zalo riêng: máy không biết người có gửi thật hay không.
- OOS-6 — Nhắc «căn này đã gửi khách ấy rồi», báo khách khi căn đổi giá hay đã bán, thống kê căn được gửi nhiều.

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Hạng T3: dữ liệu ra ngoài sàn, dữ liệu cá nhân của khách, có migration.
- Số giám sát giữ cho ZL-8 và ZL-8b (25/12): migration 086 và 087, trang quyết định từ 0108; 088 là của hàng nhật ký gắn cuộc trò chuyện. ZL-8a giữ 082–084 và 0105; ZL-6 giữ 085 và 0107.
- Luật sản phẩm: SP-1 — dịch vụ Zalo được hỏi thêm một câu có hay không về các căn của tin (Hỏi-5). SP-3 — một lần bấm ra đúng một tin tới đúng một người, theo câu mới của SP-3 mà chủ kho duyệt ngày 24/12 (PR 428, đã gộp vào nhánh chính ngày 25/12). SP-4 — tin dựng từ luật che ở máy chủ, không lọc ở giao diện.
- «Dấu hiệu» của SP-4 bắt `modules/contacts` trong `src/modules/sharing/ui/**`. Ô chọn khách và khối lưu khách nằm ở mô-đun liên hệ và Hộp thư, ghép vào ngăn ở tầng màn, nên dấu hiệu báo là có chỗ sai.
- Hạn chế đã biết: bấm «Kết bạn» rồi khách đồng ý vào hôm sau thì phải tích lại căn; hàng này không giữ bản nháp qua lần tải trang.
- Hạn chế đã biết: khách của mình đang đứng tên một căn thì không có trong danh sách chọn, và lần gửi cũ cho người ấy tạm vắng khỏi Đã gửi của Đầu khách, theo Hỏi-6 của ZL-8a. Trưởng nhóm vẫn gửi và thấy được; tin ấy chưa rõ thuộc phần mua hay bán, Trưởng nhóm gắn «Về việc mua» thì Đầu khách mới thấy lại, gắn về việc bán thì Đầu chủ đọc được.
- Hạn chế đã biết: đóng thẻ trình duyệt hay sang máy khác khi chưa thấy kết cục thì mất mã lần bấm; chọn lại rồi gửi có thể thành tin thứ hai. Nhìn Đã gửi trước khi gửi lại. Còn mở thẻ ấy thì trong 30 phút sau lần bấm cuối, gửi lại đúng căn, đúng chữ vẫn là một tin.
- Hạn chế đã biết, chủ kho nhận ngày 26/12 (câu 2, «A»): danh mục dự án đổi trong lúc tin chờ gửi, nhiều nhất khoảng một phút, thì khách nhận chữ cũ của phần lấy từ danh mục.
- **Hạn chế đã biết, chủ kho nhận ngày 27/12 («b»; trái một phần câu AC-3 «đổi bất kỳ phần nào trong chín phần»):** tin đang chờ gửi, nhiều nhất khoảng một phút, mà có người đổi tin chào sang căn khác hay đổi dự án của căn, thì tin vẫn đi với chữ người gửi đã xem. Đổi được ở ba chỗ: «Gắn sang căn khác» ở hồ sơ căn (Đầu chủ, Đầu khách, Trưởng nhóm); ô dự án của căn chờ khớp (Đầu chủ, Trưởng nhóm); «Gán dự án» ở trang lớp dữ liệu riêng của sàn (hai vai ấy và Quản trị sàn). Muốn chặn thì phải cho vai danh tính đọc thêm cột mã căn và dự án của ba bảng. Trước lúc bấm thì vẫn được so và chặn như mọi phần khác.
- **Hạn chế đã biết, đi cùng lựa chọn «b» ấy:** Đã gửi giữ đúng chữ khách đã nhận, nhưng mã căn cạnh tin đọc theo lúc xem, không theo lúc gửi. Tin chào đã gắn sang căn khác thì mã mới đứng dưới chữ của căn cũ, và màn không báo gì. Cách chữa làm sau 31/12, theo cùng lựa chọn: lưu mã căn cùng thẻ lúc gửi (một cột mới, ghi khi gửi, đọc ở Đã gửi và Hộp thư), ước 1–2 giờ viết và đo.
- Hạn chế đã biết: mở ngăn gửi thì nhật ký máy chủ có một dòng địa chỉ mang mã ngẫu nhiên của tin chào, do lối chép (hàng 16) hỏi ảnh của căn ấy. Dòng ấy không có tên, số điện thoại, mã căn, giá hay chữ của tin. Bài đo của AC-1 bỏ qua đúng dạng dòng ấy của đúng tin chào ấy; mã ở chỗ khác, hay thêm một chữ trên chính dòng ấy, thì bài đỏ.
- Hạn chế đã biết: Hướng của căn lấy từ danh mục chung là chữ như danh mục ghi; cột ấy không có danh sách đóng như Hướng người dùng chọn cho căn. Danh mục ghi chữ lạ ở đó thì tin cũng mang chữ ấy, như tin chép tay hôm nay (luật có từ hàng 16a).
- Hạn chế đã biết: từ lúc dịch vụ nhận tin tới lúc gọi Zalo còn tối đa 20 giây (ZL-2), căn đổi đúng lúc ấy thì tin vẫn đi.
- Hạn chế đã biết: ba luật có nhiều lớp chặn, gồm tin có căn không đi như chữ thường, độ dài tin, và căn của sàn khác. Mất một lớp thì lớp còn lại vẫn chặn và khách không nhận sai gì, nhưng phần lớn trường hợp không bài nào báo là đã mất một lớp. Kết quả bỏ từng lớp ở sổ quyết định, dòng -64.
- Hạn chế đã biết, màn thấp: tìm khách không ra ai thì ô gợi ý che nút «Lưu khách mới» khi điện thoại đang mở bàn phím. Đo bằng cửa sổ 390×430 trên trình duyệt máy tính, chưa trên điện thoại thật.
- **Vào nhánh chính sau hai hàng khác (giám sát chốt 26/12):** nhánh này mang sẵn mã và hồ sơ của `don-mot-khoi-mot-kieu` (PR 438) và `canh-mot-khoi-mot-kieu` (PR 452), vì ZL-5 đứng trên hai hàng ấy. Cả hai vào nhánh chính trước ZL-8a. Không tách. ZL-8 vào sau ZL-8a.
- **Đã nối lối gửi trong ngăn (chiều 26/12):** ngăn «Gửi cho khách» trên Bảng hàng có lối gửi bằng Zalo của sàn, nối ở tầng màn sau khi có phần ngăn của `don-mot-khoi-mot-kieu`. AC-2 tới AC-6 có bài trình duyệt ngay trong ngăn: mỗi trạng thái của ngăn một cảnh (`DRAWER_STATES` ở `tests/e2e/gui-can-zalo-ngan.ts`), và bốn bài đi hết đường với Postgres và Zalo giả (`tests/e2e-db/gui-can-zalo-*.spec.ts`), có ca bấm đúp «Gửi N căn».
- **Đã bỏ một ca kiểm khi ghép lên ZL-4:** «the second half of a double press on something else sends no message again» ở `src/modules/messaging/ui/inbox/entry.test.tsx`. Ca ấy dựa vào số đếm bấm của chuột (`detail`); luật khoá bấm đúp của ZL-4 không dùng số ấy mà tính từ lúc nút hiện ra. Canh thay: nhóm «the second press of a double press» ở `inbox-screen.test.tsx` cùng thư mục, và hai ca ở `tests/gui-can-zalo-loi-gui.test.tsx` («the page was busy and hears of the second press late…», «beside a question that stood over the button…»). Bỏ dấu khoá ở nút thì ca thay đã đỏ.
- **Hạn chế đã biết: bảng cũ của màn Đã gửi còn trong mã, không màn nào vẽ** (`src/modules/sharing/ui/sent-grid.tsx`). Bảng mới là `src/modules/messaging/ui/sent/sent-units.tsx`. Tám hồ sơ đã ký còn trỏ vào tệp cũ, nên xoá nó sau 31/12, cùng lượt ghim lại tám hồ sơ ấy. `tests/luoi-mot-kieu.test.tsx` giữ cho không tệp nào trong `src/` nhập lại nó.
- **Để sau 31/12, không đổi gì ở sản phẩm:** ô «thêm» trong bảng vòng đời của `ontology/entities/ConversationCard.yaml` mới ghi việc `attachUnitCard`, chưa ghi `sendListings`; trần 2.000 ký tự còn khai ở hai chỗ trong mã.
- **Đụng bài đã ký của hàng DT-10.** Hợp đồng hàng ấy giao: «Hàng ZL-8 dựng đường ấy và phải thêm lớp đo của nó.» Hàng này thêm lớp Zalo vào `tests/do-dau-ra-trang-khach.test.ts`, và khi mở cửa mới của `sharing` cho máy chủ gọi `copyAllText` thì thêm đúng tên cửa ấy vào danh sách canh của `tests/them-can-canh-trang-khach.test.ts` kèm phép đo. Chỉ thêm, không nới và không bỏ ca nào.
- **Ai dựng: dãy L trên Mac Studio** (chủ kho chia lại ngày 25/12), sau khi có đủ ZL-8a và ZL-7. Đường nền hạ tầng chưa chạy ở phiên soạn; chạy trước khi viết mã.
- Bài cũ đổi theo AC-7: bài thanh dưới ở điện thoại (`tests/e2e-db/ap-0312.spec.ts`) nay chờ Đầu khách và Trưởng nhóm có «Đã gửi».
- Hạn chế đã biết, từ khoá chống bấm đúp của ZL-4: bấm nút gửi trong khoảng 0,6 giây sau khi nút hay nội dung phải đọc vừa hiện ra thì lần bấm ấy không tính và màn không báo gì; bấm lại là đi. Khoá này để một cú bấm đúp không thành một tin người bấm chưa kịp đọc.
- Hạn chế đã biết, chạm lại ngay sau khi chọn khách: đã đo 96 lần ở ba cỡ màn điện thoại, không lần nào trúng nút «Gửi … căn». Chưa đo khi bàn phím ảo của điện thoại thật đang mở.
- Known limits — chọn ở Cổng Bằng chứng 2027-01-01:
  - Ngoài-1: mất mạng hai lần liền với cùng một khách, đổi lời nhắn ở giữa, thì câu nhắc về tin đầu biến mất; tin đầu đã tới thì khách nhận trùng căn. ZL-10 chữa trước khi nối Zalo thật (Câu 1, lối a).
  - Hạn chế 1: tải lại trang, đóng thẻ trình duyệt hay sang máy khác khi chưa rõ kết quả thì các câu nhắc mất, nút «Gửi» vẫn có; khách có thể nhận trùng căn. ZL-10 chữa cùng lượt, nhắc tin gửi trong 24 giờ gần nhất.
  - Ngoài-2: mười hai ca đo câu nhắc ấy chưa kiểm rằng tin sau đã có kết cục; chữa cùng lỗi trên.
  - Ngoài-11: tin «Chưa đi» đã «Gửi lại» được ở Hộp thư thì ngăn ở Bảng hàng không nói tin ấy đã đi.
  - Mở lại ngăn với đúng các căn vừa gửi: có nút «Gửi» dưới câu «Đã chuyển» hay «Chưa rõ»; bấm là tin mới.
  - Ngoài-12: rời Bảng hàng lúc tin còn đang đi rồi quay lại chọn một phần các căn ấy thì ngăn chưa nhắc tin trước.
  - Tin mất câu trả lời mà người gửi đã thấy ở «Đã gửi» hay Hộp thư: mở lại ngăn thì chỉ còn nút «Gửi».
  - Tin trước báo xong đúng lúc ngăn đang mở: sau 0,6 giây nút «Gửi» bấm được là một tin mới.
  - Ngoài-6: bấm gửi lại bằng bàn phím mà ra đúng kết cục cũ thì mất chỗ con trỏ.
  - Màn 360x640 có hai câu báo thì ô «Lời nhắn» phải cuộn mới thấy; dòng gợi ý khách cao hơn nên mỗi lượt nhìn thấy ít khách hơn.
  - «Đã chuyển n căn» đếm mọi căn của các tin có căn đang chọn, không nêu mã; câu «Chưa rõ» có thể còn thừa sau khi rời trang rồi bấm lại đúng tin ấy; đóng ngăn sau «Chưa rõ» thì màn vẫn hỏi có bỏ lời không.
  - Ngoài-10 và Ngoài-17: mốc 30 phút và trần 2.000 ký tự, mỗi số khai ở hai chỗ trong mã.
  - Ngoài-13, Ngoài-14, Ngoài-19, Ngoài-20, Ngoài-21: năm phép đo lỏng hơn tên của nó, kê ở `review-findings.md`; Ngoài-8 cùng loại, chấp nhận và không sửa.
  - Hai phép phá của hồ sơ `the-can-va-anh-chu-gui` lệch mã từ hàng này; bằng chứng thay ở E2 và E3.
  - Các hạn chế còn lại trong 25 điều trên thẻ đã ghi từng dòng ở phần trên của mục này; riêng tin chưa kèm ảnh nằm ở Out of scope (OOS-1).

### Điều đã ký ở hồ sơ khác mà hàng này thay

Không sửa chữ trong các hồ sơ dưới đây. Các bài dùng chung (`tests/sent-page.test.tsx`, `tests/sent.test.tsx`, `tests/don-mot-kieu/sent.test.tsx`, `tests/e2e/screens/sent.spec.ts`, `tests/e2e/luoi-mot-kieu.spec.ts`, `tests/e2e/gui-link.spec.ts`, `tests/e2e-db/gui-link.spec.ts`) đã đổi theo màn mới, nên phần «phải đạt» của các hồ sơ ấy không còn khớp từng chữ với bài. «Căn cứ» là chỗ chủ kho đã duyệt thay đổi ấy trong phạm vi của hàng này.

**Hai dòng phải nổi trên thẻ ký:** Đầu chủ không còn mở được «Đã gửi» (đổi quyền), và bề rộng cột của «Đã gửi» (chưa có căn cứ, chủ kho quyết ở thẻ).

| Hồ sơ, tiêu chí | Đã ký | Nay | Đo ở đây | Căn cứ |
| --- | --- | --- | --- | --- |
| **`gui-link` AC-4 — đổi quyền** (cũng ghi ở `kiem-vai-theo-man`, `ap-quyet-dinh-thiet-ke-0312`) | Đầu chủ mở được Đã gửi, thấy lần gửi của chính mình | Đầu chủ không còn mở được: trình đơn không có mục ấy, mở thẳng địa chỉ thì «Không đủ quyền», cửa đọc trả 403 | AC-8: `tests/e2e-db/gui-can-zalo-quyen.spec.ts`; màn: `tests/sent-page.test.tsx` | AC-8; bảng Vai × Màn, dòng `sent` |
| `gui-link` AC-8 | Đã gửi đọc các link; chưa có thì «Bạn chưa gửi link nào cho khách» với nút «Gửi căn» | Đọc các tin gửi khách; chưa có thì «Chưa gửi căn nào qua Zalo của sàn. Lần chép không ghi ở đây.» với «Mở Bảng hàng» | AC-7, AC-9 | AC-7, Hỏi-4; ST-sent-empty ở `design.md` |
| `da-gui-tren-luoi` AC-2 | Vùng «Link đã gửi»; Người nhận, Lượt mở, Quan tâm, Mở gần nhất, Gửi lúc, Số căn | Vùng «Đã gửi»; Khách, Kết quả, Khách trả lời, Gửi lúc, Số căn, Người gửi | AC-7, AC-9 | AC-7, Hỏi-4; ST-sent-ready ở `design.md` |
| `da-gui-tren-luoi` AC-5, AC-10 | Mở một link: sáu trường và «Căn trong link» | Mở một lần gửi: nguyên văn tin, mã từng căn theo số thứ tự, «Mở cuộc trò chuyện». Hồ sơ dài nhất đo 10 căn, trần của một tin; trước là 30 | AC-7, AC-9 | AC-7 |
| `chep-cho-khach` AC-8 | Trình đơn không có «Đã gửi»; địa chỉ cũ vẫn mở | Có lại trong trình đơn cho Đầu khách và Trưởng nhóm; địa chỉ `/sent` đóng với Đầu chủ | AC-7, AC-8 | AC-7, câu cuối; AC-8; bảng Vai × Màn |
| `don-mot-khoi-mot-kieu` AC-4, phần màn trống | «Bạn chưa gửi link nào cho khách.» và «Chọn căn rồi bấm «Gửi cho khách» ở Bảng hàng.»; ba vai gửi được có một liên kết, vai kia có 0 | Câu của ZL-8 với «Mở Bảng hàng», vẫn một liên kết và 0 nút; Quản trị sàn không tới được màn trống | AC-7, AC-9; bốn vai: `tests/don-mot-kieu/sent.test.tsx`, `tests/sent-page.test.tsx` | AC-7, AC-8; ST-sent-empty |
| `don-mot-khoi-mot-kieu` AC-4, phần hồ sơ một link | Sáu dòng của một link | Không màn nào còn vẽ hồ sơ ấy; bài cũ vẫn chạy trên phần mã còn lại ở `sharing` | AC-7 (hồ sơ một lần gửi) | AC-7 |
| `don-mot-khoi-mot-kieu` E12, chỉ bước chạy | «mở một link ở Đã gửi; mở Đã gửi khi chưa có link» | «mở một lần gửi ở Đã gửi; mở Đã gửi khi chưa gửi căn nào»; kỳ vọng giữ nguyên | E9U | AC-7 |
| `luoi-mot-kieu-dong-cong-cu` AC-6, chỉ bước chạy | Vai không gửi được (Quản trị sàn) mở lưới «Đã gửi» trên sàn mẫu: không có nút «Gửi căn» ở đầu màn lẫn khi toàn màn hình | Sàn mẫu nay từ chối vai ấy như sàn thật vốn đã từ chối: trang báo «Không đủ quyền», không có nút; kỳ vọng giữ nguyên. ZL-8 không lấy đi quyền nào của Quản trị sàn. Các vòng đo khác của bài này mở «Đã gửi» bằng Đầu khách, vì Đầu chủ cũng không còn vào được | `tests/e2e/luoi-mot-kieu.spec.ts` | AC-8; bảng Vai × Màn, dòng `sent` |
| **`bang-hang-keo-gian-cot` AC-7, phần đo «Đã gửi»** | Bề rộng cột của «Đã gửi» bằng số đo trên `main` lúc ấy | Bộ cột đã khác nên không so được với số cũ. Số mới (px) theo thứ tự #, Khách, Kết quả, Khách trả lời, Gửi lúc, Số căn, Người gửi: 360 và 414: 44, 205, 107, 160, 160, 98, 160 · 1024: 44,7, 138, 108,6, 162,4, 162,4, 99,5, 162,5 · 1440: 51,8, 446,2, 124, 186, 186, 113,8, 186,1. Lệch quá 1 px là đỏ. Các lưới khác vẫn so như cũ | AC-9: `tests/e2e/gui-can-zalo-bon-kho.spec.ts`, bài «the six columns of the list keep their widths» | Bộ cột: ST-sent-ready. **Bề rộng: CHƯA có căn cứ trong phạm vi đã duyệt, chủ kho quyết ở thẻ ký** |

Vẫn giữ nguyên: `da-gui-tren-luoi` AC-4 (`?state=` mở từng trạng thái ở bản phát triển, bản chạy thật thì không). Mã của hàng này từng làm hỏng điều ấy; đã chữa ngày 27/12, trước vòng chấm.

### Giả định về hàng chưa có mã

| Giả định | Nếu đổi thì làm lại |
| --- | --- |
| ZL-8a dựng đúng phạm vi chủ kho duyệt 21:28 ngày 24/12: khi nào nhắn được, ai đọc được, khối tìm và kết bạn dùng lại được ngoài Hộp thư | Khối ấy gắn chặt vào Hộp thư thì hàng này phải tách nó ra trước |
| ZL-7 (PR 434, phạm vi chủ kho duyệt ngày 24/12, chưa có mã) có hàm tính và so dấu của căn ở cơ sở dữ liệu, và cửa luật che dùng chung | ZL-7 lùi thì hàng này tự dựng phần so dấu: AC-3 nặng thêm, thứ tự hai hàng đổi |
| ZL-7 lưu căn của tin thành dòng con (tin, thứ tự, căn, dấu của căn), mỗi tin đúng một căn nhờ ràng buộc; MacBook nhận lúc 22:14 ngày 24/12 | Hàng này nới ràng buộc cho nhiều căn. Không có bảng con thì phải thêm bảng và chuyển dữ liệu |
| Cửa của ZL-7 chỉ nhận căn của chính chủ nhà ấy mà người bấm đang giữ, và xét lại sau lúc bấm | Đầu khách không giữ căn nào: hàng này thêm nhánh riêng cho tin gửi khách, theo quyền gửi khách của hàng 16a |
| Dấu của ZL-7 tính các cột của căn; E3 của ZL-7 chưa nói tới danh mục | Hàng này cần dấu tính cả năm phần lấy từ danh mục; thiếu thì thêm vào hàm |
| «Gửi lại» của ZL-7 mời «kèm lại căn» ở Hộp thư | Tin gửi khách thì là «Soạn lại», mở ngăn ở Bảng hàng |
| `messaging` được dựa vào `sharing` (ZL-7 khai) | Không thì phải khai ở đây; chiều ngược lại thành vòng |
| Dấu của căn ở ZL-7 tính cả người giữ căn và chủ nhà | Với tin cho khách thì hai thứ ấy không tính (AC-3); hàm phải nhận biết tin gửi cho phía nào |
| ZL-2 giới hạn một tin 2.000 ký tự | Đổi số ấy thì đổi trần ở AC-6 |

### Nếu chọn khác khuyến nghị

| Câu | Chọn | Hợp đồng đổi gì |
| --- | --- | --- |
| Hỏi-1 | mỗi căn một tin, mỗi tin một lần bấm | AC-2, AC-6 viết lại: ngăn có nút «Gửi» ở từng căn; Đã gửi gom các tin của một lượt |
| Hỏi-2 | số căn khác 10 | đổi một số ở AC-6; từ khoảng 12 căn trở lên có thể chạm trần 2.000 ký tự |
| Hỏi-3 | mở sẵn «Chép hoặc chia sẻ» tới khi có ảnh | AC-6 đổi một vế; ZL-8b đổi lại |
| Hỏi-4 | giữ link cũ ở Đã gửi | AC-7 thêm loại dòng «Link cũ», chỉ đọc |
| Hỏi-5 | không cho hỏi thêm | AC-3 bỏ phần sau lúc bấm: giá đổi trong lúc tin chờ, nhiều nhất khoảng một phút, thì khách nhận giá cũ |
