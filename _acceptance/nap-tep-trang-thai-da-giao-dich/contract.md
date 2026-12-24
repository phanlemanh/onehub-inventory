---
schema_version: 1
feature: Đầu chủ nạp bảng hàng có căn ghi «Đã cọc», «Đã bán» hay «Đang thuê» thì trả lời được từng nhóm chữ ấy đúng một lần, kể cả khi tệp không có cột lý do, và sau khi nạp vẫn thấy chữ trạng thái gốc trên căn
slug: nap-tep-trang-thai-da-giao-dich
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, ui]
screens: [nhap-tep, inventory]
status: signed-off
design_doc: _acceptance/nap-tep-trang-thai-da-giao-dich/design.md
approved_by: Phan Le Manh
approved_at: 2026-12-22
---

# Acceptance Contract: nap-tep-trang-thai-da-giao-dich

## Context

Hàng NT-S của `docs/plan/lo-trinh.json`, mốc «Đưa hàng vào» 25/12; chủ kho mở hàng ngày 22/12 (`opportunity.md`).

Đọc mã ngày 22/12 trên `d2639df8a`, bốn chỗ hở khi tệp có căn đã cọc, đã bán hay đang thuê:

Ảnh màn hôm nay: `evidence/hom-nay/`.

- Trả lời «Ngừng hẳn» mà tệp không có lý do thì máy hỏi lại mãi, mỗi dòng một câu, và màn không có chỗ nhập lý do.
- Nhóm «Đã bán» hiện «Máy chưa hiểu chữ này — gõ cách viết đúng». Máy hiểu; nó chỉ không đặt được trạng thái ấy cho căn mới nạp.
- Chữ gốc chỉ nằm ở bản ghi lần nhập, không màn nào hiện; đã bấm một trạng thái thì không giữ ở đâu.
- Một người bấm «Đang bán» cho «Đã cọc» một lần thì sàn nhớ, và mọi tệp sau tự đưa căn «Đã cọc» lên Đang bán, không hỏi lại.

«Chữ đã giao dịch» là ô trạng thái mà một phần, hay cả ô, có nguyên cụm thuộc danh sách đóng sau, không kể hoa thường và dấu: «đã cọc», «cọc rồi», «đặt cọc», «deposit»,
«đang giao dịch», «đang thuê», «đã cho thuê», «đã thuê», «off market», cùng các chữ báo bán của NT-C3 («đã bán», «bán rồi», «sold»…); hoặc chỉ gồm «cọc», «thuê» hay «off».
Cụm có «chưa» hay «không» đứng ngay trước thì không tính.

## Criteria

- AC-1 (cross-layer): Given nhiều dòng là Ngừng hẳn, do tệp ghi hay do người vừa chọn, mà dòng không có lý do, When Đầu chủ mở bước Giá trị và mã, Then mỗi cách viết có đúng
  một hộp, ghi số ô, với ba nút lý do và các nút trạng thái khác, không nút nào chọn sẵn; bấm một nút thì mọi dòng ấy nhận câu trả lời đó, kể cả khi chúng nằm ở hai lượt ghi, và
  hộp ở lại để đổi tới lúc Áp; ai cần trả lời khác nhau thì mở phần trả lời từng dòng, như hôm nay.
- AC-2: Given nhóm «Đã bán» hay «Đang giao dịch», viết một hay nhiều cách, When câu hỏi hiện, Then mỗi trạng thái có đúng một hộp, nói căn mới nạp chưa đặt được trạng thái này và
  chưa chọn thì căn ở Chưa đủ để rao, không nói máy chưa hiểu chữ; người trả lời bằng nút của các trạng thái đặt được, không phải ô gõ. Nhóm trạng thái đã có nút, như «Đã cọc», không bảo người gõ; và dòng
  đếm ô ghi đã cọc không nói chữ nằm trong ghi chú.
