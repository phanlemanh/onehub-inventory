---
schema_version: 1
feature: Đầu chủ lọc Bảng hàng và thấy ngay đang lọc gì bằng lời thường ở dải «Đang lọc», bỏ từng bộ lọc hay «Xoá tất cả» một lần, thấy dấu ở tiêu đề cột đang lọc, mở lại đúng bộ lọc từ đường dẫn (không tên người nào trong đường dẫn), đọc lọc số thành «từ … đến …» có đơn vị, và câu không có kết quả nêu các bộ lọc đang bật — lát 3 của «Chuẩn hoá hệ design»
slug: chuan-hoa-he-design-3
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inventory]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-07
design_doc: _acceptance/chuan-hoa-he-design-3/design.md
---

# Acceptance Contract: chuan-hoa-he-design-3

## Context

Hàng lộ trình VP11-3. Chủ kho duyệt «Duyệt cả ba lối A» ngày 27/11; phần 3 «Lọc (A)» giao tám điều: giữ hàng ô lọc dưới
tiêu đề, thêm dải «Đang lọc» bằng lời thường có «Xoá tất cả», dấu ở tiêu đề cột đang lọc, mọi bộ lọc vào đường dẫn, lọc số
đọc «Từ … đến …» có đơn vị, mọi ô lọc một chiều cao, câu không có kết quả nêu các bộ lọc đang bật, mục trạng thái ở cột
thứ hai chỉ đổi cột của nó. Sáu câu L1–L6 và Hỏi-3 đã được trả lời ở Cổng Phạm vi lát 1 (bảng ở `design.md`); vòng này
dựng theo các câu ấy, không hỏi lại. Người dùng: Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn trên Bảng hàng, máy tính và
điện thoại. Dựng sau VP11-2 và 2e đã gộp.

Source input: hàng VP11-3 của `docs/plan/lo-trinh.json` · `_acceptance/chuan-hoa-he-design/design.md` mục «Mười bảy câu»
và «Cắt lát» · `opportunity.md` · `design.md` của hồ sơ này.

## Criteria

- **AC-1** — Given Bảng hàng ở 360, 1024 hay 1440 có ít nhất một bộ lọc đang bật (gõ ở ô lọc, chọn ở cột lựa chọn, mục
  trạng thái hay nơi ở cột thứ hai), Then ngay dưới thanh công cụ có dải «Đang lọc:» với mỗi bộ lọc một chip
  «<Tên cột>: <lời>» theo thứ tự cột, và nút «Xoá tất cả» ở cuối; When bấm nút bỏ của một chip (tên đọc «Bỏ lọc <Tên
  cột>»), Then chỉ bộ lọc ấy mất, ô lọc của cột ấy trống, các bộ lọc khác giữ, và tiêu điểm không rơi về thân trang;
  Given không bộ lọc nào, Then không có dải. Trên điện thoại chip đọc cùng lời như máy tính (không còn chip chỉ ghi tên
  cột); dải ở sáng và tối không có lỗi trợ năng tự động.
- **AC-2** — Given một bộ lọc, Then lời của nó theo bảng «Lời của một bộ lọc» ở `design.md`: cột chữ «chứa “…”»; cột lựa
  chọn, trạng thái, có/không là nhãn của giá trị, nhiều giá trị nối « hoặc »; cột số «từ 2 đến 5», «đến 5», «dưới 5»,
  «từ 5», «trên 5», «bằng 5», «khác 5» kèm đơn vị của cột (giá: tỷ; diện tích: m²; số đếm: không đơn vị), các vế nối
  « và », « hoặc »; cột ngày «hơn 14 ngày trước», «trong 7 ngày qua», «từ 2 đến 5 ngày trước»; danh sách tên do chọn nơi
  là các tên nối « hoặc »; luật số chưa đọc được là «chưa đọc được “…”». Số viết kiểu Việt (dấu phẩy thập phân).
