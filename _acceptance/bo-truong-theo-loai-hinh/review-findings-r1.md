# Review findings: bo-truong-theo-loai-hinh (round 1)

## Trong hợp đồng

- **Subtype guess for a matched pending unit ignores its catalog match; add door and draft disagree with the record about the kind** — `src/modules/listings/subtype-guess-read.ts:33` · medium · AC: AC-3
  guessPendingSubType and guessPendingSubTypes (used by addListing and by the unit search's pending items) read only subdivision_key and building_text and always run guessAround. They never look at company_pending_units.unit_key. The search still returns matched pending units as `kind: "pending"` (it filters only on retired_at), and readInventory gives a matched pending unit the matched catalog unit's propertySubType (m.propertySubType). Rule unit-subtype-guess says the unit's own catalog value comes first. Example: a pending unit matched to a Condominium in a project with mixed subtypes. The draft shows kind null (no guess), and the add door's typedAttributesFor uses catalogSubType = null, so floor and bedroomsTotal typed in the draft are dropped without a word (keepOnSave keeps only the shared fields). The saved listing's record then shows the Apartment kind and counts floor and bedrooms as missing.
- **Pressing a missing kind field that cannot be edited (Số tầng, Diện tích đất) in «Còn thiếu» opens edit mode with focus going nowhere** — `src/modules/listings/ui/listing-record-full.tsx:459` · low · AC: AC-7
  jump(part) now receives the counted unit fields too (stories, lotSizeArea). For a person who may edit, it calls `edit.start(part as EditKey)`. begin() opens the edit state and sets focusNext to 'stories' or 'lotSizeArea', but these are not UnitAttributeFields: no input `record-edit-stories` or `record-edit-lotSizeArea` exists, so the focus effect finds nothing. Because begin returned true, the scroll-to-line fallback (`[data-field="Unit.${part}"] dt`) is skipped. The press turns the whole record into edit mode for a field that cannot be edited there, and focus is lost. Once already in edit mode the same press does nothing. The cast to EditKey hides the type mismatch.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The rule that a save keeps only the chosen kind's fields (Hỏi-2) is checked server-side on add but only in the browser on edit**
  Người dùng thấy gì: Lưu từ màn hình hồ sơ thì bỏ đúng các trường không thuộc loại hình, nhưng ai gửi thẳng yêu cầu ghi qua đường khác hoặc sửa trên ô của bảng vẫn có thể ghi một trường không hợp loại hình (ví dụ Tầng cho một căn Đất).
  Căn cứ: Chỉ xảy ra khi ghi qua đường không phải màn hình hồ sơ, không mất dữ liệu có sẵn, và giá trị thừa chỉ bị ẩn, không hiện sai cho khách.
  file: `src/modules/listings/ui/listing-record-edit.tsx`
  severity: medium
  Đề xuất: known-limits

- **A server 'unit-attribute' refusal is shown under the unit code field**
  Người dùng thấy gì: Khi hệ thống từ chối một giá trị của căn (diện tích, tầng, hướng...) lúc thêm căn, thông báo lỗi hiện dưới ô mã căn, nên người dùng khó biết mình sai ở đâu.
  Căn cứ: Chỉ là thông báo đặt nhầm chỗ ở tình huống hiếm; người dùng vẫn nhập lại được và không mất dữ liệu.
  file: `src/modules/listings/ui/record-parts/draft-submit.ts`
  severity: low
  Đề xuất: known-limits

- **draftUnitValues returns ok:false with no errors, so the save does nothing and shows nothing**
  Người dùng thấy gì: Trong vài trường hợp giá trị nhập bị từ chối, nút Lưu căn không làm gì và không báo lý do, người dùng không hiểu vì sao căn không được thêm.
  Căn cứ: Chỉ gặp khi nhập giá trị bất thường; không mất dữ liệu, người dùng sửa lại ô thì lưu được, nhưng phải tự đoán ô nào sai.
  file: `src/modules/listings/ui/draft-unit-values.ts`
  severity: low
  Đề xuất: known-limits

- **label({alt:true}) uses alt[0], which labels.yaml defines as a searchable alternative, as a display label**
  Người dùng thấy gì: Chữ «Dãy» của căn thấp tầng lấy từ danh sách tên gọi khác dùng để tìm kiếm, nên nếu ai đó đổi thứ tự danh sách ấy thì nhãn trên màn hình có thể đổi theo mà không ai để ý.
  Căn cứ: Hôm nay nhãn đúng; rủi ro chỉ có khi sau này sửa danh sách tên gọi, và sửa lại nhãn thì rẻ.
  file: `src/modules/company-config/index.ts`
  severity: low
  Đề xuất: known-limits

- **New-unit draft save does nothing and shows nothing when the add door's rule refuses a value the reader accepted**
  Người dùng thấy gì: Gõ số phòng ngủ quá lớn (ví dụ 3 tỷ) làm nút Lưu căn không phản ứng và không có lời giải thích dưới ô nhập.
  Căn cứ: Chỉ xảy ra với số phi thực tế, không mất dữ liệu; người dùng sửa số là lưu được.
  file: `src/modules/listings/ui/draft-unit-values.ts`
  severity: medium
  Đề xuất: known-limits

- **A pending unit matched to the catalog loses the kind fields its completeness now counts**
  Người dùng thấy gì: Với căn chờ đã khớp danh mục, nhà phố hay đất có thể hiện «Chưa có» cho Số tầng hoặc Diện tích đất dù danh mục đã có, và mức đủ thông tin đếm thiếu hai phần ấy.
  Căn cứ: Hồ sơ hiện thiếu thông tin so với danh mục và mức đủ thấp hơn thực tế, nhưng không sai dữ liệu đã lưu; chỉ ảnh hưởng căn chờ đã khớp loại thấp tầng hoặc đất.
  file: `src/modules/listings/inventory-read.ts`
  severity: medium
  Đề xuất: known-limits

- **E12 old-test check skips renamed test files**
  Người dùng thấy gì: Phép kiểm các bài cũ có thể bỏ sót một bài cũ bị đổi tên rồi bị xoá bớt dòng, nên một thay đổi xấu hiếm gặp có thể lọt qua mà không bị báo.
  Căn cứ: Người dùng không thấy gì; chỉ lọt khi có người đổi tên tệp kiểm thử cũ và xoá dòng cùng lúc, rất hiếm và đã có bước xem xét khác.
  file: `_acceptance/bo-truong-theo-loai-hinh/rang/doi-bai-cu.mjs`
  severity: low
  Đề xuất: wont-fix

- **Hinh dang 2 (fixture viet tay dung khuon ben doc): E1 kiem 'propertyType theo Loai hinh' bang chinh gia tri bai tu dat**
  Người dùng thấy gì: Bài kiểm tra việc giá trị loại bất động sản khớp với Loại hình chưa đọc từ hồ sơ thật nên có thể xanh dù sản phẩm sai ở điểm này.
  Căn cứ: Người dùng không thấy ngay; rủi ro là một lỗi sau này lọt qua mà không bị bắt, và bổ sung bài kiểm tra thì rẻ.
  file: `tests/bo-truong-theo-loai-hinh-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hinh dang 5 (tuyen quet lop nhung chi co diem-case): E1 hua ba cho va bo khai bao gia, bai chi phu hai cho**
  Người dùng thấy gì: Bài kiểm tra chưa so thứ tự trường ở màn sửa hồ sơ và chưa thử đổi bộ trường, nên nếu màn sửa lệch thứ tự hay không đổi theo khai báo thì không bị bắt.
  Căn cứ: Người dùng chưa gặp lỗi nào; chỉ là lưới kiểm tra còn lỗ cho thay đổi tương lai.
  file: `tests/bo-truong-theo-loai-hinh-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hinh dang 4 (am-tinh-mot-minh): E3 'luu can cho khong gui loai hinh' xanh ca khi draftUnitValues hong**
  Người dùng thấy gì: Bài kiểm tra việc lưu căn không gửi loại hình có thể xanh dù bước chuẩn bị giá trị bị hỏng, nên một lỗi thật có thể không bị phát hiện.
  Căn cứ: Không ảnh hưởng người dùng hôm nay; chỉ làm yếu lưới kiểm tra, sửa rẻ khi có dịp.
  file: `tests/bo-truong-theo-loai-hinh-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hinh dang 4 (am-tinh-mot-minh): E7 'gia tri rieng giu nguyen' khong kiem loai hinh da thuc su doi**
  Người dùng thấy gì: Bài kiểm tra giữ giá trị riêng khi đổi loại hình không xác nhận loại hình thực sự đã đổi, nên có thể xanh dù việc đổi bị bỏ qua.
  Căn cứ: Người dùng chưa gặp lỗi; chỉ là bài kiểm tra chưa chặt, bổ sung một dòng xác nhận là đủ.
  file: `tests/db/bo-truong-theo-loai-hinh.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hinh dang 4 (am-tinh-mot-minh): E8 'ton kho doc loai hinh null' xanh ca khi khong tim thay can**
  Người dùng thấy gì: Bài kiểm tra căn chưa rõ loại hình trong tồn kho có thể xanh ngay cả khi căn không có trong danh sách.
  Căn cứ: Không ảnh hưởng người dùng; chỉ làm yếu lưới kiểm tra, sửa rất rẻ.
  file: `tests/db/bo-truong-theo-loai-hinh.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hinh dang 4 (am-tinh-mot-minh): E2 voi can ho chi assert vang truong thap tang, khong doi chung truong cua can ho**
  Người dùng thấy gì: Bài kiểm tra căn hộ chỉ xác nhận không có trường thấp tầng, chưa xác nhận các trường của căn hộ có hiện, nên một màn trống vẫn có thể xanh.
  Căn cứ: Người dùng chưa gặp lỗi; chỉ là phép đo còn lỏng cho căn hộ, bổ sung rẻ.
  file: `tests/e2e-db/bo-truong-theo-loai-hinh.spec.ts`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/15 lỗi rơi vào file không bộ đo nào phủ (src/modules/company-config/index.ts, _acceptance/bo-truong-theo-loai-hinh/rang/doi-bai-cu.mjs) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
