# Thiết kế — xoa-du-lieu-khong-sot (hàng 18e)

Hàng mở từ Cổng Bằng chứng của 18b (16/12): Ngoài-6 (XD1) và «đếm số» (XD2). Ô cơ hội:
`_acceptance/xoa-du-lieu-khong-sot/opportunity.md`. Luật sản phẩm chạm: SP-1 (hai hàm đặc quyền mới, một cột mới trên
`contacts`). Đường đi do giám sát đợt duyệt (G-1712-3, 17/12); migration số `049` (luật «27-gói» của LUAT đợt).

## Vấn đề

- **XD1 — câu trả lời bị mất.** Máy chủ đã xoá tên và số của L, nhưng câu trả lời không về tới trình duyệt. Danh sách
  «còn liên hệ đã gỡ mang cùng số» (`left`) hôm nay chỉ sống trong bộ nhớ của màn. Trưởng nhóm bấm «Thôi» hay tải lại
  trang thì màn không còn nhắc ai; tên và số của những người ấy nằm lại tới khi có người gõ đúng số.
- **XD1 — cách tìm hôm nay.** `sameNumberLeft` (`src/modules/contacts/contacts-http.ts`) đi vòng: hàm
  `app.removed_contact_for_phone` (045) chỉ trả người mới nhất, nên mỗi người tìm thấy bị xoá thử trong một savepoint để
  người kế hiện ra, rồi lùi savepoint. Một luật sống ở hai nơi (hàm và vòng lặp).
- **XD2 — đếm số.** Với liên hệ đã gộp vào L, vai API chỉ đọc được ba số cuối (`phone_tail`) của dòng gộp, nên
  `uncheckedOf` (`src/modules/contacts/erase-chain.ts`) coi hai số trùng ba số cuối là một: dòng «Còn N số của người này
  chưa tra.» có thể thiếu một số, và người đã gỡ mang số ấy không được nhắc.

## Đường đã chọn

So số đủ **bên trong cơ sở dữ liệu, trước khi làm rỗng**, và ghi kết quả thành **một dấu trên dòng người được nhắc** —
không giữ số đã xoá ở đâu, không để danh sách nhắc nằm trong trình duyệt.

### Migration 049 — hai hàm và một cột

1. **Cột `contacts.erase_due_on date null`** — «đến hạn xoá theo yêu cầu ngày …». Chỉ là một ngày: không tên, không số.
   Đặt bởi hàm (b), về null khi chính dòng ấy được xoá tên và số: 049 thay thân `app.erase_contact` (044) để làm rỗng
   cả cột này, chữ ký và quyền giữ nguyên. Hai yêu cầu cùng đánh dấu một người thì giữ ngày sớm hơn. Ontology: `Contact.yaml` thêm `eraseDueOn`
   (`date`, `display: none`) — đổi mô hình dữ liệu, gọi tên ở PR; kiểu sinh chỉ đến từ `make gen` ở S3.
   Trigger chặn sửa (`contact_change_guard`, `contact_erase_insert_guard`) mở rộng: chỉ chủ hàm đặt được cột này.
2. **`app.removed_contacts_for_phone(phone text) returns setof uuid`** — mọi liên hệ đã gỡ, chưa xoá, không bị gộp của
   sàn trong phiên mang số đủ mười chữ số ấy (không chỉ người mới nhất). Thay 045 ở lệnh tra số của màn (`removedFor`).
   049 gỡ `app.removed_contact_for_phone` khi mã không còn gọi nó: một luật một chỗ.
3. **`app.mark_same_number_for_erase(contact uuid, phone text, requested_on date) returns setof uuid`** — cho một liên hệ
   sắp xoá và số Trưởng nhóm gõ (có thể null): gom số đủ của chính liên hệ và của **mọi liên hệ đã gộp vào nó** (chuỗi
   `merged_into`), so với số đủ của mọi liên hệ đã gỡ, chưa xoá của sàn — kể cả số chỉ nằm ở dòng gộp vào người đã gỡ ấy
   (khi ấy dấu đặt ở đầu chuỗi, người sẽ được xoá); đặt `erase_due_on` cho từng người khớp; trả mã của họ.
   Không trả tên, không trả số.

