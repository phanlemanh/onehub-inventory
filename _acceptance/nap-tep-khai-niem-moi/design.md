# Thiết kế: nap-tep-khai-niem-moi (hàng NT-F)

Hàng NT-F của lộ trình, đợt `nap-tep-1`, hạng T3. Nguồn: câu giao và `bat_khi` của hàng trong `docs/plan/lo-trinh.json`,
mã `ON1`–`ON3` của `docs/plan/pham-vi-nap-tep-1.md`, quyết định `wiki/decisions/0076-thap-tang-vao-mvp.md`, lời chủ kho ở
`docs/tri-thuc/raw/2026-12-09-nap-tep/loi-chu-kho.md`, trang đợt `docs/tri-thuc/wiki/dot/nap-tep-1.md`.

## Việc này làm gì

Đưa các khái niệm mới của Nạp tệp và của thấp tầng vào ontology, đối chiếu RESO DD 2.1, để các hàng NT-C, NT-D (Nạp tệp)
và NT-G (danh mục và Bảng hàng thấp tầng) dùng đúng tên, nhãn và kiểu do `make gen` sinh ra, thay vì mỗi hàng tự đặt.
Hàng này không đổi bảng, không đổi màn, không đổi hành vi: chỉ tên, nghĩa, nhãn, kiểu và trang thực thể.

## Đối chiếu RESO DD 2.1 (đọc trên dd.reso.org/DD2.1, 10/12/2026)

| Khái niệm                | Trường RESO gần nhất                          | Nghĩa RESO (tóm)                                                                 | Kết luận                                                                                   |
| ------------------------ | --------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Số tầng                  | `Stories` · `StoriesTotal`                    | `Stories`: số tầng của bất động sản đang bán. `StoriesTotal`: số tầng của cả toà | Căn thấp tầng là cả ngôi nhà đang bán → `Stories`. `StoriesTotal` để dành cho toà (Hỏi-4)  |
| Hoàn thiện               | `Furnished` · `PropertyCondition`             | `Furnished`: đồ đạc, chỉ cho thuê. `PropertyCondition`: mới xây, đang xây, cần sửa | Không khớp → khái niệm của ta `FinishLevel`                                                |
| Vị trí lô                | `LotFeatures` · `CommonWalls`                 | Lô góc, lô trong (`LotFeatures`); căn đầu dãy (`CommonWalls` End Unit)            | RESO tách ra hai danh sách nhiều giá trị → khái niệm của ta `LotPosition`, ghi chỗ tương ứng |
| Loại hình thấp tầng      | `PropertySubType` · `StructureType`           | Townhouse: nhà nhiều tầng nối nhau bằng tường chung. Duplex, Quadruplex: một khối hai hay bốn căn độc lập (đa hộ) | Liền kề, shophouse → `Townhouse`; song lập, tứ lập, đơn lập → `Single Family Residence`. Không dùng `Duplex`, `Quadruplex` (khác nghĩa). Khái niệm của ta `LowRiseType` giữ năm loại của thị trường |
| Ngày nhận hàng           | `ListingContractDate` · `OriginalEntryTimestamp` | Ngày hiệu lực của thoả thuận giữa người bán và môi giới bên bán. `OriginalEntryTimestamp`: lúc tin vào hệ thống | Khớp `ListingContractDate` nếu «ngày nhận hàng» là ngày sàn nhận căn để chào (Hỏi-3); `OriginalEntryTimestamp` gần mà khác nghĩa |
| Giá gốc hợp đồng         | `OriginalListPrice`                           | Giá chào ban đầu trong thoả thuận giữa người bán và môi giới                     | Khác nghĩa → khái niệm của ta `PurchaseContractPrice`                                      |
| Dãy                      | `BuildingName`                                | Tên toà hay khu thương mại; RESO không có dãy                                    | Dùng lại cấp toà của danh mục (Hỏi-1)                                                      |
| Vùng làm việc, bối cảnh lần nhập, nguồn bổ sung | — | RESO không có                                                       | Của ta (nguồn bổ sung là giá trị `Supplemented` của nguồn giá trị)                         |

## Phương án đã chọn

**Khái niệm của lần nhập (ON1)**

