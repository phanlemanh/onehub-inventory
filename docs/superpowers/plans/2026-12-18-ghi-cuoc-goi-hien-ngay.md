# Nút «Ghi cuộc gọi» hiện ngay — kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bài kiểm cho hai ca của issue #325 (căn có sẵn, căn vừa tạo), sửa ca nào còn đỏ, và một phép đo hai chiều chứng các bài ấy đỏ khi chân hồ sơ đọc sai căn.

**Architecture:** Bài kiểm viết trước, chạy trên `main`. Chân hồ sơ đã đọc căn qua `useAsLastSaved` (hàng 18b); chỉ sửa khi bài đỏ, ở chỗ bài chỉ ra. Phép đo hai chiều phá chân hồ sơ trong một worktree tạm, không đụng cây đang chấm.

**Tech Stack:** Vitest + Testing Library (bài chân hồ sơ), Playwright `playwright.db.config.ts` trên Postgres làn `c:5581` (bài trình duyệt), Node cho phép đo hai chiều.

**Spec:** `docs/superpowers/specs/2026-12-18-ghi-cuoc-goi-hien-ngay-design.md`; hợp đồng và phép đo ở `_acceptance/ghi-cuoc-goi-hien-ngay/`.

## Global Constraints

- Vùng tệp: `src/modules/listings/ui/listing-record.tsx`, `src/modules/listings/ui/record-parts/call-footer.tsx`, `tests/ghi-cuoc-goi-hien-ngay*`, `tests/e2e-db/ghi-cuoc-goi-hien-ngay*`, `_acceptance/ghi-cuoc-goi-hien-ngay/**`. Tệp khác cần chạm thì hỏi giám sát G trước.
- Dữ liệu thử: `[Tên]`, `0900 000 0xx`, email `@example.test`. Không chữ nhãn viết cứng trong `src/`.
- Luật hiện của nút giữ nguyên: chỉ ListAgent giữ căn, căn «Đang bán» (`callFooterShown`).
- Không `page.reload()` trong các ca đo «hiện ngay».
- Thông điệp ghim (chép nguyên văn vào `expect(..., "<thông điệp>")`):
  - `ghi-cuoc-goi-hien-ngay: nút Ghi cuộc gọi chưa hiện sau khi đưa lên Đang bán`
  - `ghi-cuoc-goi-hien-ngay: lần ghi mang phiên bản cũ <n>, máy chủ đang ở <n+1>`
  - `ghi-cuoc-goi-hien-ngay: nhãn chưa đổi thành Đang bán`
  - `ghi-cuoc-goi-hien-ngay: người không giữ căn thấy nút gọi`

## Review Focus

1. Căn vừa tạo chưa có phiên bản trong dữ liệu trang: nút có thể hiện mà lần ghi gửi `version` rỗng. Ô phien-ban của ca căn vừa tạo (Task 2) bắt điều này.
2. Người không giữ căn mở hồ sơ ngay sau khi căn lên «Đang bán»: không được thấy nút. Ô khong-giu (Task 2) bắt.
3. Lưu «Đưa lên Đang bán» bị máy chủ từ chối (thiếu điều kiện): nút không được hiện. Ca âm có sẵn trong bài vitest (Task 1).
4. Mở hồ sơ ngoài lưới (không có `DetailsEditContext`): chân hồ sơ đọc căn như trang tải. Bài vitest (Task 1) có một ca không ngữ cảnh.
5. Khổ 360 mở hồ sơ toàn màn: nút nằm ở chân màn, phải thấy được mà không cuộn ngang. Ma trận bốn khổ (Task 2) phủ.

---

### Task 1: Bài kiểm chân hồ sơ đọc căn như đang lưu (vitest)

`independent: true` · phục vụ E5

**Files:**

- Test: `tests/ghi-cuoc-goi-hien-ngay.test.tsx`
- Modify (chỉ nếu test cần): `src/modules/listings/ui/listing-record.tsx` — export `CallFooter` để test dựng đúng lớp bọc

**Interfaces:**

