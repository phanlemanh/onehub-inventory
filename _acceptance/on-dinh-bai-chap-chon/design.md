# Thiết kế: on-dinh-bai-chap-chon — làm vững ba chỗ bài kiểm chập chờn

Dãy K (Studio), đợt `studio`, nhánh `fix/on-dinh-bai-chap-chon`. Chỉ đổi bài kiểm và một dòng nhật ký wiki, không đổi
mã sản phẩm. Lệnh: chủ kho («kiểm tra thì chập chờn»), qua G (XONG K-2012-30). Phạm vi lấy theo danh sách bên MacBook
đăng trên issue #243.

> **Cắt sau Cổng Phạm vi (21/12, G XONG K-2012-59):** mục (a) và (b) — AC-1, AC-2, AC-5 — rời hồ sơ; #377 sửa gốc của
> hai ca ấy bằng phép đo cỡ thật, và `layer-screen.test.tsx` quay về bản của main. Hồ sơ còn mục (d): AC-3, AC-4, AC-6.
> Phần dưới giữ nguyên để đọc lý do ban đầu; dòng sổ `d-20261220T230842Z-23`.

## Vấn đề

Bài kiểm đỏ mà mã không đổi làm mất lượt chấm của các dãy, và làm main đỏ sau khi gộp. Danh sách MacBook có bốn
chỗ; hồ sơ này làm ba chỗ (a), (b), (d):

| Mục | Chỗ | Cách đỏ | Số đo đã có |
|---|---|---|---|
| (a) | `layer-screen.test.tsx` «closing the picker while a turn is on its way…» | hết giờ 20 s | main 11,5 → 17,1 → 20,1 s (MacBook) |
| (b) | `layer-screen.test.tsx` «more rows than the door takes at once…» | sát trần 20 s | 15,2–17,3 s trên máy chậm (MacBook) |
| (c) | `proof-gate-0023.test.ts`, `proof-matrix-self.test.ts` | hết giờ 20 s | «từng quá 20 giây trên máy chậm» (MacBook) — **rời hồ sơ**, làm sau mốc 21/12 |
| (d) | `app-shell.spec.ts:541`, cùng lớp ấy trong `tests/e2e` | strict mode: `locator("h1")` trỏ hai thẻ | đỏ ở khổ 360 |

## Cách sửa

1. **(a) chép đúng dòng của #377.**
   - #377 (DT-5, đang mở) sửa đúng ca này: một lượt rưỡi (`ASSIGN_AT_ONCE + 50`) thay cho ba lượt. Ca vẫn kiểm được
     điều nó hứa: còn một lượt chưa gửi khi đóng hộp.
   - Chép cả dòng chú thích, để hai nhánh đổi giống hệt nhau. Vậy gộp theo thứ tự nào git cũng không xung đột ở ca này.
2. **(b) dùng giờ chờ riêng cho đúng ca chậm.** Đối số thứ ba của `it(name, fn, 60_000)`, không nâng
   `testTimeout: 20_000` chung.
   - Nâng trần chung thì mọi ca treo thật phải chờ lâu hơn, và phải sửa tệp cấu hình chung. G và bên MacBook đều đã
     loại lối ấy.
   - Kho đã có tiền lệ giờ chờ riêng: `proof-gate-0023.test.ts` ca «sổ của kho thật đọc được» mang `90_000`.
   - Giá trị giờ chờ là Hỏi-1: khuyến nghị 60 000 ms, lối khác 90 000 ms như tiền lệ.
3. **(d) chờ đúng một thẻ h1 trước khi đọc.** Thêm `await expect(<tiêu đề>).toHaveCount(1)` trước mỗi lần đọc
   tiêu đề trang không khoanh vùng, nếu lần đọc ấy đứng ngay sau một lần chuyển trang.
   - Vì sao có hai thẻ: khi Next truyền trang dần, phần mới tới nằm trong khối ẩn `S:` trước khi được thay vào. Trong
     khoảnh khắc ấy trang có hai thẻ `h1`.
   - `toHaveCount` tự đọc lại tới khi đúng một thẻ, nên không nới điều gì bài khẳng định.
   - Có một tiền lệ: `dang-nhap-khoi.spec.ts:27` đã làm như vậy.
   - Lối khác là bước chờ `pageReady` của kho. Không dùng vì không phải tệp nào cũng nhập `pageReady`, và bước chờ ấy
     không áp cho lần bấm chuyển trang.

