---
schema_version: 1
feature: Nạp tệp đọc đúng nghĩa ô có/không — ghi chú của tin không nói ngược ô gốc, «đã cọc» không thành có, «N/A» là ô trống
slug: nap-tep-co-khong-doc-dung-nghia
risk_tier: T3
surfaces: [ui, backend]
screens: [nhap-tep]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-22
design_doc: docs/superpowers/specs/2026-12-22-nap-tep-co-khong-doc-dung-nghia-design.md
owner: phanlemanh@gmail.com
---

# Acceptance Contract: nap-tep-co-khong-doc-dung-nghia

## Context

Chủ kho ký `nap-tep-co-khong-giu-chu` ngày 22/12 và chọn «mở hợp đồng mới» cho Ngoài-2 («N/A»), Ngoài-13 («Chưa có») và
Ngoài-14 («đã cọc»). Lỗi AC-1 của hàng ấy ghi thành giới hạn đã biết, sửa ở đây. Mục tiêu: xong trước khi các sàn nạp tệp
thật ngày 25/12.

Phạm vi là trường riêng kiểu có/không của sàn (`field.kind === "boolean"`). Đo ngày 22/12 trên mã của PR #405 (8cee48652),
gọi thẳng `planSplit` và `readYesNoPart`:

| Ô | Trường | Nay ghi vào trường | Nay ghi vào ghi chú | Sai ở đâu |
| --- | --- | --- | --- | --- |
| «Chưa có», «Không có», «k có» | Sổ hồng riêng | không | «có» | ghi chú ngược nghĩa |
| «Chưa cọc», «chưa bán», «chưa cho thuê» | Chính chủ | không | «cọc», «bán», «cho thuê» | ghi chú ngược nghĩa |
| «không có người ở» | Thang máy | không | «có người ở» | ghi chú ngược nghĩa |
| «Có rồi», «Đã có» | Sổ hồng riêng | có | «rồi», «có» | chữ thừa |
| «đã cọc», «đã thuê», «đã đặt cọc» | Chính chủ | có | «cọc», «thuê», «đặt cọc» | giá trị sai, không ai hỏi |
| «N/A», «n.a.» | Thang máy | không | «A», «.a.» | giá trị đoán bừa, chữ rác |
| «có ảnh/video», «có điện và nước» | tên trùng ô | có | «video», «nước» | trái AC-1 đã duyệt của #405 |

Ranh giới với NT-S (`nap-tep-trang-thai-da-giao-dich`, dãy C): ô «đã cọc» ở trường có/không là việc của hàng này, ở cột
trạng thái là việc của NT-S. Dãy C xác nhận 22/12: hai hàng không trái nhau và không sửa chung tệp mã nào.

## Criteria

- **AC-1** — Given trường có/không tên không có chữ «có», When ô là từ có/không kèm các từ cùng ý đứng liền sau («chưa có»,
  «không có», «đã có», «có rồi», «đã có rồi»), có hay không kèm chữ của tên trường («chưa có sổ» ở «Sổ hồng riêng»), Then
  trường nhận đúng có/không, không thêm ghi chú, không câu hỏi.
- **AC-2** [theo Hỏi-1] — Given phần ô bắt đầu bằng từ phủ định và còn chữ khác không nằm trong tên trường, không có dấu
  tách ở giữa («chưa cọc», «không có người ở»), When đọc, Then trường là không và ghi chú giữ nguyên cả cụm, kể cả từ phủ
  định. Chữ sau dấu tách («Không, chủ đi vắng») vào ghi chú như #405.
- **AC-3** (cross-layer) [theo Hỏi-2] — Given ô MỞ ĐẦU bằng «đã» ngay trước một chữ giao dịch (cọc, đặt cọc, bán, thuê, cho thuê,
  giao dịch) mà tên trường không có chữ ấy, When Áp xong, Then trường để trống, không phải có, và tin giữ nguyên cả ô («đã cọc»,
  «đã cọc, không») ở ghi chú; ô không có chỗ ghi chú thì hỏi cả ô. Tên trường tự nói chữ ấy («Đã cọc») thì đọc là có như trước.
  Cụm giao dịch đứng SAU một câu trả lời không xoá câu trả lời ấy: «có đã cọc» và «có, đã cọc» ra có, «không, đã cọc» ra không,
  ghi chú đều là «đã cọc» nguyên cụm. Ô báo bán («đã bán», «có, đã bán») giữ đáp án của #405; ô «đã cọc» vẫn được đếm.
- **AC-4** [theo Hỏi-3] — Given ô chỉ gồm một cách viết «không có dữ liệu» (N/A, n/a, N.A., n.a., NA, không phân biệt hoa thường),
  When đọc, Then trường để trống, không ghi chú, không câu hỏi. Cách viết ấy đứng đầu ô không bao giờ là từ phủ định: «N/A chờ sổ»,
  «N/A, chưa đo» ra trường trống và ghi chú giữ nguyên cả ô. «n» và «no» đứng một mình vẫn là không.
