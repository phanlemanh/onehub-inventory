---
schema_version: 1
feature: Nạp tệp không mất chữ ở trường có/không riêng — giá trị có/không vào trường, chữ còn lại vào ghi chú của tin hoặc thành câu hỏi
slug: nap-tep-co-khong-giu-chu
risk_tier: T3
surfaces: [ui, backend]
screens: [nhap-tep]
status: approved
approved_by: Phan Le Manh
approved_at: 2026-12-22
design_doc: docs/superpowers/specs/2026-12-21-nap-tep-co-khong-giu-chu-design.md
owner: phanlemanh@gmail.com
---

# Acceptance Contract: nap-tep-co-khong-giu-chu

> NHÁP của dãy A, 21/12. Soạn ngoài nhánh, trong lúc chờ #391 (NT-C3) gộp. Đọc mã trên nhánh NT-C3 `c59d9f13b`.
> Khi #391 vào main: cắt nhánh từ main, chép tệp này vào `_acceptance/nap-tep-co-khong-giu-chu/`, rồi chạy S1 đủ bước
> (đường nền, luật sản phẩm, tra tri thức, quét hình thái, gap-probe) trước Cổng Phạm vi. `owner` điền bằng
> `git config user.email` lúc mở hồ sơ.

## Context

Mục Ngoài-A ở Cổng Bằng chứng của NT-C3 (sổ `nap-tep-tach-o-nhieu-nghia`, dòng `Ngoài-A: mở hợp đồng mới`, 21/12). Chủ kho
chọn «mở hợp đồng mới». Giám sát xếp đây là hàng đầu của dãy A, vì là mục mất dữ liệu.

Lỗi: trường riêng kiểu có/không (`field.kind === "boolean"`) đọc ô bằng `readYesNo` (`src/modules/imports/guess.ts:63`).
Hàm này chỉ xét chữ đầu của ô. Đường ghi gọi nó ở `src/modules/imports/cell-value.ts:385`. Hàm có từ hàng 11
(`2822af696`).

Đo ngày 21/12 trên nhánh NT-C3, gọi thẳng các bộ đọc:

| Ô | Bộ đọc | Ra |
| --- | --- | --- |
| «Có, chủ k nghe máy» | `readYesNo` | `true` — phần sau mất, không câu hỏi |
| «có 2 ảnh, thiếu sổ» | `readYesNo` | `true` — «2 ảnh, thiếu sổ» mất |
| «Không, đã bán» | `readYesNo` | `false`; qua `markTable` của NT-C3, «đã bán» thành đề xuất (không mất) |
| «có ảnh» (trường «Có ảnh») | `readYesNo` | `true` — đúng ý hàng 11 |
| «85, view sông» | `readNumberText` | `null` → câu hỏi `wrong-kind`, không mất |
| «12/11/2026, chủ k nghe máy» | `readDate` | `null` → câu hỏi `wrong-kind`, không mất |

Chỉ bộ đọc có/không đọc một phần ô rồi bỏ phần còn lại mà không hỏi. NT-C3 đã có luật tách ô cho trường riêng
(`splitKindOf` → `field`), nhưng kiểu `field` chỉ rút chữ báo bán (`split-cell.ts`, `planSplit`, nhánh
`kind === "field"`). Ô «Không, đã bán» vì vậy được tách: chữ báo bán thành đề xuất và «Không» đọc ra `false`. Ô
«Có, chủ k nghe máy» không có chữ báo bán, nên không tách và mất «chủ k nghe máy». Bài quét của NT-C3 ghi giới hạn này ở
`tests/db/nhap-tep-tach-o.db.test.ts:368` («Có sổ riêng»).

Kho không giữ chữ gốc của từng ô sau khi nạp: `import_runs` chỉ giữ tên tệp, chữ ký cột và lựa chọn. Tin đã nạp trước hàng
này chỉ lấy lại được phần mất nếu chủ kho còn tệp gốc (Hỏi-2).

## Criteria

