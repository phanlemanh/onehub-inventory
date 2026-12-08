# Kế hoạch thi công — lich-su-muc-thue-phi (hàng 19b)

> **Cho người thi công:** làm tuần tự từng việc. Dùng superpowers:executing-plans. Mỗi việc ghi tệp, lệnh tự kiểm và các
> phép đo (E…) nó phục vụ. Mọi phép đo mới đi kèm cặp hai chiều trên cùng bộ mẫu: vật lành → xanh, phá thử → đỏ với thông
> điệp ghim (luật MEASURE-BIRTH của kit; cặp phá thử đã viết sẵn ở `evals.yaml`).

**Mục tiêu:** đổi mức Thuế phí không đổi Về tay của các giá đã đặt; giá đặt sau tính theo mức mới; khung «Các mức đã áp» ở
phần Thuế phí; dòng «Về tay … · theo mức từ <ngày>» trên hồ sơ căn.

**Kiến trúc:** company-config giữ các mức đã áp (bảng chỉ thêm `company_fee_schedule_versions`) và hàm thuần
`feeVersionAt`; listings giữ `price_set_at` do trigger đặt; trang Bảng hàng ghép hai mô-đun qua cửa công khai
(`src/app/(app)/inventory-fees.ts`). Thiết kế: `docs/superpowers/specs/2026-11-29-lich-su-muc-thue-phi-design.md`. Hợp
đồng: `_acceptance/lich-su-muc-thue-phi/contract.md` (đã ký 29/11/2026).

**Thứ tự (G-2911-42, G-2911-65, G-2911-90):** việc 0 đã làm trước cổng kế hoạch; việc 1–7 và 9 làm ngay sau cổng; việc 8 (dòng trên hồ sơ căn) chờ VP10 lát 2
`khung-luoi-va-ngan-chi-tiet-2` vào nhánh chính. Mọi lệnh nặng `nice -n 19`, Postgres dãy V (`DB_LANE=v DB_PORT=5570`).

---

## Việc 0 — Tệp chứng minh màn (đã làm, @5fe17555)

- **Tệp:** `_acceptance/lich-su-muc-thue-phi/chung-minh-man.md`, `_acceptance/lich-su-muc-thue-phi/evidence/reui/*.png`.
  `inventory` lối màn mẫu mới, `company-layer` lối theo mẫu; các mục đòi từ `approved` (`### Từ Quỹ hàng`, `### Họ`, nhóm
  `màn` của `### Ứng viên ReUI`) chép đúng điều thẻ Cổng Phạm vi đã trình — không thêm quyết định. Các mục đòi từ
  `implemented` (Khối, Vùng, Ma trận trạng thái, ảnh cạnh màn mẫu, Mặt so) điền ở việc 7 và 8.
- **Tự kiểm:** `python3 tools/proof_gate/check.py` («mọi màn đang mở đã chứng minh đúng lối»); `make lint`; `make typecheck`;
  bốn tệp bài từng đỏ ở đường nền (`tests/proof-matrix-self.test.ts`, `tools/proof_gate/proof-gate*.test.ts`) — 146 đạt.
- **Phục vụ:** đường nền xanh; E10-check. **independent:** true.

## Việc 1 — Mô hình nghiệp vụ trước (ontology, nhãn)

- **Tệp:** `ontology/entities/fee-schedule-version.yaml` (mới), `ontology/entities/listing.yaml` (thuộc tính `priceSetAt`),
  `ontology/glossary/FeeScheduleVersion.md`, `ontology/glossary/PriceSetAt.md`, luật `fee-net-to-seller` (theo mức lúc đặt
  giá), `ontology/labels.yaml` (nhãn: «Các mức đã áp», «Đang áp», «từ trước», «mức cũ», «Sàn chưa đổi mức lần nào», «Xem
  thêm», «theo mức từ», «Về tay bằng Giá chào (Không bao phí)»), rồi `make gen`.
