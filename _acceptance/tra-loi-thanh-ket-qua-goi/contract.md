---
schema_version: 1
feature: Đầu chủ bấm một lần để ghi câu trả lời của chủ nhà thành kết quả cuộc gọi mà máy gợi ý
slug: tra-loi-thanh-ket-qua-goi
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, db]
screens: [today, company-zalo, inbox]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-25
design_doc: _acceptance/tra-loi-thanh-ket-qua-goi/design.md
---

# Acceptance Contract: tra-loi-thanh-ket-qua-goi

## Context

Hàng ZL-6 của lộ trình (đợt `zalo-1`, mã Z2): đề xuất của máy, chủ kho cho làm ở «Build cả 30» ngày 22/12, chưa chốt riêng nội dung. Đứng trên Hộp thư (ZL-2), ngăn nhắn của Hôm nay (ZL-5) và phần ghi cuộc gọi đã có. Luật sản phẩm chạm: SP-1, SP-3, SP-4.

Source input: `docs/plan/lo-trinh.json`, hàng ZL-6.

Trong các tiêu chí: D và E là hai Đầu chủ, T là Trưởng nhóm, Q là Quản trị sàn của sàn S. A là chủ nhà của căn 1, căn 2 do D giữ và căn 3 do E giữ; B là chủ nhà chỉ có căn 4, D giữ. «Máy giả» là bản thay cho Claude trong bài kiểm, trả đúng thứ bài kiểm định trước và ghi lại mọi lời gọi. F là Đầu chủ khác, được giao cuộc của A ở AC-8. Mọi tên, số, mã căn là dữ liệu mẫu.

## Criteria