- `CompanyWorkArea` (nhãn «Vùng làm việc»): thực thể mới của sàn, có `companyId` bắt buộc. Một dòng là một dự án (và phân
  khu khi biết) sàn hay làm, kèm loại hàng và đơn vị giá quen dùng. Lần nhập sau đoán sẵn bối cảnh từ đây (`BC2`). Vòng đời:
  `later` — NT-D dựng bảng và cửa ghi. Tên không dùng `Workspace`: kho đã có module `workspace` (Hôm nay, điều hướng).
- `ImportContext` (nhãn «Bối cảnh lần nhập»): ở glossary và nhãn. Định nghĩa nói hình của một phần tử: dự án, phân khu,
  loại hàng, đơn vị giá và tầm áp (cả tệp, một trang, một cột). Danh sách vì `BC4` đòi nhiều dự án trong một tệp. Không
  phải thực thể riêng: nó sống và chết cùng lần nhập. Thuộc tính `contexts` của `ImportRun` (kiểu `json` như `learned` và
  `kept`) KHÔNG vào ở hàng này: `tests/nhap-excel-ontology.test.ts` của hàng 11 đòi mỗi thuộc tính của `ImportRun` có cột
  trong `import_runs`, và hàng này không thêm migration. Nó đến cùng cột của nó ở NT-D (chủ kho đồng ý 10/12, xem mục
  «NT-D thừa hưởng»).
- Nguồn bổ sung: thêm giá trị `Supplemented` («Máy bổ sung») vào nguồn giá trị (`AttributeSource`) của cả chín thuộc tính
  nguồn trên `Listing` (năm cũ của hàng 3h, bốn mới của thấp tầng) — đúng lời «mở rộng nguồn giá trị của tin ở 3h». Một khái
  niệm nguồn, một tập giá trị. Nguồn kiểm được mà máy dùng để bổ sung (bối cảnh, vùng làm việc, danh mục) là việc của NT-D,
  không đặt khái niệm ở đây. Bảng `listings` vẫn chỉ nhận `Typed`, `File` tới khi NT-D thêm migration; ghi chú ngay trên
  thuộc tính, như tiền lệ `feeInclusion` («Stored on the listings table from row 10»). Thứ hạng của `Supplemented` khi gặp
  giá trị gõ tay hay từ tệp (`RANK` trong `src/modules/listings/unit-attributes.ts`) cũng là việc của NT-D; hàng này không đổi
  hành vi.

**Khái niệm thấp tầng (ON2)** — thuộc tính căn, theo khuôn hàng 3h: giá trị của danh mục nằm trên `Unit`, giá trị riêng
của sàn nằm trên `Listing` kèm nguồn giá trị. Lý do: căn của sàn đầu tiên đều là căn chờ khớp (danh mục chưa có), nên giá
trị trong tệp phải có chỗ ở trên lần chào; lúc danh mục có căn thì giá trị danh mục đứng sau giá trị riêng, như luật
`own-value-beats-catalog`.

- `stories` («Số tầng», RESO `Stories`), số nguyên ≥ 1.
- `finishLevel` («Hoàn thiện», của ta `FinishLevel`): `Shell` (thô), `ExteriorFinished` (thô hoàn thiện mặt ngoài),
  `BasicFinished` (hoàn thiện cơ bản), `Finished` (hoàn thiện đầy đủ) — theo khuyến nghị Hỏi-5. Đồ đạc vẫn là `Furnished`
  («Nội thất»).
- `lotPosition` («Vị trí lô», của ta `LotPosition`), mỗi căn một giá trị: `Corner` (lô góc ~ RESO LotFeatures Corner Lot;
  lô góc đầu dãy ghi góc), `Interior` (lô giữa ~ Interior Lot), `EndUnit` (đầu dãy ~ CommonWalls End Unit) — theo Hỏi-5.
- `lowRiseType` («Loại hình thấp tầng», của ta `LowRiseType`): `Attached` (liền kề), `SemiDetached` (song lập),
  `Quad` (tứ lập), `Shophouse`, `Detached` (đơn lập). Luật mới `low-rise-type-sub-type`: liền kề và shophouse đi với
  `PropertySubType` `Townhouse`, ba loại còn lại đi với `Single Family Residence`. Năm loại theo khuyến nghị Hỏi-5.
