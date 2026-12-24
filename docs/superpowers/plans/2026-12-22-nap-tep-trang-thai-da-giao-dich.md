# NT-S · Căn đã cọc, đã bán trong tệp nạp — kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Hạng T3: chủ kho chốt kế hoạch này (Cổng 1.5) trước dòng mã đầu tiên.
> Phạm vi đã duyệt ngày 22/12/2026, cả bốn câu theo khuyến nghị. Đối chiếu lại mã trên main `aa56d4bde`.

**Goal:** Đầu chủ trả lời mỗi nhóm chữ đã giao dịch một lần, và thấy chữ gốc trên căn; không câu nào tự đưa căn đã cọc của tệp sau lên Đang bán.

**Architecture:** Lý do ngừng đi cùng câu trả lời theo dòng sẵn có; màn gom lại theo cách viết. Chữ gốc đi trong sự kiện tạo lần chào (JSON), cửa lịch sử đã trả nguyên JSON ấy.
Câu «Đang bán» cho chữ đã giao dịch bị bỏ qua khi đọc từ điển và khi học.

**Tech Stack:** TypeScript, Next.js 16, React 19, PostgreSQL, zod, Vitest, Playwright.

**Spec:** `_acceptance/nap-tep-trang-thai-da-giao-dich/contract.md`, `design.md`, `evals.yaml`.

## Global Constraints