- **AC-5** — Given tên trường có «/», «,» hay «và», When mọi chữ của ô sau từ có/không đều có trong tên trường, dù ô có dấu tách
  («có ảnh/video», «không điện và nước»), Then ô đọc như một câu trả lời, không cắt, không ghi chú. Ô có phần nói ngược
  («có điện, chưa nước») vẫn cắt và phần ấy vào ghi chú nguyên cụm.
- **AC-6** — Given các bài đã ký của #405, NT-C3 và hàng 11, When chạy lại, Then mọi đáp án giữ nguyên, trừ đúng bảy đáp án ở bảng
  «Đáp án đã ký sẽ đổi»; không ca nào bị bớt.
- **AC-7** — Given mọi ô của ma trận hàng này, ma trận #405 và mọi ô bắt đầu bằng từ có/không trong bộ tệp thử của kho, When
  đọc, Then mỗi chữ của ô có mặt, đúng thứ tự, ở giá trị, chữ tên trường, ghi chú, đề xuất hoặc câu hỏi cả ô. Chỉ hai ngoại lệ: ô
  nằm trọn trong danh sách AC-4 bỏ chữ có chủ ý; chuỗi từ cùng ý liền sau từ đầu (AC-1) tính là phần của giá trị.
- **AC-8** (cross-layer) — Given ô AC-2 hay AC-3 có tên người, số điện thoại, hoặc là bản sao của ô bị che, When Áp xong ở lô thường
  và lô cuối, Then ô không tách, và ghi chú của tin không có tên hay số ấy.
- **AC-9** (ui) — Given bước «Giá trị và mã» của màn Nạp tệp, When tệp có ô «đã cọc», «chưa cọc», «chưa có» và «N/A», Then màn nói rõ
  từng chữ đi đâu: ô «đã cọc» ở trường «Chính chủ» có dòng «Chính chủ để trống — ô không ghi có hay không» rồi dòng «đã cọc» vào ghi chú; «chưa cọc» có cả «chưa» vào trường và «chưa cọc» vào
  ghi chú; «chưa có» và «N/A» không để lại khung rỗng. Tiêu đề khối là «Chữ của ô đi vào đâu»;
  câu giải thích là «Mỗi ô dưới đây ghi rõ chữ nào vào trường, chữ nào vào ghi chú. Chữ báo đã bán chỉ thành đề xuất.» Dòng «để trống» chỉ hiện ở cột có/không
  có phần đọc rỗng và có chữ vào ghi chú, không ở loại cột nào khác (chủ kho chọn ba câu này ngày 22/12).

### Đáp án đã ký sẽ đổi (AC-6)

Đọc hết các bài của #405 ngày 22/12. Cả bảy đều do AC-2; không đáp án nào đổi vì AC-1, AC-3, AC-4 hay AC-5.

| Bài | Ô | Ghi chú cũ | Ghi chú mới |
| --- | --- | --- | --- |
| ma trận `markTable` | «chưa-sold» | «-sold» | «chưa-sold» |
| ma trận `markTable` | «chưa: sold» | «: sold» | «chưa: sold» |
| ma trận `markTable` | «chưa có sold» | «có sold» | «chưa có sold» |
| ma trận `markTable` | «chưa sold» | «sold» | «chưa sold» |
| ma trận `markTable` | «không bán rồi» | «bán rồi» | «không bán rồi» |
| `readYesNoPart` | «chưa có ảnh?» | «có ảnh?» | «chưa có ảnh?» |
| màn, bước 3 | «chưa sold» | «sold» | «chưa sold» |

## Vai × Màn

Hàng này không đổi vai nào vào màn nào (chép từ NT-C3).

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — nhận / bỏ đề xuất | chặn — không có mục Nạp tệp | được — nhận / bỏ đề xuất | chặn — không có mục Nạp tệp |

## Coverage

- Từ đầu ô: có · không/chưa/k · đã · rồi · «N/A» và các cách viết.
- Phần theo sau: không có · từ cùng ý · chữ tên trường · chữ giao dịch · chữ khác · chữ báo bán · từ trái ý.
- Vị trí cụm giao dịch: đầu ô · sau câu trả lời có · sau câu trả lời không; có và không có dấu tách.
- Nối: dấu cách · dấu tách.
- Tên trường: có chữ «có» · không · có dấu tách · tự nói chữ giao dịch.
- Chỗ ghi chú: có · không. Lô: thường · cuối. Dữ liệu người: không · số · tên · bản sao của ô bị che.

Thước CE: mỗi ô của tích «từ đầu ô × phần theo sau × nối» có đúng một đáp án viết trước ở E1, hoặc một dòng nói vì sao không tồn tại.
Từ trái ý («có không», «có/không») có đáp án bằng hành vi hôm nay (Ngoài phạm vi, mục hai).