- Mọi thuộc tính mới đều không bắt buộc (kiểu sinh có `?`), nên chỗ đang dựng `Unit` hay `Listing` không phải đổi.
- `src/modules/listings/events.ts` có bảng `FIELD_CLASS` phủ đủ mọi thuộc tính của `Listing` (thiếu một là typecheck đỏ).
  Mười thuộc tính mới của `Listing` vào bảng ấy, loại `value`: đều là số, ngày hay giá trị chọn, không chữ tự do — như năm
  thuộc tính căn của hàng 3h. Đây là tệp duy nhất ngoài ontology mà hàng chạm (ngoại lệ của AC-7).
- `listingContractDate` («Ngày nhận hàng», RESO `ListingContractDate`) trên `Listing` — tuỳ câu trả lời Hỏi-3.
- `purchaseContractPrice` («Giá gốc hợp đồng», của ta `PurchaseContractPrice`) trên `Listing`: giá trên hợp đồng mua bán
  gốc của chủ; nhãn ghi `avoid` chữ «Giá chào ban đầu» để không ai gắn nó với `OriginalListPrice`.
- Dãy: dùng lại cấp toà của danh mục (`Building`) — định nghĩa và nhãn thêm «dãy của thấp tầng» (alt «Dãy»). Mã căn dạng
  dãy-số không tầng là việc của NT-G (`TT1`), không đổi luật `floor-text` ở đây.

**Nhãn**: mỗi khái niệm và mỗi giá trị một mục trong `ontology/labels.yaml` (`reso:` khi RESO có, `own: true` khi của ta).
Chỉ thêm mục và thêm `alt`; không đổi `pref` nào đang dùng ở màn (NT-A, NT-B, NT-C của MacBook thêm chữ song song).
Nhãn «Nhà phố» của `Townhouse` giữ nguyên, thêm alt «Liền kề».

**Kiểu sinh**: `make gen` sinh lại `src/generated/ontology.ts` (và bản Python nếu có) với các kiểu mới; `make ontology` xanh.

**Trang thực thể**: `wiki/entities/` thêm `company-work-area.md`, sửa `unit.md`, `listing.md`, `building.md`, `import-run.md`
theo `ontology/page-types.yaml`.

## Phương án đã loại

- Dãy là thực thể mới `Row` (khoá riêng, căn trỏ `rowKey` thay `buildingKey`): đúng tên hơn nhưng NT-G phải đổi bảng căn
  (bỏ bắt buộc `building_key`) và mọi chỗ đọc toà. Đưa lên thẻ thành Hỏi-1, khuyên dùng lại cấp toà.
- Song lập là `Duplex`, tứ lập là `Quadruplex`: RESO dùng hai tên này cho một khối đa hộ bán chung — mượn là sai nghĩa.
- Hoàn thiện là `Furnished` hay `PropertyCondition`: sai nghĩa (đồ đạc cho thuê; tình trạng xây).
- Giá gốc hợp đồng là `OriginalListPrice`: sai nghĩa (giá chào ban đầu với môi giới).
- Thuộc tính thấp tầng làm trường riêng của sàn (`CustomField`): trái lời chủ kho «vào lõi» (0076).
- Vị trí lô là `LotFeatures` của RESO: đó là danh sách nhiều giá trị lẫn sân, dốc, view; còn «đầu dãy» lại ở `CommonWalls`.

## Bản nháp thử (10/12)

Trong một worktree tạm: thêm thuộc tính mới vào `Unit.yaml` và `Listing.yaml`, `Supplemented` vào năm nguồn cũ, chạy
`make gen`. `make ontology` xanh. `make typecheck` đỏ đúng một lỗi: `FIELD_CLASS` của `events.ts` thiếu mười thuộc tính mới.
Thêm mười dòng `value` thì `make typecheck` xanh, và 29 ca của `tests/tin-rao-gia-tri-rieng.test.ts`,
`tests/nhap-excel-ontology.test.ts`, `tests/lop-rieng-ontology.test.ts` xanh. `make gen` viết lại `src/generated/ontology.ts`,
`src/generated/display.ts` và (khi nhãn đổi) `src/generated/labels.ts`. Kiểu sinh mới: `CompanyWorkArea`,
`UnitFinishLevel`, `UnitLotPosition`, `UnitLowRiseType`, `ListingFinishLevel`, `ListingLotPosition`, `ListingLowRiseType`,
`ListingStoriesSource`, `ListingFinishLevelSource`, `ListingLotPositionSource`, `ListingLowRiseTypeSource` (11); năm kiểu
nguồn cũ thêm `Supplemented`.