- AC-3 (cross-layer): Given một căn tạo từ tệp hay khối dán có chữ trạng thái khác tên trạng thái căn nhận, When người của sàn mở lịch sử của căn, Then dòng tạo lần chào có nguyên
  văn chữ ấy, dù câu hỏi đã trả lời hay chưa, khi mỗi phần của ô là đúng một cụm trong danh sách chữ trạng thái đã biết; ô có chữ khác, số hay tên thì không thêm gì; chữ
  trùng tên trạng thái hay ô trống thì không thêm gì; hoàn tác lần nhập thì chữ mất cùng căn; sàn khác không đọc được.
- AC-4 (cross-layer): Given tệp có chữ đã giao dịch mà người chưa trả lời ở chính tệp ấy, When Áp xong, Then không căn nào có ô chỉ gồm chữ ấy ở Đang bán, kể cả khi từ điển của sàn
  đã có câu ấy là Đang bán từ trước hay do thêm ở Cài đặt, và máy chủ từ chối tạo liên kết gửi khách cho từng căn; trang khách của một căn đã gửi không chứa chữ gốc của tệp.
- AC-5 (cross-layer): Given người bấm «Đang bán» cho một nhóm chữ đã giao dịch, When Áp xong rồi nạp tệp sau có cùng chữ, Then căn của tệp đầu là Đang bán như người chọn, từ điển của
  sàn không có câu ấy, và tệp sau hỏi lại; câu «Đang bán» cho chữ khác, và câu trả lời khác cho chữ đã giao dịch, vẫn được nhớ như trước. «Đã bán» và «Đang giao dịch» thì tệp nào
  cũng hỏi, như hôm nay.
- AC-6: Given các tệp thử nạp bảng đã có của kho, When nạp lại với câu trả lời cũ, Then trạng thái, lý do, câu hỏi của luật đọc và số ô giữ chữ gốc không đổi; không bài cũ nào của
  nạp tệp, hộp dán hay lịch sử căn phải sửa.
- AC-7 (cross-layer): Given một dòng Ngừng hẳn có nhiều nguồn lý do, When Áp xong, Then mỗi dòng có đúng một lý do theo thứ tự này: lý do tệp đã ghi; lý do người chọn; lý do của đề
  xuất bán người đã nhận. Dòng có chữ lý do máy chưa đọc được chỉ hỏi ở cột lý do; dòng đã lấy lý do từ đề xuất không nằm trong hộp của AC-1.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — trả lời nhóm chữ và lý do (AC-1, AC-2, AC-5, AC-7) | chặn — không có quyền nạp tệp, như hôm nay | được — như Đầu chủ (AC-1, AC-2, AC-5, AC-7) | chặn — không có quyền nạp tệp, như hôm nay |
| inventory | được — đọc chữ gốc trong lịch sử (AC-3) | được — đọc chữ gốc trong lịch sử (AC-3) | được — đọc chữ gốc trong lịch sử (AC-3) | được — đọc chữ gốc trong lịch sử (AC-3) |

## Đường đo

- Thước: câu ở cột trạng thái không trả lời xong được · nền: 53 câu ở 31 trong 55 tệp thử (31 tệp có cột trạng thái, cả 31 bị), khi người bấm «Ngừng hẳn» cho mọi nhóm đã giao dịch ·
  ngưỡng: 0 · số từ: E9, lệnh `do/dem-nts.ts` · bảo đảm bởi: AC-1, AC-2
- Thước: căn đã nạp hiện chữ gốc, kể cả khi đã bấm nút · số từ: E4, E8 · bảo đảm bởi: AC-3
- Thước: không căn nào chưa trả lời thành tin gửi khách được · số từ: E5 · bảo đảm bởi: AC-4

54 trong 55 tệp là tệp giả, nên số nền nói về bộ thử, không phải tỉ lệ ngoài thị trường.

## Coverage

- Trục chữ: đã cọc · đã bán · đang giao dịch · đang thuê · Ngừng hẳn · trùng tên trạng thái · ô nhiều phần · ô có tên hay số [thước CE: 41 nhóm «không nút nào đúng» của
  phép đếm NT-J, thêm hai loại từ NT-C3] → AC-1, AC-2, AC-3, AC-4