- **AC-1** (không đổi điều đang đúng) — Given trường riêng có/không của sàn, When ô chỉ có một từ có/không («có», «c»,
  «x», «rồi», «k», «ko», «chưa», «không», «1», «0»), hoặc từ ấy kèm chữ mà MỌI chữ đều có trong tên trường («có ảnh» ở trường
  «Có ảnh», «chưa có ảnh», «k có sổ» ở trường «Có sổ») [theo Hỏi-1], Then ô đọc ra `true`/`false` y như trước, không ghi
  chú, không câu hỏi.
- **AC-2** (cross-layer) — Given trường riêng có/không và tệp có chỗ đi cho ghi chú (cột ghi chú của tệp, hoặc trường «Ghi
  chú» của sàn), When ô có từ có/không ở đầu và chữ khác sau đó («Có, chủ k nghe máy», «có 2 ảnh, thiếu sổ»), Then giá trị
  có/không vào trường, và phần chữ còn lại vào ghi chú — chỉ cần một chữ sau từ có/không không có trong tên trường
  thì CẢ đuôi vào ghi chú («có 2 ảnh» ở trường «Có ảnh» → ghi chú «2 ảnh», không phải «2») của tin theo đúng cách nối của NT-C3. Áp dụng xong, đọc lại tin thấy
  cả hai.
- **AC-3** (cross-layer) — Given cùng ô ấy mà ghi chú không có chỗ đi (`note-no-field`, hoặc ghi chú quá dài:
  `note-too-long`), When xem trước, Then ô thành câu hỏi theo cả ô, khoá `valueKey(cột, ô)`, như ô tập đóng đang hỏi ở
  NT-C3. Người trả lời thì câu trả lời ghi vào tin. Không trả lời thì trường để trống như mọi câu hỏi chưa trả lời; không
  có giá trị nào được đoán. Ô mà phần đầu không bắt đầu bằng từ có/không («chủ nói có», «chủ k nghe máy, có»), hay không
  có từ có/không nào, thì không tách và hỏi `wrong-kind` như trước — không đoán giá trị từ một chữ ở giữa ô.
- **AC-4** — Given ô có/không có chữ báo bán («Không, đã bán», «có sổ, đã bán»), When xem trước, Then chữ báo bán thành
  đề xuất đổi trạng thái chờ người như NT-C3, giá trị có/không vào trường. Chữ còn lại, nếu có, đi theo AC-2 hoặc AC-3.
- **AC-5** — Given mọi ô của ma trận AC-1…AC-4 và bộ tệp thử, When đọc, Then mỗi ký tự không phải dấu phân cách của ô gốc
  nằm ở đúng một nơi: giá trị có/không, chữ trùng tên trường (AC-1), ghi chú, đề xuất trạng thái, hoặc câu hỏi theo cả
  ô. Không có nơi thứ sáu.
- **AC-6** (cross-layer) — Given ô có/không mang dữ liệu người (số điện thoại, tên, bản sao của ô bị che), When xem trước, Then ô không
  tách và giữ câu hỏi của NT-C (luật `holdsPersonalData`). Ghi chú không chứa tên hay số, ở bản xem trước lẫn ở tin sau Áp dụng, cả lô thường và lô cuối.
- **AC-7** — Given các kiểu trường riêng còn lại (chữ, số, ngày, chọn một), When ô có chữ thừa sau giá trị, Then bảng quét
  cả lớp (luật 56) cho mỗi kiểu một dòng: chữ đi đâu, bài thử nào chứng. Kiểu nào còn đọc một phần rồi bỏ phần còn lại mà
  không hỏi thì sửa trong hàng này; đo 21/12 cho thấy số và ngày đã hỏi.
- **AC-8** (ui) — Given màn Nạp tệp, When tệp có ô AC-2 và AC-3, Then bản xem trước hiện giá trị có/không ở cột trường và
  phần chữ ở cột ghi chú, như ô tách của NT-C3; ô AC-3 hiện câu hỏi trả lời được trên màn. Không có chữ mới trên màn.

## Vai × Màn

Hàng này không đổi vai nào vào màn nào (chép từ NT-C3).

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — nhận / bỏ đề xuất | chặn — không có mục Nạp tệp | được — nhận / bỏ đề xuất | chặn — không có mục Nạp tệp |

## Coverage

Trục (quét hình thái đầy đủ chạy ở S1 thật):