- **Theo:** skill `/ontology-add`. Không dùng tên RESO `PriceChangeTimestamp`.
- **Tự kiểm:** `make gen && make ontology`.
- **Phục vụ:** E10. **independent:** false (việc 2–7 dùng kiểu sinh ra).

## Việc 2 — Migration 023: bảng mức, cột, trigger, chuyển đổi

- **Tệp:** `db/migrations/023_lich_su_muc_thue_phi.sql` (mới, theo skill `/new-migration`).
  - `company_fee_schedule_versions(id, company_id → companies, items jsonb, valid_from timestamptz null, changed_by,
changed_by_name, …)`; `valid_from` rỗng = «từ trước»; chỉ một dòng rỗng mỗi sàn (chỉ mục duy nhất có điều kiện).
  - RLS bật + ép buộc trong cùng migration; vai ứng dụng `select, insert` — không `update`, không `delete`.
  - `listings.price_set_at timestamptz`; hàm `app.listings_price_set_at()` + trigger `listings_price_set_at` (BEFORE
    INSERT OR UPDATE OF list_price, fee_inclusion, price_set_at): đổi khi `list_price` hay `fee_inclusion` IS DISTINCT
    FROM cũ, không thì ép `NEW.price_set_at := OLD.price_set_at`; giờ là `clock_timestamp()`.
  - Chuyển đổi: một mức «từ trước» cho MỌI sàn bằng trọn mức đang áp (`company_fee_items` sống, sàn chưa Lưu thì hằng mặc
    định SQL).
  - Giữ `updated_at` — đã chốt: `listings` KHÔNG có trigger nào chạm `updated_at` (cột có mặc định `now()` ở
    `db/migrations/013_bang_can_chao.sql`; chỉ câu ghi của ứng dụng đặt nó, `src/modules/listings/listings-http.ts:242`).
    Thứ tự trong migration: (1) `alter table listings add column price_set_at timestamptz`; (2) MỘT câu
    `update listings set price_set_at = updated_at` — câu không nêu `updated_at` ở vế `set`, không trigger nào đổi nó;
    (3) SAU câu ấy mới tạo hàm và trigger `listings_price_set_at` — tạo trước thì trigger ép `NEW.price_set_at :=
OLD.price_set_at` và chặn chính câu chuyển đổi. Khoá: `alter table … add column` giữ khoá ACCESS EXCLUSIVE trên
    `listings` tới hết giao dịch của migration, nên không lối ghi nào chen giữa (2) và (3). Bài AC-7 so `updated_at` từng
    tin trước và sau.
  - Hàm SQL giữ hằng mặc định (để bài «mặc định SQL bằng lõi» so).
- **Tự kiểm:** `make db-up` (dãy V) rồi áp migration; `make check` phần migration.
- **Phục vụ:** E3, E7, E8, E9-db. **independent:** false.

## Việc 3 — Lõi `feeVersionAt` (thuần)

- **Tệp:** `src/modules/company-config/fee-schedule.ts` (thêm `FeeScheduleVersion`, `feeVersionAt(versions, at)`), xuất qua
  `src/modules/company-config/index.ts`; test `fee-schedule.test.ts` (bảng ca AC-1: không mức · một «từ trước» · ba mức ×
  sáu lúc; lúc bằng lúc bắt đầu thuộc mức mới; lúc rỗng thuộc mức cũ nhất; không mức → `defaultFeeSchedule()`; Về tay 3
  tỷ Bao phí đúng số đồng; mặc định 2.895.000.000).
- **Tự kiểm:** `npx vitest run src/modules/company-config/fee-schedule.test.ts`; phá thử `pha-thu-bien-mo`,
  `pha-thu-muc-dang-ap`.
- **Phục vụ:** E1. **independent:** true (so với việc 2).

## Việc 4 — Lưu mức ghi một mức mới

