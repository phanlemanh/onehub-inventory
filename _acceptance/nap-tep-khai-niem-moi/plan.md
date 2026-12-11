# Kế hoạch thi công: nap-tep-khai-niem-moi (NT-F)

> **Cho tác tử thi công:** làm tuần tự trong phiên chính (`superpowers:executing-plans`). Bước dùng ô `- [ ]`.

**Mục tiêu:** ontology có ba khái niệm của lần nhập và các khái niệm thấp tầng, đối chiếu RESO DD 2.1, kèm nhãn, kiểu sinh
và trang thực thể — không đổi bảng, màn hay hành vi.

**Cách làm:** viết thước đo trước (`rang/ma-tran.mjs` kê mọi phần tử, `rang/khai-niem.mjs` đo theo ma trận), chạy cho đỏ
đúng thông điệp; rồi sửa ontology theo hai nhóm (lần nhập, thấp tầng); `make gen`; cuối cùng ca phá hai chiều và
`make check`.

**Công cụ:** YAML của `ontology/`, `tools/ledgers.py add-term`, `make gen` (`tools/ontology_codegen.py`), Node ESM cho
thước đo; đọc YAML qua `python3` + `tools/repo_ontology.load_yaml_file` (nếp của `tests/lop-rieng-ontology.test.ts`).

**Thiết kế:** `_acceptance/nap-tep-khai-niem-moi/design.md` · hợp đồng `contract.md` · thước `evals.yaml`.

## Ràng buộc chung

- Cổng Phạm vi đã duyệt cả năm khuyến nghị: dãy là cấp toà; `Stories`; `ListingContractDate`; năm loại hình (`Attached`,
  `SemiDetached`, `Quad`, `Shophouse`, `Detached`); bốn mức hoàn thiện (`Shell`, `ExteriorFinished`, `BasicFinished`,
  `Finished`); ba vị trí lô một giá trị (`Corner`, `Interior`, `EndUnit`).
- Mọi thuộc tính mới không bắt buộc. Nguồn giá trị của chín thuộc tính nguồn trên `Listing`: `[Typed, File, Supplemented]`.
- Nhãn chỉ thêm mục và thêm `alt`; không đổi `pref`, `en`, `reso`, `own`, `kind` của mục cũ (AC-8).
- Ngoài ontology chỉ chạm `src/modules/listings/events.ts`, chỉ thêm 10 dòng `"value"` (AC-7).
- Không sửa tay `src/generated/**`; chỉ `make gen`.
- Không chạm trước khi giám sát mở vùng (A-23, A-24): `ontology/glossary.md`, `src/generated/**`,
  `architecture/modules.yaml`, `wiki/log/*.md`, `src/modules/listings/events.ts`. Task 1 không cần vùng mới.
- Không dữ liệu người thật; chữ tiếng Việt theo `design/language.md`.

## Điểm soi khi chấm

1. `#251` (hàng 14) vào `main` trước hàng này: lấy `origin/main` rồi `make gen`; nếu kiểm ontology đòi `not_set` hay
   `vong_doi` cho thuộc tính, thực thể mới thì khai `later: "NT-D"` / `hang: "NT-D"` trong tệp thực thể (Task 2, 3 có bước).
2. Một nhãn giá trị thiếu, hay một cặp loại hình ghép sai đích — E2 phải đỏ (ca phá trong Task 4).
3. Mục nhãn cũ bị prettier hay tay sửa lặng lẽ (thứ tự, nháy) — E8 so từng khoá với bản ở chỗ rời nhánh.
4. Bảng `FIELD_CLASS` đổi một dòng cũ thay vì chỉ thêm — E7 so dòng.
5. Tệp sinh lệch ontology sau khi gộp `main` — E5 chạy bộ sinh ở chế độ `--check`.

---

### Task 1: Thước đo viết trước (phục vụ E1–E5, E7–E9, E11) · `independent: false`

