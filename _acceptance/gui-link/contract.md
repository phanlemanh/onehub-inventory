---
schema_version: 1
feature: Đầu khách chọn căn, tạo link và tự bấm gửi qua bảng chia sẻ của thiết bị
slug: gui-link
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api]
screens: [inventory, sent]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-08
design_doc: docs/superpowers/specs/2026-12-08-gui-link-design.md
---

# Acceptance Contract: gui-link

## Context

Hàng 16 của lộ trình (K1). Đầu khách tích căn đang bán và Sẵn sàng bán ngay trên Bảng hàng, bấm «Gửi cho khách»,
soạn trong ngăn «Gửi cho khách» cạnh Bảng hàng, tạo một Lần gửi có link riêng, rồi tự bấm gửi qua bảng chia sẻ của thiết
bị (SP-3). Đường vào theo lối C2 chủ kho tả ngày 08/12 (Hỏi-2). Hàng thêm hai dòng bảng quyền «tạo lần gửi» và «xem lần gửi»; Đã gửi đọc Lần gửi thật
theo phạm vi quyền. Trang khách `/s/<mã>` là hàng 17; lượt mở thật và tắt link là hàng 18. Điện thoại trước, máy tính
dùng được.

Source input: hàng 16 của `docs/plan/lo-trinh.json`, ô cơ hội `opportunity.md` (Cổng Đáng 08/12), tri thức
`docs/tri-thuc/wiki/chu-de/gui.md`, Quỹ hàng `design/patterns/gui.md`, vòng đời `ontology/entities/ShareLink.yaml`. Hợp
đồng viết theo khuyến nghị của bốn câu Hỏi ở design doc; chủ kho đổi câu nào thì tiêu chí ấy đổi theo trước khi duyệt.

## Criteria

- AC-1 (cross-layer): Given Đầu khách đăng nhập một sàn có ít nhất ba căn Sẵn sàng bán và đang bán, When mở Bảng hàng,
  tích ba căn ở cột #, bấm «Gửi cho khách» trên dải chọn ở đầu bảng, ghi người nhận «[Tên]» trong ngăn «Gửi cho khách» rồi
  bấm «Tạo link», Then máy chủ ghi đúng một Lần gửi của sàn ấy (người gửi là Đầu khách, ba căn, gửi lúc bây giờ, lượt mở 0)
  cùng ba dòng căn theo thứ tự đã tích, trả link dạng `<gốc>/s/<mã 22 ký tự>`; link hiện ở đầu ngăn có nút chép, nút chính
  đổi thành «Gửi»; gửi xong thì ngăn đóng, Bảng hàng bỏ chọn và báo «Đã gửi 3 căn cho [Tên]» kèm nút «Xem ở Đã gửi»; ở Đã
  gửi, Lần gửi ấy ở dòng đầu với «[Tên]» và «3».
- AC-2: Given ngăn «Gửi cho khách» đã có link, When bấm «Gửi», Then bảng chia sẻ của thiết bị mở ngay trong cú bấm với tin
  và link, và màn không gọi mạng nào ra ngoài kho; máy không có bảng chia sẻ thì tin và link vào bộ nhớ tạm và ngăn báo «Đã
  chép tin và link»; người huỷ bảng chia sẻ thì nút chính thành «Gửi lại», bấm lại mở lại đúng link ấy và không có Lần gửi
  mới; đã có link mà người bỏ một căn khỏi ngăn hay tích thêm căn trên Bảng hàng thì nút chính về «Tạo link», bấm lại ra
  một Lần gửi mới với bộ căn mới, và link cũ không bao giờ vào bảng chia sẻ.
- AC-3 (cross-layer): Given cửa ghi Lần gửi, When nhận danh sách có căn chưa Sẵn sàng bán, căn không ở trạng thái đang
  bán, căn của sàn khác, căn không tồn tại, id trùng, 0 căn hay 31 căn, Then máy chủ từ chối bằng mã lỗi có tên kèm id căn
  bị từ chối và không ghi dòng nào; ngăn bỏ căn bị từ chối khỏi danh sách, Bảng hàng bỏ tích căn ấy, ngăn nói tên căn, các căn khác giữ nguyên. Căn không gửi
  được vẫn tích được trên Bảng hàng; dải chọn đếm riêng «k căn không gửi được», ngăn nêu tên và lý do từng căn ấy và không
  đưa vào link.