- **AC-3** — Given cột giá và một luật số (ví dụ «<=30»), Then tin bán được so theo tỷ và tin thuê được so theo triệu,
  tính cả hai đầu của khoảng; Given vùng có cả tin bán và tin thuê, Then lời của chip nêu cả hai đơn vị («đến 30 tỷ (tin
  thuê: triệu)»); vùng chỉ có tin bán thì chỉ «tỷ», chỉ có tin thuê thì chỉ «triệu».
- **AC-4** — Given Bảng hàng đang có ô lọc gõ, lọc trạng thái, một nơi đang chọn ở cột thứ hai, sắp xếp, nhóm và một cột
  ẩn, When bấm «Xoá tất cả», Then mọi ô lọc gõ và lọc lựa chọn (kể cả trạng thái) mất; nơi đang chọn và bộ lọc của nó còn
  nguyên (chip của nó còn, mục ấy ở cột thứ hai còn sáng); sắp xếp, nhóm, cột ẩn còn nguyên; Given đang mở một góc nhìn đã
  lưu, Then góc nhìn vẫn mở. Nút «Xoá lọc» cũ trên thanh công cụ không còn; khi còn dòng, chỗ xoá duy nhất là «Xoá tất
  cả» của dải.
- **AC-5** — Given Bảng hàng ở 1024 hay 1440, When một cột có bộ lọc đang bật, Then tiêu đề cột ấy có một dấu thấy được
  cạnh tên cột — hình của dấu theo câu Hỏi-1 ở Cổng Phạm vi (khuyến nghị: hình phễu lọc nhỏ màu chính, cùng hình bộ kit
  dùng cho việc lọc) — kèm chữ «đang lọc» cho trình đọc màn hình, và cột không lọc thì không có; When bộ lọc ấy được bỏ (ở ô, ở
  chip hay bằng «Xoá tất cả»), Then dấu mất.
- **AC-6** — Given hàng ô lọc dưới tiêu đề ở 768, 1024 và 1440, Then mọi ô lọc (ô chữ, ô số, nút «Chọn» của cột lựa chọn)
  cùng một chiều cao, lệch không quá 1 px; Given ngăn «Lọc» trên điện thoại 360, Then mọi ô lọc trong ngăn cùng một chiều
  cao, lệch không quá 1 px.
- **AC-7** — Given Bảng hàng không mở góc nhìn đã lưu, When bộ lọc đổi (gõ, chọn, bỏ chip, «Xoá tất cả», mục trạng
  thái), Then địa chỉ của trang đổi tại chỗ để mang đúng các bộ lọc đang bật — trạng thái ở `status=`, nơi ở `place=`, cột
  khác ở `filter=<trường>:<giá trị>` — và số bước lịch sử không tăng; When tải lại trang hay mở địa chỉ ấy ở một thẻ
  khác, Then lưới mở với đúng các bộ lọc ấy, đúng các chip và đúng số dòng; Given đang mở một góc nhìn đã lưu, Then địa
  chỉ không mang `filter=` và góc nhìn mở lại như đã lưu (lọc chưa lưu trên một góc nhìn không vào đường dẫn — OOS-7);
  Given Bảng hàng mở từ ⌘K với `unit=`, `building=` hay `subdivision=`, When bộ lọc đổi lần đầu, Then địa chỉ bỏ ba từ
  ấy và mang cột của chúng như mọi cột khác, mỗi cột đúng một nguồn; Given một ô số mang luật chưa đọc được do người
  gõ, Then địa chỉ mang đúng chữ đã gõ và tải lại ra đúng ô ấy, đúng chip «chưa đọc được».