- Trục trả lời: chưa · một trạng thái · giữ chữ gốc · Ngừng hẳn rồi lý do [thước CE: các nút của hộp câu hỏi] → AC-1, AC-2, AC-5
- Trục nguồn lý do: cột của tệp · có chữ mà chưa đọc được · người chọn · đề xuất nhận trước, nhận sau · thiếu [thước CE: ba đường ghi `withdrawnReason` trong `store.ts`] → AC-1, AC-7
- Trục đường câu «Đang bán» vào từ điển: bấm ở tệp này · bấm trước hàng này · thêm ở Cài đặt [thước CE: các bên ghi `aliases`] → AC-4, AC-5
- Trục lượt ghi: một · hai lượt [thước CE: `cellsAt` cắt câu trả lời theo lượt] → AC-1
- Trục người đọc: bốn vai · sàn khác · khách [thước CE: vai của `ontology/actions.yaml` và SP-1, SP-4] → AC-3, AC-4

## Out of scope

- OOS-1 — Nạp thẳng thành Đang giao dịch hay Đã bán (Hỏi-2).
- OOS-2 — Thêm từ vào từ điển chung, như «Sold» hay «Còn»: NT-J.
- OOS-3 — «Đang thuê» thành tình trạng ở của căn; chữ ấy chỉ hiện lại nguyên văn.
- OOS-4 — Ô ghi cả hai, như «Đang bán, đã bán» hay «Đang bán, đã cọc», vẫn đọc là Đang bán khi người không làm gì, như NT-C3 đã ký, nên gửi khách được; bản xem trước đã nói số ô
  ấy, và nay chữ gốc hiện ở lịch sử căn.
- OOS-5 — Chữ gốc của căn đã nạp trước hàng này.
- OOS-6 — Câu của hộp dán nhiều dòng: dòng dán «Đã bán» vẫn bị giữ lại với câu của hôm nay; căn dán vào thì có chữ gốc ở lịch sử như căn nạp.

## Notes

- Hạng T3 vì sửa mô tả `ListingEvent` ở `ontology/`. Không migration: `listing_events.change` là JSON. Lộ trình ghi dự kiến T2.
- Đổi nghĩa mô hình: sự kiện tạo lần chào nay mang thêm chữ trạng thái của tệp. Quyết định 0057 nói chữ tự do trong lịch sử chỉ
  ghi «đã đổi»; đây là ngoại lệ có tên, chỉ nhận cụm trong danh sách đóng, ghi ở một trang quyết định mới nối với 0057.
- Luật sản phẩm: SP-1 — chữ gốc nằm trong bảng đã ép luật theo sàn (AC-3). SP-4 — chữ ấy không ra trang khách (AC-4).
  SP-3 — không gửi gì thay người; hàng này chỉ làm việc gửi khó sai hơn.