**Vì sao (c) rời hồ sơ.** Mục (c) sửa `tools/proof_gate/proof-gate-0023.test.ts`, mà `tools/**` thuộc `t3_paths` của
kho. Giữ (c) thì hồ sơ lên T3 và chủ kho phải ký ba lần (Cổng Phạm vi, Gate 1.5, Cổng Bằng chứng) cho một PR làm vững
bài. G cho bỏ (c) lúc 13:20Z; việc ấy đã ghi vào danh sách việc sau mốc 21/12. Không còn (c) thì hồ sơ là T2: chỉ còn
Cổng Phạm vi và Cổng Bằng chứng. Tập 9 ca đã đo cho (c) vẫn nằm ở `so-do/truoc-c.json` để việc sau mốc dùng.

Không lối nào thêm `retries`, `test.slow`, hay bỏ một dòng `expect` (AGENTS.md: «Never delete or weaken a test to get
green»).

## Quét lớp L3 cho (d)

`rang/kiem-h1.mjs` quét mọi tệp `tests/e2e` mà git theo dõi. Lần đọc tính gồm ba loại:

- `page.locator("h1")`;
- `getByRole("heading", { level: 1 })` không lọc tên;
- tên biến gắn với một trong hai, trong cùng hàm.

Trên main `8302e8aa`, phép quét gọi tên 21 lần đọc thiếu chờ, khớp đúng 21 chỗ đã sửa bằng tay:

| Tệp | Dòng (bản main) |
|---|---|
| `account.spec.ts` | 24 |
| `app-shell.spec.ts` | 186 (trong `headGeometry`), 245, 265, 278, 412, 524, 532, 548 (ca :541, sáng và tối), 600 |
| `bo-nut.spec.ts` | 53, 199 |
| `frame.spec.ts` | 244, 250, 255, 306, 313 |
| `hom-nay.spec.ts` | 93 |
| `shell.spec.ts` | 16, 26, 31 |

Đã có chờ, hay nằm ngoài lớp, nên không sửa:

- Đã chờ trang truyền dần trước khi đọc:
  - `frame.spec.ts` 44 và 161 (`pageShown`/`pageReady`), 300 (sau `blocksGone`);
  - `gui-link.spec.ts` 48 (`pageReady`);
  - `thanh-duoi.spec.ts` 44 (đếm `[hidden][id^="S:"]` về 0).
- Đã có `toHaveCount(1)`: `dang-nhap-khoi.spec.ts` 27.
- Tiêu đề đã khoanh vùng, nên strict mode không thấy hai thẻ:
  - lọc theo tên: `lien-he.spec.ts` 635, 694, 963;
  - nằm trong khung nội dung: `frame.spec.ts` 269;
  - nằm trong hộp thoại hay ngăn trượt: `so-chu-nha`, `sua-go-xoa-du-lieu`, `sua-nhanh-tren-dien-thoai`.
- Miễn có lý do (`rang/h1-mien.json`): `frame.spec.ts` 96. `assertCurrentScreen` đếm đúng một `h1` rồi ném lỗi, nên đó
  là khẳng định, không phải lần đọc. Lời gọi thật (dòng 160) chạy `pageShown` ngay trước nó.