- Consumes: `DetailsEditContext`, `DetailsEditApi` (`listing-details-edit.tsx`); `RECORD_CALL_FOOTER`; `CALL_COPY.open`.
- Produces: `export function CallFooter(props)` từ `listing-record.tsx`, chữ ký không đổi.

- [ ] **Step 1: Viết test.** Dựng `CallFooter` với phiên của một ListAgent, `keeper: { kind: "viewer" }`, căn tải lúc mở ở trạng thái chưa «Đang bán», `version: 3`. Bọc trong `DetailsEditContext.Provider` với `saved(id)` trả căn `standardStatus: "Active"`, `version: 4`. Ba ca:
  - có ngữ cảnh, bản lưu mới hơn → thấy nút `CALL_COPY.open`; mở chế độ gọi, ghi «Giữ giá» qua `fetch` giả → `door` nhận `version: 4`, không phải 3 (thông điệp ghim thứ hai).
  - có ngữ cảnh, `saved` trả căn chưa «Đang bán» → không có nút.
  - không ngữ cảnh → đọc căn như tải lúc mở, không có nút.
- [ ] **Step 2: Chạy** `bash _acceptance/ghi-cuoc-goi-hien-ngay/rang/chay.sh man`. Trên `main` dự kiến XANH (hàng 18b). Ghi kết quả vào sổ (Task 5).
- [ ] **Step 3: Commit** `test: the record foot reads the listing as last saved (DT-1)`.

### Task 2: Bài trình duyệt hai ca của issue (e2e-db)

`independent: true` · phục vụ E1, E2, E3, E1U

**Files:**

- Test: `tests/e2e-db/ghi-cuoc-goi-hien-ngay.spec.ts`

**Interfaces:**

- Consumes: khuôn `world()` của `tests/e2e-db/ghi-cuoc-goi.spec.ts` (sàn mới, Đầu chủ P, `seedSampleInventory`); bộ trợ giúp tạo căn của `tests/e2e-db/them-can-ban-nhap.ts`; `signInWithCode`; `READY_COPY.button`, `CALL_COPY`, nhãn `statusLabel("Active")`.
- Produces: tên ca mang mã ô: `nut-hien:<ca>`, `khong-giu:<ca>`, `phien-ban:<ca>`, `nhan-va-nut:can-moi`, với `<ca>` ∈ `can-co-san` · `can-moi`.

- [ ] **Step 1: Viết bài.** Dữ liệu: một căn của P đủ điều kiện mà chưa «Đang bán» (cập nhật thẳng `standard_status` bằng client chủ sở hữu bảng, như `world()`), và một ListAgent Q không giữ căn. Mỗi dự án Playwright là một khổ (`co-phien-360/414/1024/1440`).
  - `nut-hien:<ca>` (8 ô): mở hồ sơ, bấm `READY_COPY.button`, chờ DB `standard_status = 'Active'`, rồi `expect(nút).toBeVisible(…, "<thông điệp 1>")`, không `reload`.
  - `phien-ban:<ca>` (8 ô): nối tiếp, ghi «Giữ giá» (chế độ gọi ở khổ rộng, bảng kết quả ở khổ hẹp); bắt đúng một PATCH, `version` gửi đi = `version` máy chủ có sau lần đưa lên; máy chủ trả 200, phiên bản tăng một (thông điệp 2).
  - `khong-nghe-may:<ca>` (2 ô, chỉ 1440): ghi tiếp «Không nghe máy» ở chế độ gọi; đúng một PATCH mang phiên bản đang có; `owner_calls` thêm đúng một dòng. Ở bảng kết quả «Không nghe máy» không ghi gì (Hỏi-3 hàng 14), nên không đo ở khổ hẹp (dòng sổ `d-20261218T015816Z-11`).
  - `khong-giu:<ca>` (4 ô, chỉ 360 và 1440): Q mở cùng hồ sơ → không có nút (thông điệp 4); P cùng lượt → có nút (đối chứng dương).
  - `nhan-va-nut:can-moi` (4 ô): tạo căn bằng «Thêm căn», ở hồ sơ của nó bấm `READY_COPY.button` → nhãn trạng thái là `statusLabel("Active")` (thông điệp 3) và có nút.
