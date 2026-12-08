# Sửa nhanh trên điện thoại — kế hoạch thi công (hàng 3d)

> For agentic workers: thực thi tuần tự trong phiên chính (superpowers:executing-plans). Bước dùng ô `- [ ]`.

**Goal:** dưới 768 px, người có quyền `updateListing` chạm khối giá hay huy hiệu trạng thái ở phần Tóm tắt của hồ sơ căn
để mở ngăn đáy sửa giá hay trạng thái, theo đúng luật, câu chữ, cửa lưu và hoàn tác của hàng 4.

**Architecture:** khe `record-quick-edit` (`record-parts/quick-edit.tsx`) giữ trọn việc của hàng: một hook
`useQuickEdit(props)` trả hai hàm bọc (biến khối giá và huy hiệu thành nút trên điện thoại) và một lớp (ngăn đáy đang
mở, hộp hỏi thêm của hàng 4). Khung hồ sơ gọi hook qua `order.ts` và bọc hai khối bằng vài dòng. Ghi qua
`DetailsEditContext.write` của lưới, nói kết quả qua `runDoorChange`; lưới vá dòng của thẻ danh sách sau khi lưu.

**Tech stack:** Next.js 16, React 19, `Sheet side="bottom"` của kho, `StatusNeedsDialog` của hàng 4, Vitest + Testing
Library, Playwright ở bốn khổ.

**Spec:** `_acceptance/sua-nhanh-tren-dien-thoai/design.md`, `contract.md`, `evals.yaml`.

## Global constraints

- Một nguồn luật: khe gọi `edit-rules.ts` (`readPrice`, `priceAsksAgain`, `priceUnchanged`, `priceSwing`,
  `nextStatuses`, `priceLocked`, `statusLocked`, `statusNeeds`, `priceUndoable`, `statusUndoable`) và câu
  `CELL_EDIT_COPY`; không số 0,2, không bảng nấc, không câu lỗi viết tay (E6 đọc mã khe).
- Quyền qua `usePermitted()` của `@/modules/identity/ui` (`updateListing`, `activateListing`), không danh sách vai.
- Chỉ dưới 768 px: `usePhoneLayout()` của `components/candidate/use-phone-layout.ts`; `undefined` (chưa đo) = chữ đọc.
- Không chữ mới trong `src/`: tên nút là `CELL_EDIT_COPY.changePrice` / `changeStatus` + giá trị đang hiện.
- Không sửa `src/components/ui`, `reui`; không tệp sinh.
- Năm tệp chung (và hai tệp xin thêm ở Task 3) chỉ sửa sau lời «mở tệp chung 3d»; `listing-record-full.tsx` chỉ vài dòng.

## Review focus

1. Chạm khối giá khi `DetailsEditContext` vắng (trang thử, hồ sơ không mở từ lưới) → chữ đọc, không nút, không lỗi.
2. Giá đang trống (`listPrice` null) → ô giá trống, `priceAsksAgain` không hỏi, hoàn tác không có (`priceUndoable`).
3. Lưu xong rồi chạm lại ngay → ngăn đọc giá trị vừa lưu (từ `saved`), không giá cũ của trang.
4. Kết cục `conflict` → không đặt lại giá trị cũ (lưới đã hiện bản của máy chủ), ngăn giữ chữ và câu `saveFailed`.
5. Đổi khổ từ 414 lên 768 khi ngăn đang mở → ngăn đóng, khối trở lại chữ đọc.

---

### Task 1 — Khe 3d: hook và ngăn đáy (tệp riêng, làm ngay) · phục vụ E1–E7, E9 · independent: false

**Files:** sửa `src/modules/listings/ui/record-parts/quick-edit.tsx`; tạo `tests/sua-nhanh-tren-dien-thoai.test.tsx`.

**Interfaces — produces:**

```ts
export interface QuickEdit {
  /** Bọc giá đang hiện: nút «Đổi giá …» trên điện thoại cho người được sửa; nguyên văn ở chỗ khác. */
  price: (shown: ReactNode) => ReactNode;
  /** Bọc huy hiệu: nút «Đổi trạng thái …» tương tự. */
  status: (shown: ReactNode) => ReactNode;
  /** Ngăn đáy đang mở và hộp hỏi thêm; null khi không gì mở. */
  layer: ReactNode;
}
export function useQuickEdit(props: RecordPartProps): QuickEdit;
```

