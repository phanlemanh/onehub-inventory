---
schema_version: 1
feature: Đầu chủ thêm căn ngay trên Bảng hàng như Sheet ở máy tính — gõ mã vào dòng trống cuối bảng, hoặc dán nhiều dòng qua bước xem trước
slug: them-can-tren-luoi
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [api, ui]
screens: [inventory]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-08
design_doc: docs/superpowers/specs/2026-12-08-them-can-tren-luoi-design.md
---

# Acceptance Contract: them-can-tren-luoi

## Context

Hàng 12b của `docs/plan/lo-trinh.json`, ô cơ hội `_acceptance/them-can-tren-luoi/opportunity.md` đã quyết «build» bởi
Manh Phan ngày 06/12/2026. Dựng trên hàng 12 «Thêm căn» (cửa thêm `POST /api/v1/listings`, ô tìm mã, bản nháp trong
ngăn hồ sơ), hàng 5 «Dán từ Excel» (dán lên ô có sẵn, bước xem trước) và hàng 11 «Nạp tệp» (xem trước trên máy chủ, ghi
theo gói, hoàn tác cả lượt). Mang theo hai lỗi trong hợp đồng của hàng 12 mà chủ kho cho sửa ở đây (sổ them-can -106):
AC-5 (tick «Lấy lại thông tin» rồi xoá giá vẫn lưu giá cũ) và AC-11 (gợi ý gần đúng trả một căn hai lần).

Luật chạm: SP-1 — căn mới mang khoá sàn và chỉ đi qua cửa thêm của hàng 12 hay đường Nạp tệp của hàng 11, không cửa
ghi mới. Không chạm SP-3, SP-4 (căn mới «Chưa đủ để rao» như hàng 12). Hạng T2: không chạm `ontology/`, `db/` hay
ranh giới mô-đun — lối dán do trang Bảng hàng nối mô-đun Nạp tệp vào lưới, Bảng hàng không phụ thuộc Nạp tệp.

## Criteria

- AC-1 (cross-layer): Given Bảng hàng ở khổ 1024 và 1440 với danh mục mẫu, When Đầu chủ, Trưởng nhóm, Đầu khách và
  Quản trị sàn lần lượt mở trang, Then Đầu chủ và Trưởng nhóm thấy đúng một dòng trống cuối bảng, dưới mọi nhóm toà, có
  ô mã gõ được; Đầu khách và Quản trị sàn không thấy dòng ấy; và máy chủ trả 403 khi Đầu khách hay Quản trị sàn gọi
  thẳng cửa thêm (`POST /api/v1/listings`) hay cửa mở lượt nạp (`POST /api/v1/imports`).
- AC-2: Given Đầu chủ ở ô mã của dòng trống, When gõ một mã, Then danh sách gợi ý hiện đúng các căn mà ô tìm mã của
  hàng 12 (`GET /api/v1/catalog/units?code=`) trả cho mã ấy; mã có ở nhiều toà hiện mỗi toà một dòng, không dòng nào
  chọn sẵn; và mã gần đúng mà mã riêng của sàn và mã gốc của danh mục chỉ khác dấu ngăn thì căn ấy hiện đúng một lần
  (sửa AC-11 của hàng 12).
- AC-3 (cross-layer): Given Đầu chủ gõ một mã mà đúng một căn khớp (hoặc chọn một dòng gợi ý), When bấm Enter, Then đúng
  một tin rao mới «Chưa đủ để rao» do chính Đầu chủ giữ được ghi qua cửa thêm của hàng 12 với căn đã chọn (không gửi mã
  trần); dòng của căn hiện trong nhóm toà của nó; dòng trống trống lại và con trỏ ở ô mã của dòng trống; ngăn hồ sơ
  không mở; gõ mã kế rồi Enter thêm căn thứ hai cùng cách.
- AC-4 (cross-layer): Given Đầu chủ ở dòng trống, When Enter với mã không khớp căn nào, hoặc khớp nhiều căn mà chưa
  chọn, Then không lời ghi nào tới máy chủ và số dòng của Bảng hàng không đổi; bản nháp của hàng 12 mở trong ngăn hồ sơ
  với mã đã gõ điền sẵn ở ô mã; và When Enter với căn đã có tin rao đang mở, Then dòng trống nói căn ấy đã có trên
  Bảng hàng kèm lối mở hồ sơ của nó, không tin rao thứ hai nào được ghi.
