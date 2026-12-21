# Bàn giao DT-8 (dat-va-duong-thap-tang) cho dãy Q — 20/12

Dãy L (Studio) giao hàng này cho dãy Q (MacBook) để chấm S4. Từ lúc Q nhận, L không đẩy gì lên nhánh nữa.

## Nhánh và gốc

- Nhánh: `claude/dt8-dat-va-duong-thap-tang`. Đầu nhánh là commit có tệp này; sha đúng in ở #243 và trong tin cho G.
- Gốc so để chấm: main `0c9e523afc7f93953a6f285adb84a36e9d87f047` (DT-7 #382 đã gộp). Nhánh đã gộp main ấy (commit
  `d1f085191`); xung đột duy nhất là khối import của `src/modules/listings/inventory-read.ts`, giữ cả hai.
- Hạng T3. Hợp đồng `approved` (Cổng 1 chủ kho 18/12 15:17:12Z, Cổng 1.5 19/12 05:29:11Z), chưa có `evidence-report.md`.

## Migration và quyết định

- `db/migrations/059_dat_duong_tin_rao.sql`: 16 cột trên `listings` (tám giá trị và tám nguồn `Typed`/`File`), mỗi cặp
  giá trị–nguồn đi cùng nhau. Số 059 do G giữ cho đợt.
- Quyết định đã chốt, xem `decisions.jsonl`: giữ nhãn «Diện tích sàn» của DT-4; kế hoạch ở thư mục hồ sơ; bỏ
  coverage-scan, đường-đo, design-pass, đặc-tả-UX (bốn dòng descope); sáu lần nới vùng (luật 31, G duyệt); nới fixture
  danh mục mẫu; giới hạn đã biết «đường của dãy ở bản nháp Thêm căn: để sau».
- Sau Cổng 1.5 (luật 44, mỗi chỗ một dòng sổ): kế hoạch ở `_acceptance/.../plan.md` thay docs/superpowers; ba vật hồ sơ
  CI đòi mà bản nháp thiếu: `screens: [inventory]`, khối «Vai × Màn», `chung-minh-man.md`; sửa sản phẩm cho E4 (dưới).

## Lựa chọn đã duyệt ở Cổng 1

Hỏi-1 a · Hỏi-2 a · Hỏi-3 a · Hỏi-4 a — nguyên văn ở mục «Hỏi đã trả lời ở Cổng Phạm vi» của `contract.md`.

## Thử luật 42 (Mini M6, chỉ đo, không ghim)

Máy Mini M6 (`ssh mini`), Node 24.23.0, DB làn l cổng 5585, `NO_COLOR=1`. Log còn ở `~/dev/worktrees.noindex/dt8-logs`
trên mini (r4 = lượt đủ). Kết quả ở `f6c7843c6`:

| Eval | Kết quả | Ca |
| --- | --- | --- |
| E1 | xanh (Studio) | 11 + 3 + 8 + 22 đơn vị |
| E2 | xanh | 4 e2e-db |
| E3 | xanh | 3 db (ba lối thêm căn, md5 hai bảng danh mục) |
| E4 | xanh | 3 db + 2 e2e-db (1440, 360) — trước `05c53bcd9`, xem mục E4 |
| E5 | xanh | 40 đơn vị + 2 db |
| E6 | xanh (Studio) | 5 + 2 đơn vị |
| E7 | xanh | 51 + 12 + 2 đơn vị + 9 db |
| E8 | xanh | 3 db (`make cach-ly-dich` không thuộc bộ chạy: lệnh ấy kiểm môi trường đã triển khai) |
| E9 | xanh | 2 đơn vị + 2 db |
| E10 | xanh (Studio) | doi-bai-cu --thu, 6 tệp bài cũ, 139 ca |
| E11 | chưa chạy | ui-check, người chấm chụp ở S4 (G 20/12) |

Sau lượt thử có `05c53bcd9` (đổi `unit-fields.ts`): chạy lại trên Studio 5 tệp hồ sơ DT-7 và DT-8 (88 ca xanh) và các
bài kiểu hiển thị; E4 e2e-db CHƯA chạy lại sau commit ấy.

## Còn mở — Q xét trước khi chấm

1. **`tests/column-resize-cell.test.tsx` (BH-5, đã ở main) đỏ 1 ca**: «leaves out no kind a field of the business has»
   — kiểu `length` mới của DT-8 không có trong `CELLS`. Sửa: thêm một dòng `["length", 12.5]`. Tệp ngoài vùng; L đã hỏi
   G (luật 31), chưa có lời.
2. **Chín ca đỏ chưa truy** trong một lần L lỡ chạy cả bộ đơn vị trên Studio (20 đỏ; 7 do thiếu tệp vẽ bảng vai, 3 do
   coverage-matrix đã sửa, 1 ở mục 1). Cần một lượt `make test` đủ trên máy chấm.