- Không migration. Không chạm `edit-rules.ts`, `cell-value.ts`, `import-wizard.tsx`. Không sửa bài cũ; `events.test.ts` chỉ thêm ca.
- Bảy tệp trùng NT-D: chỉ sửa trong hàm của mình. `store.ts`, `mark.ts`, `column-facts.ts` chờ `nap-tep-co-khong-giu-chu` (PR #405) vào main.
- Chữ trạng thái và lý do lấy từ nhãn; không chữ nhãn nào trong chú thích hay tên bài ở `src/`.
- Tệp mẫu chỉ dùng tên giả và `0900 000 0xx`. Bài chạy Postgres chạy ở mini.

## Thứ tự và mốc

- Bắt đầu khi có đủ hai điều: chủ kho duyệt kế hoạch này, và PR #405 vào main (đã ký, đang chờ CI). Gộp main rồi mới viết dòng đầu.
- Trong lúc chờ #405: viết trước `deal-words.ts` (Việc 4) và bài đỏ của nó, vì là tệp mới, không ai khác chạm.
- Chấm và gộp trước NT-D, đứng thẳng trên main (chủ kho đồng ý ngày 23/12, dòng sổ 27; thay câu «trước vòng chấm đầu của NT-D, hoặc sau khi NT-D vào main»). Mốc đích: 25/12.
- Năm việc làm lần lượt trong một phiên, mỗi việc một commit xanh.

## Chỗ NT-D đã đổi ở tệp chung (dãy U báo 22/12, so với main 2973a26ac)

- `table.ts`, `imports-http.ts`: chưa đổi; NT-D sẽ đổi `markTable`, `RowOutcome` và lược đồ PREVIEW, OPEN, BATCH, không chạm đoạn `status-needs`. NT-S vào trước thì NT-D gộp theo.
- `ui/copy.ts`: NT-D thêm hai khối ở cuối tệp. NT-S sửa ngay tại `UNKNOWN_WORD` và `UNREAD_WHY`, không nối vào cuối tệp.
- `listings/create.ts`: NT-D đã đổi kiểu `NewListing`, câu insert của `createListings` và danh sách cột của `createListingFrom`. NT-S chỉ thêm một trường vào `NewListing` và một đối số khi dựng sự kiện tạo.
- `listing-record-full.tsx`, `inventory-read.ts`: NT-S không chạm.

## Review Focus

1. Người chọn lý do cho nhóm rồi đổi câu trả lời của nhóm sang «Tạm ngừng»: lý do cũ không được dính lại. → Việc 2
2. Hai cách viết cùng khoá («Đã bán», «đã bán.») chung một hộp lý do. → Việc 2
3. Dòng bị bỏ hay trùng mã không được đếm vào hộp lý do. → Việc 2
4. Ô trạng thái dài hơn 200 ký tự: lịch sử không làm hỏng lượt ghi. → Việc 3
5. Người dạy «Đã cọc» trong Cài đặt bằng tay vẫn được: luật chỉ chặn lúc nạp. → Việc 4

## Việc 1: Lý do ngừng đi cùng câu trả lời của dòng

**Files:** Modify `src/modules/imports/{mark,table,imports-http}.ts`. Test: `tests/nap-tep-trang-thai-da-giao-dich.test.tsx`. **Phục vụ:** E1, E2, E13. **independent:** false

**Produces:** `CellChoice { value: string | null; reason?: WithdrawnReason }`; `RowOutcome.statusTaken?: { standardStatus: "Withdrawn"; withdrawnReason: WithdrawnReason }`.

- [ ] Bài đỏ: dòng «Ngừng hẳn» với `cells["0:1"] = { value: "Withdrawn", reason: "unreachable" }` → ô `fixed`/`chosen`, `statusTaken.withdrawnReason` là `unreachable`, không câu `status-needs`; thiếu `reason` → vẫn hỏi như cũ; `proposals.sold = true` sau đó → vẫn `unreachable`.
- [ ] Bài đỏ theo bảng thứ tự lý do của AC-7: tệp ghi, người chọn, đề xuất đã nhận.
- [ ] Bài đỏ: cửa nhận ba lý do, từ chối 400 với lý do lạ.
- [ ] Sửa nhánh thiếu lý do của `markTable` và khuôn `cells`; lý do của người tính là lý do của dòng khi xét đề xuất bán.
- [ ] Chạy `npx vitest run tests/nap-tep-trang-thai-da-giao-dich.test.tsx tests/nhap-tep-tach-o-*.test.ts tests/nhap-excel-gia-tri.test.ts` → xanh. Commit.

## Việc 2: Hai câu hỏi ở bước Giá trị và mã

**Files:** Create `src/modules/imports/status-questions.ts`. Modify `src/modules/imports/ui/{value-questions.tsx,copy.ts}`. Test: cùng tệp bài. **Phục vụ:** E1, E3, E9, E10. **independent:** false (cần Việc 1)

**Produces:** `statusGroupsOf(marked, rows, choices): StatusGroup[]` với `StatusGroup { kind: "reason" | "unreachable"; spelling: string; rows: number[]; keys: string[]; chosen: CellChoice | null }`.

- [ ] Bài đỏ trên `ImportWizard` thật: 40 dòng «Ngừng hẳn» và 3 dòng «Đã bán» → hai hộp `data-slot="ly-do-ngung"`, ghi 40 ô và 3 ô, ba nút không chọn sẵn; bấm → 40 mục `cells` có `reason`; hộp ở lại với nút ấy sáng; bấm lý do khác → cả 40 đổi; bấm «Tạm ngừng» → 40 mục mang trạng thái, không còn `reason`.
- [ ] Các câu theo dòng nằm trong `<details>` dưới hộp; `tests/nhap-tep-tach-o-man.test.tsx` xanh mà không sửa.
- [ ] Dòng có câu mở ở cột lý do, hay đã có `statusTaken` từ đề xuất, không vào hộp.
- [ ] Bài đỏ: «Đã bán», «Đang giao dịch» có đúng câu của design.md mục 2, bốn nút trạng thái và nút giữ chữ gốc, không `input`; ba cách viết của «Đã bán» vào một hộp ghi 3 ô.
- [ ] Bài đỏ: hộp «Đã cọc» và dòng `depositCells` có đúng câu mới; hộp chữ lạ ở cột khác giữ câu cũ.
- [ ] Thêm hai câu vào `UNREAD_WHY` cho `status-not-reachable`, `status-needs`; thêm hộp gom theo khoá cách viết.
- [ ] Chạy tệp bài và `tests/language.test.ts` → xanh. Commit.

## Việc 3: Chữ gốc trong lịch sử căn

**Files:** Modify `src/modules/imports/{store,column-facts}.ts`, `src/modules/listings/{create,events}.ts`, `events.test.ts`, `ui/history-copy.ts`, `ui/record-parts/history.tsx`, `ontology/entities/ListingEvent.yaml`, `wiki/entities/listing-event.md`, một trang quyết định mới nối với 0057 (số do giám sát cấp); chạy `make gen`. Test: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`. **Phục vụ:** E4, E8. **independent:** false

**Produces:** `NewListing.statusWritten?: string | null`; `CreatedSource` kiểu File thêm `statusWritten?: string`; khoá JSON `statusWritten` của sự kiện tạo.

- [ ] Bài đỏ ở Postgres theo bảng ca của E4, gồm cặp tên viết hoa và viết thường ở hai lượt ghi.
- [ ] `ColumnFacts.twinRows?: number[]` của cột trạng thái, tính trên cả tệp bằng `twinsOf`; chỉ có mặt khi có dòng như vậy.
- [ ] `store.ts` đặt `statusWritten` khi chữ ô khác nhãn trạng thái căn nhận `redactCell(chữ) === chữ` và dòng không ở `twinRows`; cắt ở 200 ký tự có dấu «…».
- [ ] Dòng tạo lần chào vẽ `Trạng thái gốc: «…»`. Chạy trọn tệp db ở mini → xanh. Commit.

## Việc 4: Từ điển không tự đưa chữ đã giao dịch lên Đang bán

**Files:** Create `src/modules/imports/deal-words.ts`. Modify `src/modules/imports/store.ts` (`learnAtEnd`), `table.ts` (`markTable`). Test: cả hai tệp bài. **Phục vụ:** E5, E6. **independent:** false (cùng `store.ts`)

**Produces:** `saysDealt(raw: string): boolean`: một phần của ô, hay cả ô, có nguyên cụm của danh sách đóng trong hợp đồng hoặc có `saleSignalOf`; cụm đứng sau «chưa», «không» thì không tính.

- [ ] Bài đỏ: bảng chữ của hợp đồng đúng; «Chưa cọc», «Cho thuê», «Còn hàng» sai. Postgres theo E6.
- [ ] `markTable` lọc khỏi `ctx.layer.aliases` các câu trạng thái Active có `saysDealt(raw)`; giữ nguyên mảng cũ khi không có câu nào, vì chỉ mục từ điển nhớ theo mảng.
- [ ] Bỏ qua mục học khi trường là trạng thái, giá trị là Active và `saysDealt(raw)`. Chạy → xanh. Commit.

## Việc 5: Bàn đo, e2e, ảnh

**Files:** Create `_acceptance/nap-tep-trang-thai-da-giao-dich/rang/{chay.sh,hai-chieu.mjs,chup.mjs}`, `tests/e2e-db/nap-tep-trang-thai-da-giao-dich.spec.ts`. Modify `chung-minh-man.md`. **Phục vụ:** mọi eval. **independent:** false

- [ ] `chay.sh E1…E9, E13 | anh`; `hai-chieu.mjs` chạy từng chiều đỏ với đúng thông điệp của evals.yaml.
- [ ] Chạy thử trọn ở mini, `make check` xanh, rồi mới xin lượt chấm.