## Câu chỉ người biết (lên thẻ Cổng Phạm vi)

- **Hỏi-1 · Dãy của thấp tầng** — khuyên: dùng lại cấp toà (`Building`), nhãn «Dãy» cho thấp tầng; NT-G gần như không đổi
  bảng. Lối khác: thực thể `Row` mới — đúng tên hơn, giá: NT-G đổi bảng căn và mọi chỗ đọc toà.
- **Hỏi-2 · Danh mục dự án thật nạp bằng đường nào** — khuyên: tệp dữ liệu danh mục công khai (dự án → phân khu → dãy →
  căn, không dữ liệu người) trong kho, nạp bằng đường của bộ mẫu (`src/modules/catalog/load-sql.ts`, vai chủ bảng) qua bước
  triển khai; NT-G làm. Lối khác: màn quản trị nạp danh mục từ tệp (thao tác mới, vai mới — lớn hơn); hay đẩy căn chờ khớp
  của sàn lên danh mục (trái luật «không sàn nào sửa danh mục»).
- **Hỏi-3 · Ngày nhận hàng** — khuyên: nếu cột «ngày nhận hàng» trong tệp là ngày sàn nhận căn từ chủ để chào, thì là
  `ListingContractDate` của RESO, vào lõi trên `Listing`. Lối khác: nếu là ngày bàn giao nhà cho người mua, thì là khái
  niệm của ta (`HandoverDate`) trên căn; giá nếu chọn sai: tên RESO mang nghĩa khác (luật AGENTS «không mượn tên RESO sai
  nghĩa»).
- **Hỏi-4 · Số tầng theo `Stories` thay `StoriesTotal`** — câu `bat_khi` của hàng ghi `StoriesTotal`; RESO định nghĩa
  `StoriesTotal` là số tầng cả toà, `Stories` là số tầng của căn đang bán. Khuyên `Stories` (đổi lời một tiêu chí đã duyệt
  nên phải hỏi). Lối khác: giữ `StoriesTotal` như câu giao — đúng với nhà đứng riêng, lệch nghĩa khi danh mục sau này ghi
  số tầng của toà căn hộ.

- **Hỏi-5 · Tập giá trị của loại hình, hoàn thiện và vị trí lô** — khuyên: năm loại hình (liền kề, song lập, tứ lập,
  shophouse, đơn lập); bốn mức hoàn thiện (thô, thô hoàn thiện mặt ngoài, hoàn thiện cơ bản, hoàn thiện đầy đủ); ba vị trí lô
  (góc, giữa, đầu dãy), mỗi căn một giá trị. Lối khác: bốn loại hình như lời chủ kho (đơn lập rơi về ô giữ nguyên chữ); ba
  mức hoàn thiện; vị trí lô nhiều giá trị như `LotFeatures` của RESO. Giá nếu thiếu một giá trị: căn của tệp thật rơi về ô
  giữ nguyên chữ và NT-D mở lại ontology.

## NT-D thừa hưởng

Những việc hàng này để lại cho NT-D, để hàng NT-D không sót (giám sát A-1012-3, chủ kho đồng ý 10/12):