- **AC-8** — Given một cột kiểu người có bộ lọc, Then bộ ghi địa chỉ không ghi bộ lọc ấy và không tên người nào xuất
  hiện trong địa chỉ; Given địa chỉ mang một `filter=` không đặt được vào ô lọc nào của người xem — trường không có trên lưới của
  người ấy (trường lạ, hay cột người ấy không có) hoặc thiếu dấu hai chấm — Then bộ lọc ấy bị bỏ, lưới vẫn mở với các
  bộ lọc còn lại, và dải có chip «<n> bộ lọc trong đường dẫn không áp được ở đây» bỏ được; chip ấy không tính là bộ lọc
  khi đếm dòng; `filter=` giá trị rỗng và `status=` lạ bị bỏ mà không đếm (trạng thái lạ theo luật đã ký của hàng 2a);
  bảng sáu lớp × ba cột (bộ ghi có ghi · bộ đọc có áp · có đếm vào chip) nằm ở thiết kế, mục «Đường dẫn».
- **AC-9** — Given các bộ lọc đang bật không khớp dòng nào, Then hàng ô lọc và dải «Đang lọc» ở nguyên chỗ, thân lưới
  hiện «Không có dòng nào khớp» cùng một câu nêu đúng các bộ lọc đang bật bằng cùng lời với chip, và lối thoát «Xoá lọc»
  của bảng trạng thái (`design/states.md`); lúc ấy dải chỉ còn các chip, không nút «Xoá tất cả» thứ hai; When bấm «Xoá
  lọc», Then lưới về như AC-4 (cùng một luật xoá: giữ nơi đang chọn); trên điện thoại câu ấy cũng nêu các bộ lọc.
- **AC-10** — Given Bảng hàng (không mở góc nhìn đã lưu) đang có ô lọc gõ, một nơi đang chọn và sắp xếp, When bấm một mục
  trạng thái ở cột thứ hai (ví dụ «Đang bán»), Then chỉ bộ lọc của cột Trạng thái đổi thành trạng thái ấy; ô lọc gõ, nơi
  đang chọn, sắp xếp giữ nguyên; trang không tải lại; địa chỉ mang `status=` cùng các bộ lọc còn lại; When bấm một mục
  trạng thái khác, Then cột Trạng thái đổi sang trạng thái mới, các bộ lọc khác vẫn giữ. Mục sáng ở cột thứ hai theo luật
  một mục sáng của hàng 2d: không có nơi đang chọn thì mục trạng thái ấy sáng; có nơi đang chọn thì mục của nơi vẫn sáng.

## Coverage

Quét không gian (Zwicky) trên sáu trục; Core là các AC, ô Later/Never ở Out of scope:

- Nguồn của bộ lọc: gõ ở ô chữ, ô số, ô ngày (AC-1, AC-2) · chọn ở cột lựa chọn, trạng thái, có/không (AC-1, AC-2) ·
  mục trạng thái ở cột thứ hai (AC-10) · nơi ở cột thứ hai (AC-1, AC-4) · từ tìm của ⌘K điền ở cột Căn, Toà, Dự án
  (AC-7: từ lần ghi đầu tiên địa chỉ bỏ ba từ ấy và mang đúng bộ lọc đang bật) · đường dẫn mở lại (AC-7, AC-8) · góc nhìn đã lưu
  (AC-4, AC-7).
- Kiểu cột × lời: chữ · lựa chọn một, nhiều · trạng thái · có/không · giá bán, giá thuê, lẫn (AC-3) · diện tích · số đếm
  · ngày · danh sách tên · luật chưa đọc được (AC-2).
- Chỗ hiện: dải (AC-1) · tiêu đề cột (AC-5) · ô lọc (AC-6) · câu không có kết quả (AC-9) · địa chỉ (AC-7) · cột thứ hai
  (AC-10).
- Bỏ lọc: xoá chữ ở ô (AC-5, AC-7) · nút bỏ của chip (AC-1) · «Xoá tất cả» ở dải, ở câu không có kết quả (AC-4, AC-9).
- Biên: không lọc nào (AC-1) · không dòng khớp (AC-9) · trường lạ, cột người xem không có, thiếu dấu hai chấm, giá trị rỗng, trạng thái lạ trong địa chỉ (AC-8) · luật số hỏng do
  người gõ (AC-7) · cột kiểu người
  (AC-8) · đang mở góc nhìn đã lưu (AC-4, AC-7).
