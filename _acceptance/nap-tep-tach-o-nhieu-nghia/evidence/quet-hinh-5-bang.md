# Quét hình 5 — «hứa cả bảng, có trục chỉ là ca điểm» (S4 vòng 3, t6, AC-1)

Phát hiện gốc: E1 hứa ma trận viết trước, mỗi phần tử một assert, loại cột × dấu phân cách × phần; `TABLE_MATRIX` thiếu
cột bỏ, phần có số điện thoại, phần có câu nghi ngờ của NT-C và phần lẻ không đọc ra — ba trục sau chỉ là ca điểm, phần
lớn với «, ».

Tệp sửa: `tests/nhap-tep-tach-o.test.ts` (chỉ tệp này). Mã nguồn `src/` không đổi (bốn lần thử bẻ đều trả lại nguyên
trạng, đối bằng `shasum` trước và sau).

## 1. Ma trận E1 (phần bảng, `markTable` thật)

| Trục | Giá trị | Số |
| --- | --- | --- |
| Loại cột | tập đóng (Loại căn) · chữ tự do chuẩn (Pháp lý) · trường riêng chữ · trường riêng số · **cột bỏ** (`skip`) · Toà · phần của mã căn · mã căn | 8 |
| Dấu phân cách | «, » · «,» · «; » · « / » · «/» · « - » · « – » · « — » · xuống dòng · CRLF · « và » (mọi dấu `splitCell` cắt) | 11 |
| Phần | đọc ra + ghi chú · đọc ra + tín hiệu bán · đọc ra + «đã cọc» · không đọc ra + tín hiệu bán · hai phần đọc ra · **chỉ chữ lạ** · **phần lẻ không đọc ra** · **có số điện thoại** · **nghi ngờ: ngày** · **nghi ngờ: số đọc hai cách** | 10 |

**880 ô**, mỗi ô một `it` tên theo toạ độ («`number field × slash tight × doubt: day`»), một `expect` so cả bộ
{phần đã cho, ghi chú của dòng, đề xuất của dòng, và — nơi luật nói ai hỏi — ô có hỏi không}. Thêm một ca đếm: tên ô
khác nhau = 8 × 11 × 10.

Luật mỗi loại phần (ghi trong chú thích của `PartKind`): phần đọc ra vào trường, phần còn lại vào ghi chú (Hỏi-1); phần
bán luôn ra thành đề xuất (Hỏi-2); «đã cọc» vào ghi chú nguyên văn, không đề xuất (Cổng 1.5); hai phần đọc ra không
tách; chỉ chữ lạ và phần lẻ không tách, cột đóng giữ câu hỏi giá trị của NT-C2; ô có số điện thoại không tách ở mọi loại
cột, không số nào vào ghi chú; ô NT-C nghi ngờ không tách, vẫn hỏi; cột bỏ, Toà, phần của mã, mã căn không bao giờ tách.

Thêm trong cùng tệp, cùng hình lỗi (luật 56):

- **E2 trên ma trận bảng** (198 ô): E2 hứa «mọi ô của ma trận E1», nhưng bộ đếm chỉ chạy trên ma trận hàm
  (dấu × vị trí). Nay bộ đếm độc lập còn đếm mọi ô của ma trận bảng mà luật bảo tách, tại nơi `markTable` đặt chữ: chữ
  cột đọc, ghi chú, chữ «đã bán» của đề xuất. Lọt vào `-t "AC-2"` của E2.
- **Đối chứng không tách qua `markTable`** (72 ô): 18 ô của `NO_SPLIT` («2+1 PN», «Sổ-hồng», «> 2 tỷ»…) × 4 loại cột
  có tách; trước chỉ thử ở `splitCell`.
- **Từ bán × cách viết** (30 ô): 6 dạng (đã bán, bán rồi, đã bán T11, đã bán tháng 5, đã bán T11/2024, sold) × 5 cách
  viết (như viết, HOA, Hoa Đầu, không dấu, KHÔNG DẤU HOA) — Hỏi-2 nói «cùng cách viết hoa thường, có dấu hay không».

