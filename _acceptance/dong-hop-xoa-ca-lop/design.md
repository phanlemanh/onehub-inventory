# Thiết kế: đóng hộp xoá, cả lớp (hàng 18f)

Ô cơ hội: `_acceptance/dong-hop-xoa-ca-lop/opportunity.md` (Cổng Đáng: build, timebox 21/12). Nguồn: Cổng Bằng chứng
18e, `_acceptance/xoa-du-lieu-khong-sot/decisions.jsonl` (Ngoài-3: «mở hợp đồng mới»). Luật áp: L3 của
`wiki/decisions/0056-luat-cham-bai-do.md` — dáng lỗi gặp lần thứ tư, nên quét cả lớp bằng bảng viết trước.

## Gốc lỗi (đọc mã trên main 28905240)

Một lần xoá đã gửi chỉ có ba kết cục mà màn có thể biết: **đã xoá**, **chưa xoá**, **chưa rõ**. Mã hiện nay lẫn ba
thứ ấy ở ba chỗ:

1. **Hộp xoá coi «mất câu trả lời» là «chưa gửi được».** Khi `fetch` ném lỗi hay máy chủ trả 5xx, cửa
   (`contacts-door.ts`, `send`) trả `why: "fault"`; hộp (`erase-dialog.tsx`) hiện «Chưa gửi được. Máy chủ đang gặp
   lỗi; bấm lại sau ít phút.» và chỉ bật cờ `doubt`. Nếu máy chủ đã xoá rồi mạng mới cắt, câu ấy sai.
2. **Đóng hộp có cờ `doubt` thì lưới đọc lại người đến hạn — nhưng danh sách không nói được ai đã xoá.**
   `contacts-grid.tsx` (`onClose` → `reread` → `said`): không còn ai đến hạn, liên hệ không còn trên lưới, ô lọc không
   có số → «Chưa xoá: liên hệ này vừa rời danh sách…» (`leftList`). Đó là Ngoài-3: lần xoá đã xong mà màn báo «Chưa
   xoá». Còn người đến hạn thì màn chỉ nói «Còn N liên hệ… chưa xoá», không nói liên hệ vừa xoá đã xoá.
3. **Đóng hộp lúc lần gửi còn treo, rồi máy chủ từ chối** (bản mới, hết phiên, không quyền, lỗi): hộp đã đóng nên lời
   từ chối không ai thấy; lưới đọc lại, thường không nói gì. Người không biết lần xoá không xảy ra.

Gốc chung: **màn không có cách CHỈ ĐỌC để hỏi máy chủ «liên hệ này đã xoá chưa»**. `GET /api/v1/contacts` trả liên hệ
đang dùng và người đến hạn; liên hệ vắng khỏi đó có thể đã xoá, hay vừa bị đồng nghiệp gỡ. Mọi bản vá trước (18e lượt
3, lượt 4, Ngoài-5, Ngoài-6) suy kết cục từ danh sách, nên lỗi quay lại ở ô kế.

## Lối chọn

