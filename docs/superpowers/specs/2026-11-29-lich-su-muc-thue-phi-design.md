# Lịch sử mức Thuế phí — thiết kế (hàng 19b)

Hàng 19b của `docs/plan/lo-trinh.json` (T3, dãy V, đợt `dieu-phoi-nen`). Ô cơ hội `_acceptance/lich-su-muc-thue-phi/opportunity.md`
đã quyết «build» (Manh Phan, 15/11/2026: «Cho cả gói, build»). Đứng trên hàng 19 (`thue-phi`, đã ký) và hàng 10
(`bang-hang-du-lieu-that`, đã ký). Hợp đồng: `_acceptance/lich-su-muc-thue-phi/contract.md`.

## Vấn đề

Hàng 19 giữ đúng một mức đang áp trong `company_fee_items` (`db/migrations/012_thue_phi.sql`): mỗi lần Lưu sửa dòng tại
chỗ. Về tay (`netToSeller`, `src/modules/company-config/fee-schedule.ts:151`) tính lúc đọc, từ Giá chào, Điều kiện phí
và mức đang áp (`src/app/(app)/inventory-fees.ts`). Vì vậy đổi mức thì Về tay của mọi giá cũ đổi theo — giới hạn đã biết
mà hàng 10 ghi khi cắt việc này ra (Hỏi-5 của hàng 10, `d-20261115T030930Z-14`). Quỹ hàng giữ luật «mỗi giá bao phí mang
kèm định nghĩa bao phí của sàn lúc tính; đổi tỉ lệ chỉ áp cho lần tính mới» (`docs/tri-thuc/wiki/chu-de/cai-dat-san.md:41`).

## Lối đã chọn: mức có thời hạn, giá có lúc đặt

Hai mảnh dữ liệu, mỗi mảnh ở đúng mô-đun sở hữu nó:

1. **Mức đã áp** (`company-config`). Bảng mới `company_fee_schedule_versions`: mỗi lần Lưu làm đổi mức là một dòng mới
   mang trọn mức sau lần Lưu (mọi khoản: mã, loại, tên, tỉ lệ phần vạn, bật hay tắt), `valid_from` (giờ máy chủ), người
   và tên người. Dòng chỉ thêm, không sửa, không xoá; một mức hết áp khi mức kế bắt đầu (khoảng `[valid_from, valid_from
của mức kế)`), nên không có cột phải cập nhật. Dòng đầu của mỗi sàn có `valid_from` rỗng, nghĩa là «từ trước».
2. **Lúc đặt giá** (`listings`). Cột mới `listings.price_set_at`: lúc Giá chào hay Điều kiện phí của tin đổi lần cuối.
   Một trigger `BEFORE INSERT OR UPDATE` trên chính bảng `listings` đặt cột khi một trong hai giá trị ấy khác trước (so
   bằng `IS DISTINCT FROM`, nên rỗng thành có giá cũng tính), và ép `NEW.price_set_at := OLD.price_set_at` khi không khác —
   lối ghi nào gửi kèm cột này (upsert của nhập lại tệp) cũng không đổi được nó — mọi
   lối ghi (sửa trên ô, trang chi tiết, nhập tệp hàng 11, tạo căn tay hàng 12, bộ mẫu) mang dấu mà không lối nào phải nhớ
   (bài học của Quỹ hàng, migration 050). Sửa trường khác, xác nhận với chủ nhà hay đổi trạng thái không đổi cột.

Về tay của một tin = `netToSeller(Giá chào, Điều kiện phí, mức đang áp lúc price_set_at)`. Hàm chọn mức là hàm thuần mới
`feeVersionAt(versions, at)` trong `fee-schedule.ts`, cạnh `netToSeller` — một luật, một chỗ. Màn và API dùng chung.

**Vì sao không chép mức vào từng giá** (lối của Quỹ hàng, bảng `listing_price_fee_basis` một dòng mỗi sự kiện giá):
Inventory chưa có bảng sự kiện giá (hàng 3c đang dựng lịch sử của căn); chép mức vào `listings` buộc `listings` đọc bảng
của `company-config` từ trigger — vượt cửa mô-đun (`architecture/modules.yaml`). Thời hạn + lúc đặt giữ hai mô-đun nói
chuyện qua cửa công khai: trang Bảng hàng (`src/app`) đọc `price_set_at` qua cửa `listings` và các mức qua cửa
`company-config`, rồi ghép. Mức cũ cũng hiện được cho Quản trị sàn như một danh sách, đúng câu giao «mức cũ được giữ lại
cùng khoảng thời gian nó áp dụng».

