# Siết bài kiểm hai phần tử (hàng CM-5 và ngăn ảnh, tiêu đề) — kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Các bài kiểm giao diện chỉ đọc trang khi ngăn ảnh, khung chờ và tiêu đề còn đúng một bản. Bài kiểm quyền xem ảnh nội bộ thôi xanh oan, các bài khác thôi đỏ oan, và bài nào cũng vẫn đỏ khi sản phẩm thật sự hiện hai bản.

**Architecture:** Một hàm `openTab` dùng chung cho mọi cú đổi ngăn ảnh. Hai hàm chờ dùng chung trong `tools/e2e_templates/settle.ts` cho khung chờ và khối ẩn. Hai bài tiêu đề của `frame.spec.ts` chờ khối ẩn mất. Bàn chấm (`_acceptance/<slug>/rang/`) dựng một bản sao tạm của cây, đặt điều kiện gây trùng bằng cách sửa mã sản phẩm **trong bản sao**, rồi chạy bản bài cũ (từ gốc nhánh) và bản mới. Không tệp nào trong `src/` của kho đổi.

**Tech Stack:** TypeScript, Playwright 1.x (`playwright.config.ts`, `playwright.db.config.ts`), Vitest, `@base-ui/react` 1.9.0, Next.js 16 streaming, bash, Node 24.

**Spec:** `_acceptance/siet-bai-kiem-hai-phan-tu/contract.md` (đã duyệt 2026-12-18, nguồn sự thật về phạm vi), `docs/superpowers/specs/2026-12-17-siet-bai-kiem-hai-phan-tu-design.md` (đã sửa mục khung chờ theo phép thử 2026-12-18), `_acceptance/siet-bai-kiem-hai-phan-tu/evals.yaml` (E1–E8), `decisions.jsonl` (dòng `d-20261217T213058Z-7` duyệt, `d-20261217T214253Z-9` đổi cách đọc khung chờ).

## Global Constraints

- Không đổi tệp nào trong `src/`, `playwright.config.ts`, `playwright.db.config.ts` (AC-7, E7).
- Không câu `expect` nào bị bỏ, đổi giá trị mong đợi hay tăng thời hạn. `runFor(500)` và `runFor(600)` giữ nguyên. Không thêm `.first()`, `skip`, `fixme`, `retries`.
- Mọi dòng bị bỏ hay sửa nằm trong `_acceptance/siet-bai-kiem-hai-phan-tu/rang/dong-duoc-sua.txt`, khai trước khi sửa. Danh sách ấy không chứa dòng có `expect`, thời hạn hay khoảng đo.
- Thông điệp ghim: `two photo tabs shown at once` (openTab, hạn 5 giây); `cho-tai: hai khung cho cung luc`; `cho-tai: trang chua thay xong` (hạn 5 giây); `cho-tai: khung cho khong hien` giữ nguyên chữ, in kèm lỗi gốc sau `—`; `cho-tai: hien chi bao truoc 1 giay` giữ nguyên.
- Mười lăm ca phá của hàng 1f (`tools/e2e_templates/e2e-templates.test.ts`, `ROW_1F`) giữ nguyên tên và thông điệp.
- Chỉ dữ liệu mẫu (`[MAU …]`, `@example.test`). Mã, chú thích, tên bài bằng tiếng Anh; không chữ nhãn sản phẩm trong chú thích.
- Lệnh: `npx vitest run <tệp>`, `DATABASE_URL= npx playwright test …`; e2e-db dùng dãy C `DB_LANE=c DB_PORT=5581`. Trước mỗi commit: `make check` đủ. Không `git add -A`.
- Máy: không chạy nặng trên Studio khi dãy khác giữ khoá `s4`. Thử ở đầu nhánh trước khi xin chấm (luật 42).

## Vùng tệp

Theo thiết kế (9 tệp): `tests/e2e/photo-tab.ts` (mới), `tests/e2e-db/anh-can.spec.ts`, `tests/e2e-db/anh-can-quyen.spec.ts`, `tests/e2e/anh-can.spec.ts`, `tests/e2e/frame.spec.ts`, `tests/e2e/grid.spec.ts`, `tests/e2e/behavior.spec.ts`, `tools/e2e_templates/recipes.ts`, `tools/e2e_templates/e2e-templates.test.ts`. Cộng `_acceptance/siet-bai-kiem-hai-phan-tu/**`.