**D1 — Một phép hỏi chỉ đọc ở máy chủ.** `GET /api/v1/contacts/[id]/erase` trả đúng `{ "erased": true | false }`
— không tên, số, phiên bản hay mã người gỡ — qua `withCompany`, với đúng cửa quyền của `POST …/erase`
(`eraseContactPersonalData`): không thao tác mới, không ô quyền mới, không đổi `ontology/`, `src/generated`, migration.
Liên hệ của sàn khác, hay mã không có, trả 404 như mọi lệnh. Máy chủ đọc `contacts.full_name is null` dưới vai API —
đúng dấu «đã xoá» mà `absent()` đã đọc. Ca cách ly (sàn khác hỏi → như không tìm thấy) viết trong
`tests/db/dong-hop-xoa.db.test.ts`, không sửa `db/tests/cach-ly.sql` (PR #337 đang sửa). Giám sát G cho nới vùng
(G-1812-8, 18/12); vì sao không đoán: danh sách đọc lại không phân biệt «đã xoá» với «đồng nghiệp vừa gỡ», nên đoán
«đã xoá» có thể báo khách đã xoá khi dữ liệu còn. Không dùng lệnh ghi làm phép dò.

**D2 — Kết cục là một giá trị, một chỗ quyết.** Hộp giữ `fate` của lần gửi: `none` (chưa gửi) · `pending` (đang đi) ·
`checking` (câu trả lời mất, đang hỏi máy chủ) · `erased` · `refused:<lý do>` · `unknown`. Câu trả lời `fault` không còn đi thẳng ra lời: hộp hỏi máy chủ (D1) ngay;
`erased: true` → đi như câu trả lời «không đọc được» của 18e (đóng hộp, đọc lại người đến hạn, «Đã xoá…» khi không
còn ai); `erased: false` → lời «Chưa gửi được…» như nay, nay là đúng; hỏi không được → `unknown`, hộp nói «Chưa rõ…».
Mọi đường đóng hộp (Thôi, Esc, nút «Đóng» ở góc, bấm ra ngoài hộp) gọi đúng một hàm của lưới với `fate` (đang treo
hay đang hỏi thì với lời hứa của việc đang đi). Lối khác — giữ mỗi đường đóng riêng như nay và chỉ thêm bảng đo — đã
chết bốn lần: mỗi lần một đường đóng tự suy kết cục ở chỗ của nó (18e lượt 3, lượt 4, Ngoài-5, Ngoài-6) thì ô kế sai. Hàm ấy — `closeOutcome` trong `erase-steps.ts`, không có màn — trả: có đọc lại người
đến hạn không, có hỏi máy chủ (D1) không, và câu nói ra. Lưới chỉ làm theo.

**D3 — Luật của mỗi kết cục khi hộp đóng.**

| Kết cục lúc đóng | Đọc lại người đến hạn | Câu nói ra |
| --- | --- | --- |
| chưa gửi | chỉ khi màn có thể chưa biết hết (`closeNeedsReread`, 18e) | như 18b: còn người của yêu cầu thì «Còn N…»; không thì không nói gì |
| bị từ chối, hộp đã hiện lời | như dòng trên | không nói thêm (lời trong hộp đã đúng) |
| đã xoá (biết, hay hỏi ra) | có | không còn ai: «Đã xoá tên và số theo yêu cầu.»; còn: «Đã xoá liên hệ này. Còn N…» |
| chưa xoá (biết, hay hỏi ra), hộp chưa hiện lời | có | lời MỚI «Chưa xoá tên và số của liên hệ này.» (Hỏi-3) kèm «Còn N…» nếu yêu cầu còn người |
| đã xoá từ trước | có | lời «đã được xoá từ trước» của 18b |
| chưa rõ (hỏi không được) | có (nếu đọc được) | «Chưa rõ đã xoá tên và số chưa…» (Hỏi-2) — không bao giờ «Đã xoá», không bao giờ «Chưa xoá» |

Câu «Chưa xoá: liên hệ này vừa rời danh sách…» (`leftList`) chỉ còn cho ca nó sinh ra: hộp đóng mà KHÔNG gửi gì, và
đồng nghiệp vừa gỡ hay gộp liên hệ.

**D4 — Bảng viết trước.** Tệp `src/modules/contacts/ui/dong-hop-xoa.test.tsx` mở đầu bằng bảng ba trục, đếm trước
khi chạy (số ô, số ô không thể xảy ra kèm lý do), mỗi ô chạy lưới thật qua cửa thật và máy chủ giả theo luật của
`contacts-http.ts` (dùng lại máy chủ giả của `erase-paths.test.tsx`, thêm phép hỏi D1), và so ba thứ: câu nói ra
(đúng nguyên văn, không chỉ «không phải X»), có đọc lại người đến hạn, và lưới (liên hệ đã xoá rời lưới, người đến
hạn ở dòng mờ). Lệnh tìm lại: `npx vitest run src/modules/contacts/ui/dong-hop-xoa.test.tsx -t "bảng đóng hộp"`.

- Trục **cách đóng** (13): chờ trong hộp (bấm «Xoá», hộp tự đóng; hộp còn lời thì bấm «Thôi») · Thôi / Esc / «Đóng» /
  bấm ra ngoài — mỗi cách ở ba lúc: sau câu trả lời · lúc lần gửi còn treo · lúc hộp đang hỏi máy chủ (D1). Thêm 4 ô
  «đóng trước khi gửi» (một kết cục: chưa gửi).
- Trục **kết cục của lần gửi** (13): xoá xong không còn ai · xoá xong còn người · xoá xong chạm trần · xoá xong câu trả
  lời không đọc được · **câu trả lời mất, đã xoá, không còn ai (ô gốc)** · câu trả lời mất, đã xoá, còn người · mất
  trên đường đi, chưa xoá · lỗi máy chủ, chưa xoá · từ chối vì bản mới · đã xoá từ trước · hết phiên · không quyền ·
  mất mạng trước khi gửi.
- Trục **phép hỏi D1** (2, chỉ cho bốn kết cục «mất»/«lỗi»): trả lời được · không trả lời được.

Đếm: mỗi cách đóng 9 kết cục không hỏi + 4 × 2 kết cục có hỏi = 17 ô; 13 × 17 + 4 = 225 ô. Không thể xảy ra, mỗi ô một
lý do viết sẵn trong bảng: «sau câu trả lời» × bốn kết cục «xoá xong» — hộp đã tự đóng (16); «sau câu trả lời» × «mất,
đã xoá» (2) × «hỏi được» — phép hỏi nói đã xoá thì hộp tự đóng (8); «lúc còn treo» × «mất mạng trước khi gửi» — không có
lần gửi (4); «lúc đang hỏi» × chín kết cục không hỏi — không có phép hỏi (36); «sau câu trả lời» × «đã xoá từ trước» —
câu ấy đóng hộp và lưới tự nói (4, đếm thêm ở S3, chủ kho đồng ý 2026-12-18). Còn 68 ô không thể, 157 ô chạy. Ô gốc
của Ngoài-3 nay là cả họ «… · mất · đã xoá · hết người · …»: «chờ trong hộp» (hộp hỏi rồi tự báo «Đã xoá…»), bốn cách
đóng «lúc đang hỏi», bốn cách đóng «lúc còn treo», và bốn cách đóng «sau câu trả lời» khi phép hỏi không trả lời.

Chạy bảng trên mã main (không sửa) là phép đo chiều đỏ: mỗi ô chạy phải đỏ trên main, TRỪ các ô kê sẵn trong
`GIONG_MAIN` của bảng (hành vi đúng từ 18b/18e và không đổi, ví dụ hộp đã hiện lời từ chối rồi mới «Thôi»), mỗi ô một
lý do. Ô xanh trên main mà không có trong `GIONG_MAIN`, hay ô trong `GIONG_MAIN` mà đỏ trên main, làm phép đo đỏ.

Hai mức bài:
- bài mô hình `tests/dong-hop-xoa-mo-hinh.test.ts` — `closeOutcome` trên đủ 225 ô, nhanh, đỏ khi một luật D3 đổi;
- bài lưới `dong-hop-xoa.test.tsx` — 157 ô chạy trên màn thật trong jsdom;
- bài trình duyệt thật `tests/e2e-db/dong-hop-xoa.spec.ts` trên Postgres dãy B, mỗi ca một ô của bảng: ô gốc (máy
  chủ thật xoá, Playwright cắt câu trả lời trên đường về bằng `route.fetch()` rồi `route.abort()`; «chờ trong hộp» và
  «Thôi lúc đang hỏi» → «Đã xoá…»), còn người đến hạn, không tới máy chủ, đóng lúc còn treo rồi máy chủ thật từ chối vì
  bản mới, chưa rõ (cắt cả phép hỏi → «Chưa rõ…», tải lại trang → dòng liên hệ không còn).

Bài 18b, 18e hiện có giữ nguyên, không bỏ, không nới: `erase-paths.test.tsx` (112 ô), `erase-item.test.tsx`,
`erase-dialog.test.tsx`, `tests/xoa-du-lieu-khong-sot-mo-hinh.test.ts`, `tests/sua-go-xoa-du-lieu-mo-hinh.test.ts`,
`tests/e2e-db/xoa-du-lieu-khong-sot.spec.ts`, `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`. Ô nào của chúng phải đổi lời
mong đợi vì luật D3 (ví dụ ô «câu trả lời bị mất · Thôi» nay nói thêm «Đã xoá liên hệ này.») thì đổi sang lời ĐÚNG
hơn và ghi trong sổ, không bỏ phép so.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ: lưới Liên hệ → «…» của một liên hệ → «Xoá tên và số» → hộp xoá → «Xoá tên và số» → hộp đóng, lời báo (điểm ra: lưới Liên hệ)
- Biên: Trưởng nhóm đóng hộp bằng Thôi, Esc, «Đóng» hay bấm ra ngoài, trước khi gửi, lúc lần gửi còn treo, hay sau khi hộp đã hiện lời từ chối
- Lỗi & quay lại: câu trả lời mất → hộp hỏi máy chủ; đã xoá thì đóng và báo «Đã xoá…»; chưa xoá thì «Chưa gửi được…» và «Thử lại»; hỏi không được thì «Chưa rõ…», đóng hộp vẫn nói «Chưa rõ…», tải lại trang để xem

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| contacts | Trưởng nhóm xoá tên và số của một người theo yêu cầu và biết chắc đã xoá hay chưa | «…» của dòng liên hệ / lưới Liên hệ |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-contacts-loading | contacts | không đổi (như 18b) | chờ |
| ST-contacts-empty | contacts | không đổi (như 18b) | thêm liên hệ |
| ST-contacts-error | contacts | không đổi (như 18b) | thử lại |
| ST-contacts-no-results | contacts | không đổi (như 18b) | đổi bộ lọc |
| ST-contacts-erase-sending | contacts | nút «Đang gửi…», hộp vẫn đóng được | chờ, hay đóng hộp |
| ST-contacts-erase-checking | contacts | nút «Đang gửi…» trong lúc hỏi máy chủ lần xoá đã tới chưa | chờ, hay đóng hộp |
| ST-contacts-erase-unknown | contacts | lời trong hộp «Chưa rõ đã xoá tên và số chưa…», nút «Thử lại» | thử lại, hay đóng hộp |
| ST-contacts-erase-closed-done | contacts | thông báo «Đã xoá tên và số theo yêu cầu.» | làm việc khác |
| ST-contacts-erase-closed-left | contacts | thông báo «Đã xoá liên hệ này. Còn N…», dòng mờ đầu lưới | mở «…» của dòng mờ để xoá tiếp |
| ST-contacts-erase-closed-not-erased | contacts | thông báo «Chưa xoá tên và số của liên hệ này.» | mở lại hộp nếu muốn |
| ST-contacts-erase-closed-unknown | contacts | thông báo «Chưa rõ đã xoá tên và số chưa…» | tải lại trang để xem |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Mọi đường đóng hộp đi qua một hàm; lời báo sau khi đóng hiện một lần, bằng thông báo của khung (`notifyResult`), như 18b.
- Đọc lại người đến hạn và hỏi máy chủ chỉ chạy khi luật D3 nói có; «Thôi» trên hộp chưa gửi gì không gửi gì (lời hứa 18b, sổ 18e d-20261217T053526Z-29).

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| FormDialog (`src/components/candidate/form-dialog.tsx`) | dùng | hộp xoá của 18b, không đổi |
| notifyResult (`src/components/templates/notify.tsx`) | dùng | lời báo sau khi đóng, như 18b |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: màn Liên hệ là lưới (nhóm `luoi` của bản đồ khuôn) và hộp xoá mở từ một dòng; hàng này không đổi cấu trúc, chỉ đổi lời và lúc nói — luồng hiển nhiên, không tra.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Trưởng nhóm |
| Việc chính | Xoá tên và số của một người theo yêu cầu của người ấy và biết chắc kết cục |
| Tần suất | hiếm |
| Số bản ghi | một |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

Design-pass (S1-D) bỏ qua có tên (dòng `descope` trong sổ): hàng không thêm khối hay màn, chỉ đổi lời báo và lúc nói;
ảnh của từng trạng thái chụp ở bài ui-check của S4.

## Câu hỏi chỉ người có

- **Hỏi-1 (cat-pham-vi).** Phép hỏi «đã xoá chưa» cần một lối đọc ở máy chủ (D1) — thay đổi thiết kế so với ranh
  giới ban đầu, G đã cho nới vùng (G-1812-8). Khuyên: thêm lối đọc. Lối khác: chỉ sửa ở màn — giá: ô gốc không đạt
  (màn chỉ đoán được từ danh sách, đoán sai chiều là báo khách đã xoá khi chưa).
- **Hỏi-2 (ten-va-chu).** Lời cho kết cục «chưa rõ». Khuyên: «Chưa rõ đã xoá tên và số chưa: máy chủ không trả lời.
  Tải lại trang — dòng của người này còn trên danh sách là chưa xoá.» Lối khác: «Có thể đã xoá…» — giá: người đọc
  nghiêng về «đã xoá» khi chưa chắc.

- **Hỏi-3 (ten-va-chu).** Lời mới cho «đóng hộp trước khi biết kết cục, và lần xoá không xảy ra» (chưa có ở 18b,
  18e). Khuyên: «Chưa xoá tên và số của liên hệ này.» (động từ lấy từ nhãn `EraseContactPersonalData`). Lối khác: nói lại
  đúng lời từ chối của hộp (ví dụ «… vừa sửa liên hệ này…») — giá: lời ấy bảo «kiểm lại rồi bấm lần nữa» trong một hộp
  đã đóng.

## Vùng tệp

`_acceptance/dong-hop-xoa-ca-lop/**`, `src/modules/contacts/ui/**`, `tests/dong-hop-xoa-mo-hinh.test.ts`,
`tests/e2e-db/dong-hop-xoa.spec.ts`, các bài 18b/18e đã kể; theo Hỏi-1 (G-1812-8) thêm `src/app/api/v1/contacts/[id]/erase/route.ts`
(thêm GET), `src/modules/contacts/contacts-http.ts`, `src/modules/contacts/contacts-http.test.ts`,
`src/modules/contacts/server.ts` nếu phải nối, `tests/db/dong-hop-xoa.db.test.ts`; một dòng `wiki/log`.
