# Màn kết nêu dòng bị bỏ — kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Làm từng việc một trong một phiên: các việc nối nhau qua cùng một
> kiểu dữ liệu, và Việc 3–4 cùng sửa màn Nạp tệp.

**Mục tiêu:** nạp tệp hay dán xong, người nạp thấy dòng nào đã hứa mà chưa thêm được: dòng số mấy, mã gì, vì sao.

**Cách làm:** màn gửi kèm mỗi lô số các dòng đã hứa. Sau khi `writeBatch` ghi xong, `left-out.ts` đọc trong cùng giao dịch xem dòng nào không có
tin và vì sao. Màn cộng dồn qua các lô rồi vẽ một danh sách, dùng cho cả màn kết lẫn hộp dán.

**Thiết kế:** `docs/superpowers/specs/2026-12-24-man-ket-neu-dong-bi-bo-design.md` · hợp đồng và bài đo trong thư mục này.

**Mã đã đọc:** `729321e87` (mã cuối của `can-moi-nap-tu-khop`). Trước Việc 1: hai hàng `gia-so-tran-dung-don-vi` và `can-moi-nap-tu-khop` đã vào
main, gộp main vào nhánh, đo đường nền ở đúng commit ấy, và đọc lại các chỗ ghi **đọc lại** dưới đây.