Tệp chạy: 1791 ca xanh (trước 940). `eslint`, `prettier --check`, `node tools/typecheck_own.mjs` sạch.

## 2. Ô không viết được như eval gọi tên

Vẫn chạy (cùng chữ, theo luật của loại cột nó rơi vào); đây là cái chúng không chứng minh:

| Ô | Lý do |
| --- | --- |
| tập đóng, chữ tự do, trường riêng chữ, cột bỏ, Toà, phần của mã × 11 dấu × nghi ngờ (132 ô) | NT-C chỉ hỏi nghi ngờ (`excel-date`, `number-two-ways`) ở cột số hay giá; `price-far` chỉ ở cột giá chuẩn (không nằm trong danh sách cột được tách); `duplicate-unit` chỉ ở mã căn. Ở các cột này chữ «5/11/2024», «1.234» là phần thường: tách theo luật của loại cột (ví dụ cột đóng: không đọc ra + tín hiệu). Nghi ngờ thật nằm ở trường riêng số và mã căn. |
| trường riêng chữ, trường riêng số × 11 dấu × vế «đọc ra» của đọc ra + ghi chú, đọc ra + tín hiệu, hai phần đọc ra | Trường riêng không đọc phần nào thành giá trị (`planSplit`, loại `field`): «đọc ra» ở đó là giá trị cả ô của trường, nên đọc ra + ghi chú và hai phần đọc ra giữ nguyên ô. |
| mọi loại × phần lẻ không đọc ra viết không có dấu nào | Ra khỏi trục dấu: ma trận đặt dấu ở mép ô, còn một phần; ô một phần không dấu là phạm vi của `NO_SPLIT`. |
| mã căn × nghi ngờ | Chữ không tạo được nghi ngờ, tệp tạo: cùng mã ở hai dòng; ma trận đọc dòng bị bỏ ra, nơi NT-C hỏi `duplicate-unit`. |

## 3. Thử bẻ (sửa tạm `src/`, chạy tệp, trả lại)

| Lần | Bẻ | Ô ma trận đỏ | Ca khác đỏ |
| --- | --- | --- | --- |
| (b) | `splitOfText` bỏ kiểm nghi ngờ (`cell-value.ts`: luôn trả `plan`) | **22** = trường riêng số × 11 dấu × 2 nghi ngờ | 2 ca điểm cũ «a doubt cell stays whole» |
| (c) | `splitKindOf` để cột bỏ tách như chữ tự do (`column-facts.ts`) | **66** = cột bỏ × 11 dấu × 6 loại phần mà cột đọc được sẽ tách | 0 — trước sửa không ca nào bắt được |
| (a1) | tắt luật dữ liệu người (`holdsPersonalPart`, `personalLook().part` luôn sai) | 0 | 0 |
| (a2) | (a1) và cho `twinsOf` bỏ qua ô có số điện thoại | **44** = (tập đóng, chữ tự do, trường riêng chữ, trường riêng số) × 11 dấu × số điện thoại | 7 ca cũ (ba ca điểm điện thoại, hai ca của tệp thử, «no note holds a phone», ghi chú theo dòng) |
| (E2) | `planSplit` cắt ký tự đầu của mỗi phần ghi chú | 88 (ma trận bảng 44 + E2 bảng 44) | 20 |

(a1) xanh không phải lỗ của ma trận: ô có số điện thoại bị che, nên nó là «bản sao của ô bị che» của chính nó và
`twinsOf` giữ nó nguyên — số điện thoại có hai lớp chặn. Hành vi không đổi thì không ca nào được đỏ; (a2) bỏ cả hai lớp và
ma trận đỏ đúng 44 ô ở bốn loại cột có tách, bốn loại không tách vẫn xanh như luật nói.

