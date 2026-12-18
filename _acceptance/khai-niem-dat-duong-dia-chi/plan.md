# Kế hoạch thi công: khai-niem-dat-duong-dia-chi (DT-4)

> **Cho tác tử thi công:** làm tuần tự trong phiên chính (`superpowers:executing-plans`). Bước dùng ô `- [ ]`.

**Mục tiêu:** ontology có dự án chờ khớp của sàn, năm thuộc tính đất, ba thuộc tính đường, số mặt thoáng, số nhà, khái
niệm địa chỉ và ba loại con của căn kèm bộ trường, đối chiếu RESO DD 2.1; kèm nhãn, kiểu sinh, trang thực thể và
migration 055 cho cột danh mục. Không đổi màn hay hành vi.

**Cách làm:** viết thước đo trước (`rang/ma-tran.mjs` kê mọi phần tử, `rang/khai-niem.mjs` đo theo ma trận,
`rang/cot-danh-muc.sh` đo cột), chạy cho đỏ đúng thông điệp; rồi sửa ontology theo bốn nhóm (dự án chờ khớp, đất và đường,
loại con, cột danh mục); `make gen`; trang wiki; cuối cùng ca phá hai chiều và `make check`.

**Công cụ:** YAML của `ontology/`, `tools/ledgers.py add-term`, `make gen`, Node ESM cho thước đo (đọc YAML qua
`python3` + `tools/repo_ontology.load_yaml_file`, nếp của NT-F), skill `/new-migration` cho 055.

**Thiết kế:** `design.md` · hợp đồng `contract.md` · thước `evals.yaml` (cùng thư mục).

## Ràng buộc chung

- Cổng Phạm vi đã duyệt năm khuyến nghị, cộng hai đổi của chủ kho ngày 18/12: loại đường là `roadFrontageType` (RESO
  `RoadFrontageType`; `City Street`, `Private Road`, `Car Alley`, `Motorbike Alley`), địa chỉ là `UnparsedAddress`.
- Mọi thuộc tính mới không bắt buộc, trừ `id`, `companyId`, `name`, `createdAt` của `PendingSubdivision`.
- Nhãn chỉ thêm mục và `alt`; không đổi `pref`, `en`, `reso`, `own`, `kind` của mục cũ (AC-8). Nhãn không quá 17 ký tự.
- Không sửa tay `src/generated/**`; chỉ `make gen`. Không sửa `tools/ontology_codegen.py`, `tools/wiki_lint.py`.
- Tên tệp và chú thích đầu migration bằng tiếng Việt, theo nếp của kho.
- Không dữ liệu người thật; chữ tiếng Việt theo `design/language.md`.

## Vùng tệp: giám sát đã mở ngày 18/12

Vùng hiện khai của hàng có `ontology/glossary/**`, ba trang wiki, `PendingSubdivision.yaml`, `tools/design_codegen.py`,
`tests/design-check.test.ts`, `db/migrations/055_*.sql`, `tests/db/danh-muc.db.test.ts`. Việc chắc chắn sửa thêm các tệp
dưới đây; xin giám sát mở đúng từng tệp (luật 31), không tự chạm:

- `ontology/labels.yaml`, `ontology/glossary.md`, `ontology/relations.yaml`;
- `ontology/entities/Unit.yaml`, `ontology/entities/Building.yaml`;
- `architecture/modules.yaml` (thêm `PendingSubdivision` vào `company-config`, cạnh `PendingUnit`);
- `src/generated/ontology.ts`, `src/generated/labels.ts`, `src/generated/display.ts` (chỉ `make gen`);
- một tệp `wiki/log/` do `make log m="dt-4 …"` tạo.

Giám sát đã mở đúng chín tệp trên bằng `hang vung` ngày 18/12. Tệp `wiki/log/` không cần khai, vì `make log` tạo tệp mới.
PR đang mở chạm cùng tệp: #334 (`src/generated/ontology.ts`); #344 của MacBook (`modules.yaml`, `glossary.md`,
`labels.yaml`, `relations.yaml`, hai tệp sinh); #342 (`labels.yaml`); #355 (`src/generated/ontology.ts`). Không ai giữ
`Unit.yaml`, `Building.yaml`. Luật tránh xung đột:
- sửa `labels.yaml`, `glossary.md`, `modules.yaml`, `relations.yaml` bằng cách thêm dòng, không sắp xếp lại;
- trước khi xin s4: gộp `origin/main` mới nhất, rồi `make gen` và `make derived`; không gỡ xung đột bằng tay trong tệp sinh.

## Điểm soi khi chấm

