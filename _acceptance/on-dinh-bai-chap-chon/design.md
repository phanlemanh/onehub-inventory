# Thiết kế: on-dinh-bai-chap-chon — làm vững bốn chỗ bài kiểm chập chờn

Dãy K (Studio), đợt `studio`, nhánh `fix/on-dinh-bai-chap-chon`. Chỉ đổi bài kiểm và một dòng nhật ký wiki, không đổi
mã sản phẩm. Lệnh: chủ kho («kiểm tra thì chập chờn»), qua G (XONG K-2012-30). Phạm vi lấy theo danh sách bên MacBook
đăng trên issue #243.

## Vấn đề

Bài kiểm đỏ mà mã không đổi làm mất lượt chấm của các dãy, và làm main đỏ sau khi gộp. Bốn chỗ:

| Mục | Chỗ | Cách đỏ | Số đo đã có |
|---|---|---|---|
| (a) | `layer-screen.test.tsx` «closing the picker while a turn is on its way…» | hết giờ 20 s | main 11,5 → 17,1 → 20,1 s (MacBook) |
| (b) | `layer-screen.test.tsx` «more rows than the door takes at once…» | sát trần 20 s | 15,2–17,3 s trên máy chậm (MacBook) |
| (c) | `proof-gate-0023.test.ts`, `proof-matrix-self.test.ts` | hết giờ 20 s | «từng quá 20 giây trên máy chậm» (MacBook) |
| (d) | `app-shell.spec.ts:541`, cùng lớp ấy trong `tests/e2e` | strict mode: `locator("h1")` trỏ hai thẻ | đỏ ở khổ 360 |

## Cách sửa

1. **(a) chép đúng dòng của #377.**
   - #377 (DT-5, đang mở) sửa đúng ca này: một lượt rưỡi (`ASSIGN_AT_ONCE + 50`) thay cho ba lượt. Ca vẫn kiểm được
     điều nó hứa: còn một lượt chưa gửi khi đóng hộp.
   - Chép cả dòng chú thích, để hai nhánh đổi giống hệt nhau. Vậy gộp theo thứ tự nào git cũng không xung đột ở ca này.
2. **(b) và (c) dùng giờ chờ riêng cho đúng ca chậm.** Đối số thứ ba của `it(name, fn, 60_000)`, không nâng
   `testTimeout: 20_000` chung.
   - Nâng trần chung thì mọi ca treo thật phải chờ lâu hơn, và phải sửa tệp cấu hình chung. G và bên MacBook đều đã
     loại lối ấy.
   - Kho đã có tiền lệ giờ chờ riêng: `proof-gate-0023.test.ts` ca «sổ của kho thật đọc được» mang `90_000`.
   - Ca của (c) chọn theo số đo (Hỏi-1): mọi ca có lượt dài nhất trong ba lượt đo trước từ 1 000 ms trở lên.
3. **(d) chờ đúng một thẻ h1 trước khi đọc.** Thêm `await expect(<tiêu đề>).toHaveCount(1)` trước mỗi lần đọc
   tiêu đề trang không khoanh vùng, nếu lần đọc ấy đứng ngay sau một lần chuyển trang.
   - Vì sao có hai thẻ: khi Next truyền trang dần, phần mới tới nằm trong khối ẩn `S:` trước khi được thay vào. Trong
     khoảnh khắc ấy trang có hai thẻ `h1`.
   - `toHaveCount` tự đọc lại tới khi đúng một thẻ, nên không nới điều gì bài khẳng định.
   - Có một tiền lệ: `dang-nhap-khoi.spec.ts:27` đã làm như vậy.
   - Lối khác là bước chờ `pageReady` của kho. Không dùng vì không phải tệp nào cũng nhập `pageReady`, và bước chờ ấy
     không áp cho lần bấm chuyển trang.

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

## Số đo trước

