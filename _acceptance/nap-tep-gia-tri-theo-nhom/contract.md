---
schema_version: 1
feature: Nạp tệp hỏi mỗi nhóm giá trị một lần cho cả cột, câu trả lời vào từ điển của sàn, lần sau cùng dạng không hỏi lại
slug: nap-tep-gia-tri-theo-nhom
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui]
screens: [nhap-tep]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-18
design_doc: docs/superpowers/specs/2026-12-18-nap-tep-gia-tri-theo-nhom-design.md
---

# Acceptance Contract: nap-tep-gia-tri-theo-nhom

> Số «hôm nay» đo ngày 18/12 trên mã NT-C (`d7b6deb3a`, nay đã gộp vào main `fe0605834`) bằng hai bài đo ngoài kho
> (`.acceptance-runs/dieu-phoi-studio/nhap-nt-c2/do/`): tệp `dang-that.xlsx` và một bảng 1.515 dòng dựng tay (53 cách viết
> pháp lý, 26 cách viết hoàn thiện, không dữ liệu thật).

## Context

Hàng lộ trình NT-C2 (đợt `nap-tep-1`, mã GT1, GT2; mốc Ra mắt 21/12; Cổng Đáng «Build cả sáu», 17/12). Đứng trên NT-C: cùng
`mark.ts`, `table.ts`, `ui/value-questions.tsx`.

Đo trên mã NT-C, ba điều khác giả định của hàng lộ trình:

1. **Cột Pháp lý không sinh câu hỏi nào.** `Listing.legalStatus` là chữ tự do (`ontology/entities/listing.yaml`), nên 53 cách
   viết đi thẳng vào tin: bảng mẫu ghi **52 chữ khác nhau** ở pháp lý của tin, 0 câu hỏi. Cái giá hôm nay là dữ liệu bẩn
   (lọc Bảng hàng theo pháp lý vô dụng), không phải câu hỏi.
2. **Cột Hoàn thiện chưa có đích chuẩn ở nạp tệp.** `finishLevel` (NT-F) có trong ontology nhưng chưa là đích của
   `targets.ts` (NT-D). Lần nạp đầu, cột thành trường riêng chọn một: 26 cách viết thành **13 lựa chọn**, «Thô» và «Thô.»
   là hai lựa chọn, 0 câu hỏi. Lần nạp sau, khi sàn đã có trường «Hoàn thiện» bốn lựa chọn: **11 câu hỏi**, mỗi câu một
   chữ, ô nhập gõ tay.
3. **Câu hỏi thật của tệp dạng thật là Loại căn.** `dang-that.xlsx` (1.515 dòng): 6 câu hỏi giá trị, cả 6 ở cột Loại căn
   (LK, SH, LK-XK, LK GÓC, SL, TL), và lần nạp sau hỏi lại đủ 6, vì chữ của thuộc tính căn không vào từ điển của sàn (phán
   G-2711-4, ghi ở `tests/db/nhap-excel.db.test.ts` «NOT_REMEMBERED»).

Hàng này: gộp biến thể trước khi hỏi, hỏi một lần mỗi nhóm bằng nút chọn (không gõ tay), câu trả lời vào từ điển của sàn,
lần sau cùng dạng không hỏi. Không dùng AI (nghĩa chữ viết tắt, như «SH» là «Sổ hồng», là NT-J).

## Criteria

- AC-1: Given một cột có đích, When máy gộp chữ của cột, Then hai chữ chung một nhóm khi chỉ khác hoa thường, dấu thanh,
  dấu cách thừa, hay dấu câu và ký hiệu không mang nghĩa («Sổ hồng», «SỔ HỒNG», «sổ  hồng.», «Sổ-hồng» là một nhóm); chữ khác
  nhau một từ trở lên là hai nhóm («Thô» và «Bàn giao thô», «LK» và «LK GÓC»); dấu mang nghĩa (`? < > + ~ ≤ ≥ % =`) giữ
  nhóm riêng («Sổ hồng?» khác «Sổ hồng»); ô có thể chứa dữ liệu người hay câu nghi ngờ khác của NT-C không vào nhóm nào và
  giữ câu của NT-C. [Hỏi-1]