- AC-4 (cross-layer): Given dòng quyền «xem lần gửi» trong bảng quyền — Đầu khách: của mình · Đầu chủ: của mình · Trưởng
  nhóm: cả sàn · Quản trị sàn: không, When mỗi vai đọc Lần gửi qua cửa đọc và qua màn Đã gửi của một sàn có Lần gửi của hai
  người, Then Đầu khách và Đầu chủ chỉ thấy Lần gửi của chính mình, Trưởng nhóm thấy cả hai người, Quản trị sàn nhận từ chối
  quyền ở cửa đọc và màn «Không đủ quyền» khi mở Đã gửi; và dưới vai của sàn ở cơ sở dữ liệu, người có phạm vi «của mình» không đọc
  được dòng của người khác dù truy vấn thẳng bảng.
- AC-5 (cross-layer): Given dòng quyền «tạo lần gửi» — Đầu khách, Đầu chủ, Trưởng nhóm: của mình · Quản trị sàn: không,
  When Quản trị sàn mở Bảng hàng, mở Đã gửi hay gọi thẳng cửa ghi, Then Bảng hàng không có ô chọn để gửi và thanh lệnh,
  Đã gửi không có nút «Gửi căn», cửa ghi trả từ chối quyền và không ghi dòng; ba vai còn lại tạo được Lần gửi đứng tên chính mình (người gửi không lấy từ thân yêu cầu).
- AC-6 (cross-layer): Given hai bảng mới của Lần gửi, When bộ kiểm cách ly chạy, Then cả hai bảng có `company_id`, ép cách ly
  theo dòng, vai ứng dụng không sở hữu bảng; sàn khác không đọc, không ghi, không gắn căn của mình vào Lần gửi của sàn này;
  ca phá tắt ép cách ly làm bộ kiểm đỏ đúng tên bảng.
- AC-7: Given Bảng hàng có chọn dòng, ngăn «Gửi cho khách» và Đã gửi ở 360, 414, 1024 và 1440, When ở từng trạng thái —
  Bảng hàng: chưa chọn, rê chuột lên một dòng, đã chọn n căn, có căn không gửi được, quá 30 căn gửi được, đã gửi; ngăn: đang
  tạo link, tạo link lỗi, đã có link, đã chép, đã huỷ; Đã gửi: đang tải, chưa gửi link nào, lỗi, không dòng khớp lọc, không
  đủ quyền, Then mỗi trạng thái hiện đúng chữ của bảng trạng thái và bảng câu chữ trong design doc; cột # mặc định là số thứ tự, rê chuột lên
  dòng thì số thành ô chọn, có dòng đã chọn thì mọi dòng hiện ô chọn và ô đã tích giữ lại, ô đầu bảng chọn hay bỏ mọi dòng
  đang hiện; máy tính có dải chọn ở đầu bảng «n căn đã chọn · Gửi cho khách · Bỏ chọn»; điện thoại chọn bằng ô ở góc trái trên
  của thẻ (vùng chạm từ 44 px) và thanh lệnh nằm trên thanh điều hướng của App Shell; quá 30 căn gửi được thì «Gửi cho
  khách» khoá kèm câu «Một link tối đa 30 căn»; bấm ô của Bảng hàng vẫn là chọn ô (luật 04/12), hồ sơ căn vẫn mở bằng mã căn
  hay phím cách; ô chọn có nhãn «Chọn căn <mã>», bấm được bằng bàn phím khi không rê chuột (Shift+Space ở dòng đang
  chọn ô) và dải chọn đọc số căn cho trình đọc màn hình; chọn dòng tắt sẵn ở mọi màn lưới khác (Danh bạ, Đã gửi); màn qua
  bài axe ở sáng và tối.
