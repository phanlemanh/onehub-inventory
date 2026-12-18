# Kế hoạch — gan-can-tra-mot-tin

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (native, main loop) to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Gắn căn khi nạp tệp hỏi quyền nhiều nhất 3 lần cho một tin, dù sàn có bao nhiêu tin; quyền của mọi người giữ nguyên.

**Architecture:** Migration 053 thay chữ hai luật thêm liên kết căn: câu `EXISTS` riêng trên bảng tin thành
`app.listing_kept_by_me(listing_id)`, hàm có từ migration 022. Không đổi mã ứng dụng.

**Tech Stack:** PostgreSQL 16 (luật theo dòng), Vitest trên Postgres của dãy, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-17-gan-can-tra-mot-tin-design.md` · hợp đồng
`_acceptance/gan-can-tra-mot-tin/contract.md` (chủ kho duyệt 2026-12-17) · phép đo `evals.yaml` và `rang/chay.sh`.

## Global Constraints

- Không nới quyền nào. Nhánh `updateListing` của luật căn danh mục giữ nguyên từng chữ.
- Không sửa migration đã vào kho; chỉ thêm `db/migrations/053_gan_can_tra_mot_tin.sql`, tên và chú thích tiếng Việt, chạy hai
  lần không đổi gì thêm.
- Đo bằng số lần gọi `app.allowed`, không bằng giây.
- Không sửa bài nào có sẵn để cho xanh. `db/tests/cach-ly.sql` chỉ đổi chữ ghim của đúng hai luật.
- Bài cơ sở dữ liệu chạy ở Mac mini, hoặc ở Studio khi không dãy nào giữ `s4`. Dãy A: `DB_LANE=a DB_PORT=5583`.
- Vào `main` sau PR 298 và PR 337. PR riêng, không trộn vào PR 334.

## Review Focus

1. Người thuộc hai sàn, đang ở sàn A, gắn căn vào tin mình giữ ở sàn B: bị từ chối ở cả hai bảng (task 1, E1 phần quyền).
2. Đầu chủ gắn căn vào tin của mình đã bị gỡ: bị từ chối như trước (task 1, E1 phần quyền).
3. Người được sửa tin toàn sàn bấm «Gắn sang căn» cho tin đã chuyển khỏi căn chờ: vẫn được (task 1, E1; task 4, E3).
4. Cơ sở dữ liệu dừng ở 048, chưa có 049–052: 053 vẫn áp được (task 1, E1 phần migration).
5. Tệp lớn nạp ngay sau khi sàn khác vừa nạp, thống kê chưa kịp cập nhật: không chậm (task 5, đo cả lượt nạp).

---

### Task 1: Phép đo chính thức phải đỏ trên luật cũ

Phục vụ E1 · `independent: false`

**Files:**

- Có sẵn: `tests/db/gan-can-tra-mot-tin.db.test.ts`, `tests/db/pha-thu/gan-can-gom-ca-san.sql`,
  `tests/db/pha-thu/gan-can-khong-xet-nguoi-giu.sql`, `tests/db/pha-thu/gan-can-khong-xet-san.sql`

**Interfaces:**

- Produces: bài đo mà task 2 phải làm xanh, không sửa.

- [x] **Step 1: Chạy bài trên nhánh chưa có migration 053**

Run: `bash _acceptance/gan-can-tra-mot-tin/rang/chay.sh E1`

Expected: FAIL, đúng 4 ca đỏ và 7 ca xanh. Bốn ca đỏ:

- `shape · no insert rule looks into listings by itself`, gọi tên cả hai luật «tự tra bảng listings».
- `count · under the statistics of the slow run a link asks about one listing`, gọi tên cả hai bảng «hỏi quyền theo số tin
  của sàn».
- `migration · from 48 …` và `migration · from 52 …`, báo «chưa có migration 053».

Ca `count break` xanh nghĩa là luật cũ thật sự chậm trong tình trạng ấy.

- [x] **Step 2: Xét điểm dừng của hợp đồng**

Ca `count` thứ nhất không đỏ ở cả hai bảng thì DỪNG, không viết migration, báo chủ kho và giám sát.

### Task 2: Migration 053 và chữ ghim của bộ cách ly

Phục vụ E1, E2 · `independent: false` (chờ task 1)

**Files:**

- Create: `db/migrations/053_gan_can_tra_mot_tin.sql`
- Modify: `db/tests/cach-ly.sql` (hai dòng `luat_thu_hep` của `listing_units_insert_by_permission` và
  `listing_pending_units_insert_by_permission`, và một dòng chú thích)

**Interfaces:**

- Consumes: `app.listing_kept_by_me(uuid) returns boolean` (migration 022).
- Produces: hai luật cùng tên, cùng bảng, `as restrictive for insert`.

- [x] **Step 1: Viết migration.** `drop policy if exists` rồi `create policy` cho từng luật:

```sql
-- listing_pending_units
with check (app.allowed('createListing') = 'company'
            or (app.allowed('createListing') = 'own' and app.listing_kept_by_me(listing_id)))