**Cần giám sát thêm vùng: `tools/e2e_templates/settle.ts`.** Tệp thứ mười, cho hai hàm chờ dùng chung (`SHOWN_SKELETON`, `blocksGone`); có từ việc đổi cách đọc khung chờ. Không PR nào đang mở sửa tệp này. Nếu bị từ chối: chép ba dòng chờ vào `recipes.ts`, `grid.spec.ts`, `behavior.spec.ts`.

PR 337 sửa `recipes.ts` ở `LONGEST_FITS` (dòng ~1145), xa khối `cho-tai` (dòng 634–710): gộp không xung đột.

## Review Focus

1. **Ngăn vừa đóng còn lại do bấm hai lần liền** (bấm «Nội bộ» khi ngăn ấy đang mở): `openTab` phải xanh ngay, không đợi 5 giây. Ca ghim ở Task 2.
2. **Khối ẩn không mang khung chờ nhưng vẫn còn** (trang đang thay một phần khác): bài khung chờ đo khung ngoài khối, rồi vẫn đòi khối mất trong 5 giây. Ca «khối 7 giây» ở Task 3.
3. **Khung trong khối ẩn hiện sớm sau khi được thay vào** (E5 cảnh ba): `cho-tai` đọc mọi khung sau `runFor(500)`, kể cả khung trong khối. Ca ghim ở Task 3.
4. **Bản sao của bàn chấm lệch cây thật** (thiếu tệp, `node_modules` cũ): bàn chấm so `git rev-parse HEAD` của bản sao với kho, và mỗi lần sửa mã trong bản sao phải khớp đúng một chỗ, không thì thoát 1 với `điều kiện không đặt được: <tệp>`. Task 1.
5. **Bài tiêu đề `:282` dài hơn hiện nay** khi chờ `load` rồi chờ khối ẩn: tổng từ lúc bắt đầu chờ tới khi đọc xong tiêu đề phải dưới 10 giây (câu khẳng định mới, không sửa câu cũ). Task 4.

---

### Task 1: Bàn chấm — bản sao tạm và các điều kiện gây trùng

**phục vụ E1–E6 (chiều đỏ của bản cũ)** · `independent: false` (Task 2–4 dùng nó để chứng)

**Files:**

- Create: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/chay.sh` — chọn ca theo mã eval.
- Create: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/ban-sao.mjs` — dựng, sửa, chạy, dọn bản sao.
- Create: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/dieu-kien.mjs` — bảng điều kiện: mỗi điều kiện là danh sách `{ tep, cu, moi }`.
- Create: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/do-trung.spec.ts` — bài đo riêng của bàn chấm, chép vào bản sao: in số ms hai bản cùng có mặt.

**Interfaces:**

- `node rang/ban-sao.mjs --ban cu|moi --dieu-kien <tên> -- <lệnh playwright>`: dựng bản sao của `HEAD` ở `.acceptance-runs/siet-bai-kiem-hai-phan-tu/ban-sao-<pid>/` (`git worktree add --detach`, `node_modules` bằng `cp -cR` trên macOS, `cp -a --reflink=auto` nơi khác). Với `--ban cu`: chép đè các tệp bài trong vùng bằng bản ở `git merge-base HEAD origin/main`. Áp điều kiện, chạy lệnh trong bản sao, in đầu ra, trả mã thoát của lệnh. Dọn bản sao trong `trap`, cả khi lỗi.
- Điều kiện (mọi chỗ sửa nằm trong bản sao, không trong kho):
  - `giu-ngan-800`, `giu-ngan-60s`: thêm vào `src/app/globals.css` một `@keyframes` và luật `[data-slot="record-photo-manager"] [data-slot="tabs-content"][inert] { animation: … <hạn> linear }`. Thư viện chờ mọi hiệu ứng có hạn của ngăn xong mới gỡ (đã thử 2026-12-18).
  - `khong-anh-noi-bo`: câu trả lời danh sách ảnh cho màn hình bỏ ảnh `Private` (sửa trong bản sao tại chỗ `photoHandlers().list` dựng câu trả lời; chỗ chính xác đọc lúc làm, khớp đúng một chỗ).
  - `khoi-khung-800`, `khoi-khung-7s`, `hai-khung-ngoai`, `khoi-h1-800`, `khoi-h1-muon`, `hai-h1`: thêm vào `src/app/layout.tsx` một `<script>` chạy sớm. Lúc `DOMContentLoaded` (hay, với `khoi-h1-muon`, lúc trang chậm đang chờ máy chủ), nó chèn `<div hidden id="S:9">` mang bản sao của khung chờ hay `h1`. Khối được gỡ khi một hiệu ứng CSS thật dài 800 ms hay 7 giây chạy xong sau `load` hay sau khi `h1` thật có mặt. Đồng hồ giả của Playwright không đụng tới hiệu ứng CSS, nên khoảng giữ là giờ thật. `hai-khung-ngoai`, `hai-h1`: bản sao nằm ngoài khối ẩn và không mất.
  - `tieu-de-12s`: `SLOW_MS` của `src/app/(app)/proto/[slug]/page.tsx` thành số làm tiêu đề tới 12 giây sau khi bài tới bước chờ tiêu đề.
