# Review findings: bo-truong-theo-loai-hinh (round 2)

## Trong hợp đồng

- **Picking «Theo danh mục» for the subtype in the edit state shows one kind's inputs but saves by another kind, so edits are dropped without a message** — `src/modules/listings/ui/listing-record-full.tsx:458` · medium · AC: AC-4
  In useRecordEdit (listing-record-edit.tsx:233-236), `kind` comes from `chosenSubType ?? target.catalog.propertySubType`. That kind drives ORDER (validation and dirty) and `keepOnSave(..., kind)` in changeOf. The edit hook returns `subType: chosenSubType`, which is undefined when the draft subtype is ATTRIBUTE_NONE. In that case listing-record-full.tsx sets `shownUnit = unit`, and `unit.propertySubType` is the effective value `attrs.propertySubType.value`, meaning the listing's OWN subtype, not the catalog's. So when a listing has its own subtype (e.g. Condominium) over a catalog or pending unit with a different or empty subtype, and the person switches the subtype to «Theo danh mục»: unitFieldRows and completeness draw and count the old own kind (the floor and bedrooms inputs are still visible), but the save keeps only the fields of the catalog kind. With a catalog subtype of null, keepOnSave uses the shared set, so a floor or bedrooms change the person just typed in a visible input is silently left out of the change. An invalid value there is also never flagged, because `problems` is only checked for keys in ORDER. Fix: when the edit state is open and the draft follows the catalog, set shownUnit.propertySubType to target.catalog.propertySubType, i.e. return the effective kind's subtype from the hook rather than undefined.
- **Hình dạng 4 (âm tính một mình): E4 đếm 0 lần ghi trước «Lưu căn» nhưng không kiểm rằng bộ đếm bắt được lần ghi thật** — `tests/e2e-db/bo-truong-theo-loai-hinh.spec.ts:638` · medium · AC: AC-4
  `expect(writes.length, "writes before «save»").toBe(0)` là vế duy nhất đo lời hứa «đổi bộ trường trước mọi lời gọi ghi» của E4. `watchWrites` (dòng 434-441) chỉ giữ POST/PATCH có pathname bắt đầu bằng `/api/v1/`. Sau `saveButton(page).click()` (dòng 639) không có assert nào kiểu `writes.length >= 1` để chứng minh bộ lọc thật sự thấy lần lưu của bản nháp. Nếu lần ghi đi đường khác (server action, đường dẫn khác, hoặc trình nghe không gắn kịp) thì bộ đếm luôn bằng 0 và vế âm này xanh mà không đo được gì. Cần thêm một vế dương làm đối chứng ngay sau khi lưu.
- **Hình dạng 4 (âm tính một mình): E3 «sends no type» xanh cả khi bản nháp không hợp lệ** — `tests/bo-truong-theo-loai-hinh-man.test.tsx:771` · medium · AC: AC-3
  `expect(storedTypeWrong(sent.ok ? sent.values : {})).toBeNull()`: nếu `draftUnitValues(readDraft())` trả `{ ok: false }` thì bài đưa `{}` vào hàm kiểm, và `{}` không có `propertySubType` nên luôn ra null, tức là xanh. Bài không assert `sent.ok === true`, cũng không assert những giá trị khác mà bản nháp phải gửi. Vế break ở dòng 772 chỉ chạy hàm kiểm trên một object tự dựng, không phải đối chứng dương trên bản nháp thật. Vì vậy lời hứa «loại máy điền, không chạm thì không lưu thành Typed» không được ghim: một bản nháp hỏng ở chỗ khác vẫn cho kết quả xanh.