`RecordQuickEdit` giữ nguyên (trả null) để khuôn hồ sơ đọc khe như cũ.

- [ ] Viết test đỏ trong `tests/sua-nhanh-tren-dien-thoai.test.tsx`, mỗi nhóm đúng tên `rang/chay.sh` lọc:
  - `price asks again`: giá 3,2 tỷ, gõ «5 tỷ», Lưu → không gọi `write`, hiện `askFromTo(3.2e9, 5e9)`; xác nhận → gọi
    `write` một lần `{field:"listPrice", listPrice:5e9}`; «Thôi» → ô còn «5 tỷ», `write` không gọi; gõ «abc» → câu
    `notUnderstood("abc")`, `write` không gọi. Đối chứng: gõ «3,3 tỷ» → `write` gọi ngay, không hỏi.
  - `status steps`: với mỗi nấc trong sáu nấc mở và hai vai (ListAgent, BuyerAgent), danh sách nút của ngăn đúng
    `nextStatuses(from)` trừ «Active» khi vai thiếu `activateListing`; nấc cuối → chỉ câu `lockedFinal`. Chọn «Hold» →
    `write` `{field:"standardStatus", standardStatus:"Hold"}`.
  - `status needs`: chọn «Closed» → `StatusNeedsDialog` mở, ngăn đã đóng; xoá giá chốt rồi Lưu → câu `missing`, không
    ghi; điền đủ → một lần ghi với `closePrice`, `closeDate`; «Withdrawn» đòi lý do. Vòng thật: thân ghi đi qua
    `httpSaveDoor` tới handler `PATCH` thật của `src/app/api/v1/listings/[id]/route.ts` (fetch giả gọi thẳng handler)
    và handler nhận nó (không 400).
  - `row 4 rules`: đọc mã nguồn `quick-edit.tsx`: không `0.2`/`20`, không chữ nhãn trạng thái, không câu tiếng Việt;
    có import từ `../../edit-rules` và `../cell-edit-copy`. Đối chứng phá: bản sao chèn `0.2` → đỏ với thông điệp ghim
    «quick-edit có ngưỡng giá riêng».
  - `permitted roles`: bảng bốn vai viết tay trong test (ListAgent, BuyerAgent, TeamLead được; CompanyAdmin không) —
    vai không được: `price(x)` trả `x` nguyên, không role button; vai được: nút tên bắt đầu «Đổi giá». Rộng (matchMedia
    768) → không nút với mọi vai.
  - Năm kết cục không lưu (`offline`, `conflict`, `refused`, `expired`, `fault`): ngăn giữ chữ, hiện câu
    `saveFailed`/`FRAME_COPY.refusedAction`; hoàn tác lỗi → `undoFailed` (qua `runDoorChange`).
- [ ] Chạy `npx vitest run tests/sua-nhanh-tren-dien-thoai.test.tsx --coverage.enabled=false` → đỏ vì `useQuickEdit`
  chưa có.
- [ ] Viết `useQuickEdit` trong `quick-edit.tsx`:
  - đọc `DetailsEditContext`; vắng api hay vắng `api.editLabels` → hai hàm bọc trả nguyên văn, `layer` null;
  - `usePhoneLayout() === true` ∧ `isNewest` ∧ `usePermitted()("updateListing")` → nút (`min-h-11`, dấu bút chì
    `PencilIcon` aria-hidden, `aria-label` = `changePrice`/`changeStatus` + chữ đang hiện);
  - ngăn giá: `Sheet side="bottom"`, tiêu đề `changePrice`, `Input` có sẵn `exactNumber(giá)`, dòng `readAs`/`hint`/
    `notUnderstood`, khối hỏi lại khi `priceAsksAgain`; giá khoá (`priceLocked`) → chỉ câu `lockedClosed`;
  - ngăn trạng thái: nút mỗi nấc `nextStatuses(from)`, lọc «Active» theo `activateListing`; `statusLocked` → chỉ câu
    `lockedFinal`; nấc có `statusNeeds(to, {})` khác rỗng → đóng ngăn, mở `StatusNeedsDialog` với một `GridRow` dựng
    từ listing (`id`, `transaction`, `Listing.standardStatus`, `Listing.listPrice`);
  - lưu: `runDoorChange({done, undone, write: () => api.write(id, change, at), undo, failed, undoFailed})` với câu
    `CELL_EDIT_COPY.done/undone/saveFailed/undoFailed`; xong `api.changed()`; kết cục khác `saved` giữ ngăn mở với câu lỗi.