- Khổ và giao diện: 360 (AC-1, AC-6, AC-9) · 768 (AC-6) · 1024, 1440 (AC-1, AC-5, AC-6) · sáng, tối (AC-1).

## Đường đo

Ngưỡng sống của `opportunity.md` nối sang tiêu chí và bài đo — mỗi điều một bài đỏ khi phá:

- Dải «Đang lọc» hiện mọi bộ lọc đang bật bằng lời thường — số từ E1, E2, E11 · AC-1, AC-2 bảo đảm
- «Xoá tất cả» bỏ hết — số từ E4 · AC-4 bảo đảm
- Tiêu đề cột đang lọc có dấu — số từ E5 · AC-5 bảo đảm
- Mở lại đường dẫn thì ra đúng bộ lọc — số từ E7 · AC-7 bảo đảm · bỏ có tên: đang mở góc nhìn đã lưu thì đường dẫn
  không mang lọc chưa lưu (OOS-7)
- Đường dẫn không chứa tên người nào — số từ E8 · AC-8 bảo đảm
- Lọc số đọc «Từ … đến …» có đơn vị — số từ E2, E3 · AC-2, AC-3 bảo đảm
- Mọi ô lọc một chiều cao — số từ E6 · AC-6 bảo đảm
- Câu không có kết quả nêu các bộ lọc đang bật — số từ E9 · AC-9 bảo đảm
- Mục trạng thái ở cột thứ hai chỉ đổi cột của nó, giữ các lọc khác — số từ E10 · AC-10 bảo đảm

Bỏ có tên: phần UAT của ngưỡng không đo ở vòng này — UAT một lần khi hết lộ trình MVP (lời chủ kho); Cổng Giá trị đọc
bảng này khi ấy.

## Vai × Màn

Hàng này không quyết vai nào vào màn nào; khối ghi ai gặp phần đổi trên màn mà hợp đồng chạm.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — dải «Đang lọc», dấu tiêu đề, «Xoá tất cả», lọc vào đường dẫn, mục trạng thái giữ lọc khác (AC-1…10) | được — cùng một lưới và cùng cách lọc; đường dẫn nêu cột vai này không có thì hiện chip «không áp được» (AC-1…10) | được — cùng một lưới và cùng cách lọc (AC-1…10) | được — cùng một lưới và cùng cách lọc (AC-1…10) |

## Out of scope

- **OOS-1** — Mã mờ cho lọc theo người: Bảng hàng hôm nay không có cột kiểu người; vòng này chỉ giữ luật «không ghi cột
  kiểu người vào địa chỉ» (AC-8). Cột người đầu tiên vào Bảng hàng mang theo mã mờ của nó.
- **OOS-2** — Dải thẻ trạng thái trên bảng và việc dời trạng thái khỏi cột thứ hai — hàng IA-3
  (`cot-thu-hai-chi-noi-chon`).
- **OOS-3** — Lọc vào đường dẫn cho màn Đã gửi, Tuỳ chỉnh và các màn Lưới khác: dải, dấu, lời và «Xoá tất cả» là của
  khối lưới dùng chung nên có ở mọi màn Lưới; riêng việc ghi vào địa chỉ chỉ nối cho Bảng hàng.