- `do-trung.spec.ts` in một dòng `TRUNG <điều kiện> <ms>`: thời gian hai bản cùng có mặt, đọc ở mỗi khung hình. Dưới 700 ms ở điều kiện 800 ms thì `ban-sao.mjs` thoát 1 với `không giữ được ngăn` hay `không giữ được khối`.

- [ ] **Step 1:** Viết `dieu-kien.mjs` và `ban-sao.mjs`. Mỗi `{ tep, cu, moi }` đòi `cu` xuất hiện đúng một lần, không thì thoát 1 với `điều kiện không đặt được: <tep>`.
- [ ] **Step 2:** Chạy `node rang/ban-sao.mjs --ban cu --dieu-kien khong-co -- true`. Mong đợi: thoát 1 với `điều kiện không đặt được`.
- [ ] **Step 3:** Chạy bản cũ dưới `giu-ngan-800` với `tests/e2e-db/anh-can.spec.ts --grep "E5 đổi bìa" --project=1440`. Mong đợi: đỏ, `do-trung` in ≥ 700 ms.
- [ ] **Step 4:** Chạy bản cũ dưới `khoi-khung-800` với `tests/e2e/grid.spec.ts --grep "loading shows nothing" --project=360`, và dưới `khoi-h1-800` với `tests/e2e/frame.spec.ts --grep "marks the current screen"`. Mong đợi: cả hai đỏ với `resolved to 2 elements`.
- [ ] **Step 5:** Thử cái bẫy của chính bàn chấm: sửa `cu` của một điều kiện cho lệch một ký tự trong bản tạm của `dieu-kien.mjs`. Mong đợi: thoát 1, nêu tệp. Hoàn lại.
- [ ] **Step 6:** `make check`, rồi commit `test(acceptance): grading bench copies the tree and sets each duplicate condition`.

### Task 2: Ngăn ảnh — `openTab` cho năm chỗ đổi ngăn

**phục vụ E1, E2, E3** · `independent: true`

**Files:**

- Create: `tests/e2e/photo-tab.ts`
- Modify: `tests/e2e-db/anh-can.spec.ts:236, 379, 382`, `tests/e2e-db/anh-can-quyen.spec.ts:105`, `tests/e2e/anh-can.spec.ts:227`
- Modify: `rang/dong-duoc-sua.txt` (năm dòng bấm, khai trước khi sửa)

**Interfaces:**

- `export const TAB_LIMIT_MS = 5_000;`
- `export async function openTab(part: Locator, tab: "Public" | "Private"): Promise<void>`: bấm `[data-slot="tabs-trigger"][data-tab=<tab>]` trong `part`. Rồi đọc lại mỗi 50 ms tới khi `part` có đúng một `[data-slot="tabs-content"]` và nút ngăn ấy mang `aria-selected="true"`. Hết 5 giây mà còn từ hai ngăn trở lên thì ném `Error("two photo tabs shown at once")`; còn một ngăn mà nút chưa được chọn thì ném `Error("photo tab <tab> did not open")`.