**Files:**
- Create: `_acceptance/nap-tep-khai-niem-moi/rang/ma-tran.mjs`
- Create: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`

**Interfaces:**
- Produces: `ma-tran.mjs` xuất các hằng `ON1`, `ON2`, `CAM_RESO`, `NHAN_GIA_TRI` (13), `CAP_GHEP` (5 cặp),
  `KIEU_MOI` (11), `KIEU_NGUON_CU` (5), `KHONG_CHAM` (6 thư mục), `NGOAI_LE` (`src/modules/listings/events.ts` + 10 khoá),
  `TRANG_WIKI` — đúng danh sách ở đầu `evals.yaml`.
- Produces: `node rang/khai-niem.mjs <on1|on2|on3|day|kieu-sinh|khong-cham|nhan-giu|wiki|hai-chieu> [--root <dir>]`;
  gốc mặc định suy từ vị trí tệp (`../../..`); in đúng một dòng kết quả như `expected` của evals, thoát 0/1; đỏ in
  thông điệp ghim (`thiếu glossary: <Khái niệm>`, `reso sai: <Thực thể>.<thuộc tính>`, `tên RESO cấm: <...> ← <tên>`,
  `Building thiếu dãy`, `tệp chạm: <đường>`, `mục cũ đổi: <Mục>.<khoá>`, `thiếu trang: <tệp>`, `thiếu kiểu: <Kiểu>`,
  `thiếu nhãn: <Khái niệm>.<Giá trị>`, `ghép sai: <Loại> → <Đích>`).

- [ ] **Bước 1:** viết `ma-tran.mjs` (chỉ hằng) và `khai-niem.mjs` (đọc YAML bằng `python3 -c` gọi
  `tools/repo_ontology.load_yaml_file`, in JSON; `khong-cham`, `nhan-giu` dùng `git merge-base HEAD origin/main`).
- [ ] **Bước 2:** chạy từng lệnh trên cây hiện tại. Mong: `on1`, `on2`, `day`, `kieu-sinh`, `wiki` đỏ với thông điệp ghim
  (chưa có khái niệm); `on3`, `khong-cham`, `nhan-giu` xanh (chưa đổi gì).
- [ ] **Bước 3:** commit `test(acceptance): measure nap-tep-khai-niem-moi before the ontology change`.

### Task 2: Khái niệm của lần nhập (phục vụ E1, E5, E9) · `independent: false`

**Files:**
- Create: `ontology/entities/CompanyWorkArea.yaml` — `companyId` (ref `Company`, bắt buộc), `id`, `projectName`,
  `subdivisionName`, `propertyType` (`[Residential, Land]`), `priceUnit` (string), `createdAt`; mô tả «Riêng của ta»;
  `wiki: wiki/entities/company-work-area.md`; ghi chú «Table and write door come with NT-D».
- Modify: `ontology/entities/ImportRun.yaml` — thêm `contexts: { type: json, display: none }`, mô tả hình phần tử
  (`project`, `subdivision`, `propertyType`, `priceUnit`, `scope: File|Sheet|Column`, `scopeRef`).
- Modify: `ontology/entities/Listing.yaml` — năm nguồn cũ thành `[Typed, File, Supplemented]`, chú thích «Supplemented is
  stored from NT-D (migration); its rank against Typed and File is NT-D's».
- Modify: `ontology/relations.yaml` — `Company` có nhiều `CompanyWorkArea`.
- Modify: `ontology/labels.yaml` — mục mới `CompanyWorkArea` («Vùng làm việc»), `ImportContext` («Bối cảnh lần nhập»),
  `AttributeSourceSupplemented` (kind value, «Máy bổ sung»), đều `own: true`.
- Modify: `ontology/glossary.md` qua `python3 tools/ledgers.py add-term CompanyWorkArea|ImportContext --definition "..."`;
  dòng `AttributeSource` có sẵn thêm giá trị «Máy bổ sung» (yêu cầu `cham-tep` đã gửi).
- Modify: `architecture/modules.yaml` — `CompanyWorkArea` vào `owns` của `company-config`.
- Create: `wiki/entities/company-work-area.md` (Definition, Rules, Where in the code, History); Modify:
  `wiki/entities/import-run.md`.

- [ ] **Bước 1:** sửa các tệp trên. **Bước 2:** `make gen`. **Bước 3:** `node …/khai-niem.mjs on1` xanh; `make ontology`
  xanh (đòi `not_set`/`vong_doi` thì khai `NT-D`). **Bước 4:** commit `feat(ontology): import concepts for NT-F`.

### Task 3: Khái niệm thấp tầng (phục vụ E2–E5, E7–E9) · `independent: false`

**Files:**
- Modify: `ontology/entities/Unit.yaml` — `stories` (integer ≥1, `reso: Stories`), `finishLevel`, `lotPosition`,
  `lowRiseType` (enum theo ràng buộc chung); luật `low-rise-type-sub-type` với khoá `pairs` đúng `CAP_GHEP`, không
  `implemented_in` (NT-G làm).
- Modify: `ontology/entities/Listing.yaml` — bốn thuộc tính ấy kèm bốn nguồn, `listingContractDate` (date,
  `reso: ListingContractDate`), `purchaseContractPrice` (number ≥0, money, của ta).
- Modify: `ontology/entities/Building.yaml` — mô tả nói «dãy của thấp tầng»; `buildingKey` của `Unit` giữ bắt buộc.
- Modify: `ontology/labels.yaml` — mục khái niệm `Stories`, `FinishLevel`, `LotPosition`, `LowRiseType`,
  `ListingContractDate`, `PurchaseContractPrice` (avoid «Giá chào ban đầu»), 12 mục giá trị thấp tầng; `Building` thêm
  alt «Dãy»; `SubTypeTownhouse` thêm alt «Liền kề».
- Modify: `ontology/glossary.md` — `add-term` sáu khái niệm, cột «Not to be confused with» theo bảng RESO của thiết kế;
  dòng `Building` thêm «dãy của thấp tầng».
- Modify: `src/modules/listings/events.ts` — 10 dòng `"value"` sau `propertySubTypeSource`.
- Modify: `wiki/entities/unit.md`, `listing.md`, `building.md`.

- [ ] **Bước 1:** sửa. **Bước 2:** `make gen`. **Bước 3:** `on2`, `on3`, `day`, `kieu-sinh`, `khong-cham`, `nhan-giu`,
  `wiki` xanh; `make typecheck` xanh. **Bước 4:** commit `feat(ontology): low-rise concepts against RESO for NT-F`.

### Task 4: Ca phá hai chiều, kiểm trọn, sổ (phục vụ E6, E11) · `independent: false`

- [ ] **Bước 1:** `hai-chieu` chép kho (không `node_modules`) vào thư mục tạm, phá mười chỗ như `expected` của E11, mỗi ca
  đòi thông điệp ghim; vật lành xanh cả tám phép. Chạy: `node …/khai-niem.mjs hai-chieu` → `hai-chieu: 10/10`.
- [ ] **Bước 2:** `make check` xanh.
- [ ] **Bước 3:** `make log m="NT-F: import and low-rise concepts in the ontology — PR #268"`; commit
  `docs(wiki): log NT-F ontology concepts`.
- [ ] **Bước 4:** hợp đồng sang `implemented`, xin khoá `s4`, chạy S4.

### Task 5: Bốn cột thấp tầng của danh mục chung (phục vụ E7, E11, E12) · `independent: false`

Thêm sau chữ ký 10/12: chủ kho chọn «Thêm migration» ngày 11/12, Cổng Phạm vi duyệt lại cùng ngày (AC-11).

**Files:**
- Create: `db/migrations/033_can_thap_tang.sql` (bốn cột không bắt buộc, ràng buộc tập giá trị, không dòng cấp quyền).
- Modify: `tests/db/danh-muc.db.test.ts` — đúng một chỗ: thêm bốn tên vào `READABLE.catalog_units`.
- Create: `_acceptance/nap-tep-khai-niem-moi/rang/cot-danh-muc.sh` (E12).
- Modify: `rang/ma-tran.mjs` (`MIGRATION_MOI`, `BAI_DANH_MUC`), `rang/khai-niem.mjs` (`khong-cham` nhận hai ngoại lệ, hai
  ca phá mới cho `hai-chieu`), `wiki/entities/unit.md`.

- [x] **Bước 1:** migration theo `/new-migration`; trên Postgres riêng `tests/db/danh-muc.db.test.ts` xanh 20/20, áp lần hai
  0 migration, vai API đọc bốn cột và không thêm hay sửa được.
- [x] **Bước 2:** E12 `bash …/rang/cot-danh-muc.sh` xanh; phá thử bỏ `EndUnit` khỏi `lot_position` → đỏ «tập giá trị sai ở
  lot_position».
- [x] **Bước 3:** E7 `khong-cham` xanh với ba ngoại lệ; E11 `hai-chieu` → `12/12` (thêm «tệp chạm:
  db/migrations/099_x.sql» và «danh-muc.db.test.ts đổi dòng cũ»).
- [x] **Bước 4:** `make ci-db` trọn trên mini xanh (hay chỉ đỏ ở ca có sẵn trên main, báo giám sát); hợp đồng sang
  `implemented`; xin khoá `s4`, chấm vòng mới.