1. `main` đã đi trước chỗ rời nhánh 21 tệp: gộp `origin/main` trước `make gen` (Task 4), chạy lại sau mỗi lần gộp.
2. E12 ghi «9/9» mà kê tám phép đo (E1–E6, E9, E10). Ca thứ chín là vế đỏ thứ hai của E5: bộ sinh `design_codegen.py`
   dừng với `LowRise: unknown field viewHo`. Ma trận kê rõ chín ca, không đếm khác.
3. Bảng RESO §2 của `design.md` có hai ô «Không nhầm với» tự trỏ chính nó sau đổi tên ở cổng (`RoadFrontageType`,
   `UnparsedAddress`). E13 (hội đồng) đọc bảng này: sửa ô trước lượt chấm (Task 6), ghi dòng sổ `fix`.
4. Giá trị liệt kê có khoảng trắng (`City Street`, `Car Alley`): theo nếp `Single Family Residence` của
   `propertySubType`; khoá nhãn bỏ khoảng trắng (`RoadFrontageCityStreet`).
5. Mục nhãn cũ bị prettier hay tay sửa lặng lẽ: E9 so từng khoá với bản ở chỗ rời nhánh.
6. E11 chạy trên Postgres thật: chạy ở mini qua Bàn M6, không chạy ở Studio khi dãy khác giữ s4.

---

### Task 1: Thước đo viết trước (phục vụ E1–E7, E9–E12) · `independent: false`

**Files:**
- Create: `rang/ma-tran.mjs`, `rang/khai-niem.mjs`, `rang/cot-danh-muc.sh` (trong thư mục hồ sơ)

**Interfaces:**
- `ma-tran.mjs` chỉ xuất hằng, đúng khối chú thích đầu `evals.yaml`: `DU_AN_CHO`, `DAT` (5), `DUONG_DAY` (3),
  `DUONG_CAN` (4), `DIA_CHI`, `LOAI_CON` (3 loại, luật, danh sách trường), `RESO_DUNG` (6), `OWN` (7), `NHAN_GIA_TRI` (8),
  `CAM_RESO` (5), `KIEU_MOI` (8), `KHONG_CHAM` + `NGOAI_LE` (4), `COT_DANH_MUC` (10 + 3), `TAP_GIA_TRI`, `TRANG_WIKI`,
  `CA_PHA` (9 ca).
- `node rang/khai-niem.mjs <du-an-cho|dat|duong|dia-chi|loai-con|reso|kieu-sinh|khong-cham|trang|hai-chieu> [--root <dir>]`:
  gốc suy từ vị trí tệp (`../../..`); in đúng một dòng như `expected`, thoát 0/1; đỏ in thông điệp ghim.
- `rang/cot-danh-muc.sh` chép nếp `nap-tep-khai-niem-moi/rang/cot-danh-muc.sh` (cơ sở tạm, áp hai lần, vai API đọc không
  ghi), đọc cột từ `ma-tran.mjs`.

- [ ] **Bước 1:** viết ba tệp.
- [ ] **Bước 2:** chạy từng lệnh trên cây hiện tại. Mong: `du-an-cho`, `dat`, `duong`, `dia-chi`, `loai-con`, `reso`,
  `kieu-sinh`, `trang` đỏ với thông điệp ghim (chưa có khái niệm); `khong-cham` xanh (chưa đổi gì).
- [ ] **Bước 3:** commit `test(acceptance): DT-4 measures written before the ontology change`.

### Task 2: Dự án chờ khớp (phục vụ E1, E6) · `independent: false`

**Files:** `ontology/entities/PendingSubdivision.yaml` (mới), `ontology/relations.yaml`, `ontology/labels.yaml`,
`ontology/glossary.md`, `architecture/modules.yaml`.

- [ ] **Bước 1:** tệp thực thể theo §3 của thiết kế: thuộc tính, luật `pending-subdivision-one-spelling`, vòng đời
  `later: "Roadmap row DT-5"`, `own: true`.
- [ ] **Bước 2:** quan hệ `Company holds_pending_subdivisions`, `PendingSubdivision matched_to Subdivision`; nhãn
  «Dự án chờ khớp»; `tools/ledgers.py add-term PendingSubdivision`; dòng owns của `company-config`.
- [ ] **Bước 3:** `node rang/khai-niem.mjs du-an-cho` xanh; `make ontology` xanh. Commit
  `feat(ontology): pending project of a company (DT-4)`.

### Task 3: Đất, đường, số nhà, địa chỉ (phục vụ E2, E3, E4, E6) · `independent: false`

**Files:** `ontology/entities/Unit.yaml`, `ontology/entities/Building.yaml`, `ontology/labels.yaml`, `ontology/glossary.md`.

