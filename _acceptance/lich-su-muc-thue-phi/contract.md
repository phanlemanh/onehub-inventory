---
schema_version: 1
feature: Quản trị sàn đổi mức Thuế phí mà Về tay của các giá đã đặt trước đó không đổi, và trên căn thấy được con số tính theo mức nào
slug: lich-su-muc-thue-phi
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, config]
screens: [company-layer, inventory]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-11-29
design_doc: docs/superpowers/specs/2026-11-29-lich-su-muc-thue-phi-design.md
---

# Acceptance Contract: lich-su-muc-thue-phi

## Context

Hàng 19b của `docs/plan/lo-trinh.json` (T3, dãy V, đợt `dieu-phoi-nen`), ô cơ hội đã quyết «build» (Manh Phan, 15/11/2026).
Hàng 19 giữ một mức đang áp (`company_fee_items`) và tính Về tay lúc đọc theo mức ấy, nên đổi mức thì Về tay của mọi giá cũ
đổi theo. Hàng này giữ mỗi mức đã áp kèm lúc bắt đầu áp (bảng mới `company_fee_schedule_versions`, chỉ thêm), cho mỗi tin
một lúc đặt giá (`listings.price_set_at`, đổi khi Giá chào hay Điều kiện phí đổi), và tính Về tay theo mức đang áp lúc
đặt giá. Mức «từ trước» là mức đang áp lúc chạy migration, phủ mọi giá đặt trước đó.