Main `b16139c5` (#378) thêm `bang-hang-keo-gian-cot.spec.ts`. Phép quét không thấy lần đọc tiêu đề nào thiếu chờ trong
tệp ấy.

### Ma trận chuyển trang × dạng đọc (viết trước)

Một lần đọc tiêu đề là «có chờ» khi, đi ngược từ lần đọc, gặp một lần chờ trước khi gặp bước chuyển trang hay đầu
một ca.

Bước chuyển trang (trong lớp):

- `goto`, `reload`, `goBack`, `goForward`, `waitForURL`;
- `click`, `dblclick`, `tap`, `check`, `selectOption`;
- `press("…Enter")` trên một phần tử hay trên `keyboard`;
- gán `location`, `location.href`, hoặc gọi `location.assign(…)`, `location.replace(…)` trong `page.evaluate`.

Mỗi bước có một bản sao phá ở E4: bước ấy đứng giữa một lần chờ và một lần đọc, và phép quét phải gọi tên đúng dòng
đọc. Bản đối chứng không có bước nào thì phải xanh.

Dạng đọc:

| Dạng | Trong lớp? | Lý do |
|---|---|---|
| `page.locator("h1")` | có | dạng chính của lỗi |
| `getByRole("heading", { level: 1 })` không lọc tên | có | cùng hai thẻ trong khoảnh khắc truyền dần |
| tên biến gán đúng một trong hai dạng trên | có | cùng locator |
| `getByRole("heading", { name: … })` | ngoài | lọc theo tên, nên chỉ khớp thẻ mới |
| `h1` trong khung, hộp thoại, ngăn trượt | ngoài | khoanh vùng, không trùng thẻ đang truyền |
| `.first()`, `.nth()`, `page.textContent("h1")`, `locator("main h1")` | ngoài, không gặp | 0 chỗ trong `tests/e2e` lúc viết; `.first()` che lỗi thay vì chờ |

## Số đo trước và sau

Số đo chính là ba lượt «trước» (main `b16139c52`) và ba lượt «sau» (nhánh cùng giờ chờ riêng), chạy xen kẽ, ở hai
worktree tách trên Mini M6. Máy lúc ấy trống, tải 1,4–2,1; các lượt chạy 13:08–13:10Z ngày 20/12. Đơn vị là mili giây.
Số đo đầy đủ ở `so-do/xen-ke.json`, nhật ký ở `so-do/mini/`. Phép đo E6 kiểm rằng đủ ba và ba, xen kẽ, cùng một máy
(`rang/kiem-xen-ke.mjs`).

**Đây là số thử, không phải số chấm.** Bản vá được áp lên một cây trên Mini M6 chỉ để đo; cây ấy không phải đường
giao hàng. Lượt chấm chính thức chạy lại trên cây đã đẩy. Cây «sau» lúc đo còn mang cả giờ chờ của (c); mục ấy đã rời
hồ sơ, nên hàng (c) không còn trong bảng.

| Ca | Trước | Sau |
|---|---|---|
| (a) closing the picker while a turn is on its way… | 1439 · 1442 · 1448 | 589 · 594 · 596 |
| (b) more rows than the door takes at once… | 1124 · 1134 · 1144 | 1137 · 1132 · 1142 |

Đọc bảng:

- (a) nhanh gấp 2,4 lần, vì vẽ 600 dòng hai lần nay còn 250 dòng.
- (b) không đổi thời gian: giờ chờ riêng không làm ca nhanh lên, chỉ để ca chậm trên máy bận khỏi chạm trần
  20 giây.
- Trên máy trống, ca dài nhất chỉ 1,4 giây. Lỗi chập chờn hiện ra khi máy bận: bên MacBook đo được 15,2–17,3 s cho
  (b) trên máy chậm.

Số đo trên Mac Studio (`so-do/truoc-c.json`, `so-do/truoc-ab.json`, 12:48–12:53Z, tải 25–30) **không dùng làm số
trước/sau**: K đo lúc dãy A đang giữ s4, nên nhiễu và chồng lên lượt chấm của dãy khác. Hai tệp ấy chỉ dùng cho một việc:
chọn tập 9 ca cho mục (c), nay để dành cho việc sau mốc. Trên máy tải nặng, thứ tự các ca chậm mới hiện rõ; ca dài nhất ở đó là
13,6 s.

## Thử ngược cho (d)

Trên mini đang trống (Mini M6 hay M6-01, xem khoá `phu`/`phu-2`), chạy cùng một lệnh trên hai cây: bản main `8302e8aa`
và nhánh.

```
npx playwright test tests/e2e/app-shell.spec.ts --project=360 -g "no column takes the screen" --repeat-each=10 --retries=0
```

Lệnh chạy 20 lượt (sáng và tối, mỗi chế độ 10 lượt). Ghi số lượt đỏ, và dòng lỗi strict mode nếu có, vào
`so-do/thu-nguoc.md`. Lỗi chập chờn có thể không hiện trên bản main trong 20 lượt. Nếu vậy thì ghi đúng như vậy, không
coi đó là bằng chứng rằng bản sửa có tác dụng. Điều kiện đạt chỉ đặt cho nhánh: E5 đòi 20/20 lượt xanh.


Thử ngược là phép canh hồi quy, không phải bằng chứng rằng bản sửa có tác dụng. Lỗi chỉ hiện khi máy bận, nên main
cũng có thể xanh 20/20 trên mini trống, và kết quả ấy vẫn được ghi thật. Bằng chứng cho cả lớp là phép quét E4: chiều đỏ
của nó gọi tên đúng 21 chỗ trên main.
## Giờ gộp

G đã chốt: làm ngay và để CI xanh sẵn, nhưng gộp sau BH-6. Lý do: PR chạm `tests/e2e` đổi đầu vào của e2e-db, nên #382,
18d và BH-6 phải chạy lại lượt dài. Không bật auto-merge trước khi tới lượt.

## Đặc tả UX

Không áp: hồ sơ chỉ đổi bài kiểm (dòng sổ `bỏ đặc-tả-UX`).