## Đường đo

Không có `opportunity.md`: hàng mở từ chữ ký của #405, không qua Cổng Đáng. Ngưỡng là không ghi chú nào ngược nghĩa, đo bằng E1 và E3.

## Out of scope

- Tin đã nạp trước hàng này: không sửa lại ghi chú hay giá trị cũ.
- Ô có hai từ trái nhau («có/không», «có không») vẫn đọc theo từ đầu: chủ kho đã ghi giới hạn này khi ký #405 (Ngoài-15).
- Cột trạng thái ghi «Đã cọc», «Đã bán», «Đang thuê»: NT-S.
- «đã» trước chữ không phải giao dịch («đã xác nhận», «đã sửa») vẫn đọc là có và chữ sau vào ghi chú, như #405.
- Câu hỏi cả ô: người trả lời xong thì tin nhận câu trả lời, không nhận chữ gốc của ô, như mọi câu hỏi hôm nay.
- Bảng bước 4 «Xem trước» in chữ gốc của ô: giới hạn đã duyệt của #405.
- «K/C», «Y/N» và các cách viết tắt khác ngoài danh sách AC-4.

## Notes

- Hạng T3: đổi luật trong `ontology/entities/ImportRun.yaml` và đổi thứ ghi vào tin.
- Tệp mã: `src/modules/imports/guess.ts`, `src/modules/imports/split-cell.ts`, và hàm `splitGroupsOf` của `src/modules/imports/ui/value-questions.tsx` (bỏ
  khung rỗng của «N/A», AC-9; giám sát mở ngày 22/12) cùng dòng «để trống» ở `SplitBox`; ba câu chữ ở `src/modules/imports/ui/copy.ts` (giám sát mở ngày 22/12). Khung rỗng mới suy từ đọc mã: bài màn phải thấy nó đỏ trước khi sửa; không tái hiện
  được thì bỏ phần sửa ấy, tệp màn giữ nguyên. Cần tệp khác thì xin trước.
- Mã viết sau khi #405 vào main. Không khai eval riêng cho `make e2e` (chủ kho, 22/12).
- Tác động ngoài cột có/không (sửa sau vòng 1, giám sát đồng ý ngày 22/12): ở mọi cột có tách ô, «đã bẩn», «bạn rồi», «bán rời» không còn được đề xuất là đã bán; «đã bán», «bán rồi» và bản viết không dấu vẫn được đề xuất. Ô viết dấu dạng tách rời
  (NFD) và ô có «m²» («80 m², đã bán») nay được tách như ô thường; ô có tên hay số điện thoại vẫn giữ nguyên. Lên thẻ Cổng
  Bằng chứng thành một mục riêng: cách máy đọc ô có tách chữ.
- Lượt chấm đọc riêng: hàm `holdsPersonalData` của `src/modules/imports/split-cell.ts` canh dữ liệu người trước khi tách ô.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-23:
  - Ngoài-1: Khi nạp cột mới toàn chữ như «đá», «cổ điển», máy có thể đề xuất nhầm đó là cột có/không. Sau đó máy không đọc được các ô ấy và hỏi lại người nạp.
  - Ngoài-2: Hôm nay người dùng không gặp gì khác. Nếu sau này ai sửa làm máy lẫn các chữ khác dấu (như «nó» với «no», «đá» với «đã»), bộ kiểm tự động có thể không báo.
  - Ngoài-3: Hôm nay người dùng không gặp gì khác. Một ca kiểm cho ô có hai câu trả lời như «Không – có» sẽ không tự báo nếu sau này máy đọc những ô đó sai đi.
  - Ngoài-4: Một cột chỉ gồm các ô như «đã cọc», «đã thuê», «N/A» vẫn có thể được gợi ý là cột có/không, dù khi nạp thì các ô ấy để trống trường.
  - Ngoài-5: Phần kiểm lại các đáp án đã ký không chạy hai nhóm bài ghi vào tin thật, nên một sai lệch ở đó có thể không bị phát hiện trong đợt nghiệm thu này dù báo cáo đếm đủ.
  - Ngoài-6: Chưa có bằng chứng rằng phép kiểm sẽ báo động nếu riêng đợt nạp cuối đọc sai ô có/không.
  - Ngoài-7: Một vài tổ hợp tên trường và chữ «bán» chưa được kiểm, dù hiện chạy đúng; sau này nếu hỏng thì có thể không ai được báo.
  - Ngoài-8: Một phép kiểm cho ô mang hai câu trả lời còn lỏng, nên vài sai lệch ở loại ô này có thể không bị phát hiện sau này.
  - Ngoài-9: Phép kiểm chỉ bảo đảm tin không tự chuyển sang đã đóng; nếu nạp tệp tự đổi tin sang một trạng thái khác thì phép này không báo.