- AC-2: Given một nhóm chưa đọc ra giá trị ở cột có tập giá trị đóng (trạng thái, lý do ngừng, hướng, loại căn, phí, nội
  thất, người ở, hay trường riêng chọn một), When người mở bước Giá trị và mã, Then nhóm là đúng một câu: cách viết nhiều ô
  nhất, tối đa ba cách viết khác, số ô; trả lời bằng nút chọn trong các giá trị của cột hoặc «Giữ chữ gốc», không ô gõ tay;
  câu trả lời áp cho mọi ô của nhóm trong cột ấy, không áp sang cột khác.
- AC-3: Given người đã trả lời một nhóm ở AC-2, When Áp xong, Then mỗi cách viết của nhóm (tối đa 40 ký tự, không mang dữ
  liệu người) vào từ điển của sàn với giá trị đã chọn, ở mọi cột tập đóng mà nạp tệp hỏi, kể cả bốn cột hôm nay không
  nhớ: Loại căn, Phí, Nội thất, Người ở [Hỏi-3]; «Giữ chữ gốc» không vào từ điển; hoàn tác
  lần nhập gỡ đúng các chữ lần ấy thêm; sàn khác không đọc được (bộ kiểm cách ly). (cross-layer)
- AC-4: Given cùng tệp nạp lần hai ở cùng sàn, hay một tệp cùng dạng có cách viết mới chỉ khác chữ đã nhớ ở hoa thường, dấu
  thanh, dấu cách hay dấu câu không mang nghĩa, When máy đọc, Then không còn câu hỏi giá trị nào cho nhóm đã trả lời; ở sàn
  khác cùng tệp hỏi lại như lần đầu. (cross-layer)
- AC-5: Given cột thành trường riêng chọn một mới tạo từ tệp, When máy dựng lựa chọn, Then mỗi nhóm là một lựa chọn mang
  cách viết nhiều ô nhất, mọi ô của nhóm nhận lựa chọn ấy, và sau Áp các cách viết khác vào từ điển của sàn như AC-3.
  (cross-layer)
- AC-6: Given cột chữ tự do có đích chuẩn (Pháp lý, Tài chính), When máy đọc, Then [theo Hỏi-2; khuyến nghị] ô của một nhóm
  ghi vào tin bằng cách viết nhiều ô nhất của nhóm, dấu «Máy sửa», không hỏi; nhóm chỉ có một cách viết giữ nguyên.
- AC-7: Given bộ tệp thử theo dạng tệp thật có đáp án viết tay (`dang-that.xlsx` và một tệp mới có 53 cách viết pháp lý, 26
  cách viết hoàn thiện), When tệp đi qua cửa xem trước rồi Áp thật hai lần ở một sàn, Then số câu hỏi giá trị và số cách viết
  ghi vào tin đạt bảng ngưỡng ở mục Đường đo; không ô nào mất; tệp không có biến thể đọc ra giống hệt trước khi sửa.
  (cross-layer)

## Vai × Màn

Hàng này không đổi vai nào vào màn nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — trả lời nhóm | chặn — không có mục Nạp tệp | được — trả lời nhóm | chặn — không có mục Nạp tệp |

## Coverage

- Trục cách viết khác nhau: hoa thường · dấu thanh · dấu cách · dấu câu ở rìa · dấu câu giữa · thêm một từ · viết tắt →
  AC-1 (ma trận E1).
- Trục loại cột: tập đóng chuẩn · loại căn · trường riêng chọn một đã có · trường riêng chọn một tạo mới · chữ tự do chuẩn ·
  trường riêng chữ · cột bỏ → AC-1, AC-2, AC-5, AC-6 (E1, E2).
- Trục câu trả lời: chưa trả lời · chọn giá trị · Giữ chữ gốc · trả lời rồi đổi · đổi đích của cột sau khi trả lời → AC-2,
  AC-3 (E2, E3).