**Vì sao không giữ con số Về tay trên giá** (Hỏi-2): con số không nói được nó tính theo mức nào; mức thì vừa tính ra số
vừa giải thích được số. Đổi cách làm tròn sau này cũng không phải viết lại số đã lưu.

## Ghi mức

`saveFeeSchedule` (`src/modules/company-config/fee-store.ts:150`) đã chạy một giao dịch dưới khoá tư vấn của sàn. Cuối
giao dịch, nếu mức sau Lưu khác mức đang áp (so trọn danh sách khoản đã chuẩn hoá), ghi một dòng mức mới. Sàn chưa có
dòng mức nào (chưa từng Lưu sau hàng này) thì ghi trước dòng «từ trước» bằng mức đang áp TRƯỚC lần Lưu, rồi dòng mới.
Lưu sai (400) hay Lưu không đổi gì thì không ghi dòng. Hai lần Lưu cùng lúc nối tiếp nhau dưới khoá, không chồng.

Đổi tên khoản riêng cũng ghi một mức (tên hiện trong dòng «theo mức»), dù Về tay không đổi; chữ «mức cũ» trên căn chỉ hiện
khi tỉ lệ hay công tắc khác mức đang áp (máy đề nghị: đổi tên).

**Giờ và thứ tự.** `valid_from` và `price_set_at` cùng lấy `clock_timestamp()` của Postgres — không lấy đồng hồ của Node,
để hai cột so được với nhau. `valid_from` lấy SAU khi giữ khoá tư vấn của sàn, nên hai lần Lưu cùng lúc cho lúc bắt đầu tăng
theo thứ tự ghi. Giá ghi đúng trong lúc một lần Lưu chưa commit có thể rơi vào mức cũ trong khoảng vài mili giây — chấp
nhận, và ca đua ở E2 ghi lại đúng hành vi ấy.

## Chuyển đổi dữ liệu đang có (Hỏi-1)

Migration `db/migrations/023_lich_su_muc_thue_phi.sql` (số G cấp, G-2911-18); trigger `listings_price_set_at` với hàm `app.listings_price_set_at()`:

- MỌI sàn (kể cả sàn đang dùng mặc định): một dòng mức «từ trước» (`valid_from` rỗng) chép mức đang áp lúc chạy migration,
  dựng bằng hàm SQL đọc `company_fee_items` + mặc định. Nhờ vậy về sau đổi hằng mặc định trong mã không đổi Về tay của giá
  đã đặt ở sàn nào.
- Sàn tạo sau migration và chưa Lưu lần nào: không có dòng, lõi dựng mức mặc định. Luật cho người sau: đổi hằng của khoản
  theo luật trong mã thì migration đi kèm ghi mức «từ trước» cho mọi sàn chưa có dòng.
- Cột `updated_at` không bị chạm khi điền `price_set_at` (bảng không có trigger cập nhật `updated_at`; bài AC-7 so).
- `listings.price_set_at` của tin đang có = `updated_at`. Mọi tin đang có rơi vào mức «từ trước» (vì `valid_from` rỗng
  phủ mọi lúc trước mức kế), nên Về tay của mọi tin đang có không đổi một đồng qua migration — ca chứng so Về tay trước và
  sau trên bộ mẫu và trên bảng ca viết trước.
- Mặc định trong hàm SQL là bản sao có canh của `LAW_FEE_ITEMS` và `defaultFeeSchedule()`; bài «mặc định SQL bằng lõi» đỏ
  khi hai bên lệch.

## Áp ngược (máy đề nghị: không áp ngược)

Không. Đổi mức không đổi Về tay của giá đã đặt. Giá đặt lại (đổi Giá chào hay Điều kiện phí) sau lần đổi mức thì tính theo
mức mới. Lệnh «tính lại theo mức hiện hành» cho một tin hay cả sàn là việc sau (Later).

## Thấy trên căn (máy đề nghị: ngăn chi tiết)