Cả hai hàm theo năm điều của 045: sàn lấy từ phiên; `search_path` cố định, tên bảng đủ schema; chỉ vai API gọi được (vai
Supabase bị thu quyền); gọi chéo sàn không thấy gì; một việc hẹp, không SQL động. Chỉ chạy khi
`app.allowed('eraseContactPersonalData') = 'company'` (Trưởng nhóm), ngoài ra từ chối 42501. Chủ hàm là
`quy_hang_identity`, đọc đúng các cột cần (`id, company_id, phones, removed_at, erased_at, merged_into, erase_due_on`).

### Luồng trong giao dịch xoá (`erase` của `contacts-http.ts`)

1. `eraseInTurn` (khoá cố vấn của sàn, như 18b).
2. `heldRow` để trả xung đột như cũ.
3. **Mới:** `app.mark_same_number_for_erase(id, typed, requestedOn)` — chạy *trước* `app.erase_contact`, vì sau đó số
   của L và chuỗi gộp đã rỗng.
4. `app.erase_contact` (044). Không ok thì cả giao dịch lùi, dấu vừa đặt lùi theo.
5. Câu trả lời: `left` = tối đa 50 người mang dấu và chưa xoá (đọc qua `ROW_SELECT`, cột vai API vốn đọc), `more` khi
   còn nữa. Không còn `unchecked`.

Câu trả lời mất hay không, dấu đã nằm trong cơ sở dữ liệu cùng lần xoá.

### Đường đọc của lưới

`contactListOf`: khi người đọc có ô `eraseContactPersonalData` cả sàn, đọc thêm tối đa 50 dòng
`removed_at is not null and erased_at is null and erase_due_on is not null` (cùng `ROW_SELECT`), kèm số đếm tất cả và
ngày yêu cầu sớm nhất. Người khác không được hỏi câu này (cửa ở API, như `removedFor` hôm nay; luật đọc 028 §9 không
đổi). Lưới vẽ các dòng ấy thành dòng mờ ở đầu danh sách đã có của 18b, cùng một dòng nhắc. Sau một câu trả lời xoá
không đọc được, màn đọc lại danh sách từ máy chủ thay vì tin bộ nhớ.

### Thứ bị gỡ

- `sameNumberLeft` (vòng savepoint) → hàm (b) trả mọi người một lần.
- `mergedInto`, `uncheckedOf` (`erase-chain.ts`), trường `unchecked`, các câu `unfinished.unchecked` và `owed` trong
  `contacts-copy.ts` («Còn N số của người này chưa tra.», «Lần xoá trước có số chưa tra được…») → không còn số nào phải
  đếm từ ba số cuối.
- Trần 50 của 18b giữ nguyên: quá 50 người thì câu trả lời và lưới nói «còn nữa».

## Gõ một số khớp nhiều người đã gỡ

Lệnh tra số (`POST /api/v1/contacts/lookup`) nay trả mọi liên hệ đã gỡ mang số ấy, không chỉ người mới nhất. Màn vẽ tất cả
thành dòng mờ đầu lưới; hộp «Xoá tên và số» mở người đầu, xoá xong mở lần lượt người kế như 18b, và chỉ báo «Đã xoá» khi
không còn ai (gap-probe P1-4; đo ở E5).

## Rủi ro

- **SP-1.** Hai hàm đặc quyền mới: mỗi hàm một ca trong `db/tests/cach-ly.sql` (sàn A gọi không thấy người sàn B) và
  một dòng trong danh sách hàm được phép; `tests/db/bang-quyen.db.test.ts` đếm 4 vai × 2 hàm mới, gỡ 4 ô của 045
  (`DB_CELLS` 516 → 520, hàm đặc quyền quét được 28 → 29) — con số chốt ở S3 trên cây đã gộp main.