Sau mỗi lần: `shasum -c` của `split-cell.ts`, `cell-value.ts`, `column-facts.ts`, `table.ts` khớp bản trước khi thử.
`git diff --stat src/` chỉ còn `table.ts`, thay đổi của phiên khác, có từ trước khi bắt đầu và không đổi tổng băm.

Ghi nhận (không sửa, ngoài phạm vi tệp): ô nghi ngờ ở trường riêng số («5/11/2024, đã bán») vẫn hỏi, nhưng hỏi bằng cả ô
với lý do `wrong-kind`, như trước NT-C3; lý do của NT-C (`excel-date`, `number-two-ways`) là của phần, không hiện thành
câu hỏi. Đúng chữ «giữ câu của NT-C» nếu hiểu là «như trước khi sửa»; nếu hiểu là «câu nghi ngờ của phần» thì cần G quyết.

## 4. Quét lớp: eval và bài hứa «mọi / bảng / từng / ma trận»

Đọc lúc 21/12, trong khi phiên khác đang sửa các tệp ngoài; dòng ngoài tệp này chỉ liệt kê, không sửa.

| Eval · bài | Trục hứa | Trục bài có | Thiếu |
| --- | --- | --- | --- |
| E1 · `tests/nhap-tep-tach-o.test.ts` | loại cột × dấu × phần; đối chứng không tách; bản sao ô bị che (5 biến thể) | đủ ba trục (880 ô); đối chứng qua `markTable` × 4 loại; bản sao: 8 biến thể, mỗi biến thể một assert | — (đã sửa ở mục 1) |
| E2 · cùng tệp | mọi ô của ma trận E1 và của tệp thử, đếm tại trường, ghi chú, đề xuất | trước: ma trận hàm + tệp thử, đếm trên phần của `splitCell`; nay thêm 198 ô của ma trận bảng, đếm tại nơi `markTable` đặt | — (đã sửa ở mục 1) |
| E1 · `tests/nhap-tep-tach-o-tin-hieu.test.ts` (Q4, «mọi ô của cột có tách») | loại cột có tách × dấu × hai phần đọc ra + tín hiệu | dấu (11) × {tập đóng, chữ tự do, Toà} | trường riêng chữ/số, cột bỏ, phần của mã, mã căn với «hai phần đọc ra + tín hiệu» (thấp: trường riêng không đọc phần; cột bỏ và loại ngoài đã có ở ma trận E1 với tín hiệu) |
| E3 · `tests/nhap-tep-tach-o-man.test.tsx` («danh sách tín hiệu… hai chiều») | từ bán (đã bán, bán rồi, đã bán T…, sold) × cách viết (hoa thường, có dấu hay không) | danh sách 11 chữ: «đã bán» có thường, Hoa Đầu, không dấu; «bán rồi» thường, không dấu; «đã bán T…» chỉ thường có dấu; «sold» thường, HOA | «BÁN RỒI», «ĐÃ BÁN», «da ban T11», «DA BAN THANG 5» trên màn — ở mức hàm đã có (mục 1, 30 ô), trên màn chưa |
| E7 · `tests/e2e-db/nhap-tep-tach-o.spec.ts` | 1024, 1440 × sáng, tối × (nhóm, đề xuất, bàn phím, tràn chữ, axe) | axe + tràn chữ ở cả hai nền mỗi bề rộng; bàn phím chỉ ở nền sáng | bàn phím × nền tối (thấp: thao tác không theo nền, nhưng vòng sáng của tiêu điểm theo nền) |
| E8 · `tests/db/nhap-tep-tach-o.db.test.ts`, ca «every split kind keeps its text» | mọi loại cột có tách × (ghi chú, tín hiệu) × nơi ghi chú (4) × lô (2) | nơi × lô đủ (8); hàng: tập đóng chỉ ghi chú, chữ tự do chỉ ghi chú, ngày riêng chỉ tín hiệu; chữ, số, chọn, có/không đủ cả hai | tập đóng × tín hiệu, chữ tự do × tín hiệu, ngày riêng × ghi chú |
| E11 · cùng tệp, `-t "written note \(E11\)"` | ba ca của trục đích ghi chú: cột «Ghi chú» của tệp · hai ô nhiều nghĩa một dòng · trường «Ghi chú» đã có ở sàn | hai ca đầu trong ca E11 (dòng 3, 11, 33) | ca «trường đã có ở sàn» nằm trong `describe("split thresholds (E8)")` (dòng 595): lệnh E11 không chạy nó |
| E9 · cùng tệp; hợp đồng «Trục câu trả lời» | chưa trả lời · nhận · bỏ · nhận rồi đổi | ba trạng thái đầu có ca riêng | «nhận rồi đổi» chỉ ở đường bàn phím của E7 (nhận → bỏ → nhận rồi Áp), không ca nào đọc trạng thái đã ghi sau khi đổi |
| E12 · thẩm định giao diện | mỗi nhóm ô | ảnh 4 bề rộng × 2 nền | — (chấm bằng mắt) |