Hồ sơ căn (ngăn chi tiết của Bảng hàng, `src/modules/listings/ui/listing-record-full.tsx`) thêm một dòng ở phần 3, ngay dưới phần tóm tắt (giá), không có nút — theo khuôn hồ sơ căn anh duyệt 29/11 (VP10 lát 2 `khung-luoi-va-ngan-chi-tiet-2`):

- Bao phí: «Về tay 2,88 tỷ · theo mức từ 14/11/2026: Thuế TNCN 2% · Phí môi giới 2%» — chỉ các khoản đang bật của mức ấy;
  mức «từ trước» ghi «theo mức từ trước».
- Không bao phí: «Về tay bằng Giá chào (Không bao phí)», không kê khoản.
- Thiếu giá hay thiếu điều kiện: không có dòng.
- Tỉ lệ hay công tắc của mức ấy khác mức đang áp: thêm chữ «mức cũ» ở cuối dòng (chỉ khác tên khoản thì không — máy đề nghị: đổi tên).

Bảng hàng không đổi dáng: cột Về tay tính theo mức của từng giá. Dấu «mức cũ» trên ô lưới là việc sau (Later).
Tệp hồ sơ căn đang được hàng 3h (PR #137) sửa: phần dựng chạm `src/modules/listings/**` chờ 3h vào main (G-2811-113).

## Lịch sử mức ở phần Thuế phí (máy đề nghị: khung các mức)

Dưới khung các khoản của phần Thuế phí (`src/modules/company-config/ui/fee-part.tsx`), một khung thứ hai «Các mức đã áp»
ghép từ cùng khối `FramedList`: mỗi mức một dòng, mới nhất trên đầu — «Từ 14/11/2026 · [Tên]» (mức đang áp ghi «Đang áp»),
dòng phụ kê các khoản đang bật và tỉ lệ. Chỉ đọc với mọi vai có `readFeeSchedule`. Sàn chưa đổi mức lần nào: khung ghi «Sàn
chưa đổi mức lần nào». Danh sách dài thì hiện 10 mức gần nhất và nút «Xem thêm».

## Quyền và cách ly

- `company_fee_schedule_versions`: `company_id`, luật theo dòng bật và ép buộc trong cùng migration (SP-1); vai ứng dụng
  chỉ `select, insert`; luật hạn chế đọc theo `readFeeSchedule`, ghi theo `setFeeSchedule` như `company_fee_items`.
  Ca mới trong `db/tests/cach-ly.sql`, tệp phá thử trong `db/tests/pha-thu/`, tên ca trong `db/scripts/cach-ly.sh`.
- Không thêm dòng bảng quyền: đọc mức theo `readFeeSchedule`, thấy Về tay trên căn theo `viewListings`.
- SP-4: mức, khoản, Về tay và dòng «theo mức» là nội bộ; trang khách không đọc cột `price_set_at` hay bảng mức.

## Mô hình nghiệp vụ

- Khái niệm mới `FeeScheduleVersion` («Mức thuế phí đã áp»), riêng của ta (RESO 2.1 không có): mức trọn của một sàn cùng
  lúc bắt đầu áp.
- Thuộc tính mới `Listing.priceSetAt` («Lúc đặt giá»), riêng của ta: RESO có `PriceChangeTimestamp` nhưng nghĩa hẹp hơn
  (chỉ đổi Giá chào); ta tính cả đổi Điều kiện phí, nên không mượn tên RESO.
- Luật `fee-net-to-seller` của `FeeItem.yaml` đổi: tính theo mức áp lúc đặt giá, không theo mức đang áp.
- Trang quyết định mới (số do giám sát cấp) và sửa đổi có ngày ở 0037 mục Consequences (dòng «chờ hàng 10»).

## Phối hợp với hàng khác

- 3c `lich-su-cua-can` (dãy P) ghi sự kiện «đổi giá» vào lịch sử của căn. Hai hàng không ghi cùng một luật: 19b chỉ đặt
  `price_set_at`; nếu 3c muốn ghi «theo mức nào» cho sự kiện đổi giá thì đọc qua `feeVersionAt` của `company-config`.
- 12 `them-can` (dãy K) tạo tin mới: trigger tự đặt `price_set_at`, hàng 12 không cần làm gì.
- 3h (PR #137) sửa `load-sql.ts`, `listing-record-full.tsx`: 19b gộp main sau khi 3h vào rồi mới viết mã ở các tệp ấy.
- Nợ của G (LUAT «Nợ giao HÀNG 19b»): PR của hàng này ghi một dòng đính chính vào sổ hồ sơ `bang-hang-du-lieu-that`:
  đích của Hỏi-5 (hàng 10) là hàng 19b `lich-su-muc-thue-phi`, không phải H13.

## Đặc tả UX

<!-- ux-spec:begin -->

### Thẻ việc

- Việc 1 — Quản trị sàn đổi mức và biết mức cũ còn đó: Tuỳ chỉnh của sàn › Thuế phí › sửa › Lưu › thấy mức mới «Đang áp»
  trên đầu «Các mức đã áp», mức cũ ngay dưới với khoảng ngày của nó.
- Việc 2 — Đầu chủ mở hồ sơ căn và biết Về tay tính theo mức nào: Bảng hàng › chọn căn › ngăn chi tiết › phần 3, dòng Về tay ngay dưới
  phần tóm tắt giá (không có nút).

### Khuôn IA đã chọn + căn cứ

Danh sách khung (họ `FramedList`, hàng 9c) cho «Các mức đã áp» — cùng họ với khung các khoản ngay trên, một màn một họ
khung (luật đồng nhất G-1411-87). Dòng phụ ở phần 3 của hồ sơ căn, ngay dưới phần tóm tắt giá, không có nút (khuôn hồ sơ căn chủ kho duyệt 29/11). Luồng hiển nhiên,
không tra mẫu thị trường; ứng viên ReUI bày ở Cổng Phạm vi (luật «Chọn từ ReUI trước, vẽ tay sau cùng»).

### Kiểm kê màn

| Màn                          | MỘT việc của màn                                                     | Vào từ / ra tới                                   |
| ---------------------------- | -------------------------------------------------------------------- | ------------------------------------------------- |
| CompanyLayer (company-layer) | Quản trị sàn đặt mức Thuế phí và xem các mức đã áp                   | từ cột thứ hai «Tuỳ chỉnh của sàn» / về Bảng hàng |
| Inventory (inventory)        | Đầu chủ xem hàng của sàn và Về tay của từng giá theo mức lúc đặt giá | từ cột thứ nhất / mở ngăn chi tiết của một căn    |

### Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                  | Màn           | Hiển thị gì                                                                          | Người làm gì tiếp                      |
| --------------------------- | ------------- | ------------------------------------------------------------------------------------ | -------------------------------------- |
| ST-company-layer-chua-doi   | company-layer | khung «Các mức đã áp» ghi «Sàn chưa đổi mức lần nào»                                 | đổi mức ở khung các khoản rồi Lưu      |
| ST-company-layer-mot-muc    | company-layer | một dòng «Từ trước» kèm «Đang áp»                                                    | đọc                                    |
| ST-company-layer-nhieu-muc  | company-layer | mới nhất trên đầu kèm «Đang áp», mỗi dòng khoảng ngày, người đổi, các khoản đang bật | đọc                                    |
| ST-company-layer-hon-10     | company-layer | 10 dòng và nút «Xem thêm n mức»                                                      | bấm «Xem thêm»                         |
| ST-company-layer-loi        | company-layer | trạng thái lỗi của khung chung, «Thử lại»                                            | bấm «Thử lại»                          |
| ST-inventory-ve-tay-dang-ap | inventory     | ngăn chi tiết: «Về tay … · theo mức từ <ngày>: các khoản đang bật»                   | đọc                                    |
| ST-inventory-ve-tay-muc-cu  | inventory     | như trên kèm chữ «mức cũ»                                                            | đặt lại Giá chào nếu muốn theo mức mới |
| ST-inventory-khong-bao-phi  | inventory     | «Về tay bằng giá chào (Không bao phí)»                                               | đọc                                    |
| ST-inventory-thieu-gia      | inventory     | không có dòng Về tay                                                                 | điền Giá chào hay Điều kiện phí        |

<!-- UX-STATE-TABLE>>> -->

### Khổ

360, 414, 1024, 1440; sáng và tối. Ở 360 dòng phụ «theo mức …» xuống dòng, không cắt chữ.

<!-- ux-spec:end -->