- **Hình dạng 4 (âm tính một mình): E2 với căn hộ chỉ kiểm «không có trường thấp tầng», không kiểm trường căn hộ có mặt** — `tests/e2e-db/bo-truong-theo-loai-hinh.spec.ts:504` · medium · AC: AC-2
  Với `kind === "condominium"`, cả ba chỗ đo là bản nháp (dòng 493), hồ sơ đọc (dòng 504) và trạng thái sửa (dòng 514) đều chỉ gọi `kindFieldsWrong`. Hàm này chỉ trả lỗi khi `keys` chứa một khoá trong `LOW_RISE_ONLY`. `answers` của căn hộ là null nên `valuesWrong` không chạy, và không có vế nào đòi `Unit.floor` hay bất kỳ trường căn hộ nào có mặt. Nếu phần căn không vẽ data-field nào (`keysIn` trả `[]`, ví dụ vì đổi tên thuộc tính hoặc vì phần căn trống) thì cả ba assert vẫn xanh. Phía nhà phố và biệt thự thì có `valuesWrong` làm vế dương, còn phía căn hộ thiếu đối chứng dương.
- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E1 hứa «ba chỗ bằng nhau» và «bộ giả thì cả ba chỗ đổi theo», bài chỉ đo hai chỗ và không có bộ giả** — `tests/bo-truong-theo-loai-hinh-man.test.tsx:656` · medium · AC: AC-1
  evals.yaml E1 hứa danh sách data-field theo thứ tự của ba chỗ (bản nháp «Thêm căn», hồ sơ đọc, hồ sơ sửa) bằng nhau và bằng thứ tự mô hình, với cả năm loại. Eval cũng hứa rằng khi thay khai báo bằng một bộ giả (hoán hai trường, bớt một trường) thì cả ba chỗ đổi theo. Trong bài: `E1 · one field set (record)` (dòng 308) mở hồ sơ với `DetailsEditProvider api={null}`, không bao giờ vào trạng thái sửa. `E1 · one field set (draft)` (dòng 656-663) chỉ so bản nháp với hồ sơ đọc. Không ca E1 nào đo trạng thái sửa (`record-edit-unit`). Cũng không có ca nào thay `UNIT_FIELD_SETS` bằng bộ giả (không có vi.mock hay doMock của generated/display). Ma trận viết trước lẽ ra là 3 chỗ × 5 loại cộng 2 bộ giả × 3 chỗ, nhưng bài chỉ có 2 × 5 điểm-case. Số ghim `pinned 18` trong rang/chay.sh vẫn khớp, nên lệnh xanh dù hai vế của lời hứa không được đo.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Subtype guess reads every catalog unit of a project on each inventory load and each search**
  Người dùng thấy gì: Bảng hàng và ô tìm căn có thể chậm dần khi danh mục dự án lớn lên, nhưng kết quả hiện ra vẫn đúng.
  Căn cứ: Chỉ ảnh hưởng tốc độ khi danh mục rất lớn, không mất hay sai dữ liệu, tải lại là xem được, và sửa sau không đắt.
  file: `src/modules/catalog/read-units.ts`
  severity: medium
  Đề xuất: known-limits

- **Building-name folding duplicates foldWords from the same module**
  Người dùng thấy gì: Hai chỗ trong sản phẩm có thể so khớp tên toà hơi khác nhau ở vài ký tự đặc biệt, hiếm khi người dùng thấy.
  Căn cứ: Hậu quả nhẹ và hiếm, không mất dữ liệu; gộp lại về sau là việc rẻ khi có dịp chạm vùng này.
  file: `src/modules/listings/field-set.ts`
  severity: low
  Đề xuất: known-limits

- **Draft save does nothing and shows nothing when a unit value passes its reader but fails attributeFits**
  Người dùng thấy gì: Nếu gõ một số lớn phi thực tế vào ô phòng ngủ hay diện tích, nút lưu không làm gì và không báo vì sao.
  Căn cứ: Chỉ gặp khi nhập số vô lý, không mất dữ liệu đã lưu, người dùng sửa lại số là lưu được; sửa không đắt nhưng hiếm gặp.
  file: `src/modules/listings/ui/draft-unit-values.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