## Vòng 4 — DB và e2e

Sửa ở `tests/db/nhap-tep-tach-o.db.test.ts` và `tests/e2e-db/nhap-tep-tach-o.spec.ts` (số dòng sau khi sửa). Máy đang
chấm dãy khác: không chạy Postgres, không chạy Playwright. Đã chạy: `node tools/typecheck_own.mjs` (không lỗi ở hai tệp
này; lỗi duy nhất còn lại ở `tests/nhap-tep-tach-o-tin-hieu.test.ts:125`, tệp của phiên khác), `npx eslint` hai tệp sạch,
`prettier --write`, `VITEST=true npx playwright test -c playwright.db.config.ts --list` 12 ca.

| Khoảng hở | Sửa (file:line) | Chạy |
| --- | --- | --- |
| E11 — ca «trường Ghi chú đã có ở sàn» nằm dưới `split thresholds (E8)`, lệnh E11 không chạy | Chuyển vào `describe("written note (E11)")`: `tests/db/nhap-tep-tach-o.db.test.ts:951` (thế giới đổi tên `e11-co-truong`) | chưa chạy, chạy ở lượt thử luật 42 |
| Cùng hình, quét mọi ca: `describe("row answers (Q11)")` (ba ca) không lệnh nào chọn | Đổi tên thành `proposals (E9, E10): row answers (Q11)`, `-t "proposals \(E9, E10\)"` của E9 chạy nó: `:836` | chưa chạy, chạy ở lượt thử luật 42 |
| E8 — bảng «every split kind keeps its text» thiếu tập đóng × chữ báo bán, chữ tự do × chữ báo bán, ngày riêng × phần ghi chú | Ba dòng mới của `SWEEP_ROWS`: `:340` «Căn hộ, đã bán» → `Condominium`; `:348` «Sổ hồng, đã bán» → `Sổ hồng` (ô chỉ có chữ báo bán không cho ghi chú phần nào, nên tách ở mọi nơi đi: `field = read`, ghi chú `null`); `:358-364` «12/11/2026, chủ k nghe máy» → `2026-11-12`, trả lời theo khoá cả ô «12/11/2026» (trường mới không cho ghi chú phần nào, ô giữ nguyên và hỏi). Đếm lại ở `quet-lop-mat-chu.md` «Bảng quét»: 7 kiểu × 2 phần × 4 nơi × 2 lô = 112 ô, 24 ô mới | chưa chạy, chạy ở lượt thử luật 42 |
| E9 — «nhận rồi đổi» không ca nào đọc trạng thái đã ghi | Ca mới «taken, then refused before Apply…» `:790`: xem trước với «nhận» (đối chứng: dòng 0 và 3 mang `statusTaken`), xem trước với «bỏ» (không dòng nào), rồi Áp với «bỏ»; `statusByRow` `toEqual` bảng cùng tệp bỏ chữ bán nhập ở sàn riêng; từ điển không đổi (đếm và từng dòng) | chưa chạy, chạy ở lượt thử luật 42 |
| E7 — bàn phím chỉ ở nền sáng | Đường bàn phím chạy ở sáng rồi tối (`spec.ts:252-277`): ở tối, từ «Nhận» đã chọn, Enter trên «Bỏ», Shift+Tab về «Nhận», Enter; mỗi nền kiểm nút được tới bằng phím có `:focus-visible` (trạng thái vẽ vòng tiêu điểm của `Button`) | chưa chạy, chạy ở lượt thử luật 42 |
| E7 — axe và đo tràn (`settledInBothSchemes`) không có chiều đỏ trong bài | `redControls` `spec.ts:141`, gọi ở `:247` (bước, sau nhóm) và `:303` (màn điện thoại), không cần dựng bản thứ hai: (1) đo tràn đọc hộp thật — số phần tử có `clientWidth > 0` > 0; (2) bản sao khối đầu của bước, cố định `width: 40px` và không xuống dòng, phải bị đo tràn gọi đúng tên; (3) bản sao nút «Nhận» bỏ chữ (màn điện thoại: một nút rỗng) phải làm axe báo `button-name`. Mỗi bản sao gỡ ra trong `finally`, và bài kiểm không còn bản sao nào trên trang | chưa chạy, chạy ở lượt thử luật 42 |
| E8 `:635` «nothing splits» kiểm vắng mặt thay vì so bản chụp ở gốc nhánh | Không sửa được bằng hàm thuần: `markTable` không có cờ tắt tách; `splitAs` chỉ có trên cột khi một ô của cột tách hay đếm «đã cọc», nên với tệp không ô nào tách, «chạy lại với tách tắt» là chính lần chạy này — so với nó không mang thông tin. Còn thiếu đúng phần mà chỉ bản chụp ở gốc nhánh bắt: đổi của NT-C3 trên đường không tách (`withFacts` với `readsPart`, `wholeRows`). Đã thêm (giữ mọi assert cũ) `:647-657`: không cột nào mang `splitAs`, không dòng nào có ghi chú hay đề xuất — tách không hề chạy trên hai tệp này. Muốn đóng hẳn: ở lượt thử luật 42 chạy ca này trên gốc nhánh, lưu dòng `E8 …` đã in thành tệp trong `tests/fixtures/nhap-excel/`, rồi `toEqual` — cần Postgres và mã gốc nhánh | assert mới chưa chạy, chạy ở lượt thử luật 42; so gốc nhánh: còn mở |