- **AC-1 — Gợi ý đúng, dưới đúng tin, ở hai nơi.** (cross-layer) Given S đã bật, sàn đã hỏi B về căn 4 · When B trả lời lần lượt từng kết quả của bảng trong thiết kế, ở từng trạng thái Đang chào, Đang giao dịch, Tạm ngừng, và D mở cuộc ở Hộp thư, rồi ở ngăn nhắn của Hôm nay · Then dưới tin cuối của loạt có một gợi ý nêu đúng căn, đúng kết quả, đúng giá cũ và giá mới; hai nơi cho cùng một gợi ý, và mỗi lần B ngừng nhắn 20 giây chỉ có một lời gọi máy, dù hai nơi cùng mở; sàn đáp «dạ em cảm ơn» rồi B nhắn «ok em» thì gợi ý vẫn còn, B nhắn «để anh nghĩ lại» thì mất; căn cho thuê cũng vậy, với giá theo tháng và chữ của căn thuê; kết quả không hợp trạng thái của căn, căn chưa đủ thông tin, đã bán hay đã gỡ thì không có gợi ý.
- **AC-2 — Những thứ mã phải chặn, dù máy trả gì.** (cross-layer) Given máy giả cố trả một kết quả sai cho từng ca · When tin không có giá ấy; giá bị trích cụt («4 tỷ» từ «4 tỷ 1», từ «4 tỉ mốt»); tin có hai giá mới; giá đi cùng «dưới», «ít nhất», «nếu», «hoặc», «khoảng», «trở lên»; máy nói «Giữ giá» khi tin có giá khác giá chào, hay khi sàn hỏi «4 tỷ được không» và chủ nhà đáp «ok em», kể cả khi sàn đã cảm ơn rồi D mới mở cuộc; mã căn lạ; tin quá 3 ngày; sticker, ảnh, ghi âm; căn đổi giá, đổi trạng thái hay có cuộc gọi ghi tay sau giờ của tin, cả khi loạt đã đọc và chưa đọc · Then không có gợi ý nào và không có câu báo nào; D vẫn ghi tay được. Số trần chỉ thành giá khi lệch giá chào không quá 20%: «4.1» ở căn bán là tỷ, «16» ở căn thuê là triệu. Giá đáy viết kiểu khác, câu hỏi lại, hẹn gọi, hai việc, nói rồi nói lại là phần máy phải hiểu, đo ở AC-10.
- **AC-3 — Đúng căn, không chắc thì người chọn.** (cross-layer) Given A có ba căn khác giá, D giữ căn 1 và 2 · When A nói rõ mã căn 1; không nói mã, với từng loại kết quả; nói mã căn 3; nói mã không có trong sàn; B nói không kèm mã; D ghi căn 1 rồi ghi tiếp căn 2, có và không có một câu «ok em» của A ở giữa · Then lần lượt: gợi ý cho căn 1; một nút cho mỗi căn D giữ mà kết quả hợp trạng thái, mỗi nút nói đủ mã, việc và giá của riêng căn ấy («Hạ … 4,2 tỷ còn 4 tỷ», «Tăng … 3,5 tỷ lên 4 tỷ»), căn vừa hỏi đứng đầu, không căn nào tự chọn, có «Bỏ qua»; D không thấy gợi ý, còn E thấy; không ai thấy; gợi ý cho căn 4; ghi căn 1 xong thì nút của căn 2 còn đó và ghi được, mỗi căn một dòng. Không câu trả lời nào của gợi ý tới D có mã căn 3, và tới E có mã căn 1 hay căn 2, cả trước lẫn sau khi người kia ghi.
- **AC-4 — Bấm mới ghi, và ghi như một cuộc gọi.** (cross-layer) Given một gợi ý đang hiện · When D không bấm gì; bấm «Ghi kết quả»; bấm ở kết quả đổi trạng thái và ở giá lệch quá 20%; bấm «Sửa» rồi đổi giá hay đổi kết quả và lưu, kể cả sửa một «Tăng giá» 4,4 thành 4,45 tỷ; bấm «Bỏ qua» · Then không bấm thì sổ không đổi; bấm thì đúng một dòng cuộc gọi, giá và trạng thái đổi như khi ghi tay cùng kết quả, căn tính là vừa xác nhận, dòng việc rời Hôm nay; đổi trạng thái và lệch quá 20% thì mở ngăn chọn sẵn, chưa ghi tới khi bấm «Lưu»; «Sửa» lưu đúng thứ đã sửa, vẫn mang nguồn Zalo và dấu «đã sửa»; bỏ qua thì gợi ý biến mất với riêng D và mở lại không hiện. Ghi chú trống. «Tăng giá» ghi được từ đây, còn cửa ghi cuộc gọi thường từ chối nó. Cả vòng có 0 lời gọi gửi tới Zalo.
- **AC-5 — Không ghi hai lần, không ghi thứ đã khác.** (cross-layer) Given một gợi ý đang hiện · When bấm đúp; hai thẻ trình duyệt cùng bấm; mạng đứt sau khi máy chủ đã ghi rồi bấm «Ghi lại», và cũng ca ấy khi trước đó chủ nhà nhắn thêm hay giá căn đổi; chủ nhà nhắn thêm, giá căn đổi, căn sang người khác, chủ nhà bị gỡ khỏi căn, mỗi việc xảy ra giữa lúc hiện và lúc bấm; đã ghi rồi chủ nhà nhắn «thôi bớt còn 4 tỷ»; câu trả lời của máy hay của lần ghi về sau khi D đã sang cuộc khác hay đóng ngăn · Then mỗi căn nhiều nhất một dòng cho một gợi ý; thứ đã ghi thì «Ghi lại» luôn nói «Đã ghi», không bao giờ nói «Chưa ghi»; «Lưu» một bản sửa khác thứ đã ghi thì nói rõ bản sửa chưa lưu; bốn việc xảy ra giữa chừng thì 0 dòng và đúng câu lý do; tin nhắn sau khi đã ghi thành một gợi ý mới chỉ từ tin ấy; câu trả lời muộn không đổi cuộc, ngăn hay ô viết đang mở.
- **AC-6 — Máy hỏng thì ghi tay như thường.** (cross-layer) Given S đã bật · When máy giả từ chối, lỗi, im quá 10 giây, trả thứ không đọc được; máy chủ chưa có khoá; sàn hết 200 lượt gọi trong ngày, tính cả lần đọc lại; sàn tắt · Then tin hiện ngay như khi không có hàng này, không câu lỗi, không gợi ý; «Ghi cuộc gọi» và gửi tin chạy như thường; hết lượt, chưa có khoá, tắt thì 0 lời gọi máy; lượt thứ 201 không được gọi kể cả khi 20 cuộc mở cùng lúc; hai người mở cùng một loạt cùng lúc thì một lời gọi. Mỗi loạt lỗi được đọc lại nhiều nhất một lần.
- **AC-7 — Chỉ gửi chữ đã che, chỉ khi chủ kho đã cho bật và sàn đã bật.** (cross-layer) Given sàn mới, và các tin có số điện thoại, số tài khoản, số giấy tờ, địa chỉ thư, đường dẫn, tên của A và của D viết hoa, viết thường, và không dấu sau tiếng xưng hô, kèm giá viết đủ số, và chủ nhà tên Năm nhắn «4 tỷ năm» · When máy chủ có khoá mà chưa có dấu «đã đo đạt», hay dấu ấy của bản Claude, câu lệnh hay mã đọc khác; có dấu đo đạt mà chưa có dấu «đã xem hồ sơ», dấu ấy thiếu tên, ngày hay lời chủ kho, hay bị gỡ khi sàn đang bật; bản vừa dựng xong; chưa ai bật; Q bật, tắt; D, T thử bật; D mở cuộc khi đang bật · Then bản vừa dựng xong không có dấu «đã xem hồ sơ» nên không sàn nào bật được, màn nói đúng lý do; thiếu một trong hai dấu thì Q cũng không bật được, sàn đang bật ngừng đọc mà Q vẫn tắt được, và đã tắt thì dấu đúng trở lại cũng có 0 lời gọi; sàn mới là tắt và có 0 lời gọi máy; chỉ Q đổi được, màn có đúng bốn câu của thiết kế (gửi gì đi đâu, che gì và còn sót gì, Claude giữ bao lâu, tắt thì sao), lưu người bật và ngày; lời gọi chỉ có tin của sàn ngay trước loạt và loạt tin của chủ nhà, tối đa 2.000 ký tự, 0 lần thấy các chuỗi cá nhân ấy, hai cách viết giá còn nguyên; tên hay mã nội bộ của sàn, người, căn, giá chào lấy từ sổ không có trong lời gọi; tắt thì gợi ý chưa bấm biến mất.
- **AC-8 — Đúng người, đúng căn, đúng sàn.** (cross-layer) Given gợi ý ở cuộc của A, cuộc đã giao cho F · When T, Q, F không giữ căn nào của A, Đầu khách, Đầu chủ không giữ căn nào của A, Đầu chủ sàn khác mở cuộc hay gọi thẳng cửa đọc và cửa ghi; T kiêm Đầu chủ giữ một căn của A; F giữ một căn của A; D gọi cửa ghi với căn 3, với căn của chủ nhà khác, với gợi ý của sàn khác, ghi nguyên với giá không phải giá đã gợi ý; D ghi căn 1 qua «Sửa» kèm ghi chú, căn 1 có giá đáy; một căn của A chưa ai giữ; người lạ chưa kiểm số nhắn tới; cuộc đang khoá gửi, và khoá giữa lúc hiện và lúc bấm · Then xét theo từng căn: ai giữ căn nào thì thấy và ghi được đúng căn ấy, kể cả T và F; với căn không giữ thì không thấy gợi ý, không làm máy đọc, không ghi được, còn đọc và trả lời thì như trước; bốn lời gọi của D bị từ chối, 0 dòng ghi; F, T, Q thấy «Đã ghi cho» căn 1 chỉ có mã, kết quả, giá chào, người ghi, giờ, và câu trả lời của máy chủ không có ghi chú hay giá đáy; E không thấy gì; căn chưa ai giữ thì không ai ghi được, F thấy lý do và «Nhận căn», T thấy «Đổi người giữ», Q thấy câu nhờ Trưởng nhóm, F nhận xong thì có gợi ý và ghi được; cuộc của người lạ và cuộc đang khoá gửi có 0 gợi ý, 0 lời gọi máy, bấm sau khi khoá thì 0 dòng và đúng câu lý do, mở khoá thì gợi ý lại có; bảng gợi ý có luật theo dòng ép buộc và ca của nó trong bộ kiểm cách ly.
- **AC-9 — Không để lại chữ của chủ nhà.** (cross-layer) Given chuỗi đánh dấu trong tin · When chạy trọn vòng kể cả các nhánh lỗi của AC-6; T xoá dữ liệu cá nhân của A; khách mở trang và nhận chữ chép của căn 1 · Then nhật ký, bảng gợi ý, sổ cuộc gọi, lịch sử căn có 0 lần thấy chuỗi; xoá xong thì gợi ý của A không còn, dòng cuộc gọi còn mà không nối về ai; trang khách, chữ chép và ảnh gửi khách không có gợi ý, nguồn hay kết quả cuộc gọi.
- **AC-10 — Bộ đo đạt ngưỡng.** (cross-layer) Given 160 tin mẫu, đáp án đã có người thứ hai soi · When chạy trọn đường với Claude thật, 3 lượt, sau khi chủ kho cho lời · Then mỗi lượt: 0 gợi ý sai giá, 0 sai việc làm căn đổi trạng thái, cả hai tính luôn ở tin phải im, 0 «Giữ giá» khi chủ nhà nói đổi giá, đã cọc hay thôi bán; «Giữ giá» hay «Vẫn ngừng» ở tin phải im tối đa 2% (3 tin); đúng gợi ý ở ít nhất 70% tin rõ nghĩa. Báo cáo nêu tên bản Claude, số tiền, bảng đáp án so với gợi ý, mã các tin sai, số tin của từng loại lỗi, và thời gian đọc; bản Claude, câu lệnh hay phần đọc tin khác bản đã đo thì báo cáo không còn giá trị.
- **AC-11 — Dùng được ở bốn khổ, đúng chữ, đúng mô hình.** (cross-layer) Given mọi trạng thái của bảng trong thiết kế · When mở ở 360, 414, 1024, 1440, sáng và tối, chỉ dùng bàn phím, có trình đọc màn · Then đúng câu viết trước, không cuộn ngang, không vi phạm axe, không nút mờ; gợi ý tới không cướp tiêu điểm và không kéo người đang cuộn; mỗi dòng việc của Hôm nay giữ nguyên các nút đang có; chữ lấy từ bộ chữ của kho; nguồn «Zalo», «Tăng giá», gợi ý và ba thao tác mới có trong mô hình.