- Dạng ô: một từ · từ + chữ tên trường · từ + chữ khác có dấu phân cách · từ + chữ khác không dấu phân cách · từ + chữ
  báo bán · chữ khác trước từ có/không («chủ nói có») · không có từ có/không.
- Chỗ đi của ghi chú: cột ghi chú của tệp · trường «Ghi chú» của sàn · không có · quá dài.
- Lô: lô thường · lô cuối (trường mới tạo từ tệp).
- Trường: trường riêng có sẵn của sàn · trường mới tạo từ tệp.
- Dữ liệu người: không · có.

Thước CE: mỗi ô của tích trục chỉ có một đường đi, ghi ở bảng của E3. `[CE chưa kiểm chứng]` cho tới khi gap-probe chạy.

## Đường đo

Hồ sơ không có `opportunity.md` (mở từ Ngoài-A của NT-C3, không qua Cổng Đáng). Bỏ đường đo bằng dòng `descope`
«bỏ đường-đo — hàng sửa lỗi mất dữ liệu, ngưỡng là không ô nào mất chữ, đo bằng E2 chứ không bằng số dùng».

## Phép đo dự kiến (tên định đặt; chi tiết ở `evals.yaml`)

- E1 — ma trận đơn vị trên `markTable` (AC-1, AC-2, AC-3, AC-4).
- E2 — bộ đếm ký tự viết riêng (AC-5).
- E3 — bảng quét DB qua `/api/v1/imports` rồi Áp dụng, đọc lại tin (AC-2, AC-3, AC-4), cả hai lô.
- E4 — dữ liệu người (AC-6).
- E5 — bảng quét cả lớp các kiểu trường riêng (AC-7).
- E6 — ui-check bản xem trước (AC-8).
- E7 — bài cũ của hàng 11 và NT-C3 không đổi (`make test` phần nạp tệp).

## Out of scope

- Lấy lại chữ đã mất ở tin nạp trước hàng này [theo Hỏi-2].
- Đổi danh sách từ có/không (`YES_WORDS`, `NO_WORDS`) hay cách đoán một cột là cột có/không (`guess.ts:325`).
- Cột chuẩn: không cột chuẩn nào đọc bằng `readYesNo`.
- Đề xuất tách bằng AI (NT-J).
- Chữ báo bán khi đề xuất bị bỏ (Ngoài-B của NT-C3, đã ghi Known limits).

## Notes

- Hạng T3: ghi vào tin trên đường ghi lô dưới luật cách ly; phần chữ có thể mang dữ liệu người; có màn.
- Có màn nhưng không màn mới: dùng lại cột ghi chú và câu hỏi của NT-C3. Chạy `design-pass` trước Cổng Phạm vi hay không là Hỏi-3
  (sổ), vì Cổng Phạm vi không có bản bấm được của ô có/không.
- Hỏi-1 (chỉ người có, ten-va-chu): chữ sau từ có/không mà KHÔNG có dấu phân cách («có 2 ảnh») tính là thông tin (vào ghi
  chú), trừ chữ trùng tên trường («có ảnh» ở trường «Có ảnh»). Khuyến nghị: như vậy. Lối khác: mọi chữ sau từ đầu đều
  vào ghi chú, kể cả «ảnh» — giá: ghi chú của nhiều tin thêm chữ lặp tên trường.
- Hỏi-2 (chỉ người có, khó đảo): lấy lại chữ đã mất ở tin cũ? Kho không giữ chữ gốc của ô, nên chỉ làm được bằng tệp gốc
  của sàn, và là ghi lại dữ liệu cũ của công ty. Khuyến nghị: không, mở hàng riêng nếu cần. Ô quyết: `___`.
- Vùng tệp đã khai với giám sát: `src/modules/imports/{guess,cell-value,column-facts,split-cell,table}.ts`,
  `tests/db/nhap-tep-tach-o.db.test.ts`, `tests/nap-tep-ai-cho-qua.test.ts`, `ontology/entities/ImportRun.yaml`, hai tệp
  thử mới `tests/nhap-tep-co-khong-giu-chu.test.ts` và `tests/db/nhap-tep-co-khong-giu-chu.db.test.ts`, cộng
  `_acceptance/nap-tep-co-khong-giu-chu/`.