- Trục lần nạp: lần đầu · lần hai cùng sàn · lần hai sàn khác · sau hoàn tác → AC-3, AC-4 (E3).
- Trục giáp NT-C: ô có thể là số điện thoại · giá lệch xa · ô Excel đổi thành ngày · số đọc hai cách → không vào nhóm (E1).
- Trục lớp: hàm thuần · màn (jsdom) · máy chủ (Postgres) · trình duyệt 1024 và 1440 → mọi AC.

## Đường đo

Số «hôm nay» đo trên `d7b6deb3a`. Ngưỡng [đề xuất], chủ kho chốt ở Hỏi-4.

| Thước | Hôm nay | Ngưỡng đề xuất | Số từ | Bảo đảm bởi |
| --- | --- | --- | --- | --- |
| Câu hỏi giá trị, Loại căn, `dang-that.xlsx`, lần hai | 6 | 0 | E4 | AC-3, AC-4 |
| Câu hỏi giá trị, Hoàn thiện (trường có 4 lựa chọn), lần đầu | 11 | ≤ 9 (số nhóm theo AC-1 ngoài 4 lựa chọn) | E4 | AC-1, AC-2 |
| Câu hỏi giá trị, Hoàn thiện, lần hai | 11 | 0 | E4 | AC-4 |
| Lựa chọn của trường Hoàn thiện tạo mới | 13 | = số nhóm theo AC-1 trên tệp thử | E4 | AC-5 |
| Cách viết pháp lý khác nhau ghi vào tin (53 cách viết) | 52 | = số nhóm theo AC-1 (bảng mẫu: 20) | E4 | AC-6 |
| Câu hỏi giá trị, Pháp lý | 0 | 0 (không thêm câu nào) | E4 | AC-6 |
| Ô mất | 0 | 0 | E4 đếm độc lập | AC-7 |

Mỗi thước một dòng (số từ đâu · AC nào bảo đảm):

- Câu hỏi giá trị ở Loại căn, `dang-that.xlsx`, lần nạp hai: hôm nay 6 → 0 · số từ E4 · AC-3, AC-4.
- Câu hỏi giá trị ở Hoàn thiện lần đầu, sàn B có trường bốn lựa chọn: hôm nay 11 → ≤ 9 · số từ E4 · AC-1, AC-2.
- Câu hỏi giá trị ở Hoàn thiện lần nạp hai, sàn B: hôm nay 11 → 0 · số từ E4 · AC-4.
- Lựa chọn của trường Hoàn thiện tạo mới, sàn A trống: hôm nay 13 → bằng số nhóm theo AC-1 · số từ E4 · AC-5.
- Cách viết pháp lý khác nhau ghi vào tin (53 cách viết): hôm nay 52 → bằng số nhóm (bảng mẫu 20) · số từ E4 · AC-6.
- Câu hỏi giá trị ở Pháp lý: hôm nay 0 → 0 · số từ E4 · AC-6.
- Ô mất: hôm nay 0 → 0 · E4 đếm độc lập · AC-7.

«Chữ thừa» của ô cơ hội (Cổng 0) đọc là dấu câu và ký hiệu không mang nghĩa (Hỏi-1). Chữ khác nhau một từ («Thô» và «Bàn
giao thô») vẫn là hai nhóm: hiểu chúng cùng nghĩa là việc của NT-J; vế ấy của ngưỡng Cổng 0 không đo ở hàng này.

Giảm từ 11 xuống 9 ở lần đầu là ít: phần lớn biến thể còn lại là viết tắt («HT», «HTCB», «SH»), chỉ AI hay người hiểu
được. Lợi chính của hàng là lần hai 0 câu và trả lời bằng nút.

## Out of scope

- Hiểu chữ viết tắt và chữ khác từ («SH» là «Sổ hồng», «Full» là «Hoàn thiện») — NT-J (AI trên nhóm giá trị).
- Tách ô nhiều nghĩa — NT-C3.
- Đích chuẩn «Hoàn thiện» (`finishLevel`) ở nạp tệp — NT-D; ở hàng này cột hoàn thiện là trường riêng.
- Biến pháp lý thành tập giá trị đóng: đổi ontology, chủ kho soi riêng.
- Gộp nhóm giữa hai cột khác nhau, hay giữa hai sàn.
- Sửa từ điển của sàn ngoài màn Nạp tệp (màn lớp riêng 7e đã có).