- AC-8 (cross-layer): Given một sàn thật (không phải sàn mẫu), When mở Đã gửi, Then Lưới đọc Lần gửi từ cơ sở dữ liệu theo
  phạm vi quyền (lượt mở và quan tâm là 0, giờ mở gần nhất trống tới hàng 18); sàn không có Lần gửi nào thì hiện «Bạn chưa
  gửi link nào cho khách» với nút «Gửi căn» mở Bảng hàng; sàn mẫu vẫn hiện dữ liệu mẫu như hôm nay.
- AC-9: Given 1 000 lần tạo Lần gửi, When đọc mã link, Then mỗi mã 22 ký tự base64url từ 16 byte ngẫu nhiên của máy chủ,
  không mã nào trùng, cơ sở dữ liệu từ chối mã trùng; mã không suy được từ id, giờ hay sàn.
- AC-10: Given tin soạn sẵn của ngăn «Gửi cho khách», When chọn n căn, Then tin nói số căn bằng chữ thường của sản phẩm và không mang mã
  căn, giá chào nội bộ, số chủ nhà hay nhãn nội bộ nào; người sửa được tin (tối đa 1 000 ký tự) và tên người nhận (tối đa 80
  ký tự); tin không lưu ở máy chủ (Hỏi-5).

## Coverage

Quét không gian bằng `morphological-scan` (preset entity-feature):

- Trục thao tác: chọn · tạo link · đổi lựa chọn sau khi tạo · gửi · gửi lại · xem → AC-1, AC-2, AC-8.
- Trục vai: Đầu khách · Đầu chủ · Trưởng nhóm · Quản trị sàn → AC-4 (xem, đủ bốn), AC-5 (tạo, đủ bốn).
- Trục căn được gửi: Sẵn sàng bán · chưa · không đang bán · sàn khác · không có · trùng · 0 · 30 · 31 → AC-3, AC-7.
- Trục thiết bị: có bảng chia sẻ · không có · huỷ → AC-2.
- Trục khổ: 360 · 414 · 1024 · 1440 → AC-7 (Bảng hàng có chọn dòng, ngăn «Gửi cho khách», Đã gửi).
- Trục ranh dữ liệu: sàn khác · người khác cùng sàn · tin ra ngoài · mã đoán được → AC-6, AC-4, AC-10, AC-9.
- Thước CE: mỗi ô (thao tác × vai) có ít nhất một tiêu chí; ô (sửa Lần gửi × mọi vai) là «không» theo vòng đời đã duyệt
  ở hàng 1t; ô (tắt link) là hàng 18.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — tích căn, «Gửi cho khách», gửi, đứng tên mình | được — tích căn, «Gửi cho khách», gửi, đứng tên mình | được — tích căn, «Gửi cho khách», gửi, đứng tên mình | chặn — xem Bảng hàng như hôm nay, không có ô chọn để gửi; không quyền tạo lần gửi |
| sent | được — Lần gửi của mình, nút «Gửi căn» | được — Lần gửi của mình, nút «Gửi căn» | được — Lần gửi cả sàn, nút «Gửi căn» | chặn — không quyền xem lần gửi |

## Đường đo

- Ngưỡng của ô cơ hội «Bảng quyền có dòng quyền xem lần gửi: mỗi vai xem được lần gửi của mình hay của cả sàn, ghi rõ từng
  ô; ai không có quyền thì không thấy lần gửi của người khác» — số từ bài bảng quyền theo ô và bài đọc theo vai của AC-4.

## Out of scope

- Trang khách `/s/<mã>`, luật ẩn và thẻ xem trước trên Zalo (hàng 17; K7 theo Hỏi-3).
- Lượt mở thật, quan tâm, tắt link, lưu khách (hàng 18).
- Xem trước trang khách trong màn Gửi (cần trang khách của hàng 17).
- Gửi qua hộp thư Zalo trong sản phẩm, gửi nhóm, mẫu bài (L3).
- Màn Gửi riêng (lối A), nút gửi trong hồ sơ căn (lối B), và chọn dòng ở các màn lưới khác ngoài Bảng hàng (Hỏi-2).

## Notes