- [ ] **Step 2: Chạy** `DB_LANE=c DB_PORT=5581 bash _acceptance/ghi-cuoc-goi-hien-ngay/rang/chay.sh e2e-db` sau `make db-up DB_LANE=c DB_PORT=5581`. Ghi ô nào đỏ, ô nào xanh trên `main`.
- [ ] **Step 3: Commit** `test: the two cases of issue 325 at four widths (DT-1)`.

### Task 3: Sửa ca còn đỏ (có điều kiện)

`independent: false` (sau Task 1–2) · phục vụ E1, E2, E3

- [ ] **Step 1:** Mọi ô xanh trên `main` → bỏ qua Task 3, ghi dòng sổ «ca <tên> xanh trên gốc nhánh — giữ làm lưới».
- [ ] **Step 2:** Ô đỏ → đọc dấu vết Playwright, gọi tên gốc trong sổ (dòng `fix`). Gốc trong hai tệp vùng thì sửa ở chỗ chân hồ sơ đọc căn (người giữ, phiên bản, trạng thái lấy từ bản vừa lưu khi có). Gốc ở dữ liệu trang dựng lúc mở hay luồng «Thêm căn» → dừng, hỏi giám sát G nới vùng, không vá tạm.
- [ ] **Step 3:** Chạy lại Task 1 và Task 2 tới xanh; `make check`. Commit `fix: show the call button as soon as the listing is on offer (DT-1)`.

### Task 4: Phép đo hai chiều

`independent: false` (sau Task 3) · phục vụ E4

**Files:**

- Create: `_acceptance/ghi-cuoc-goi-hien-ngay/rang/hai-chieu.mjs`

**Interfaces:**

- Consumes: tên ca có mã ô của Task 2; `rang/chay.sh man` và `e2e-db`.
- Produces: stdout có `held: HEAD (green)`, rồi mỗi cặp một khối `cặp <n>: <ô đỏ>/<ô nhắm> đỏ` và danh sách ô; thoát 0 chỉ khi HEAD xanh và mọi cặp đỏ đúng số ô nhắm.

- [ ] **Step 1:** Gốc đường dẫn suy từ vị trí script (`import.meta.url`), không viết cứng. Dựng `git worktree add --detach` ở `.acceptance-runs/ghi-cuoc-goi-hien-ngay/hai-chieu-<lượt>/`, symlink `node_modules`, chạy hai bài trên HEAD.
- [ ] **Step 2:** Bốn cặp, mỗi cặp sửa tệp trong bản sao rồi trả lại:
  - cặp 1: `CallFooter` truyền thẳng `props.listing` (bỏ `useAsLastSaved`) → 8 ô nut-hien + 8 ô phien-ban đỏ;
  - cặp 2 (chỉ khi Task 3 có sửa): hoàn hai tệp vùng về merge-base → các ô đã sửa đỏ;
  - cặp 3: phá nguồn nhãn của căn vừa tạo (chỗ phá chọn khi đọc mã ở Task 3) → 4 ô nhan-va-nut đỏ;
  - cặp 4: bỏ điều kiện người giữ trong `callFooterShown` → 4 ô khong-giu đỏ.
    Mỗi ô đỏ phải mang đúng thông điệp ghim của nó. Ca không có cặp 2 in `ca <tên> xanh trên gốc nhánh — giữ làm lưới`.
- [ ] **Step 3:** Chạy `bash _acceptance/ghi-cuoc-goi-hien-ngay/rang/chay.sh hai-chieu`; thoát 0. Dọn worktree tạm. Commit `test(acceptance): two-way measure of the call button (DT-1)`.

### Task 5: Chạy thử trên mini rồi sang thi công xong

`independent: false` · phục vụ mọi eval

- [ ] **Step 1:** Nhắn Bàn M6 xếp lượt, rồi chạy thử trên mini các eval máy (E1–E5, E1K) và `make e2e` (luật 34, lệnh G 18/12).
- [ ] **Step 2:** `make check` xanh; sổ ghi các dòng của Task 3; hợp đồng `status: implemented`; đẩy nhánh.