- AC-5 (cross-layer, theo Hỏi-6): Given Đầu chủ có một khối nhiều dòng trong Sheet (cột đầu là mã), When dán vào ô mã
  của dòng trống, Then bước xem trước mở và chưa ghi gì: liệt từng dòng sẽ thêm, từng dòng sẽ tạo căn chờ (mã không có
  trong danh mục, đếm riêng, nói rõ trên màn) và từng dòng bị chặn kèm lý do — mã có ở nhiều toà, căn đã có tin rao,
  mã lặp trong khối dán, giá trị sai ở một cột — cùng số dòng mỗi loại; luật đánh dấu là luật Nạp tệp của hàng 11, không
  luật mới; và When dán một mã đơn lẻ (không tab, không xuống dòng), Then mã điền vào ô như gõ, không mở xem trước.
- AC-6 (cross-layer): Given bước xem trước của AC-5, When bấm áp, Then chỉ các dòng «sẽ thêm» và «sẽ tạo căn chờ» thành tin rao mới qua
  đường Nạp tệp của hàng 11, và chúng hiện trên Bảng hàng; các cột đã dán ghép theo cột lưới đang hiện (kể cả khi người
  đã đổi thứ tự cột) theo Hỏi-5: tình trạng, giá và cột riêng của sàn được ghi; toà, dự án, diện tích, phòng ngủ (lấy
  từ danh mục) và lần xác nhận (của máy) bỏ qua, và bước xem trước nêu từng cột bị bỏ cùng chữ đã dán vào nó; When bấm huỷ thay vì áp, Then
  không gì được ghi; và When bấm hoàn tác sau khi áp, Then mọi tin rao của lượt dán ấy biến khỏi Bảng hàng.
- AC-7: Given Đầu chủ dán một khối bắt đầu ở các dòng có sẵn mà tràn xuống dưới đáy bảng, When dán, Then các ô có sẵn
  đi bước xem trước của hàng 5 như cũ, phần tràn chỉ được đếm và câu đếm chỉ lối dán vào dòng trống để thêm căn; và
  Given Đầu khách dán một khối ở đáy bảng, Then không có bước xem trước thêm căn nào và không gì được ghi.
- AC-8 (cross-layer, theo Hỏi-4): Given Trưởng nhóm ở dòng trống, When gõ mã khớp đúng một căn rồi Enter, Then bản nháp hàng 12 mở
  với mã điền sẵn và ô chọn Đầu chủ giữ căn, chưa ghi gì; When Trưởng nhóm dán một khối vào dòng trống, Then bước xem
  trước có ô chọn Đầu chủ như Nạp tệp, và các tin rao áp xong do Đầu chủ đã chọn giữ.
- AC-9: Given Bảng hàng ở khổ 360 và 414 (danh sách thẻ), When Đầu chủ mở trang, Then không có dòng trống và không có
  lối dán thêm căn; nút «Thêm căn» ở đầu Bảng hàng vẫn mở bản nháp của hàng 12.
- AC-10 (cross-layer): Given bản nháp hàng 12 của một căn có lần chào cũ mang giá, When Đầu chủ tick «Lấy lại thông
  tin», xoá trống ô giá rồi lưu, Then tin rao mới không có giá (sửa AC-5 của hàng 12); và When tick mà giữ nguyên giá
  điền sẵn rồi lưu, Then tin rao mới mang đúng giá của lần chào cũ.
- AC-11: Given Đầu chủ ở Bảng hàng khổ 1440, Then bốn nhánh biên của dòng trống giữ lời thiết kế: (a) sàn chưa có tin
  rao nào — câu trống như cũ và dòng trống vẫn ở dưới; (b) Enter khi lời ghi hỏng mạng — dòng trống nói không thêm
  được, mã đã gõ giữ nguyên, Enter lại thì thêm; (c) thêm xong mà bộ lọc đang bật giấu căn ấy — thông báo nói đã thêm
  và đang bị lọc ẩn; (d) dán khối vượt trần dòng của Nạp tệp (5000) — bước xem trước báo số dòng vượt, không cắt lặng
  lẽ (theo Hỏi-6).

## Coverage

Quét không gian tiêu chí theo bốn trục (máy quét tay ở bước thiết kế, không chạy skill quét riêng):

- Lối vào: gõ từng mã (AC-2, AC-3, AC-4) · dán khối từ dòng trống (AC-5, AC-6) · dán tràn từ dòng có sẵn (AC-7) · nút
  «Thêm căn» ở đầu trang (AC-9, đã có ở hàng 12).
- Kết quả tra mã: đúng một căn (AC-3) · nhiều toà (AC-2, AC-4, AC-5) · không có (AC-4, AC-5) · đã có tin mở (AC-4,
  AC-5) · gần đúng (AC-2) · lặp trong khối (AC-5).