## Coverage

- Trục kết quả × trạng thái căn: 15 kết quả × 6 trạng thái, 90 ô → AC-1. Trục bán × thuê → AC-1, AC-2.
- Trục cách nói: rõ | mơ hồ | giá đáy | điều kiện | nhiều việc | mâu thuẫn | như lệnh | không phải chữ | đồng ý giá sàn đề nghị → AC-1, AC-2 (phần mã chặn), AC-10 (phần máy hiểu). [CE chưa kiểm chứng: 160 tin mẫu do máy viết, chưa so với tin thật]
- Trục căn: một | nhiều cùng người giữ | nhiều khác người giữ | mã lạ → AC-3, AC-8; chưa ai giữ → AC-8. Trục cuộc: của chủ nhà | người lạ chưa kiểm số | đang khoá gửi | khoá lúc đang bấm | vừa mở khoá → AC-8.
- Trục hành động: không bấm | ghi | sửa | bỏ qua → AC-4; ghi tay trước → AC-2.
- Trục thời gian: bấm đúp | hai thẻ | mất mạng | tin mới | căn đổi | mất mạng rồi tin mới | mất mạng rồi căn đổi | trả lời muộn → AC-5. Căn đổi trước khi mở → AC-2.
- Trục máy: đúng | từ chối | lỗi | chậm | rác | hết lượt | tắt | chưa có khoá → AC-6; chưa đo đạt, đo bản khác → AC-7.
- Trục dữ liệu: ra ngoài | nhật ký | bảng | trang khách | xoá → AC-7, AC-9. Trục vai × sàn → AC-7, AC-8.
- Trục khổ × trạng thái × sáng tối → AC-11.