- **Tệp:** `src/modules/company-config/fee-store.ts` (`saveFeeSchedule`: sau khoá tư vấn của sàn, so trọn mức mới với mức
  mới nhất; khác → chèn một dòng `company_fee_schedule_versions` với `valid_from = clock_timestamp()` lấy SAU khoá; không
  đổi hay sai → không chèn; đổi tên khoản riêng cũng chèn); `readFeeSchedule` trả thêm `versions` (mới nhất trước);
  `fee-schedule-http.ts` không đổi luật quyền (`readFeeSchedule` / `setFeeSchedule`). Test: `fee-store.test.ts`,
  `fee-schedule-http.test.ts`; bài cơ sở dữ liệu `tests/db/lich-su-muc-thue-phi.db.test.ts` (lần đầu → hai mức, lần hai →
  ba mức, Lưu không đổi và 400 không thêm, vai ứng dụng không sửa/xoá được, hai lần Lưu cùng lúc tăng theo thứ tự).
- **Tự kiểm:** vitest đơn vị; `DB_LANE=v DB_PORT=5570 nice -n 19 npx vitest run -c vitest.db.config.ts
tests/db/lich-su-muc-thue-phi.db.test.ts`; phá thử `pha-thu-luu-khong-doi`, `pha-thu-sua-muc`, `pha-thu-gio-truoc-khoa`.
- **Phục vụ:** E2, E6. **independent:** false (cần việc 2).

## Việc 5 — Về tay theo mức lúc đặt giá ở Bảng hàng

- **Tệp:** `src/modules/listings/inventory-read.ts` / `record.ts` (đọc `price_set_at` thành `priceSetAt`),
  `src/app/(app)/inventory-fees.ts` (`withFees` nhận danh sách mức, chọn mức từng tin bằng `feeVersionAt`),
  `src/app/(app)/inventory/page.tsx` (đọc `versions` qua cửa company-config). Test đơn vị `withFees`; bài cơ sở dữ liệu AC-3
  (bảng 10 lối, mỗi lối một assert) và AC-4 (X giữ 2,88 tỷ, Y 2,91 tỷ, X đặt lại 2,91 tỷ, Không bao phí bằng Giá chào,
  thiếu giá trống, sàn B 2,895 tỷ).
- **Tự kiểm:** vitest đơn vị + bài cơ sở dữ liệu; phá thử `pha-thu-trigger-moi-cot`, `pha-thu-bo-ep-old`.
- **Phục vụ:** E3, E4, E5-db. **independent:** false.

## Việc 6 — Cách ly và trang khách

- **Tệp:** `db/tests/cach-ly.sql` (ca mới: B không đọc/không chèn mức của A, không thấy `price_set_at` của A),
  `db/scripts/cach-ly.sh` (dòng HỎNG cho bảng mới), `tests/db/pha-thu/` (tệp phá thử bỏ ép RLS); kiểm dữ liệu trang khách
  không có `price_set_at`, khoản, tỉ lệ, Về tay.
- **Tự kiểm:** `DB_LANE=v bash db/scripts/cach-ly.sh`; phá thử `pha-thu-bo-ep-rls`, `pha-thu-khach-thay-ve-tay`.
- **Phục vụ:** E8, E9, E9-db. **independent:** false.

## Việc 7 — Khung «Các mức đã áp» ở phần Thuế phí