- Vai: Đầu chủ (AC-1, AC-3–AC-7) · Trưởng nhóm (AC-1, AC-8) · Đầu khách và Quản trị sàn (AC-1, AC-7).
- Khổ: 1024 và 1440 (AC-1–AC-8) · 360 và 414 (AC-9).
- Nhánh biên của thiết kế: bảng trống, lỗi mạng, bị lọc ẩn, vượt trần dòng (AC-11).
- Thước CE: mỗi ô của bảng Lối vào × Kết quả tra mã mà hợp đồng hứa có ít nhất một tiêu chí; ô Later/Never ở Out of
  scope.

## Vai × Màn

Dòng trống, dán thêm căn và nút «Thêm căn» theo vai (AC-1, AC-7, AC-8, AC-9):

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — dòng trống, dán thêm căn, nút «Thêm căn»; căn mới do mình giữ | chặn — không dòng trống, không dán thêm căn, cửa thêm trả 403 | được — dòng trống (Enter mở bản nháp có ô chọn Đầu chủ), dán thêm căn có ô chọn Đầu chủ, nút «Thêm căn» | chặn — không dòng trống, không dán thêm căn, cửa thêm trả 403 |

## Đường đo

- Câu hỏi của ô cơ hội «đã đạt … chưa?» trả bằng chính bộ tiêu chí: mỗi vế của câu «Kết quả nào là SỐNG» là một
  tiêu chí (Enter thêm và xuống dòng → AC-3; mã không có → AC-4; dán qua xem trước → AC-5, AC-6; vai không quyền →
  AC-1, AC-7; lối điện thoại → AC-9).
- Số đọc từ dữ liệu thật KHÔNG tách được nguồn: `listings.import_run_id` null gộp dòng trống với nút «Thêm căn» và bản
  nháp, `import_run_id` có giá trị gộp dán với Nạp tệp. Vòng này không ghi dấu nguồn; câu «lối dòng trống có được
  dùng không» trả ở phiên nghiệm thu (Cổng Giá trị), không bằng số đọc từ bảng.

## Out of scope

- Sửa giá trị ngay trên bước xem trước — huỷ, sửa trong Sheet rồi dán lại (như hàng 11).
- Hoàn tác từng căn vừa thêm bằng Enter — chỉ lượt dán có hoàn tác cả lượt.
- Dòng trống hay dán thêm căn trên điện thoại (theo Hỏi-1).
- Phần tràn khi dán từ dòng có sẵn thành căn mới (theo Hỏi-2).
- Luật riêng cho lối dán khác Nạp tệp (chặn mã lạ, trần dòng thấp hơn) — theo Hỏi-6, đổi thì việc lên T3.
- Vế «bấm một mục thiếu để sửa» của AC-13 hàng 12 (theo Hỏi-3).
- Thêm căn bằng gõ vào cột khác cột mã của dòng trống.
- Dấu nguồn (dòng trống / dán / tệp / bản nháp) trên tin rao để đếm từng lối — đo lối dòng trống bằng phiên nghiệm thu.

## Notes