- **OOS-4** — Đổi cú pháp gõ ở ô số («<=5», «2-5») hay thêm hộp chọn khoảng: giữ cách gõ của hàng 2e, chỉ thêm lời đọc.
- **OOS-5** — Đổi luật ⌘K (về Bảng hàng ở cách xem ban đầu, mã điền ở cột Căn) và luật góc nhìn đã lưu («đã đổi»).
- **OOS-6** — Sắp xếp, nhóm, cột ẩn vào đường dẫn: lời chủ kho chỉ nêu bộ lọc; ba thứ ấy vẫn theo góc nhìn đã lưu.
- **OOS-7** — Lọc chưa lưu trên một góc nhìn đã lưu vào đường dẫn: khi một góc nhìn đang mở, địa chỉ chỉ mang `view=`;
  người gõ thêm lọc rồi gửi đường dẫn thì người nhận thấy góc nhìn như đã lưu. Hai lối khác (ghi `filter=` cạnh `view=`;
  đổi lọc thì rời góc nhìn) đều phải viết lại tiêu chí đã ký của hàng 2c (AC-2: tải lại ra đúng như lúc lưu; AC-4 và
  Hỏi-5: góc nhìn đang mở giữ dấu «đã đổi» tới khi người lưu). Muốn gửi thì «Lưu thành mới» rồi gửi địa chỉ của góc nhìn ấy.

## Notes

- Lối đi của máy ở bước thiết kế, mỗi lối một dòng sổ có căn cứ: `decisions.jsonl`.
- Hỏi-1 (chỉ chủ kho quyết, dễ đảo): hình của dấu ở tiêu đề cột đang lọc — phễu lọc nhỏ (khuyến nghị) hay chấm. Phép đo
  của AC-5 không đổi theo câu trả lời.
- Tên trường trong `filter=` là tên của từ điển (như `Listing.listPrice`); đổi tên một trường về sau thì thêm một dòng
  vào bảng dịch đường dẫn cũ, như `OLD_LINK_WORD` của hàng 1v; đường dẫn cũ chưa dịch rơi vào chip «không áp được», không hỏng trang.
- Lối thoát «Xoá lọc» của khung không có kết quả giữ tên theo bảng trạng thái đã ký (`design/states.md`) và công thức
  bài màn (`tools/e2e_templates/recipes.ts`); nó và «Xoá tất cả» của dải chạy cùng một luật xoá.
- Các hồ sơ đã ký có bài đổi kỳ vọng vì nút «Xoá lọc» của thanh công cụ thành «Xoá tất cả» của dải, chip điện thoại đổi
  chữ và mục trạng thái không còn mở lại lưới: danh sách đúng ở kế hoạch thi công; mỗi hồ sơ một dòng «sửa sau ký» và ghim lại trước khi gộp.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-07:
  - Ngoài-1: Ai tự sửa tay đường dẫn nhắm vào cột Trạng thái với một trạng thái lạ thì lưới mở ra trống với chip «Trạng thái: …» thay vì bỏ qua.
  - Ngoài-3: Sau khi bấm «Tất cả hàng», dải có thể còn ghi «1 bộ lọc trong đường dẫn không áp được» dù đường dẫn đã sạch.
  - Ngoài-4: Mở một nơi ở cột thứ hai bằng thẻ mới, hay bấm trước khi trang sẵn sàng, khi đang gõ lọc dự án hay toà có thể ra lưới lọc theo chữ đã gõ.
  - Ngoài-6: Bài kiểm đơn vị của dải trên điện thoại dựng danh sách bằng tay nên có thể vẫn xanh khi giao diện thật đổi.
  - Ngoài-7: Ô «trạng thái lạ không bị đếm vào chip» trong bảng kiểm là hằng, không đo, nên đếm nhầm về sau không làm bài đỏ.
  - Ngoài-8: Bài kiểm «Xoá tất cả» trên góc nhìn đã lưu không chứng minh bộ lọc thật sự bị xoá.
- Việc tách ra ở Cổng Bằng chứng (Ngoài-5, mở hợp đồng mới): chuyển sang đăng nhập chỉ giữ `filter=` đầu tiên, nên đường
  dẫn nhiều bộ lọc mở sau đăng nhập mất các bộ lọc còn lại.