## Notes

- Không migration: `company_value_aliases` đã có (migration 010). Khả năng phải đổi `valueSetOf` ở `company-config/rules.ts`
  để nhận Loại căn, Phí, Nội thất, Người ở (Hỏi-3), và đổi bài «NOT_REMEMBERED» trong `tests/db/nhap-excel.db.test.ts`;
  màn lớp riêng 7e sẽ liệt cả chữ của bốn cột ấy.
- Đổi màn: câu hỏi giá trị đổi từ ô gõ tay sang nút chọn. Trước Cổng Phạm vi phải có bản bấm được (S1-D, `design-pass`)
  ở 1024 và 1440, sáng và tối.
- Vùng đã khai (`hang vung`, 18/12): `src/modules/imports/{mark,table,targets}.ts`, `src/modules/imports/ui/{value-questions,copy}`, `src/modules/imports/store.ts` (chỉ `learnAtEnd`), `wiki/entities/company-value-alias.md`,
  `src/modules/company-config/rules.ts`, `tests/nhap-excel-gia-tri.test.ts`, `tests/nhap-excel-hoc.test.ts`, tệp thử mới
  `tests/fixtures/nhap-excel/gia-tri-nhom/`, bài DB mới. Không chạm `store.ts` ngoài `learnAtEnd` (NT-C3, NT-K2 giữ phần ghi lô).
- Chỗ giáp với NT-C, đọc trên main `fe0605834` (NT-C gộp ở #335):
  1. Chỉ câu `unknown-value` của cột tập đóng vào nhóm. Câu nghi ngờ của NT-C (`isAskedReason` trong `table.ts`: số điện
     thoại có thể, giá lệch xa, ô thành ngày, số đọc hai cách) giữ nguyên một câu mỗi chữ, ô nhập như cũ, không nhớ.
  2. Khoá trả lời giữ nguyên `choices.values[valueKey(cột, chữ)] = {value, remember}`. Câu trả lời nhóm ghi cùng một
     giá trị cho khoá của mọi cách viết trong nhóm; máy chủ đọc như nay, không đổi lược đồ câu trả lời.
  3. Nhánh nạp mã căn (`unit-many`, `unit-repeated`, `unit-missing`) và câu cột (`column`) của `value-questions.tsx`
     không đổi.
  Bản nháp 18/12 đọc ở đỉnh vòng 3 chưa đẩy của NT-C (`beaaba62a`) có nhánh «Đưa vào tin» (`PUT_IN_LISTING`); main không
  có nhánh ấy, nên hàng này không chạm nó.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-20:
  - Ngoài-1: Bài canh tốc độ nạp tệp lớn chỉ bắt được chậm do nhiều cách viết của sàn; một nguồn chậm khác sẽ không làm nó đỏ.
  - Ngoài-2: Tên bị che ở một dòng và cùng tên ở dòng khác chỉ được chứng với chữ thường; dạng bỏ dấu, chữ «đ» khác hay thừa khoảng trắng chưa có bài thử.
  - Ngoài-5: Bài thử «không nhớ cách viết của trường chọn một vừa tạo» chỉ kiểm chiều không, chưa có bài đối chứng cho thấy vòng nhớ thật sự chạy.
  - Ngoài-6: Bài thử «gửi Pending thì không nhớ» chỉ kiểm chiều không, chưa có bài đối chứng gửi một trạng thái được nhớ.
  - Ngoài-9: Bài thử «trường chữ của sàn không hỏi theo nhóm» chưa kiểm cột đã ghép vào trường chữ và chữ được giữ.
  - Ngoài-10: Luật ImportRun trong ontology và trang wiki ImportRun chưa theo kịp các luật nạp mới; chữ ở đó đang nói khác code.
  - Ngoài-12: Bảng đổi giá trị chuẩn sang nhãn và các tập giá trị đóng ở màn lớp riêng là bản chép thứ hai, chưa nối về bản gốc.