- **Tệp:** `src/modules/company-config/ui/fee-part.tsx` (khung dưới khung các khoản, ghép từ `FramedList` như
  `design/patterns/danh-sach-khung.md`; mới nhất trên đầu; «Đang áp» dòng đầu; khoảng ngày, người đổi, các khoản đang bật
  kèm tỉ lệ; sàn chưa đổi «Sàn chưa đổi mức lần nào»; 10 dòng rồi «Xem thêm»; không ô sửa, không «…»),
  `ui/fee-copy.ts` (chữ qua `label()`), `fee-part.test.tsx`; e2e `tests/e2e-db/lich-su-muc-thue-phi.spec.ts` bốn vai × bốn
  khổ. Ảnh của bài ra ngoài `_acceptance/` (thư mục kết quả của bài); chỉ chép vào hồ sơ khi chạy với cờ chụp tên
  `*_ANH` của bài (luật #142 — bài canh ở teardown đỏ nếu bài ghi vào `_acceptance/` mà không có cờ). Bản mẫu và
  `src/components/reui/timeline.tsx` đã gỡ (@a0c0bc2a). Sổ màn: khung mới của `company-layer`; điền nốt mục Khối, Ảnh cạnh
  màn mẫu, Mặt so của `company-layer` trong `chung-minh-man.md`.
- **Tự kiểm:** vitest `fee-part.test.tsx`; `make e2e` cho spec này (theo lượt G gọi); khuôn
  `config:executors.design.khuon`.
- **Phục vụ:** E6, E6-ui, E6-khuon. **independent:** false (cần việc 4).

## Việc 8 — Dòng Về tay trên hồ sơ căn (chờ VP10 lát 2)

- **Tệp:** khe phần 3 của khuôn hồ sơ căn (`design/patterns/ho-so-can.md` sau khi VP10 lát 2 vào main),
  `src/modules/listings/ui/listing-record-full.tsx` hay khối của khuôn: dòng «Về tay … · theo mức từ <ngày>: các khoản
  đang bật» ngay dưới phần tóm tắt giá, không nút; «mức cũ» khi tỉ lệ hay công tắc khác mức đang áp; «theo mức từ trước»;
  Không bao phí; thiếu giá không có dòng; 360 xuống hàng. Sổ màn: dòng của `inventory`; điền nốt mục Khối, Ma trận trạng
  thái của `inventory` trong `chung-minh-man.md`. Ảnh e2e theo cùng luật `*_ANH` của việc 7.
- **Tự kiểm:** vitest khối; e2e AC-5 bốn khổ.
- **Phục vụ:** E5, E5-ui. **independent:** false. **Chặn bởi:** VP10 lát 2 vào nhánh chính.

## Việc 9 — Ghi chép và kiểm cuối

- **Tệp:** `wiki/entities/fee-schedule.md` (lịch sử mức), `wiki/decisions/0058-lich-su-muc-thue-phi.md` (luật: sàn tạo sau
  migration chưa Lưu thì theo hằng mặc định; đổi hằng luật thì migration kèm mức «từ trước» cho sàn chưa có), sửa đổi có
  ngày ở `wiki/decisions/0037-*.md`, `make log m="…"`, dòng đính chính ở sổ `bang-hang-du-lieu-that` (đích Hỏi-5 của hàng
  10 là hàng 19b).
- **Tự kiểm:** `make check`.
- **Phục vụ:** E10, E10-check. **independent:** true (với việc 7).

---

## Tệp dùng chung với hàng đang mở (3c, 12, 15)

`src/modules/listings/inventory-read.ts`, `src/modules/listings/record.ts`, `src/app/(app)/inventory/page.tsx`,
`db/tests/cach-ly.sql`, `ontology/labels.yaml`, `ontology/entities/listing.yaml`. Luật: chỉ thêm, không sắp lại hay đổi
dòng của người khác; nhập nhánh chính vào nhánh trước mỗi lần đẩy.

## Lựa chọn chịu lực

- Không giữ con số Về tay trên tin: giữ mức + lúc đặt giá (Hỏi-2 đã ký).
- `valid_from` lấy sau khoá tư vấn của sàn bằng `clock_timestamp()`, cùng đồng hồ với `price_set_at`.
- Giữ `updated_at` bằng thứ tự trong migration (cột → một câu chuyển đổi → trigger), dưới khoá của `alter table`.
- KHÔNG tách PR: AC-5 ở cùng PR với AC còn lại; việc 8 chờ VP10 lát 2 vào nhánh chính. Nếu VP10 lát 2 chậm khi việc 0–7, 9
  đã xanh thì báo điều phối; tách hợp đồng đã ký là lời của chủ kho (G-2911-90).