1. Thuộc tính `contexts` của `ImportRun` (danh sách `ImportContext`, kiểu `json`, hình phần tử theo định nghĩa glossary)
   cùng cột của nó trong `import_runs`, trong MỘT migration (số 034, giám sát đã giữ cho NT-D trên #255). Khi thêm, sửa
   phép đo `on1` của hồ sơ này cho thôi đòi `ImportRun` chưa có `contexts`.
2. Giá trị `Supplemented` trong ràng buộc của bảng `listings` cho chín cột nguồn, và thứ hạng của nó khi gặp `Typed` và
   `File`.
3. Bảng `company_work_areas` cho `CompanyWorkArea` (`companyId`, cách ly theo dòng, `/new-migration`) và các cửa tạo, xem,
   sửa, xoá; xoá bốn dòng `later: "NT-D"` ở `lifecycle` của thực thể khi dựng.
4. Mười thuộc tính mới của `Listing` (`stories`, `finishLevel`, `lotPosition`, `lowRiseType`, bốn cột nguồn của chúng,
   `listingContractDate`, `purchaseContractPrice`): cột, cửa ghi, và xoá dòng `not_set: later: NT-D` tương ứng.
5. Loại hình lấy từ đâu khi nạp tệp (chủ kho hỏi qua G-1012-4).
6. Lựa chọn bộ trường của chủ kho (10/12, «bộ trường chung»): cho đợt ra mắt mọi loại hình dùng chung một bộ trường, ô
   không áp dụng để trống, loại hình là thuộc tính lọc được. Bộ trường riêng theo loại hình là hàng sau ra mắt.

## Luật sản phẩm

Đã đọc `PRODUCT-INVARIANTS.md` (SP-1, SP-3, SP-4). `CompanyWorkArea` là dữ liệu của sàn nên mang `companyId` bắt buộc
(SP-1); bảng của nó và cách ly theo dòng do NT-D dựng bằng `/new-migration`. Không khái niệm nào chạm trang khách (SP-4)
hay việc gửi (SP-3).

## Tệp chạm

Trong vùng đã khai: `ontology/entities/**`, `ontology/labels.yaml`, `ontology/relations.yaml`, `wiki/entities/**`,
`_acceptance/nap-tep-khai-niem-moi/**`. Cần giám sát mở thêm trước S3: `ontology/glossary.md` (glossary của kho chưa tách
mảnh; `tools/ledgers.py add-term` ghi thẳng vào tệp này), `src/generated/**` (đầu ra của `make gen`),
`architecture/modules.yaml` (một dòng `owns: CompanyWorkArea` cho `company-config`), `wiki/log/*.md` (một mục sổ),
`src/modules/listings/events.ts` (mười dòng xếp loại, chỉ thêm). `src/generated/**` gồm `ontology.ts`, `display.ts`,
`labels.ts`. Không cần
`ontology/actions.yaml`: thực thể mới khai vòng đời `later`, thuộc tính mới khai `not_set: later`.

## Mở lại sau chữ ký (11/12): bốn cột của danh mục chung

Toàn bộ bài kiểm cơ sở dữ liệu chạy sau chữ ký 10/12 đỏ ở `tests/db/danh-muc.db.test.ts` (E13 «cột khớp ontology»): bài
đòi tập cột của `catalog_units` bằng tập thuộc tính của `Unit`, và hàng đã thêm bốn thuộc tính thấp tầng mà không thêm cột.
Hai lối: (a) thêm cột, (b) rút bốn thuộc tính khỏi `Unit` tới NT-G. Chủ kho chọn (a) («Thêm migration», 11/12, phiên giám
sát). Vì thế:

- `db/migrations/033_can_thap_tang.sql` thêm `stories` (số nguyên từ 1), `finish_level`, `lot_position`, `low_rise_type`
  (chữ, mỗi cột một ràng buộc đúng tập giá trị của `Unit.yaml`), không cột nào bắt buộc. Số 033 vốn dành cho hàng kế của
  NT-G; giám sát cho dùng. Bảng danh mục chung không có `companyId`, nên không có luật theo dòng hay ca cách ly mới
  (`/new-migration` chỉ đòi chúng cho bảng của sàn). Migration không có dòng cấp quyền: vai API đọc bốn cột nhờ quyền đọc
  cả bảng của 007, và không ghi được.
- `tests/db/danh-muc.db.test.ts` sửa đúng một chỗ: thêm bốn tên vào danh sách cột vai API đọc được của `catalog_units`
  (thêm kỳ vọng, không nới bài; giám sát cho phép).
- Hợp đồng thêm AC-11 (đo bằng E12, `rang/cot-danh-muc.sh`); AC-7 nhận hai tệp trên làm ngoại lệ; Known limit Ngoài-3 và vế
  «migration» của dòng Out of scope đầu không còn đúng nên bỏ.

## Đặc tả UX

Bỏ — hàng không chạm màn nào (sổ `descope` «bỏ đặc-tả-UX»).