- [ ] **Step 1:** Khai năm dòng vào `dong-duoc-sua.txt`.
- [ ] **Step 2:** Chạy E1 và E2 trên bản mới (chưa có `openTab`). Mong đợi: E2 đỏ ở `:349` dưới `giu-ngan-800`; E1 bản cũ trả «xem được» dưới `khong-anh-noi-bo` + `giu-ngan-800`.
- [ ] **Step 3:** Viết `photo-tab.ts`, thay năm cú bấm bằng `openTab(part(page), "Private" | "Public")`.
- [ ] **Step 4:** Chạy `bash rang/chay.sh E3`. Mong đợi: dưới `giu-ngan-60s`, đỏ với `two photo tabs shown at once` sau 5 đến 6 giây, không sau 60.
- [ ] **Step 5:** Chạy `bash rang/chay.sh E1` và `E2`. Mong đợi: thoát 0 với đúng các dòng của `expected`. E1 gồm 10 trên 10 lượt trọn bài không can thiệp, và số «bản cũ xanh oan N/30». E2 gồm `:349` 30 trên 30 khi chạy thường, ba tệp `e2e-db` trọn 0 đỏ, phép quét 0 cú bấm ngoài `photo-tab.ts`.
- [ ] **Step 6:** Ca Review Focus 1: bấm ngăn đang mở → `openTab` xanh dưới 1 giây (thêm vào bài đo của bàn chấm `do-trung.spec.ts`).
- [ ] **Step 7:** `make check`, rồi commit `test(e2e): read the photo grid only once one tab is left`.

### Task 3: Khung chờ — `cho-tai`, hai bài của `grid.spec.ts`, một bài của `behavior.spec.ts`

**phục vụ E4, E5** · `independent: true`

**Files:**

- Modify: `tools/e2e_templates/settle.ts` (cần giám sát thêm vùng)
- Modify: `tools/e2e_templates/recipes.ts:648-675` (khối `check` của `cho-tai`, cùng ca phá mới)
- Modify: `tools/e2e_templates/e2e-templates.test.ts` (ghim các ca phá mới; `ROW_1F` giữ nguyên)
- Modify: `tests/e2e/grid.spec.ts:60, 168, 180` (bộ chọn) + một dòng `await blocksGone(page)` cuối mỗi bài
- Modify: `tests/e2e/behavior.spec.ts:172` (bộ chọn) + `await blocksGone(page)`

**Interfaces:**

- `export const SHOWN_SKELETON = '[data-slot="region-skeleton"]:not([hidden][id^="S:"] *)';` — khung ở ngoài khối ẩn (đã thử 2026-12-18, Playwright nhận bộ chọn này).
- `export const SWAP_LIMIT_MS = 5_000;`
- `export async function blocksGone(page: Page): Promise<void>`: đọc mỗi 50 ms tới khi `[hidden][id^="S:"]` không còn; hết 5 giây thì ném `Error("trang chua thay xong")`.
- `cho-tai`, sau khi sửa: chờ `SHOWN_SKELETON` gắn vào trang. Nếu lỗi: đếm khung ngoài khối; hai khung trở lên → `fail("cho-tai: hai khung cho cung luc")`; không có → `fail("cho-tai: khung cho khong hien — <dòng đầu của lỗi gốc>")`. Vòng chờ hẹn giờ 1 giây giữ nguyên. `runFor(500)`, rồi mọi khung (kể cả trong khối) phải có `visibility: hidden`, không thì `fail("cho-tai: hien chi bao truoc 1 giay")`. `runFor(600)`, khung ngoài khối phải `visible` như hiện nay. Cuối cùng `blocksGone`, lỗi thì `fail("cho-tai: trang chua thay xong")`.
- Ca phá mới của `cho-tai`: `hai khung cho cung luc` (chèn bản sao ngoài khối), `khoi an khong mat` (khối còn 7 giây; `withinMs` 15 000).

- [ ] **Step 1:** Khai các dòng bộ chọn vào `dong-duoc-sua.txt`.
- [ ] **Step 2:** Thêm hai ca phá mới vào `recipes.ts` và ghim chúng trong `e2e-templates.test.ts`. Chạy `npx vitest run tools/e2e_templates/e2e-templates.test.ts`. Mong đợi: đỏ vì `check` cũ không in hai thông điệp mới.
- [ ] **Step 3:** Viết `SHOWN_SKELETON`, `blocksGone`, `check` mới; sửa ba bài.
- [ ] **Step 4:** Chạy lại unit test. Mong đợi: xanh, `ROW_1F` đủ 15 dòng.
- [ ] **Step 5:** `bash rang/chay.sh E5`. Mong đợi: thoát 0 với các thông điệp của `expected`, gồm ba cảnh khung hiện sớm.
- [ ] **Step 6:** `bash rang/chay.sh E4` phần máy này chạy được: bốn bài dưới `khoi-khung-800`, bản cũ đỏ đúng lý do, bản mới xanh. Phần 145 ca trên mini: nhờ Bàn M6 chạy đúng lệnh của E4 trên đầu nhánh, ghi vào `evidence/cho-tai-145-mini.txt` (tên máy, lệnh, commit, số).
- [ ] **Step 7:** `make check`, rồi commit `test(e2e): read the skeleton outside the hidden streamed block and require the block gone`.