- Giá của lối C2 so với lối A: thêm khoảng 1–2 ngày; phần sửa lưới, ngăn và trang Bảng hàng chỉ làm sau khi #221 (Danh bạ,
  hàng 13a) và #235 (hàng 12b) vào nhánh chính, vì cùng chạm các tệp ấy (G-0712-52). Máy khuyên lối A ở Hỏi-2; tiêu chí viết
  theo C2 vì đó là lối anh tả. G duyệt vùng có điều kiện (G-0712-51): chọn dòng tắt sẵn, chỉ Bảng hàng bật; ngăn
  dùng chung vỏ ngăn hồ sơ, nội dung ở mô-đun chia sẻ. Anh chọn lối A thì AC-1, AC-2, AC-3, AC-5, AC-7, AC-8 về bản trước.
- Điều kiện của G (G-0712-51): chọn dòng là thêm, không thay hành vi ô (04/12); ghi dòng mới vào design/behaviors.md và sổ
  màn; bài kiểm của hàng 13a và 15 trên lưới giữ nguyên lời; ngăn gửi không đổi hành vi ngăn của màn khác, không chạm chốt
  04/12 «một Sửa, sửa trong ngăn». Thứ tự: migration 029, ontology, mô-đun chia sẻ, cửa ghi, ngăn trước; lưới chung, Bảng
  hàng và thẻ điện thoại chỉ sửa sau khi #221 và #235 vào nhánh chính. Thêm bài kiểm cho hai khối dùng chung; mốc 18/12 giữ được.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-08:
  - Ngoài-1: Bài kiểm trên điện thoại có thể bỏ lọt trường hợp một thẻ căn có hai ô chọn còn thẻ khác không có, hoặc ô chọn mang nhầm mã căn.
  - Ngoài-2: Khi máy chủ từ chối căn cuối cùng, bài kiểm chỉ chắc rằng ngăn nêu đúng mã căn, chưa chắc nêu đúng lý do.
  - Ngoài-3: Nếu máy chủ đổi dạng câu trả lời khi từ chối căn, bài kiểm giao diện vẫn xanh trong khi ngăn thực tế có thể không còn bỏ căn bị từ chối đúng cách.
  - Ngoài-4: Khi gửi căn cho thuê, tin soạn sẵn vẫn ghi là «đang bán».
  - Ngoài-5: Với căn cho thuê chưa sẵn sàng, lý do hiện bằng chữ của căn bán («chưa sẵn sàng bán»).
  - Ngoài-6: Luật «căn nào gửi được» nằm ở hai chỗ, nên sau này đổi luật mà sót một chỗ thì màn hình và máy chủ có thể không khớp.
  - Ngoài-8: Nút chép link có thể không chép được trên một số trình duyệt mà không báo gì, người dùng tưởng đã chép rồi dán nhầm.
  - Ngoài-9: Khi link bị từ chối vì lý do không thử lại được (quá 30 căn, trùng căn), ngăn lại bảo «kiểm tra mạng rồi thử lại», làm người dùng mất công đoán.
  - Ngoài-10: Màn Đã gửi vẫn có thể hiện sai số căn của lần gửi mà bài kiểm vẫn báo xanh.
  - Ngoài-11: Bài kiểm vai có thể xanh dù lưới của Quản trị sàn trống hoặc lỗi.
  - Ngoài-12: Bài kiểm «không gọi ra ngoài» chạy trên sàn mẫu nên không chứng minh được đường ghi thật không gửi dữ liệu ra ngoài.
  - Ngoài-13: Bài kiểm chưa chứng minh được là sẽ đỏ nếu người gửi bị lấy từ yêu cầu thay vì từ người đăng nhập.
  - Ngoài-14: Bài kiểm «nhật ký không chứa tên người nhận» có thể xanh dù nhật ký không được đọc đúng chỗ.
  - Ngoài-15: Bài kiểm trang Đã gửi chưa chứng minh trang hiện đủ các link mà hệ thống trả về.
  - SP-1: tệp phá thử của bài kiểm cách ly cố ý tắt ép luật theo dòng của bảng gửi link, để chứng minh bài kiểm đỏ; chủ kho chấp nhận có tên.
- Mở hợp đồng mới (Cổng Bằng chứng 2026-12-08), Ngoài-7: gỡ một lần nhập lỗi khi trong lần nhập ấy có căn đã gửi link cho khách.