## Đường đo

Ngưỡng SỐNG của ô cơ hội, mỗi vế một nguồn số:

- Một gợi ý cho đúng căn: AC-1, AC-3. Người bấm mới ghi, tính là vừa xác nhận: AC-4. Sửa được, bỏ qua được: AC-4.
- Không chắc thì không gợi ý: AC-2. Máy từ chối hay lỗi thì ghi tay: AC-6.
- «Không gì được gửi ra ngoài»: 0 tin ra Zalo, AC-4. Lối A và C ở Hỏi-1 gửi chữ đã che cho Claude, tức là **đổi vế này của ngưỡng**; chủ kho chọn thì máy mới sửa ô cơ hội thành «không gì được gửi ra Zalo; chữ đã che gửi cho Claude, sau khi chủ kho cho bật và sàn tự bật», đo ở AC-7. Nội dung tin không vào nhật ký: AC-9.
- Bộ đo đạt ngưỡng trình ở Cổng Phạm vi: AC-10.
- Sau khi gộp, trong một tuần có sàn bật: số loạt được đọc, số có gợi ý, số ghi nguyên, số ghi sau khi sửa, số bỏ qua; đếm từ bảng gợi ý, không có chữ của ai. Số này đọc ở Cổng Giá trị.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| today | được — gợi ý trong ngăn nhắn của việc mình, ghi, sửa, bỏ qua (AC-1, AC-4); «Nhận căn» ở căn chưa ai giữ của chủ nhà ấy (AC-8) | chặn — không có việc chủ nhà ở Hôm nay, không có gợi ý (AC-8) | chặn — không thấy gợi ý ở căn mình không giữ (AC-8) | chặn — không thấy gợi ý ở căn mình không giữ (AC-8) |
| inbox | được — đọc tin; thấy và ghi gợi ý của căn mình giữ, kể cả khi được giao cuộc hay kiêm Trưởng nhóm; «Nhận căn» ở căn chưa ai giữ (AC-8) | chặn — không có gợi ý, không có «Nhận căn» (AC-8) | chặn — không thấy gợi ý ở căn mình không giữ; thấy dòng «Đã ghi»; căn chưa ai giữ thì có «Đổi người giữ» (AC-8) | chặn — không thấy gợi ý ở căn mình không giữ; thấy dòng «Đã ghi»; căn chưa ai giữ thì chỉ thấy câu nhờ Trưởng nhóm (AC-8) |
| company-zalo | chặn — không đổi được công tắc (AC-7) | chặn — không đổi được công tắc (AC-7) | chặn — không đổi được công tắc (AC-7) | được — bật, tắt việc đọc tin (AC-7) |