Mọi ca của tệp DB và lệnh chọn nó (`rang/chay.sh`):

| Lệnh | Ca |
| --- | --- |
| E8 `split thresholds \(E8\)` | `:208` mọi ô tay của tệp thử · `:253` cột ghi chú tên «%s» (3) · `:282` không cột, không trường · `:403` bảng quét (8) · `:502` ô trạng thái bị luật dòng thay, t3 (2) · `:533` trường số mới ở lô cuối · `:575` ô đóng đọc nguyên được trả lời · `:607` trường «ghi chú.» của sàn · `:635` tệp không ô nhiều nghĩa (2) · `:660` ghi chú mọi lô |
| E9 `proposals \(E9, E10\)` | `:745` chưa trả lời / bỏ (2) · `:761` nhận theo nhóm · `:790` nhận rồi bỏ (mới) · `:837`, `:860`, `:873` trả lời theo dòng Q11 (đổi tên) |
| E11 `written note \(E11\)` | `:910` ba trục · `:951` trường đã có ở sàn (chuyển sang) · `:983` hai lần nhập, hoàn tác lần 2 |
| E5 `undo \(E5\)` | `:1052` |
| E6 `customer page \(E6\)` | `:1127`, `:1171` |

Không còn ca nào không lệnh nào chọn. `tests/e2e-db/nhap-tep-tach-o.spec.ts` chạy cả tệp ở E7 (ba ca × bốn bề rộng; ca ảnh
chỉ với `TACH_O_ANH=1`).