- [ ] Chạy lại test → xanh; `make typecheck`; `npx eslint` trên hai tệp.
- [ ] Commit `feat(listings): quick edit of price and status in the record slot (row 3d)`.

### Task 2 — Bài e2e (tệp riêng; viết ngay, xanh sau Task 3) · phục vụ E1–E5, E7–E9 · independent: false

**Files:** tạo `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`.

- [ ] Ca theo tên `rang/chay.sh` lọc («AC-1 · », …, «AC-9 · »), ở khổ 360 và 414 (AC-9 thêm 768/1024/1440), công ty
  mẫu với `?role=`: mở hồ sơ từ thẻ, chạm khối giá/huy hiệu, ngăn, lưu, «Hoàn tác»; AC-8 đóng hồ sơ rồi đọc thẻ; AC-9
  đo vùng chạm ≥ 44 px và chạy axe ngăn mở ở 360 sáng và tối; mỗi ca có đối chứng âm (vai CompanyAdmin, khổ 1024).
- [ ] Chạy một spec (`DATABASE_URL=" " npx playwright test tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`) khi khoá s4
  trống — đỏ cho tới Task 3. Commit cùng Task 3.

### Task 3 — Nối khe vào khung và lưới (tệp chung, sau «mở tệp chung 3d») · phục vụ E1, E3, E8, E10 · independent: false

**Files:** `listing-record-full.tsx` (vài dòng), `listing-details-edit.tsx`, `use-listing-cell-edit.tsx`,
`record-parts/order.ts` (xin thêm), `inventory-grid.tsx` (xin thêm), `record-showcase.tsx`, `design/screens/inventory.yaml`.

- [ ] `order.ts`: `RECORD_QUICK_EDIT` thêm `use: useQuickEdit`.
- [ ] `listing-record-full.tsx`: `const quick = RECORD_QUICK_EDIT.use(partProps)`; bọc `TypedCell` trạng thái bằng
  `quick.status(…)`, giá bằng `quick.price(…)`; `{quick.layer}` cạnh `SlotPart`; trạng thái đọc `useListingStatus`.
- [ ] `listing-details-edit.tsx`: `DetailsEditApi.editLabels?: CellEditLabels`; `useListingStatus(id, read)` như
  `useListingPrice`.
- [ ] `inventory-grid.tsx`: `editLabels` vào `detailsApi`.
- [ ] `use-listing-cell-edit.tsx` `writeListing`: kết cục `saved` với `listPrice`/`standardStatus` → vá `[PRICE]`,
  `[STATUS]` của dòng (thẻ danh sách đọc giá trị mới).
- [ ] `record-showcase.tsx`: khe 3d ở trang thử là phần đứng thay (giữ `data-slot`).
- [ ] `inventory.yaml`: ba trạng thái `sua-nhanh-gia`, `sua-nhanh-trang-thai`, `sua-nhanh-loi`.
- [ ] Chạy unit + spec của hàng, `tests/e2e/may-giu-nut.spec.ts` và `khuon.test.tsx` → xanh; `make check` khi khoá s4 trống.
- [ ] Commit `feat(listings): wire the record's price and status to the quick edit on a phone (row 3d)`.

### Task 4 — Sàn thiết kế cuối S3 và sang S4

- [ ] `design-floor-s3.mjs`; `make check` xanh; hồ sơ `implemented`; bỏ nháp #232, chờ tầng nặng xanh trên đầu nhánh
  (lời giám sát 07/12), rồi xin khoá s4 cho lượt chấm.