Hộp thư xét theo từng căn, không theo tên vai (AC-8). Giữ căn nào thì thấy và ghi gợi ý của căn ấy, kể cả khi kiêm Trưởng nhóm hay được giao cuộc; căn không giữ thì đọc tin như thường, không thấy gợi ý.

## Out of scope

- Tự ghi khi không ai bấm; tự trả lời chủ nhà; máy viết sẵn câu trả lời.
- Đọc tin của khách mua, ghi chú nội bộ, cuộc gọi, ảnh, ghi âm; đọc lại tin cũ hơn 3 ngày.
- Gợi ý từ tin mà đổi pháp lý, diện tích, nội thất, người liên hệ hay giá đáy.
- Nút ghi ngay trên dòng việc của Hôm nay, trừ khi chủ kho chọn lối ấy ở Hỏi-2.
- Thêm «Tăng giá» vào màn «Ghi cuộc gọi»; xoá hay sửa một dòng cuộc gọi đã ghi.
- Dùng tin thật của sàn để đo hay chỉnh máy.

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Tiêu chí viết theo lối khuyên. Chọn khác thì máy sửa trước khi dựng: Hỏi-1 lối B bỏ AC-6, AC-7 phần gửi đi, hạ mức 70% của AC-10 và bỏ tiền đo; lối C giữ cả hai. Hỏi-2 lối B bỏ phần Hôm nay của AC-1, AC-4; lối C thêm nút thứ ba ở dòng việc, cạnh hai nút ZL-5 đã chốt. Hỏi-3 chỉ đổi số ở AC-10.
- AC-10 tốn tiền thật, khoảng 6 USD một lần đo (ước). Lời duyệt ở Cổng Phạm vi không phải lời cho chạy; máy hỏi riêng đúng lúc.
- Chưa đạt AC-10 thì công tắc không mở cho sàn nào; máy chủ giữ khoá ấy, đo ở AC-7.
- **Cho dựng không phải là cho bật.** Duyệt lối A hay C ở Hỏi-1 chỉ cho dựng và đo. Bật cần lời riêng của chủ kho rằng phần hồ sơ gửi dữ liệu ra nước ngoài đã có người xem xong; trước đó công tắc khoá ở mọi sàn, đo ở AC-7. Việc xem hồ sơ là của người, không nằm trong hàng này.
- Hỏi-1 có ô trả lời riêng ở dòng lệnh, vì khó đảo và chạm dữ liệu cá nhân. Ô ấy trống thì chưa ghi duyệt; máy hỏi lại đúng câu ấy, không suy ra từ chữ «duyệt».
- Hạn ghi ở ô cơ hội là 27/12; hàng này đứng sau bốn hàng Zalo khác nên không kịp. Trang cổng nói rõ: duyệt trang cũng là nhận hạn mới 31/12 cho hàng. Có lời duyệt thì máy mới sửa hạn ở ô cơ hội.
- Khi ZL-2 vào bản chính thì thêm `inbox` vào `screens:` và dòng của nó vào bảng Vai × Màn theo đúng lời ở trên, trước khi viết mã. Không tiêu chí nào đổi vì việc ấy.
- Dựng khi ZL-2, ZL-4, ZL-3, ZL-5 đã vào bản chính. Hồ sơ ZL-3, ZL-5 đọc ở `255fbbc7d`; tên bảng, cột, cửa và luật khoá gửi đối chiếu lại trước khi viết mã. Luật «không giữ căn thì không ghi được kết quả, kể cả khi được giao» đã được phiên ZL-3 xác nhận ngày 24/12 qua giám sát.
- Cuộc đang khoá gửi thì không gợi ý: máy chọn theo lối thận trọng, không phải câu hỏi có số; trang cổng nói rõ và chủ kho đổi được. Số di trú và số trang quyết định do giám sát cấp.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-30:
  - Ngoài-1: vòng chấm thấy tờ khai câu chữ của màn Hôm nay sót câu thứ tư «còn N căn nữa». Tờ khai đã sửa sau vòng chấm; cả bốn câu chưa qua lượt soát lời.
  - Ngoài-3: ở Hộp thư trên máy tính và máy tính bảng, người vừa là Đầu chủ vừa là Trưởng nhóm bấm «Sửa» rồi đổi người giữ thì có hai hộp chồng khít nhau; người dùng trình đọc màn hình có thể không tìm thấy hộp nào. Lối khác: đổi người giữ từ Hôm nay hoặc Bảng hàng. Sửa bằng một bản nhỏ, vào bản chính sau cùng.
  - Ngoài-4: cài đặt đổi trần 200 lượt đọc mỗi ngày, hay đặt về 0 để tắt, chưa tới được bản đang chạy. Phải nối trước khi mở cửa gửi.
  - Ngoài-5: các nút ghi mới chưa đi qua khuôn «Bộ nút theo quyền»; quyền vẫn đúng ở màn và ở máy chủ.
  - Ngoài-6: căn đã ghi kết quả rồi bị gỡ thì Trưởng nhóm và Quản trị sàn thấy dòng «Đã ghi cho» thiếu mã căn, bấm vào không mở được. Dữ liệu còn đủ. Sửa cùng bản nhỏ của Ngoài-3.
  - Ngoài-7: một bài kiểm của bộ đo chất lượng gợi ý thường xanh mà chưa thử đúng luật nó mang tên.
  - Ngoài-8: bảng 90 trường hợp máy gợi ý hay im được thử đủ ở tầng luật; trên trình duyệt mới thử 20.
  - Câu 2: bị đổi vai khi đang đăng nhập, tự tải lại hay đóng trang thì mất giá mới, giá chốt và ngày bán đang gõ trong khung «Sửa».
  - Câu 3: mã cửa, mật khẩu trong lời chủ nhà còn có thể sót khi gần đó không có chữ nào nói tới.
  - Câu 4: tên cũ của người bị gỡ rồi mời lại chỉ được che khi còn là tên người viết một tin trong chính cuộc ấy.
  - Câu 5: căn vừa được sửa chỗ khác thì lần bấm ghi bị từ chối, rồi gợi ý hiện lại để bấm tiếp.
  - Câu 7: máy chưa phân biệt lời bán với lời mua của cùng một chủ nhà; chưa bật cho sàn nào tới khi hàng ZL-8 vào.
- Chữ ký ngày 2026-12-30 không phải lời cho bật. Tệp về dữ liệu gửi ra nước ngoài và việc cho bật để sau, khi hàng ZL-8 đã vào (câu 8).
- Làn máy trước chữ ký ngày 2026-12-30 là phép chỉ đọc `pr-san-sang.mjs --chi-xet` (mã 0, «0 tệp vật đổi so verified_commit 33c2f6e»), không phải `repin-lane`: lúc ấy khoá máy chấm đang dùng cho lượt chạy khác.