Luật chạm: **SP-1** (bảng mới có `company_id`, luật theo dòng bật và ép buộc trong cùng migration, ca mới ở bộ kiểm cách ly,
mọi truy vấn qua `withCompany`); **SP-4** giữ (mức, khoản, Về tay và dòng «theo mức» là nội bộ). Không chạm SP-3. Không
thêm dòng bảng quyền: đọc mức theo `readFeeSchedule`, ghi mức theo `setFeeSchedule`, thấy Về tay trên căn theo `viewListings`.
Phần dựng chạm `src/modules/listings/**` và migration 023 chờ hàng 3h (PR #137) vào nhánh chính.

## Criteria

- **AC-1** — Lõi chọn đúng mức cho lúc đặt giá.
  Given bảng viết trước: sàn không có mức nào; một mức «từ trước»; ba mức (từ trước, 14/11/2026 10:00, 20/11/2026 08:00),
  When gọi `feeVersionAt` với lúc đặt giá rỗng, trước mức thứ hai, đúng bằng lúc bắt đầu của mức thứ hai, giữa hai mức sau,
  đúng bằng lúc bắt đầu của mức cuối và sau mức cuối, rồi tính Về tay của 3 tỷ Bao phí theo mức chọn được,
  Then mỗi ô trả đúng mức viết tay (lúc bằng lúc bắt đầu thuộc mức mới; lúc rỗng thuộc mức cũ nhất; không có mức nào thì mức
  mặc định của lõi), và Về tay đúng số đồng viết tay của mức ấy (mặc định 2.895.000.000).

- **AC-2** — Lưu mức đổi giữ mức cũ. (cross-layer)
  Given Quản trị sàn A ở phần Thuế phí, sàn chưa từng Lưu sau hàng này (đang dùng mặc định),
  When đặt Phí môi giới 2 và Lưu; rồi đổi về 1 và Lưu; rồi Lưu lại mà không đổi gì; rồi gửi thẳng một mức sai (môi giới 6),
  Then sau lần đầu sàn có hai mức: «từ trước» (môi giới 1%, mặc định) và mức mới (môi giới 2%) mang người và lúc bắt đầu;
  sau lần hai có ba mức, hai mức trước giữ nguyên từng khoản; lần Lưu không đổi gì và lần gửi sai (400) không thêm mức
  nào; đổi tên khoản riêng cũng thêm một mức; vai ứng dụng gọi thẳng không sửa, không xoá được một mức đã ghi; hai lần Lưu
  chạy cùng lúc cho lúc bắt đầu tăng theo thứ tự ghi và mức mới nhất bằng trọn mức đang áp; lúc bắt đầu của mức và lúc đặt
  giá cùng lấy giờ của cơ sở dữ liệu, lúc bắt đầu lấy sau khi giữ khoá của sàn.

- **AC-3** — Mọi lối ghi giá đặt lúc đặt giá, lối khác thì không. (cross-layer)
  Given một tin của sàn A với lúc đặt giá đã biết,
  When ghi tin theo mười lối viết trước: đổi Giá chào trên ô, đổi Giá chào ở trang chi tiết, đổi Điều kiện phí, tạo tin,
  nhập tệp tin mới, rỗng thành có giá; nhập lại tệp với đúng Giá chào cũ, sửa diện tích, đổi trạng thái, xác nhận với chủ
  nhà mà không đổi giá,
  Then sáu lối đầu đặt `price_set_at` bằng giờ cơ sở dữ liệu của lần ghi; bốn lối sau giữ nguyên `price_set_at` (so bằng
  «khác hay không», rỗng cũng tính) — bảng 10 lối, mỗi lối một assert.

- **AC-4** — Về tay của giá đã đặt không đổi khi đổi mức; giá đặt sau tính theo mức mới. (cross-layer)
  Given sàn A Phí môi giới 2%, tắt Lệ phí trước bạ; tin X Bao phí 3 tỷ đặt giá trước; sàn B dùng mặc định cùng một tin giá
  như X,
  When Quản trị A đổi Phí môi giới về 1% và Lưu; Đầu chủ A mở Bảng hàng; rồi đặt tin Y Bao phí 3 tỷ; rồi sửa Giá chào của X
  thành 3 tỷ lần nữa qua đổi giá (3,1 tỷ rồi 3 tỷ),
  Then trước khi đổi X hiện 2,88 tỷ; sau khi đổi mức X vẫn 2,88 tỷ, Y hiện 2,91 tỷ; sau khi X đặt giá lại X hiện 2,91 tỷ;
  tin Không bao phí luôn bằng Giá chào; tin thiếu giá hay điều kiện trống; tin của B hiện 2,895 tỷ suốt — ở 360, 414, 1024
  và 1440.

- **AC-5** — Hồ sơ căn nói Về tay tính theo mức nào. (cross-layer)
  Given các tin X (mức cũ), Y (mức đang áp), Z (Không bao phí), W (thiếu giá) của AC-4,
  When Đầu chủ A mở ngăn chi tiết của từng tin (dòng nằm ở phần 3, ngay dưới phần tóm tắt giá, không có nút — theo khuôn
  hồ sơ căn anh duyệt 29/11),
  Then X có dòng «Về tay 2,88 tỷ · theo mức từ <ngày>: Thuế TNCN 2% · Phí môi giới 2%» kèm «mức cũ»; Y có dòng tương tự với
  Phí môi giới 1%, không có «mức cũ»; dòng chỉ kê các khoản đang bật của mức ấy; «mức cũ» chỉ hiện khi tỉ lệ hay công tắc
  của mức ấy khác mức đang áp — mức chỉ khác tên khoản thì không; tin đặt giá dưới mức «từ trước» ghi «theo
  mức từ trước»; Z ghi «Về tay bằng Giá chào (Không bao phí)»; W không có dòng; mọi chữ đến từ `ontology/labels.yaml` hay
  tệp chữ của mô-đun; ở 360 dòng xuống hàng, không cắt chữ.

- **AC-6** — Quản trị sàn và vai đọc thấy các mức đã áp.
  Given sàn A có ba mức của AC-2, sàn C chưa đổi lần nào, sàn D có 12 mức,
  When Quản trị sàn, Đầu chủ, Đầu khách và Trưởng nhóm mở Tuỳ chỉnh của sàn › Thuế phí,
  Then dưới khung các khoản có khung «Các mức đã áp» ghép từ khối `FramedList` (không khung tự vẽ), mỗi mức một dòng mới nhất
  trên đầu: dòng đầu ghi «Đang áp», mỗi dòng có khoảng ngày (mức đầu «từ trước»), người đổi và các khoản đang bật kèm tỉ lệ;
  sàn C ghi «Sàn chưa đổi mức lần nào»; sàn D hiện 10 mức và nút «Xem thêm» mở hai mức còn lại; bốn vai thấy giống nhau,
  không có ô sửa hay «…» trong khung này.

- **AC-7** — Chuyển đổi không đổi một đồng nào.
  Given bộ mẫu và bảng ca viết trước của các sàn có mức đã đổi, mức mặc định và tin Bao phí, Không bao phí, thiếu giá, thiếu
  điều kiện, trên nhánh chính trước migration,
  When chạy migration của hàng này,
  Then MỌI sàn (đã đổi hay đang mặc định) có đúng một mức «từ trước» bằng trọn mức đang áp lúc chạy; mọi tin có
  `price_set_at` bằng `updated_at` cũ và `updated_at` không đổi; Về tay của từng tin sau migration bằng Về tay trước
  migration (so từng tin, số tin in ra bằng số tin của bộ mẫu); đổi hằng mặc định của lõi sau migration không đổi Về tay
  của tin ở sàn mặc định; và bài «mặc định SQL bằng lõi» so hằng mặc định trong hàm SQL với `defaultFeeSchedule()`.

- **AC-8** — Sàn khác không đọc, không ghi được mức của nhau. (SP-1)
  Given sàn A có ba mức, sàn B có một mức,
  When người sàn B đọc mức qua API và truy vấn thẳng bảng dưới vai ứng dụng, chèn một mức mang `company_id` của A, và đọc
  `price_set_at` của tin A,
  Then B chỉ thấy mức của B, không chèn được dòng của A, không thấy tin của A; bảng `company_fee_schedule_versions` có
  `company_id`, luật theo dòng bật và ép buộc trong cùng migration; vai ứng dụng chỉ có `select, insert`; bộ kiểm cách ly
  có ca mới và tệp phá thử, xanh trên Postgres của dãy V.

- **AC-9** — Quyền theo vai và không ra trang khách. (cross-layer)
  Given bốn vai của sàn A và các tệp thuộc phạm vi trang khách của SP-4 (`src/app/s/**`, `src/modules/sharing/ui/**`, cửa
  của mô-đun sharing),
  When mỗi vai đọc mức qua API, ghi mức qua API, và bộ kiểm quét các tệp ấy,
  Then đọc các mức theo đúng `readFeeSchedule` (bốn vai), thêm mức chỉ qua lần Lưu của `setFeeSchedule` (Quản trị sàn),
  cơ sở dữ liệu chặn chèn mức của vai khác kể cả gọi thẳng dưới vai ứng dụng; các tệp ấy không chứa Về tay, mã khoản, tỉ
  lệ, chữ «theo mức» hay `price_set_at`, và bài canh nối hàng 16 đỏ kèm lời dặn ngay khi trang khách xuất hiện. (Thu phạm
  vi, chủ kho duyệt 30/11: «thu phạm vi AC-9 lich-su-muc-thue-phi: duyệt».)

- **AC-10** — Điều đang đúng đã ghi.
  Given hàng xong,
  When đọc mô hình nghiệp vụ, wiki và sổ màn,
  Then `ontology/` có `FeeScheduleVersion` và `Listing.priceSetAt` khai riêng của ta, luật `fee-net-to-seller` nói tính
  theo mức lúc đặt giá, glossary và `labels.yaml` có nhãn; `wiki/entities/fee-schedule.md` nói lịch sử mức; trang quyết định
  mới và một sửa đổi có ngày ở 0037; một dòng `wiki/log/`; sổ màn có khung «Các mức đã áp» của `company-layer` và dòng Về
  tay ở ngăn chi tiết của `inventory`; sổ hồ sơ `bang-hang-du-lieu-that` có dòng đính chính đích Hỏi-5 (hàng 10) là hàng 19b; và
  `make check` xanh.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| company-layer | được — đọc «Các mức đã áp» | được — đọc «Các mức đã áp» | được — đọc «Các mức đã áp» | được — đọc «Các mức đã áp»; Lưu thêm mức |
| inventory | được — Về tay theo mức lúc đặt giá; dòng «theo mức» ở ngăn chi tiết | được — như Đầu chủ | được — như Đầu chủ | chặn — không có Bảng hàng (bảng quyền 9a) |

## Bộ nút theo vai

| Việc | Ở đâu | Quản trị sàn | Đầu chủ · Đầu khách · Trưởng nhóm | Dòng bảng quyền |
| --- | --- | --- | --- | --- |
| Xem các mức đã áp | phần Thuế phí › Các mức đã áp | có | có | `readFeeSchedule` |
| Xem thêm mức cũ | chân khung «Các mức đã áp» | có | có | `readFeeSchedule` |
| Thêm mức | nút Lưu của khung các khoản (sẵn có) | có | không hiện | `setFeeSchedule` |
| Sửa, xoá một mức đã áp | — | không có | không có | — |
| Xem Về tay và mức đã tính | ngăn chi tiết của Bảng hàng | không có Bảng hàng | có | `viewListings` |
| Tính lại theo mức hiện hành | — | việc sau | việc sau | — |

## Đường đo

- Thước: đổi mức thì mức cũ được giữ cùng khoảng áp · số từ: E2, E6, E6-ui · bảo đảm bởi: AC-2, AC-6
- Thước: Về tay của giá đã đặt không đổi, giá đặt sau theo mức mới · số từ: E1, E3, E4, E4-ui · bảo đảm bởi: AC-1, AC-3, AC-4
- Thước: trên căn thấy con số tính theo mức nào · số từ: E5, E5-ui · bảo đảm bởi: AC-5
- Thước: lịch sử mức là dữ liệu của từng sàn, qua bộ kiểm cách ly · số từ: E8 · bảo đảm bởi: AC-8
- Thước: mức và Về tay không ra trang khách · số từ: E9 · bảo đảm bởi: AC-9

Timebox và ngưỡng sống/chết: chủ kho khai ở Cổng Giá trị (UAT một lần cuối lộ trình MVP).

## Coverage

Quét không gian AC (morphological, preset entity-feature, rút gọn):

- Trục A — lần đổi mức: chưa đổi lần nào · đổi lần đầu · đổi lần sau · Lưu không đổi gì · Lưu sai · đổi tên khoản · hai lần
  Lưu cùng lúc [thước CE: `fee-store.ts` khoá tư vấn]
- Trục B — lúc đặt giá so với mức: rỗng · trước mức đầu có ngày · đúng lúc bắt đầu · giữa · sau mức cuối [thước CE: bảng ca
  AC-1]
- Trục C — lối ghi tin: sửa Giá chào · sửa Điều kiện phí · tạo tin · nhập tệp · sửa trường khác · đổi trạng thái · xác
  nhận · lưu lại đúng giá cũ [thước CE: `listings-http.ts`, `create.ts`; hàng 12 và 3h thêm lối thì trigger phủ]
- Trục D — điều kiện của tin: Bao phí · Không bao phí · thiếu giá · thiếu điều kiện
- Trục E — ai: Quản trị sàn · ba vai đọc · sàn khác · vai ứng dụng gọi thẳng · người xem trang khách [thước CE: SP-1, SP-4]
- Trục F — chỗ thấy: cột Về tay · ngăn chi tiết · phần Thuế phí · API · cơ sở dữ liệu · trang khách
- Trục G — dữ liệu đang có: sàn đã đổi mức · sàn mặc định · tin cũ mỗi loại điều kiện [thước CE: AC-7]
- Core: A ở AC-2, AC-6; B ở AC-1; C ở AC-3; D ở AC-4, AC-5; E ở AC-8, AC-9; F ở AC-4, AC-5, AC-6, AC-9; G ở AC-7; ghi
  chép AC-10.
- Later: lệnh «tính lại theo mức hiện hành» cho một tin hay cả sàn · dấu «mức cũ» trên ô lưới · lọc Bảng hàng theo mức ·
  «theo mức nào» trong lịch sử của căn (hàng 3c đọc qua `feeVersionAt`) · luật đổi số thuế theo luật thì mọi sàn sang mức
  mới cùng ngày.
- Never: sửa hay xoá một mức đã áp · áp ngược mức mới cho giá đã đặt · mức, Về tay ra trang khách.
- Hai lần Lưu cùng lúc: nối tiếp dưới khoá tư vấn của hàng 19, lúc bắt đầu lấy sau khoá — ca ở AC-2.
- Sàn tạo SAU migration mà chưa Lưu lần nào: không có dòng mức, Về tay theo hằng mặc định của lõi; đổi hằng luật trong mã
  thì migration kèm theo ghi mức «từ trước» cho mọi sàn chưa có — luật ghi ở trang quyết định [CE chưa kiểm chứng].

## Out of scope

- Lệnh «tính lại theo mức hiện hành» — Later; hôm nay đặt lại Giá chào hay Điều kiện phí là cách đưa một tin sang mức mới.
- Dấu «mức cũ» trên ô của Bảng hàng và lọc theo mức — Later.
- Ghi «theo mức nào» vào sự kiện đổi giá của lịch sử căn — hàng 3c, đọc qua `feeVersionAt`.
- Hàng cho thuê: Về tay vẫn trống như hàng 19.
- Áp ngược mức mới cho giá đã đặt — Never (máy đề nghị: không áp ngược).
- Sửa, xoá mức đã áp — Never.

## Known limits

- Chưa dựng dữ liệu trang khách của một lần gửi có tin X để kiểm từng chữ cấm: kho chưa có trang khách. Vế ấy nối hàng 16;
  bài canh `noi-hang-16` (tests/lich-su-muc-thue-phi-ranh-gioi.test.ts) đỏ kèm lời dặn khi hàng 16 bắt đầu. Chủ kho duyệt
  thu phạm vi 30/11.

## Notes

- Cần chủ kho quyết ở Cổng Phạm vi (G-2911-23, G-2911-25): Hỏi-1 (dữ liệu đang có được coi là tính theo mức «từ trước» lúc
  chuyển đổi, cho mọi sàn), Hỏi-2 (giữ mức chứ không giữ con số Về tay). Dáng khung «Các mức đã áp» máy quyết theo bản đồ
  khuôn (danh sách khung; lối kia là dòng thời gian ReUI), chủ kho lật được.
- Máy đề nghị, chủ kho gạt được: không áp ngược; «đặt giá» là đổi Giá chào hay Điều kiện phí; dòng Về tay ở ngăn chi tiết;
  khung chỉ đọc «Các mức đã áp»; đổi tên khoản không làm hiện «mức cũ».
- Tên trên cơ sở dữ liệu để đối chiếu với hàng 3c (G-2911-18): migration `db/migrations/023_lich_su_muc_thue_phi.sql`
  (số do G cấp); bảng mới `company_fee_schedule_versions`; cột mới `listings.price_set_at`; trigger
  `listings_price_set_at` (BEFORE INSERT OR UPDATE OF list_price, fee_inclusion, price_set_at ON listings) với hàm
  `app.listings_price_set_at()`. Hàng này không ghi sự kiện lịch sử; hàng 3c là chỗ duy nhất ghi «đổi giá» và đọc «theo mức
  nào» qua `feeVersionAt` của company-config.
- Đổi `ontology/` (khái niệm `FeeScheduleVersion`, thuộc tính `Listing.priceSetAt`, luật `fee-net-to-seller`) cần chủ kho
  duyệt ở cổng này.
- Thứ tự dựng: phần `company-config` (bảng mức, lõi, lưu, khung «Các mức đã áp») làm được ngay khi có số migration; phần
  `listings` (cột, trigger, đọc `price_set_at`, dòng ở ngăn chi tiết) sau khi 3h vào nhánh chính.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-07:
  - Ngoài-1: Bản đồ mô-đun chưa ghi lịch sử mức Thuế phí thuộc phần cấu hình sàn; người dùng không thấy gì khác, chỉ bộ kiểm ranh giới cảnh báo.
  - Ngoài-2: Luật «mức cũ» được viết ở hai chỗ và cửa lưu mức so hai mức theo cách khác, nên sau này sửa luật phải sửa nhiều chỗ; nhãn hôm nay hiện đúng.
  - Ngoài-3: Tài liệu mô hình nghiệp vụ trỏ nhầm tới tệp kiểm thử của mục khác; người đọc tài liệu có thể tìm nhầm chỗ.
  - Ngoài-4: Hai kiểu dữ liệu cùng tên «lịch sử mức» có thể làm lập trình viên nhập nhầm sau này; người dùng không thấy lỗi nào.
  - Ngoài-6: Bài kiểm sáu lần Lưu chỉ soi nội dung mức cũ ở ba lần, nên một lỗi sửa đè mức cũ ở ba lần còn lại có thể lọt.
  - Ngoài-7: Bài kiểm khung «Các mức đã áp» chưa soi số dòng và dòng đầu ở hai ô vai và sàn, nên một lỗi sắp xếp khi có hơn 10 mức có thể lọt.
  - Ngoài-8: Bài canh chữ hiển thị không có đối chứng dương, nên một nhãn viết tay theo dạng chữ khác có thể lọt.
  - SP-1: Luật cách ly giữa các sàn được chạm có chủ ý ở một tệp phá thử: tệp tắt bảo vệ cách ly trên bản sao cơ sở dữ liệu tạm để chứng bài cách ly đỏ đúng chỗ; không chạy trên dữ liệu thật.