Ba lượt chạy cả tệp, ngày 20/12 lúc 12:48–12:53Z, trên Mac Studio khi dãy A giữ s4. Tải trung bình một phút là 25–30
(`so-do/truoc-tai.txt`). Bảng liệt mọi ca từ 0,9 s trở lên; đơn vị là giây. Số đo đầy đủ ở `so-do/truoc-c.json` và
`so-do/truoc-ab.json`.

| Tệp | Ca | Ba lượt |
|---|---|---|
| layer-screen | more rows than the door takes at once… (b) | 7,6 · 5,9 · 7,0 |
| layer-screen | closing the picker while a turn is on its way… (a, đã sửa) | 4,9 · 2,7 · 2,8 |
| layer-screen | a turn that fails is said… (ngoài phạm vi) | 3,2 · 2,9 · 4,3 |
| layer-screen | closing the picker after some turns went through… (ngoài phạm vi) | 3,2 · 3,7 · 4,2 |
| proof-gate-0023 | bản sao kho thật: thêm vòng luật 0023 lành theo luật 1c thì đỏ | 13,6 · 11,2 · 12,5 |
| proof-gate-0023 | ma trận 2 × 8 viết trước: mỗi ô đỏ đúng mã hay im | 2,6 · 2,5 · 2,7 |
| proof-gate-0023 | bản sao nông lấy được lịch sử từ kho gốc thì xanh | 1,2 · 1,2 · 1,0 |
| proof-gate-0023 | phá: bản sao nông không lấy được commit khai | 1,1 · 1,3 · 1,0 |
| proof-gate-0023 | phá: commit khai không có cha thì không coi mọi tệp là được thêm | 0,9 · 1,0 · 1,0 |
| proof-matrix-self | the gate turns red when the «Lỗi» row leaves the inventory matrix | 4,2 · 3,5 · 3,4 |
| proof-matrix-self | an unreadable states table passes the gate in silence… | 1,6 · 2,6 · 2,1 |
| proof-matrix-self | a misspelt record status passes the gate in silence… | 2,1 · 1,9 · 1,8 |
| proof-matrix-self | reads all eleven states, judges this record… | 0,5 · 0,6 · 1,2 |

Ca (a) trước khi sửa, đo lúc 12:31–12:37Z trên cùng máy, tải lên tới 23: 5,7 · 9,1 · 13,4 s.

Ở S3, cả (a) lẫn (b), (c) đo lại theo cách sau, ghi vào `so-do/`:

- ba lượt «trước» và ba lượt «sau», chạy xen kẽ nhau trên cùng một máy;
- máy là mini đang trống, hoặc Studio khi không dãy nào giữ s4.

Với (b) và (c), «sau» không làm ca nhanh hơn: nó đổi trần mà ca được chạy tới. Vì vậy số đo đặt cạnh giờ chờ của ca
(E6 in ra như vậy).

## Thử ngược cho (d)

Trên mini đang trống (Mini M6 hay M6-01, xem khoá `phu`/`phu-2`), chạy cùng một lệnh trên hai cây: bản main `8302e8aa`
và nhánh.

```
npx playwright test tests/e2e/app-shell.spec.ts --project=360 -g "no column takes the screen" --repeat-each=10 --retries=0
```

Lệnh chạy 20 lượt (sáng và tối, mỗi chế độ 10 lượt). Ghi số lượt đỏ, và dòng lỗi strict mode nếu có, vào
`so-do/thu-nguoc.md`. Lỗi chập chờn có thể không hiện trên bản main trong 20 lượt. Nếu vậy thì ghi đúng như vậy, không
coi đó là bằng chứng rằng bản sửa có tác dụng. Điều kiện đạt chỉ đặt cho nhánh: E5 đòi 20/20 lượt xanh.

## Giờ gộp

G đã chốt: làm ngay và để CI xanh sẵn, nhưng gộp sau BH-6. Lý do: PR chạm `tests/e2e` đổi đầu vào của e2e-db, nên #382,
18d và BH-6 phải chạy lại lượt dài. Không bật auto-merge trước khi tới lượt.

## Đặc tả UX

Không áp: hồ sơ chỉ đổi bài kiểm (dòng sổ `bỏ đặc-tả-UX`).