- [ ] **Bước 1:** `Unit`: `lotSizeArea`, `buildingAreaTotal`, `lotWidth`, `lotDepth`, `lotShape`, `streetName`,
  `roadFrontageType`, `roadWidth`, `openSides`, `streetNumber`, với `reso`/`own`, `display`, `min`/`max` theo §2, §3.
  `Building`: `streetName`, `roadFrontageType`, `roadWidth`.
- [ ] **Bước 2:** luật `street-of-row` (Building), `address-is-a-name` và `street-number-internal` (Unit; trỏ
  `src/modules/sharing/public-unit.ts`).
- [ ] **Bước 3:** nhãn theo §5 (mục khái niệm và tám mục giá trị); glossary cho mười một khái niệm, kể cả
  `UnparsedAddress`, mỗi định nghĩa một câu, cột «không nhầm với» theo bảng §2.
- [ ] **Bước 4:** `dat`, `duong`, `dia-chi`, `reso` xanh; `tests/language.test.ts` xanh. Commit
  `feat(ontology): lot, road and street number on units and rows (DT-4)`.

### Task 4: Loại con và bộ trường (phục vụ E5, E7) · `independent: false`

**Files:** `ontology/entities/Unit.yaml` (khối `subtypes`), `tools/design_codegen.py`, `tests/design-check.test.ts`,
`src/generated/*` (chỉ `make gen`).

- [ ] **Bước 1 (đỏ trước):** thêm ca vào `tests/design-check.test.ts`: một trường lạ trong `fields` làm bộ sinh dừng với
  `<Loại>: unknown field <tên>`; ca lành sinh `UNIT_FIELD_SETS` đúng ba danh sách. Chạy, thấy đỏ.
- [ ] **Bước 2:** `subtypes` `Apartment`, `LowRise`, `Land` với `rule` và `fields` theo §4; `design_codegen.py` đọc
  `subtypes.*.fields`, kiểm từng tên là thuộc tính của `Unit`, xuất `UNIT_FIELD_SETS` vào `display.ts`.
- [ ] **Bước 3:** gộp `origin/main`, `make gen`; ca ở Bước 1 xanh; `loai-con`, `kieu-sinh` xanh. Commit
  `feat(ontology): unit subtypes and their field sets (DT-4)`.

### Task 5: Migration 055 cho cột danh mục (phục vụ E11, E9) · `independent: false`

**Files:** `db/migrations/055_<tên tiếng Việt>.sql` (mới), `tests/db/danh-muc.db.test.ts`.

- [ ] **Bước 1:** theo skill `/new-migration` và bản nháp `mig-055-nhap.sql` (đã đổi sang `road_frontage_type`): 13 cột
  không bắt buộc, kiểm tập giá trị lấy từ YAML, số không âm, `open_sides` 1–3; không thêm quyền.
- [ ] **Bước 2:** thêm đúng 13 tên vào danh sách cột vai API đọc được của bài danh mục; không đổi dòng cũ nào.
- [ ] **Bước 3:** chạy `rang/cot-danh-muc.sh` và E13 của bài danh mục trên mini (Bàn M6). Commit
  `feat(db): catalog columns for lot and road (DT-4)`.

### Task 6: Trang thực thể, sửa bảng RESO, sổ (phục vụ E10, E13) · `independent: false`

**Files:** `wiki/entities/pending-subdivision.md` (mới), `wiki/entities/unit.md`, `wiki/entities/building.md`,
`design.md` (hai ô), một tệp `wiki/log/`.

- [ ] **Bước 1:** trang mới đúng khuôn `entity` của `ontology/page-types.yaml`; hai trang cũ nói mười thuộc tính, ba loại
  con, ba thuộc tính dãy và các luật mới; trỏ tệp, không dán mã.
- [ ] **Bước 2:** ô «Không nhầm với» của `roadFrontageType` → `FrontageType` (loại mặt tiền giáp nước),
  `RoadSurfaceType` (chất mặt đường); của địa chỉ → một trường địa chỉ lưu riêng, khoá của căn. Ghi dòng sổ `fix`.
- [ ] **Bước 3:** `make log m="dt-4 …"`; `trang` xanh. Commit `docs(wiki): DT-4 entity pages`.

### Task 7: Hai chiều và kiểm toàn bộ (phục vụ E12, E8) · `independent: false`

- [ ] **Bước 1:** `node rang/khai-niem.mjs hai-chieu`: chín ca trong `CA_PHA`, mỗi ca phá đúng một chỗ trên bản chép, đòi
  đỏ đúng thông điệp ghim.
- [ ] **Bước 2:** `make check` xanh (E8). Mọi phép đo E1–E12 xanh trên cùng commit.
- [ ] **Bước 3:** lượt thử trên mini trước khi xin s4: mọi bộ test của `suite_keys` và mọi eval, đúng đầu nhánh.
- [ ] **Bước 4:** hợp đồng sang `implemented`, xin lượt s4.