- Hàm (b) ghi lên dòng người khác trong cùng giao dịch: lỗi giữa chừng thì không dòng nào đổi (đã có khoá theo sàn).
- Người đã gỡ được nhắc có thể là người khác dùng lại số (Hỏi-1).
- Dấu đổi dòng nhưng không tăng `version` (không phải lần sửa của người), nên hộp xoá đang mở trên dòng ấy không bị
  báo xung đột oan. `[GIẢ ĐỊNH]` — S3 kiểm với `contact_change_guard`.

## Đặc tả UX

Bề mặt: lưới Liên hệ (`/contacts`), chỉ Trưởng nhóm. Không màn, không khối mới: dùng dòng mờ ở đầu danh sách và dòng
nhắc của 18b (`unfinished.left`), đổi câu để nêu ngày yêu cầu, ví dụ «Còn 2 liên hệ đã gỡ mang cùng số với yêu cầu
xoá ngày 16/12, chưa xoá. Các dòng ấy ở đầu danh sách; mở «…» để xoá tiếp.» (chữ chốt trong `contacts-copy.ts` ở S3).

| Trạng thái | Khi nào | Màn hiện |
| --- | --- | --- |
| không dòng đến hạn | không ai mang dấu | lưới như cũ, không dòng nhắc |
| dòng đến hạn sau «Thôi» | xoá xong (dù câu trả lời mất), Trưởng nhóm bấm «Thôi»/Esc | dòng mờ + dòng nhắc |
| dòng đến hạn sau tải lại | tải lại trang hay mở lại màn ngày khác | dòng mờ + dòng nhắc, đọc từ máy chủ |
| xoá người cuối | người mang dấu cuối cùng được xoá | dòng mờ và dòng nhắc biến mất; «Đã xoá tên và số theo yêu cầu.» đúng một lần |

| Vai | không dòng đến hạn | có dòng đến hạn |
| --- | --- | --- |
| Trưởng nhóm | lưới như cũ | thấy dòng mờ, dòng nhắc, «…» → «Xoá tên và số» |
| Đầu chủ, Đầu khách | lưới như cũ | không thấy gì khác (API không trả các dòng ấy) |
| Quản trị sàn | «Không đủ quyền» như cũ | như cũ |

Design-pass (S1-D) bỏ qua có tên: màn dùng lại dòng mờ và dòng nhắc của 18b, chỉ đổi lúc chúng hiện; ảnh ở bài ui-check
của S4.

## Câu hỏi chỉ người có

- **Hỏi-1 (cat-pham-vi).** Người đã gỡ được nhắc có thể là người khác dùng lại số. Khuyên: hàng này không có «Không phải
  người này» — dấu ở lại tới khi xoá (xoá một liên hệ đã gỡ không mất gì đang dùng). Lối khác: thêm việc «Không phải
  người này» bỏ dấu — giá: thêm một đường quyền, và một cách để dữ liệu của người thật nằm lại.
- **Hỏi-2 (sua-o-dau).** Lời nhắc ở đâu sau khi tải lại. Khuyên: dòng mờ đầu lưới Liên hệ và một dòng nhắc, chỉ Trưởng
  nhóm (dùng lại 18b). Lối khác: dải nhắc trên mọi trang cho Trưởng nhóm — giá: một bề mặt mới của App Shell, ngoài vùng
  của hàng.

## Vùng tệp

`db/migrations/049_*.sql`, `src/modules/contacts/**`, `src/app/api/v1/contacts/**`, `ontology/entities/Contact.yaml`
(và `make gen`), `db/tests/cach-ly.sql`, `tests/db/bang-quyen.db.test.ts`, `tests/db/xoa-du-lieu-khong-sot.db.test.ts`,
`tests/e2e-db/xoa-du-lieu-khong-sot.spec.ts`, `tests/xoa-du-lieu-khong-sot-mo-hinh.test.ts`.