**Soát lại 24/12** với `cea816965` (A), `42ebdf275` (U), `691621812` (DT-11) và `e50fe7fd4` (#429), ghép thử cả bốn cùng nhánh này: không xung đột,
không việc nào đổi.

- U: từ `729321e87` không đổi mã sản phẩm; chỉ thêm bài và hồ sơ.
- A: màn Nạp tệp chỉ thêm dòng ở bước Xem trước (giá đọc được, số ô nhân 1.000); màn kết và `ApplyBatches` y nguyên. Cách đọc giá mới (`priceDoubt`)
  được ghim trên cột lúc mở lần nạp, nên để trống các dòng khác ở bước 5 của `leftOutOf` không làm đổi nó.
- DT-11: `form-dialog.tsx` bọc phần tiêu đề để chữ không chạm dấu ×; nút «Thôi» y nguyên, Việc 2 vẫn sửa đúng một chỗ. Ảnh hộp dán chụp sau khi
  DT-11 vào main.
- #429: `make db-down` xoá luôn volume của Postgres; lệnh dựng không đổi.
- Phiên soát của đợt đọc kế hoạch này ở `d75f72220` với mã `ee7e26459` của U: ba mục vừa, bốn mục nhẹ. Sáu mục đã vào kế hoạch; mục về chữ của
  AC-8 đã sửa theo lời chủ kho lúc 20:52 ngày 24/12.
- NQ-B (chưa có mã) sẽ đòi mọi ô gõ nối câu hỏi «Bỏ thay đổi?» hoặc khai lý do. Hộp dán đang đặt `askBeforeDiscard={false}`: lúc bắt đầu Việc 4, nếu
  NQ-B đã vào main thì xem hộp ấy có dòng miễn trong `tests/mot-khoi-mot-kieu/declared.ts` chưa; chưa có thì hỏi giám sát trước khi thêm, vì
  tệp ấy ngoài vùng của hàng.

## Luật chung

- Không sửa `store.ts`, `table.ts`, `mark.ts`. Không thêm tệp nào trong `src/modules/imports/ui/`.
- `left-out.ts` không ghi gì; mọi câu đọc đi qua giao dịch của `withCompany` mà cửa `batch` đã mở cho chính người nạp.
- Câu trên màn chép đúng bảng ở design doc và nằm trong `ui/copy.ts`; từ nghiệp vụ lấy qua `word()` / `label()`.
- Không câu trả lời nào mang mã tin, mã lần nạp khác, tên người, tên tệp, giá.
- `FormDialog`: tham số mới không bắt buộc, mặc định «Thôi». `design/component-registry.json` chỉ do `make gen` sinh.
- Kiểm kiểu nhẹ bằng `node tools/typecheck_own.mjs`; vitest một phần thêm `--coverage.enabled=false`.

## Dễ sót khi chấm

Mỗi dòng có bài ở việc ghi trong ngoặc.

1. Bấm «Bỏ dòng» hay «Quay lại» khi tệp đang ghi: danh sách theo lúc bấm Áp (Việc 3).
2. Lô chỉ có dòng không hứa: không tra gì thêm (Việc 1).
3. Dự án riêng của sàn vừa được nối vào danh mục giữa hai lô: dòng bị bỏ vẫn phải có lý do đúng của AC-1 hay AC-2, không phải câu «Máy chưa rõ vì
   sao» (Việc 1).
4. Mọi dòng của lần nạp đều bị bỏ: «Đã thêm 0 dòng» vẫn kèm danh sách, hộp dán vẫn ở lại (Việc 3, 4).
5. Người nạp không có quyền hoàn tác: đóng hộp dán vẫn có thông báo, không có «Hoàn tác» (Việc 4).
6. `promised` sai bị từ chối sau khi lô đã ghi: `withCompany` vẫn `commit` khi cửa trả 400, nên lô vào mà màn báo lỗi. Phải kiểm trước (Việc 1).
7. Hộp dán đổi sang kết quả: nút Áp đang giữ tiêu điểm biến mất, người dùng bàn phím rơi ra ngoài hộp (Việc 4).

## Việc 1 — Máy chủ nêu dòng bị bỏ

**Tệp:** tạo `src/modules/imports/left-out.ts`, `tests/db/man-ket-neu-dong-bi-bo.db.test.ts`; sửa `src/modules/imports/imports-http.ts` (`BATCH`,
`batch`).

**Cho việc sau dùng:**

```ts
/** Why a promised row has no listing. `takenBy` and `row` count rows over the whole file, from 0. */
export type LeftOutWhy =
  | { why: "same-file"; takenBy: number }
  | { why: "listed" | "many-units" | "other-project" | "unknown" };
export type LeftOutRow = { row: number } & LeftOutWhy;
/** What a batch answers when the screen sent its promised rows; null when the reading failed and the batch stood. */
export type LeftOut = LeftOutRow[] | null;
export type BatchAnswer = Extract<BatchResult, { ok: true }> & { leftOut?: LeftOut };

export async function leftOutOf(
  c: Queryable,
  runId: string,
  batch: ImportTable & { rowOffset: number; choices: Choices; about?: FileAbout; promised: readonly number[] },
): Promise<LeftOut>;
```

`BATCH` nhận thêm `promised: z.array(z.number().int().min(0)).max(BATCH_ROWS).optional()`, số dòng đếm trên cả tệp.
Số ngoài `rowOffset … rowOffset + rows.length - 1` hay số lặp → `bad-request`, kiểm ngay sau `sendsOwnerColumn` và **trước** `writeBatch`.
Không gửi `promised` thì câu trả lời y như trước, không có khoá `leftOut`.

**Thuật toán của `leftOutOf`** (chữ ký và bài không tự quyết được):

1. Mở điểm lưu `left_out` trước mọi câu đọc; ghi một câu chú thích cạnh tên ấy, vì ca (6) nhận ra phần đọc bằng tên này. Câu SQL nào hỏng cũng phải `rollback to savepoint` rồi mới trả `null`: `withCompany` gọi `commit` mà
   không xem kết quả, nên giao dịch hỏng mà quên quay về thì Postgres lặng lẽ bỏ cả lô trong khi cửa vẫn trả 200. Chính lệnh quay về hỏng thì
   ném lỗi ra ngoài. Ghi `console.error` tên lỗi như `guarded` làm, không ghi nội dung.
2. Câu đọc 1: trong các `listingIdOf(runId, row)` của `promised`, cái nào không có trong `listings` của lần nạp này. Không thiếu cái nào → `[]`.
3. Câu đọc 2: `columns`, `learned->'awaited'`, `kept`, số lô của `import_runs` theo `runId`.
4. Lý do của ô mã căn: mục `kept` của dòng ấy có `why` là `duplicate-unit`, `many-units` hay `other-project`. Hai lý do sau trả thẳng.
5. Các dòng còn lại: gọi `previewImport` với chính lát 200 dòng của lô, mọi dòng khác **để ô trống** và cho vào `skipRows`, `columns` qua `factsAt`,
   `cells` qua `cellsAt`, `batchOf` như `writeBatch`. **Không truyền `pinned` hay `about`**: bối cảnh chỉ dùng để hỏi mã có ở dự án khác không, lý do ấy
   đã đọc từ `kept` ở bước 4, còn việc tra căn không cần nó. Truyền bối cảnh đã ghim thì sai, vì `writeBatch` đọc nó qua `followed()`, là hàm
   không xuất ra ngoài `store.ts`: dự án riêng vừa nối vào danh mục sẽ bị coi là dự án khác. Dòng bị bỏ phải ở nguyên vị trí trong lô: dòng chữ
   (ở `columns`) và câu trả lời theo dòng đều ghim theo số dòng. Để trống các dòng khác thì chỉ mã của dòng bị bỏ được tra.
6. Câu đọc 3: các tin đứng trên những căn vừa tìm ra (`listing_units`, và `listing_pending_units` gồm cả căn chờ đã khớp — cùng ba nhánh với câu
   đọc `listed` trong `store.ts`), kèm còn mở hay không.
7. Tin thuộc lần nạp này khi mã nằm trong tập `listingIdOf(runId, 0…số dòng)`; chỉ số tìm được là `takenBy`.
   `duplicate-unit`: tin của lần nạp này, mở hay đóng → `same-file`; không có mà có tin đang mở khác → `listed`; không có cả hai → `unknown`. Không có mục ô mã: tin **đang mở** của lần nạp này →
   `same-file`; tin đang mở khác → `listed`; không có tin mở → `unknown`.
8. Quay về điểm lưu trong mọi trường hợp. Trả danh sách theo thứ tự dòng.

- [ ] Viết chín ca của E1 theo mẫu `importWorld`, `openOnly`, `sendBatch` của `tests/db/nhap-excel.db.test.ts`; việc đổi dữ liệu nằm giữa `openOnly` và
      `sendBatch`. Cảnh của ca (2): chép ca «known limit» trong `tests/db/can-moi-nap-tu-khop.db.test.ts`. Câu kiểm mẫu:

```ts
expect(answer.leftOut).toEqual([{ row: 200, why: "same-file", takenBy: 0 }]);
expect(JSON.stringify(answer)).not.toMatch(/\[Tên\]|canh-tep|canh-ghi-chu|987654321/);
```

- [ ] Ca (6), phần đọc hỏng: bọc `c` để lần lượt từng câu đọc thành một câu SQL sai gửi tới Postgres thật, không `throw` trong JS; chờ `200`,
      `leftOut: null`, rồi đếm tin của lô bằng kết nối khác (`w.db.owner`).
- [ ] Hàm kiểm chung `everyPromisedRowIsToldOnce(env, id, promised, answers)` gọi ở cuối mọi ca.
- [ ] Ca (7) đếm mọi lệnh qua `c.query` bị bọc và in từng loại. Chờ: lô không thiếu dòng nào = một câu đọc và hai lệnh điểm lưu; lô có thiếu =
      số câu của `previewImport` đúng các dòng ấy + tối đa ba câu đọc và hai lệnh điểm lưu. Đúng chữ AC-8 sau lời chủ kho ngày
      24/12; thêm một câu đọc ở lô nào thì ca đỏ.
- [ ] Ca (8), dự án vừa nối: tệp nói về dự án riêng P chưa nối, tên khác mọi dự án của danh mục; dòng bị bỏ ở lô hai đứng trên căn chờ của P. Sau lô
      một: Quản trị sàn nối P sang dự án D qua cửa thật, căn chờ khớp vào căn K. Lượt một, người khác mở tin trên K → `listed`; lượt hai, tin trên
      K là của dòng 1 trong tệp → `same-file`, `takenBy: 0`. Cảnh nối chép từ bài của DT-11.
- [ ] Ca (9), `promised` sai: số ngoài khoảng của lô, rồi số lặp → `400`; đếm bằng kết nối khác: lô không có tin nào, `batches_done` không đổi; gửi lại
      đúng thì `200`.
- [ ] Bài dựng sàn từ tệp chung nào của `tests/db/` thì thêm tệp ấy vào `paths` của E1 trong cùng commit.
- [ ] Ca (6), các con số bù nhau: sau `preview`, mở tin trên căn A1 đã hứa, đóng tin trên căn A2 không hứa, rồi mới mở lần nạp với số cũ.
- [ ] Chạy, thấy đỏ vì chưa có `leftOut`: `DB_LANE=<lane> DB_PORT=<port> npx vitest run -c vitest.db.config.ts tests/db/man-ket-neu-dong-bi-bo.db.test.ts`.
- [ ] Viết `left-out.ts`, nối vào cửa `batch` sau `writeBatch` khi `r.ok && b.promised`. Chạy lại: xanh. Chạy `nhap-excel`, `nap-tep-ap-theo-lo`,
      `nap-tep-ap-giong-truoc`: xanh, không sửa bài nào.
- [ ] Commit `feat(imports): a batch answers which promised rows got no listing, and why`.

## Việc 2 — Chữ của nút đóng ở khung hộp thoại chung

**Tệp:** sửa `src/components/candidate/form-dialog.tsx`; `design/component-registry.json` sinh lại; tạo `tests/man-ket-neu-dong-bi-bo.test.tsx` với ca (9).

**Cho việc sau dùng:** `FormDialog` nhận `closeLabel?: string`, vắng thì `FRAME_COPY.confirm.cancel`.

- [ ] Ca (9): không truyền → nút «Thôi», Esc đóng, tiêu điểm về nút đã mở; `closeLabel="Đóng"` → nút «Đóng», không còn «Thôi». Đỏ, sửa, xanh.
- [ ] `make gen`; `git diff design/component-registry.json` chỉ thêm một thuộc tính. Commit `feat(ui): a form dialog may name its close button`.

## Việc 3 — Màn kết của Nạp tệp

**Tệp:** sửa `src/modules/imports/ui/import-wizard.tsx`, `src/modules/imports/ui/copy.ts`; thêm ca vào `tests/man-ket-neu-dong-bi-bo.test.tsx`.
**Đọc lại** cả hai tệp sau khi hàng của A vào main: A đang đổi chỗ đọc giá ở màn này.

**Cho việc sau dùng:**

```ts
export type PromisedRow = { row: number; code: string };
/** The rows a preview promised, each with its code as the file says it (composed codes through composedRows). */
export function promisedRows(marked: MarkedTable, rows: readonly string[][]): PromisedRow[];
export type LeftOutShown = LeftOutRow & { code: string };
// ApplyBatches: new prop `promised: PromisedRow[]`; onDone's result gains `leftOut: LeftOutShown[]; leftOutUnread: boolean`.
export function LeftOutRows(p: { rows: LeftOutShown[]; unread: boolean; of: "file" | "paste"; joined?: boolean }): ReactNode;
```

- `ApplyBatches` chụp `promised` vào `progress` lúc mở lần nạp, gửi `promised` của từng lô, nối `leftOut` của các lô, và giữ `leftOutUnread` khi có
  lô trả `null`. Lô phải gửi lại thì chỉ nối câu trả lời thành công cuối.
- `LeftOutRows` không vẽ gì khi `rows` rỗng và đọc được. `data-state="bi-bo"`; vùng cuộn `role="region"`, `tabIndex={0}`, viền tiêu điểm và cách
  giữ bề rộng chép từ `data-slot="them-can-dong-dan"`; chưa đọc được đủ thì thêm câu ở `data-state="bi-bo-chua-doc"`.
- Ở màn kết khối đứng ngay dưới `C.done`; `joined` là khi tệp gộp nhiều trang.
- Có dòng bị bỏ hay chưa đọc được: `C.done` và câu đầu (hay câu chưa đọc được) nằm chung một khối `role="status"`, để trình đọc màn đọc cả hai câu. Danh
  sách đứng ngoài khối ấy, không thì máy đọc hết mấy trăm dòng. Không có dòng nào: không thêm `role` nào, màn y như trước.

- [ ] Thêm năm câu lý do, câu đầu, câu chân, câu chưa đọc được vào `copy.ts` đúng như design doc.
- [ ] Viết ca (1)–(5), (7), (8) của E2; gói giả khai kiểu `BatchAnswer`. Ca (1) kiểm nguyên dòng, ví dụ `Dòng 4`, `LK09-01`, `Căn này đã lấy ở dòng 1 của tệp.`
      Ca (4) kiểm thân yêu cầu gửi đi: `promised` của lô hai bằng đúng các dòng đã hứa lúc bấm Áp dù `skipRows` đổi giữa chừng. Đỏ.
- [ ] Sửa màn; chạy bài mới và mọi bài đơn vị của phần nạp tệp: xanh.
- [ ] Commit `feat(imports): the finish screen names each promised row that was left out`.

## Việc 4 — Hộp dán ở Bảng hàng

**Tệp:** sửa `src/modules/imports/ui/paste-add-dialog.tsx`, `copy.ts`; thêm ca (6) của E2.

- Không dòng nào bị bỏ và đọc được: gọi `notifyResult` rồi `onApplied` như hôm nay.
- Có dòng bị bỏ hay chưa đọc được: giữ kết quả trong state; hộp vẽ tiêu đề `P.applied(created)`, mô tả là câu đầu, `LeftOutRows of="paste"`,
  `closeLabel` «Đóng», không vẽ danh sách xem trước hay nút Áp. `onOpenChange(false)` (nút, Esc, dấu X) → `onApplied` rồi `notifyResult` kèm
  «Hoàn tác», đúng một lần. `PasteUndo` phải còn được vẽ khi hộp ở trạng thái này.
- Lúc hộp đổi sang kết quả, một `useEffect` của hộp dán đặt tiêu điểm vào nút «Đóng»: từ khối kết quả lên `form` gần nhất rồi tới
  `[data-slot="dialog-close"]` trong ấy (dấu × nằm ngoài `form`). Không dựng lại hộp bằng `key`: hộp cũ gỡ đi sẽ trả tiêu điểm về lưới. Khung chung không
  thêm tham số nào ngoài `closeLabel`.
- **Đọc lại** `paste-add-provider.tsx`: `onApplied` đóng hộp và đọc lại lưới; thứ tự gọi giữ như hôm nay.

- [ ] Ca (6) đỏ với cả ba cách đóng, có câu kiểm `document.activeElement` là nút «Đóng» ngay khi có kết quả, sửa, xanh; ca người không có quyền hoàn tác; chạy các bài dán sẵn có không sửa.
- [ ] Commit `feat(imports): the paste dialog stays to name the rows it could not add`.

## Việc 5 — Bài trình duyệt, lệnh đo và chiều đỏ

**Tệp:** tạo `tests/e2e-db/man-ket-neu-dong-bi-bo.spec.ts`, `rang/chay.sh`, `rang/hai-chieu.mjs`, `rang/pha.json`; điền ma trận trạng thái và bảng khối
trong `chung-minh-man.md`.

- Bài trình duyệt theo mẫu `tests/e2e-db/nhap-excel.spec.ts`: `page.route` giữ yêu cầu ghi lô hai của tệp trên 200 dòng; một thành viên khác mở
  tin trên căn của một dòng, Quản trị sàn gán dự án làm mã của một dòng khác thành căn của dòng 1; rồi thả yêu cầu. Thêm một lượt 450 dòng bị một
  lần nạp khác lấy hết căn: đủ dòng, không rộng ra, phím End tới dòng cuối. Hai cảnh: Nạp tệp, dán vào Bảng hàng. Mỗi cảnh ở 1440 sáng và 1024 tối: axe không lỗi, màn không cuộn
  ngang, chụp bốn ảnh E4. Thêm: đóng hộp, bấm «Hoàn tác», căn biến khỏi lưới.
- `chay.sh`: E1, E2, E3, `anh` như `evals.yaml`; E3 so băm `store.ts`, `table.ts`, `mark.ts`, hai bài cũ và bản mẫu với điểm rẽ khỏi main.
- `pha.json`: mười bảy phép phá của E1, sáu của E2, một của E3, đúng như `evals.yaml` liệt kê. `hai-chieu.mjs` chép cách làm của `_acceptance/nap-tep-loi-excel-moi/rang/`; mỗi phép phá phải
  đỏ ở đúng ca đã khai, và cây trở lại sạch.

- [ ] Chạy từng lệnh E1–E5 và `anh`; đọc mã thoát từng lệnh và dòng cuối. Xem bốn ảnh.
- [ ] Commit `test(imports): browser proof, commands and red sides of the left-out rows`.

## Việc 6 — Xong S3

- [ ] `make check`; `make e2e`; ba bộ `tests/db` chạm phần nạp tệp; `tests/e2e-db` của hàng.
- [ ] `make log m="…"`. Đổi `status: implemented`.
- [ ] Người soát mã với ngữ cảnh sạch đọc cả nhánh; sửa mọi điểm nặng trước khi xin lượt chấm.

## Đối chiếu

AC-1, AC-2, AC-3, AC-4, AC-5: Việc 1, 3 · AC-6: Việc 1, 3, 4 · AC-7: Việc 2, 4 · AC-8: Việc 1, 3, 5.