## Vòng 4 — đóng khe

Đóng hai dòng còn **thiếu** của mục 4, và một khe hình 2 trong cùng tệp. Phép thử làm gãy và cách khôi phục giống
`quet-hinh-4-am-tinh.md`, mục «Vòng 4»: sau mọi lần thử, `git diff --stat src/` chỉ còn `table.ts`, có từ trước.

| Khe | Sửa (file:line) | Phép thử làm gãy và kết quả |
|---|---|---|
| E3, `tests/nhap-tep-tach-o-man.test.tsx`: danh sách 11 chữ bán trên màn là mẫu, không phải bảng | Danh sách `SCREEN_SALE_FORMS` có 6 dạng (đã bán, bán rồi, đã bán T11, đã bán tháng 5, đã bán T11/2024, sold). Mỗi dạng đi qua 6 cách viết: như viết, HOA, Hoa Đầu, không dấu, KHÔNG DẤU HOA, thừa khoảng trắng. Đủ 36 ô, mỗi ô một màn và một lời khẳng định (man:503) | (H) `saleSignalOf` bỏ qua chữ HOA có dấu: **5 ô** «× upper» đỏ, ca cũ «every sale word proposes» (man:481) xanh. (I) bỏ qua chữ có khoảng trắng đôi: **5 ô** «× extra spaces» đỏ, ca cũ xanh. «sold» không có dấu và không có khoảng trắng trong, nên cả hai lần vẫn xanh, đúng như luật |
| `tin-hieu` Q4: dấu chỉ đi với {tập đóng, chữ tự do, Toà} | Q4 nay đi qua đủ 8 loại cột của trục E1: tập đóng, chữ tự do, trường riêng chữ, trường riêng số, cột bỏ, Toà, phần của mã, mã căn. Mỗi loại đi với 11 dấu, đủ 88 ô (tin-hieu:47). Mỗi ô thêm một lời khẳng định về đề xuất của dòng. Ca đếm ở tin-hieu:133: 88 ô và 8 loại | (G) `planSplit` giữ nguyên ô trường riêng có hơn 2 phần: **21 đỏ** (trường riêng chữ × 11, trường riêng số × 10). Ma trận E1 của `nhap-tep-tach-o.test.ts` **0 đỏ**: đúng cái khe này. Ô số × «/» liền vẫn xanh, vì «12/14» có «/» kẹp giữa hai chữ số nên không bị cắt; ô chỉ có 2 phần |
| Hình 2, `tests/nhap-tep-tach-o-ghi.test.ts` `newField` dựng `ColumnMatch` bằng tay | Bỏ hàm tay. `pickedColumns` (ghi:58) lấy cột từ `matchColumns` theo lựa chọn «trường mới» của người dùng. Ca của `noteHomeOf` kiểm thêm một đối chứng: mọi cột được chọn đều là cột trường mới. Cột lựa chọn được cho 2 tuỳ chọn, vì luật của lớp từ chối cột lựa chọn không có tuỳ chọn nào | Không phải luật mới, nên không có phép thử. Bảng `noteHomeOf` giữ đủ 9 ca, xanh |

Ghi nhận cho G, không sửa: ở trường riêng số, ô «12,14,đã bán» (dấu phẩy liền) cho ra giá trị 12.14 cộng `sold`. Phần
còn lại «12,14» được đọc như hôm nay, tức một số có dấu phẩy thập phân: ô «12,14» đứng riêng cũng ra 12.14 với lý do
`custom`, không hỏi. Ca Q4 ghi đúng hành vi này, kèm chú thích. Nếu «hai phần đọc ra» ở cột số phải bị hỏi, thì đó là một
luật mới, cần G quyết.

Kết quả cuối, mỗi tệp chạy riêng: `man` 55/55, `tin-hieu` 96/96, `ghi` 34/34. `eslint`, `prettier --check` và
`typecheck_own` đều sạch.