-- listing_units: như trên, cộng nhánh thứ ba chép nguyên từ 025
            or (app.allowed('updateListing') = 'company'
                and exists (select from listing_pending_units p
                             where p.listing_id = listing_units.listing_id and p.moved_at is not null))
```

- [x] **Step 2: Bài đo xanh**

Run: `bash _acceptance/gan-can-tra-mot-tin/rang/chay.sh E1`
Expected: exit 0, 11 ca đạt; dòng in số đếm không quá 60 cho mỗi bảng, 20 liên kết.

- [x] **Step 3: Bộ cách ly đỏ đúng hai chữ ghim**

Run: `bash _acceptance/gan-can-tra-mot-tin/rang/chay.sh E2`
Expected: FAIL ở ca `luat-doc-ghi-theo-san`, gọi tên `listing_pending_units_insert_by_permission`. Ca ấy dừng ở luật sai đầu
tiên theo tên bảng, nên không gọi tên luật thứ hai; lượt xanh ở Step 4 so chữ từng luật, đủ cả hai. Hai bản phá `gan-can-danh-muc-luat-cu` và
`gan-can-cho-luat-cu`, mỗi bản đổi một luật, chứng bộ cách ly gọi tên được từng luật.

- [x] **Step 4: Đổi hai chữ ghim, chạy lại**

Câu `(EXISTS ( SELECT FROM listings l WHERE …))` của hai dòng thành `app.listing_kept_by_me(listing_id)`.
Expected: exit 0, mọi ca ok.

- [x] **Step 5: Commit** `perf(db): ask about one listing when a unit link is added`

### Task 3: Ghi vào wiki

`independent: false` (chờ task 2)

**Files:**

- Modify: `wiki/entities/import-run.md` (câu trỏ migration 019 cho luật «chỉ gắn được căn vào lần chào mình giữ»: nay là 053)
- Create: một tệp trong `wiki/log/` bằng `make log m="…"`

- [x] **Step 1: Sửa câu, thêm mục, chạy** `make ontology` — Expected: exit 0.
- [x] **Step 2: Commit** `docs(wiki): record migration 053`

### Task 4: Các bài lân cận không đổi

Phục vụ E3, E4 · `independent: false` (chờ task 2)

- [x] **Step 1:** `bash _acceptance/gan-can-tra-mot-tin/rang/chay.sh E3` — Expected: exit 0, «csdl-theo-bang: N/N ô khớp».
- [x] **Step 2:** `bash _acceptance/gan-can-tra-mot-tin/rang/chay.sh E4` — Expected: exit 0, màn báo «Xong».

Bài nào đỏ thì sửa migration, không sửa bài.

### Task 5: PR, CI nhiều lượt, rồi chấm

`independent: false` (chờ task 1–4, và PR 337 vào `main`)

- [ ] **Step 1:** Đưa nhánh lên `main` có PR 337, chạy lại E1 và E2, `make check` khi có lượt.
- [ ] **Step 2:** Mở PR nháp riêng.
- [ ] **Step 3:** Chạy phần CI `co-phien-1440-2` nhiều lượt (có `nhap-excel.spec.ts:1293`). Ghi giờ chạy từng lượt. Còn lượt
      chậm thì ghi rõ: CI đỏ vì chỗ khác.
- [ ] **Step 4:** Đo một lần số lần hỏi quyền của cả lượt nạp trên mini, như lượt chẩn đoán 17/12, đặt cạnh 37.926 và 750.144.
- [ ] **Step 5:** Một tác tử mới soát trọn nhánh, rồi xin lượt `s4` để chấm, rồi trình Cổng Bằng chứng.