- Đổi lời một hồ sơ đã ký, theo Hỏi-1: `nap-tep-gia-tri-theo-nhom` nhớ mọi câu trả lời cho nhóm; nay trừ câu «Đang bán» cho chữ đã giao dịch.
  Câu ấy có sẵn trong từ điển, từ trước hay thêm ở Cài đặt, thì còn hiện ở Cài đặt nhưng không có tác dụng khi nạp tệp.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-24:
  - Ngoài-1: Người dùng sản phẩm không gặp gì. Người đọc bảng đo của việc này sẽ thấy khối lượng sửa ở vòng 5 lớn hơn thực tế nhiều lần và không so được với các vòng trước.
  - Ngoài-2: Người dùng không thấy gì khác hôm nay. Nhưng nếu sau này phần lưu căn làm mất ghi chú lúc nạp, kết quả kiểm cũ vẫn có thể được coi là còn đúng.
  - Ngoài-4: Nếu sau này tệp nạp tiếp theo ghi chú sang một cột khác hay tạo thêm cột trùng, bộ kiểm sẽ không báo và người dùng có thể thấy ghi chú bị chia ra nhiều chỗ.
  - Ngoài-5: Người dùng chưa gặp gì. Nếu sau này một bước nạp đọc từ điển của sàn theo đường khác, bộ kiểm có thể không thấy hậu quả thật, hoặc báo lỗi oan khi chỉ đổi cách viết.
  - Ngoài-6: Người dùng không thấy gì khác. Bộ kiểm chưa tự chứng minh được rằng nó sẽ bắt được trường hợp một dòng ghi xong bị mất lý do ngừng bán.
  - Ngoài-7: Một lỗi mới ở hoàn tác lần nhập hay ở màn lịch sử căn có thể lọt qua lần nghiệm thu này mà không ai thấy.
  - Ngoài-8: Nếu sau này máy không còn nhận ra dòng tiêu đề nhóm, người nạp tệp có thể bị hỏi thừa về dòng đó mà bộ kiểm không báo.
  - Ngoài-10: Người dùng không thấy gì khác; chỉ tài liệu nội bộ chưa kể rằng một lần nhập có thể tạm thay cách viết riêng của sàn và hoàn tác thì trả lại.
  - Ngoài-12: Sau khi trả lời câu đối chiếu về một căn có dấu hiệu đã bán, màn có thể hiện thêm hộp «Cần lý do ngừng» với câu cảnh báo sai, dù căn không hề ngừng hẳn.
  - Ngoài-16: Người dùng không thấy khác gì. Rủi ro nằm ở lần sửa sau: người làm có thể hiểu sai điều kiện cho chữ trong tệp vào lịch sử căn và vô tình để lọt tên người.
  - Ngoài-17: Nút «Tiếp» có thể báo còn nhiều câu hỏi, ví dụ 200, trong khi màn chỉ có một hộp hoặc không có hộp nào ứng với số đó. Người nạp có thể đi tìm câu hỏi không tồn tại.
  - Ngoài-25: Hôm nay chưa thấy sai. Nếu sau này thêm một chữ báo bán hay báo cọc mà chỉ sửa một nơi, căn ghi chữ mới ấy vẫn có thể bị đưa lên Đang bán.
- Known limits — nêu ở khối đầu thẻ Cổng Bằng chứng 2026-12-24:
  - Có từ trước hàng này: người của sàn sửa ở Cài đặt một cách viết do lần nạp dạy, rồi hoàn tác lần nạp, thì cách viết đã sửa bị mất. Đang tách thành hàng riêng.
  - Có từ trước hàng này: tên người có thể nằm lại trong từ điển của sàn. Hàng riêng: `tu-dien-san-khong-giu-ten`.
  - Tên không dấu trùng cụm trạng thái vẫn vào lịch sử: «Dang Ban», «Dang Trong», «Dang Thue».
  - «bán rời», «đã bẩn» và ô chỉ ghi «thuế» bị coi là chữ đã giao dịch, nên máy hỏi thừa một câu.
  - Trên màn có thể có hai ô cùng tên «Đã bán»; khi đã nhận đề xuất bán, dòng «Đã bán» đứng cùng «Sổ hồng, đã bán» có một ô tranh chấp riêng, không có nút.
  - Ảnh màn chụp trên bản phát triển, chưa chụp trên bản dựng để chạy thật.

### Nếu chọn khác khuyến nghị

| Câu | Chọn | Hợp đồng đổi gì |
| --- | --- | --- |
| Hỏi-1 | giữ nguyên | bỏ AC-5, E6 và vế «kể cả khi từ điển…» của AC-4; thêm một dòng Known limits: một câu trả lời đưa căn đã cọc của mọi tệp sau lên Đang bán |
| Hỏi-2 | cho Đang giao dịch, hay cả Đã bán | viết lại AC-2, AC-4; sửa luật chuyển trạng thái, thêm ngày cọc, giá và ngày chốt; tách thành hàng riêng |
| Hỏi-3 | tự ghi «Chủ bán nơi khác» cho chữ báo bán | AC-1, AC-7: nhóm có chữ báo bán không hỏi lý do; E1 đổi ca ấy |
| Hỏi-4 | chỉ «Ghi chú» của sàn | viết lại AC-3; hạng xuống T2; sàn chưa có trường ấy không thấy chữ gốc |