### Task 4: Tiêu đề — `frame.spec.ts:154` và `:282`

**phục vụ E6** · `independent: true`

**Files:**

- Modify: `tests/e2e/frame.spec.ts:156` (thêm `await pageShown(page);` sau `page.goto`)
- Modify: `tests/e2e/frame.spec.ts:290-291` (trước câu khẳng định tiêu đề: ghi giờ, `await page.waitForLoadState("load")`, `await blocksGone(page)`; sau câu ấy một câu khẳng định mới: tổng dưới 10 000 ms)

- [ ] **Step 1:** `bash rang/chay.sh E6` trên bản chưa sửa. Mong đợi: dưới `khoi-h1-800` và `khoi-h1-muon`, cả `:154` và `:282` đỏ với `resolved to 2 elements`.
- [ ] **Step 2:** Sửa hai bài.
- [ ] **Step 3:** `bash rang/chay.sh E6`. Mong đợi: thoát 0. Bản mới xanh ở hai mốc khối ẩn; đỏ dưới `hai-h1`; đỏ như bản cũ dưới `tieu-de-12s`; chạy thường `--repeat-each=5` ở bốn khổ 0 đỏ, in `chạy thường chỉ chứng không hỏng thêm`.
- [ ] **Step 4:** `make check`, rồi commit `test(e2e): read the page heading once the hidden streamed block is gone`.

### Task 5: Gác diff — E7

**phục vụ E7** · `independent: false` (đọc diff của Task 2–4)

**Files:**

- Create: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/kiem-diff.mjs`
- Create: `_acceptance/siet-bai-kiem-hai-phan-tu/rang/dong-duoc-sua.txt` (đã bắt đầu ở Task 2)

- [ ] **Step 1:** Viết chế độ `--tu-thu`: mười một ca phá của `expected` E7, mỗi ca trên một bản sao của diff. Mong đợi lúc chưa có bộ kiểm: đỏ hết.
- [ ] **Step 2:** Viết bộ kiểm: `git fetch`; `origin/main` phải là tổ tiên của nhánh. Diff so với merge-base: mọi dòng bỏ hay sửa nằm trong danh sách; danh sách in nguyên văn, không chứa `expect`, `timeout`, `runFor`. Mọi bước chờ mới in kèm hạn. Không tệp `src/` hay cấu hình Playwright đổi. Không `.first()`, `skip`, `fixme`, `retries` mới.
- [ ] **Step 3:** `node rang/kiem-diff.mjs --tu-thu`, rồi `bash rang/chay.sh E7`. Mong đợi: mười một ca đỏ đúng dòng, bản thật xanh.
- [ ] **Step 4:** `make check`, rồi commit `test(acceptance): diff guard keeps every expectation and interval`.

### Task 6: Thử ở đầu nhánh, rồi xin chấm

**phục vụ E1–E8** · `independent: false`

- [ ] **Step 1:** Gộp `origin/main` mới nhất (sau 337, 303 và 053 nếu đã vào) và chạy lại các ca chạm tới.
- [ ] **Step 2:** Ghi vùng tệp vào hàng của đợt qua giám sát, rồi xin khoá `duong-nen` cho đường nền của hồ sơ (chưa chạy).
- [ ] **Step 3:** Thử mọi eval ở đầu nhánh (luật 42): E1, E2, E4 phần e2e-db và E8 trên mini qua Bàn M6; E3, E5, E6, E7 trên Studio khi không dãy nào giữ `s4`. Gửi giám sát một dòng: đầu nhánh, máy của từng eval, số eval qua.
- [ ] **Step 4:** Ghi `wiki/log` một mục, đặt hợp đồng `status: implemented`, xin `s4`.

## Thứ tự vào nhánh chính

337 → 303 → 053 → hồ sơ này → 335 → 334 (giám sát chốt 2026-12-17). Trước khi đẩy, báo giám sát: hồ sơ làm cũ E11 của 335 và E6 của 334 (hai câu chạy trọn bộ bài trình duyệt).