## Ca E4 — màn hiện gì khi danh mục trống

Chữ E4 đã duyệt: sau «Theo danh mục» trên LK01-03 (danh mục không có hình dạng lô), lưu, tải lại: dòng «về —».

| Chế độ | Danh mục có hình dạng lô | Danh mục không có |
| --- | --- | --- |
| Đang sửa | dòng có ô chọn, hiện giá trị đang thắng | dòng có ô chọn |
| Không sửa, có giá trị riêng | giá trị riêng, dấu khác danh mục, nguồn | giá trị riêng và nguồn, không dấu khác |
| Không sửa, không giá trị riêng | giá trị danh mục | trước `05c53bcd9`: không có dòng; từ `05c53bcd9`: dòng «—» |

Dòng mã quyết định:
- `src/modules/listings/ui/unit-fields.ts:111–116` — `kept`: dòng rỗng chỉ ở lại khi là trường đếm đủ, `keep` của chế
  độ sửa, hay (từ `05c53bcd9`) một trong tám trường đất và đường; rồi `if (value === null && !kept) continue`.
- `src/modules/listings/ui/listing-record-full.tsx:687` — chế độ sửa truyền `keep: [...UNIT_ATTRIBUTE_FIELDS, ...LAND_ROAD_FIELDS]`.
- `src/modules/listings/ui/unit-fields.ts:132` — `shownValue`: dòng không giá trị viết `EMPTY` («—»).

Diễn biến: bộ chạy ở `b6b7b382e` từng nhận cả «không có dòng» — phép đo dễ hơn chữ đã duyệt (luật 44). `05c53bcd9` gỡ
cách nới ấy (ca e2e lại đòi đúng «—») và sửa sản phẩm cho khớp (AC-1 «tám trường … hiện theo bộ trường của loại»), có
ca đơn vị viết trước ở `tests/dat-va-duong-thap-tang-hang.test.ts`. Dòng sổ fix S3 ghi việc này. Q tự xét có siết phép
đo về đúng một cách không.

## Hồ sơ có thể phải ghim lại

Hồ sơ đã ký mà lệnh eval gọi tên tệp DT-8 sửa:
- `tests/behavior.test.tsx`, `tests/grid.test.tsx`: bo-o-tim-cua-vung, hanh-vi-trong-luoi-khung, ho-so-can, bang-hang-ban-doc,
  bang-hang-keo-gian-cot, bang-hang-theo-dia-ly, design-assembly-adopt-checks (machine-cleared), luoi-va-o-theo-kieu.
- `tests/loc-loi-thuong.test.ts`: chuan-hoa-he-design-3.
- `src/modules/listings/listings-http.test.ts`: bang-hang-du-lieu-that, khuon-tao-moi-va-luat-truong.
- `tests/db/lich-su-muc-thue-phi.db.test.ts`: lich-su-muc-thue-phi, sua-go-xoa-du-lieu, thap-tang-danh-muc-bang-hang.
- `tests/db/can-mau.ts`: ap-quyet-dinh-thiet-ke-0312, du-lieu-thu.
- `tests/fixtures/danh-muc/mau-thap-tang.json` và `src/modules/listings/ui/unit-fields.ts`: bo-truong-theo-loai-hinh.

Các bài cũ chỉ được thêm, trừ các dòng trong bảng cặp cũ→mới ở Notes của `contract.md` (E10 kiểm).

## Trùng tệp với hàng khác (so gốc 0c9e523)

- 18d (#383): `ontology/entities/Listing.yaml`, `src/generated/ontology.ts`.
- DT-5 (#377): `inventory-view.ts`, `src/generated/ontology.ts`, `add-listing-body.ts`, `events.ts`, `inventory-data.ts`,
  `inventory-read.ts`, `listings-http.ts`, `save-door.ts`, `listing-record-edit.tsx`, `listing-record-full.tsx`,
  `record-parts/draft-rules.ts`. Gộp sau DT-5 thì giữ phần của cả hai.
- BH-6 (`claude/bh6-bang-hang-loc-nguoi-giu`): `Listing.yaml`, `src/components/candidate/grid-view.ts`,
  `src/generated/ontology.ts`, `tests/loc-loi-thuong.test.ts`.
- DT-2 (`claude/dt2-ghi-cuoc-goi-moi-trang-thai`): `src/generated/ontology.ts`, `events.ts`, `index.ts`, `listings-http.ts`,
  `save-door.ts`, `listing-record-full.tsx`.
- `src/generated/ontology.ts` sinh từ `ontology/`: sau mỗi lần gộp chạy `make gen`, không giải tay.

## Ngoài phạm vi đã biết

- Đường của dãy ở bản nháp «Thêm căn» (căn tìm được không mang đường của dãy): để sau, G 20/12 04:58Z; đã ở Known limits.
- Các mục Out of scope của `contract.md`.
