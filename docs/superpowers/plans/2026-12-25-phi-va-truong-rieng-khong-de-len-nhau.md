# Thuế phí và Trường riêng không đè lên nhau: kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Người lưu sau không lặng lẽ làm mất phần người trước vừa thêm, ở Thuế phí và ở Trường riêng.

**Architecture:** Người lưu gửi kèm thứ mình đã thấy; máy chủ so với bản đang có trong cùng giao dịch, dưới khoá; khác thì 409
kèm bản đang có và không ghi gì. Màn giữ phần đang gõ và đưa hai nút của màn khách. Không migration, không hàm mới.

**Spec:** `_acceptance/phi-va-truong-rieng-khong-de-len-nhau/contract.md` (duyệt 2026-12-25) và `evals.yaml` cùng chỗ.

**Nền:** `main` `1c612e7fe` (đổi lần hai ngày 2026-12-26; trước đó là NQ-C, rồi NQ-B). Hàng đi trước NQ-B.

## Global Constraints

- Thiếu dấu, dấu rỗng, dấu sai dạng: 400. Dấu đúng dạng mà không phải bản đang áp, kể cả mã của sàn khác: 409, trả lời giống hệt mã không có thật.
- So bản TRƯỚC khi kiểm khoản (`checkFeeDraft`) và trước `checkFieldDraft`.
- Thứ muốn lưu đã đúng bằng bản đang có: 200, không ghi thêm, dù dấu đã cũ.
- Máy không tự gộp hai bản. Màn không tự lấy dấu bản mới khi bị từ chối.
- Bài cũ chỉ thêm phần «đã thấy» vào thân gửi; chỉ ba câu nêu ở Context được đổi mong đợi.
- Không chữ nhãn viết thẳng trong `src/`; chữ của nút: «Dùng bản mới», «Giữ bản của tôi».

## Review Focus

- Người kia bỏ «Phí môi giới» và mình giữ: gửi không kèm mã, có tên; sau đó khoản ấy sống như khoản riêng.
- Bấm lại đúng yêu cầu có một khoản mới chưa có mã: khớp theo tên, tỉ lệ, công tắc, một đối một.
- Giữ bản của mình khi hai bản đã giống nhau: «Lưu» nói chưa có gì để lưu, không báo lỗi.
- Hộp «Sửa» đổi cả tên lẫn danh sách, bị từ chối: tên cũng không được ghi.
- Danh sách chỉ khác thứ tự: là khác, vì thứ tự hiện trên màn.

## Task 1 — Máy chủ Thuế phí (E1, E2, E6, E8)

**Files:** `src/modules/company-config/{fee-store.ts,fee-schedule-http.ts,fee-types.ts}`; test `tests/db/phi-truong-khong-de.db.test.ts`.
**Verify:** `npx vitest run -c vitest.db.config.ts tests/db/phi-truong-khong-de.db.test.ts`. **independent:** true

**Produces:**

- `saveFeeSchedule(run: RunAs, userId: string, draft: readonly FeeItemDraft[], seenVersion: number | null): Promise<FeeSaveResult>`,
  `FeeSaveResult` thêm `{ ok: false; changed: FeeScheduleView }`.
- Thân PUT: `{ items, seenVersion: số nguyên dương | null }`, bắt buộc. 409: `{ error: "changed", schedule: FeeScheduleView }`.
- `feeVersionSeen(view: Pick<FeeScheduleView, "versions">): number | null` ở `fee-types.ts`: mã bản mới nhất, hoặc null.

- [ ] Viết ca `phi-ban-cu` (sàn có mức, sàn chưa có mức, khoản vừa bị bỏ), `phi-doc-mot-ban`, `phi-thieu-dau`, `bam-lai`, `cung-luc`; chạy, thấy đỏ.
- [ ] `readFeeSchedule` đọc dòng sống và các bản bằng MỘT câu lệnh.
- [ ] `saveFeeSchedule`: sau khoá, đọc bản mới nhất; khác `seenVersion` thì so nội dung (`draftIsCurrent`), bằng thì trả bản đang có, không thì `changed`.
- [ ] Chạy lại, xanh; commit.

## Task 2 — Máy chủ Trường riêng (E3, E5, E6, E8)

**Files:** `src/modules/company-config/{store.ts,company-layer-http.ts,layer-types.ts}`; cùng tệp bài. **independent:** false (chung tệp bài với Task 1)

**Produces:** `editField(run, code, { name?, options?, seenOptions?, kind? }, headers)`; gói PATCH thêm `seenOptions`; `options` mà vắng
`seenOptions` → 400 `bad-request`. 409: `{ error: "options-changed", field: { name, options } }`.

- [ ] Ca `doi-ten-giu-lua-chon`, `lua-chon-ban-cu`, hai ca `cung-luc` của trường, `bam-lai`; chạy, thấy đỏ.
- [ ] Đọc dòng `for update`; so danh sách trước `checkFieldDraft`; chạy lại, xanh; commit.

## Task 3 — Màn (E4, E7, E10)

**Files:** `src/modules/company-config/ui/{conflict-note.tsx,fee-part.tsx,layer-dialogs.tsx,layer-cell-edit.tsx,copy.ts,fee-copy.ts}` và ba tệp bài đi kèm.
**Verify:** `npx vitest run src/modules/company-config --coverage.enabled=false`. **independent:** false

**Produces:** `ConflictNote({ slot, children, onKeepMine, onUseTheirs })`; `keepMineOver(draft, view)` bỏ mã của khoản không còn;
`fieldEditRequest(seen, draft): { name?: string; options?: string[]; seenOptions?: string[] }` mà hộp «Sửa» gọi.

- [ ] Sửa hai bài nêu ở Context theo đúng câu mới; thêm ca của hai nút; chạy, thấy đỏ.
- [ ] Viết màn; chạy lại, xanh; commit.

## Task 4 — Bài quét cửa sửa và bài cũ (E8, E9)

**Files:** `tests/cua-sua-so-ban.test.ts`, các bài cũ gửi Thuế phí hoặc danh sách lựa chọn. **independent:** false

- [ ] Danh sách cửa lấy từ tệp đường gọi và khoá `EDIT` của `company-layer-http.ts`; mỗi cửa một dòng khai; danh sách rỗng là lỗi.
- [ ] Thêm «đã thấy» vào bài cũ; đổi ca `luu-song-song` theo câu mới; commit.

## Task 5 — Bấm thật, ảnh, lệnh chấm và ghi chép (E7, E10)

**Files:** `tests/e2e-db/phi-truong-khong-de.spec.ts`, `_acceptance/<slug>/rang/chay.sh`, `rang/pha-thu.sh`, `ontology/entities/{FeeItem,CustomField}.yaml`,
trang wiki của hai mục ấy, `chung-minh-man.md`. **independent:** false

- [ ] Bốn khổ, hai trình duyệt, các ca của E7; ảnh cho E10; chiều đỏ của từng eval; `make check` khi máy có khe.