- Ngoài-1 (máy định tuyến 2026-12-08, đề xuất S4 known-limits): Trong hộp xem trước khi dán nhiều dòng, nhãn «Sẽ tạo căn chờ khớp» đè lên chữ đầu của mã căn ở những dòng chờ khớp. Người dùng vẫn thấy dòng đó sẽ được tạo chờ khớp nhưng khó đọc đủ mã. — `src/modules/imports/ui/paste-add-dialog.tsx`
- Ngoài-2 (máy định tuyến 2026-12-08, đề xuất S4 known-limits): Ở hộp xem trước khi dán, nhãn dài của dòng chờ khớp che phần đầu mã căn và mã dài bị cắt đuôi. Đây lại là dòng người dùng cần soát mã nhất trước khi bấm áp, nên họ có thể bỏ sót mã gõ sai. — `src/modules/imports/ui/paste-add-dialog.tsx`
- Ngoài-4 (máy định tuyến 2026-12-08, đề xuất S4 known-limits): Cách nhận biết một lần dán là nhiều dòng hay một mã đơn đang được viết ở hai chỗ. Hiện cả hai cho cùng kết quả, nhưng sau này sửa một chỗ có thể quên chỗ kia. — `src/modules/listings/ui/add-row.tsx`
- Ngoài-5 (máy định tuyến 2026-12-08, đề xuất S4 known-limits): Một câu hướng dẫn dán vào dòng trống luôn nói «căn», dù sàn đã đặt tên khác cho khái niệm này. — `src/components/candidate/paste-copy.ts`
- Ngoài-6 (máy định tuyến 2026-12-08, đề xuất S4 known-limits): Người viết tích hợp gọi cửa thêm căn có thể hiểu sai việc bỏ trống giá và không gửi giá khác nhau khi lấy lại thông tin cũ. Người dùng trên màn hình không bị ảnh hưởng. — `src/modules/listings/add-listing-body.ts`
- Ngoài-8 (máy định tuyến 2026-12-08, đề xuất S4 known-limits): Nếu dán nhiều cột hơn số cột đang hiện trên bảng, phần cột thừa bên phải bị bỏ mà bước xem trước không nói gì. — `src/modules/imports/ui/paste-add-plan.ts`
- Ngoài-9 (máy định tuyến 2026-12-08, đề xuất S4 known-limits): Trưởng nhóm bấm chọn một toà trong danh sách gợi ý nhưng bản nháp mở ra lại hiện danh sách chọn như chưa chọn gì. Phải chọn lại lần nữa. — `src/modules/listings/ui/add-row-state.ts`
- Ngoài-10 (máy định tuyến 2026-12-08, đề xuất S4 known-limits): Một bài kiểm tra có thể vẫn xanh dù bước áp ghi nhầm vài dòng đáng ra bị chặn. Người dùng không gặp lỗi hiện tại, nhưng lỗi tương lai có thể lọt qua. — `tests/e2e-db/them-can-tren-luoi.spec.ts`
- Ngoài-11 (máy định tuyến 2026-12-08, đề xuất S4 known-limits): Bài kiểm tra ghi là kiểm chín cột nhưng thực chất chỉ đọc lại năm cột từ cơ sở dữ liệu. Nếu bốn cột còn lại ghi sai thì bài vẫn xanh. — `tests/e2e-db/them-can-tren-luoi.spec.ts`
- Ngoài-12 (máy định tuyến 2026-12-08, đề xuất S4 known-limits): Bài kiểm tra việc Đầu khách và điện thoại không dán thêm căn được có thể xanh dù cú dán chưa hề tới bảng. Người dùng không bị ảnh hưởng ngay. — `tests/e2e-db/them-can-tren-luoi.spec.ts`
- Ngoài-14 (máy định tuyến 2026-12-08, đề xuất S4 known-limits): Bài kiểm tra chỉ tìm cụm «đang bị lọc ẩn» nên không phát hiện được khi thông báo này hiện nhầm lúc dòng vẫn đang hiện. — `tests/e2e-db/them-can-tren-luoi.spec.ts`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-09:
  - Ngoài-2: khi mã có ở nhiều toà, bấm mũi tên lên trong danh sách gợi ý của dòng thêm căn làm danh sách đóng lại và con trỏ rời ô mã; người dùng gõ lại mã hoặc chọn bằng chuột.
  - Ngoài-4: bài kiểm tra trên trình duyệt cho lượt dán vượt giới hạn dòng chỉ xem câu báo có hiện, không so với số dòng thật vào bước xem trước.
  - Ngoài-5: một bài kiểm tra có thể vẫn xanh dù bước áp ghi nhầm vài dòng đáng ra bị chặn; người dùng hiện không gặp lỗi.
  - Ngoài-6: bài kiểm tra ghi là kiểm chín cột của lượt dán nhưng chỉ đọc lại năm cột; bốn cột còn lại ghi sai thì bài vẫn xanh.
  - Ngoài-7: bài kiểm tra «Đầu khách và điện thoại không dán thêm căn được» có thể xanh dù cú dán chưa tới bảng.
  - Ngoài-8: bài kiểm tra «lượt dán thắng mẫu nạp tệp đã học» tự viết sẵn mẫu thay vì để hệ thống học từ một lần nạp thật; cách lưu mẫu đổi thì bài vẫn có thể xanh.
  - Ngoài-11: bài kiểm tra bước xem trước chỉ xem bốn lý do chặn có hiện trong hộp, không xem đúng dòng nào mang lý do nào.
  - Ngoài-12: bài kiểm tra chỉ tìm cụm «đang bị lọc ẩn» trong thông báo, không đo dòng vừa thêm có vắng trên bảng hay không.
  - Ngoài-13: bài kiểm tra nhỏ đếm không gợi ý nào được chọn sẵn mà không chứng danh sách gợi ý đã hiện; bài trên trình duyệt đã bù phần này.
  - Ngoài-14: bài kiểm tra «vai không có quyền thì không gì được ghi» chưa chứng bộ đếm thật sự tăng khi có ghi.
- Việc riêng chủ kho chọn mở ở Cổng Bằng chứng 2026-12-09 (Ngoài-1 và Ngoài-3, cùng một chuyện): sau mỗi lượt dán thêm căn, sàn tự có thêm một mẫu nạp tệp mà không ai được báo; lần nạp tệp sau có cùng hàng tiêu đề có thể bị bỏ các cột toà, dự án, diện tích, phòng ngủ. Hạn chế này còn trong bản ship tới khi việc riêng ấy xong.
