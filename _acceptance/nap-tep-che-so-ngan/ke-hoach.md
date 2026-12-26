# Kế hoạch — nap-tep-che-so-ngan

> Cho tác tử thi công: REQUIRED SUB-SKILL: `superpowers:executing-plans`. Làm từng việc, bài đỏ trước, mã sau.

**Mục tiêu:** ô và tên cột có từ 7 chữ số chỉ rời máy khi thuộc sáu dạng có tên của hợp đồng.

**Cách làm:** thêm một luật thuần chạy SAU luật đang có. Nó chỉ biết che thêm, nên không thể nới gì. Luật đọc cả cột, vì giá tròn nghìn chỉ nhận ra được khi nhìn
cả cột. Không đổi luật nhận số dùng chung (`redact.ts`), không đổi lời nhắc gửi Claude, không migration.

**Đặc tả:** `contract.md`, tám tiêu chí, sáu dạng D1 đến D6; bài đo ở `evals.yaml`; luật nháp đã đo ở `do/do-so-ngan.ts.txt`.

## Ràng buộc chung

- Luật nằm trong một tệp mới, `src/modules/imports/short-numbers.ts`. `send-rule.ts` gọi nó ở đúng hai chỗ: `valuesToSend` và `headerToSend`.
- `isHeaderRowSure` và `suggest.ts` không đổi: đổi chúng thì đổi cả việc tệp nào được hỏi (AC-8).
- Điều kiện «cả cột» xét mọi ô của cột, không dừng ở tám giá trị gửi đi.
- Ô thuộc D1 đến D5 xét riêng; chỉ ô còn lại tham gia điều kiện của D6.
- Tên cột: che trọn chuỗi số trước khi cắt 60 ký tự, và không để chữ nào sau chỗ cắt cũ hiện thêm.
- Mọi biểu thức chính quy đọc được ô 1.000 ký tự trong dưới 50 ms.
- Số trong bài là số dựng: «3825 0012», «0900 000 0xx».
- Nhánh chỉ ở máy này cho tới khi giám sát cho đẩy; tiêu đề commit nói kết quả.

## Điều dễ hỏng mà phải có bài

1. Một số máy ở dòng thứ 200 của cột giá: cả cột phải bị che (việc 2).
2. Ô đã bị che từ trước («0900 000 012») vẫn phải làm hỏng điều kiện tròn nghìn (việc 2).
3. Một ô «22.000.000 đ» hay một ô ngày không làm mất cột giá (việc 2).
4. Tên cột dài có số nằm ngang ký tự thứ 60 (việc 3).
5. Tên cột có chữ O, I thường hay hoa thay số (việc 3).

## Việc 1 — Ô đứng một mình (AC-1, AC-2, AC-3)

**Tệp:** tạo `src/modules/imports/short-numbers.ts`, `tests/nap-tep-che-so-ngan.test.ts`; chép luật cũ vào `tests/fixtures/che-so-ngan/`.

**Giao diện:**

```ts
/** From this many digits a cell goes out only in a named shape. */
export const LONG_DIGITS = 7;
/** The digits of a text, O and I between or beside digits read as 0 and 1; the 2 of «m2» is not one. */
export function digitsOf(text: string): string;
/** D1 to D5: a date, two years in a row, one amount with its currency, small numbers with units, a unit code. */
export function hasNamedShape(cell: string): boolean;
```

- [ ] Bài đỏ: mọi ví dụ hai cột của bảng «Dạng được đi», đọc trong lời gọi thật của `suggestFrom` với khách giả; ma trận của E1, E2, E3.
- [ ] Viết luật theo luật nháp, chạy lại, xanh. Commit.

## Việc 2 — Cả cột (AC-4, AC-5)

**Giao diện:** `export function heldCells(cells: readonly string[]): ReadonlySet<string>` trả các ô phải thành «[chữ]». `valuesToSend` hỏi nó một lần cho mỗi cột.

- [ ] Bài đỏ: bảng cột của E4 và E5, gồm năm điều dễ hỏng ở trên.
- [ ] Viết luật, chạy lại, xanh. Commit.

## Việc 3 — Tên cột (AC-6)

**Giao diện:** `export function maskHeaderNumbers(header: string, cut: number): string`, chạy sau luật tên người của `headerToSend`.

- [ ] Bài đỏ: danh sách của E6. Viết, chạy lại, xanh. Commit.

## Việc 4 — Chỉ che thêm, và cái giá (AC-7, AC-8)

- [ ] So luật cũ với luật mới theo ô, theo tên cột và theo cột: 141 tệp mẫu, mọi ca của các bài đã ký, và 20.000 ô cùng 2.000 cột sinh theo hạt cố định.
- [ ] Đúng hai cột mẫu đổi, so cả ô trước và sau. Sửa đúng một giá trị «12345678» của ca (b3) trong `tests/nap-tep-ai-cho-qua.test.ts`; không dòng nào khác của bài đã ký đổi.
- [ ] Commit.

## Việc 5 — Ontology, phép phá, sổ (E9)

- [ ] `ontology/entities/ImportRun.yaml`: luật `ai-send-allow-list` kê đủ sáu dạng và nói tên cột; `make gen`; nêu tên thay đổi này ở mô tả PR và thẻ ký.
- [ ] `rang/chay.sh` và `rang/hai-chieu.mjs`: mỗi phép phá đỏ đúng lời ghi trong `evals.yaml`, chạy trên bản sao.
- [ ] `wiki/entities/import-run.md`, một dòng `make log` nói kết quả. Commit.

## Việc 6 — Kiểm

- [ ] `make check` trọn, bản dựng, mọi phép đo bằng đúng lệnh của `evals.yaml`, rồi vòng chấm.
- [ ] Ba hồ sơ đã ký đọc ca (b3) thành cũ khi hàng này gộp: báo giám sát để ghim lại.

Phụ thuộc: việc 1 → 2 → 4; việc 3 đứng riêng sau việc 1; việc 5 sau 4. Hàng này đứng trên hàng giữ kín cột chủ nhà vì cùng sửa `ImportRun.yaml`.
