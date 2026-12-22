# Review findings: do-dau-ra-trang-khach (vòng 1)

## Trong hợp đồng

- **The measure misses internal data that leaks as presence, or through the third and later choices of an enum** — `tests/support/customer-output.ts:103` · medium · AC: AC-4
  `twoValues` returns only the first two choices of an enum, and for numbers and strings two values that are both present and truthy (3/57, '3-CANH…'/'57-CANH…'). `leaks()` compares only those two builds and never compares absent with present. A leak that depends on whether a field is set, or on a later enum value, gives the same output twice and is reported as no leak. I ran `leaks()` over COPY_LAYERS on two broken copies built with this file's own `brokenDoors`. (a) customer-copy.ts appends `l.closePrice ? " da chot" : ""`: found = []. (b) customer-copy.ts appends `l.occupantType === "Vacant" ? " trong" : ""`: found = []. Both copies tell the customer an internal fact (the unit has a closing price, the unit is vacant) and the measure stays green. AC-2, AC-3 and the header comment ('an output that moves carries the field') promise that such a field is caught. ListingOccupantType and ListingWithdrawnReason each have three values, and the third is never tried. Fix: compare every enum choice, plus the absent value for optional fields. No leak of this kind exists in the product code today.
- **Hình dạng 5 (tuyên quét LỚP, thiếu ma trận): năm trường Listing.*Source được tính là «đã so» nhưng không căn gốc nào có giá trị riêng, nên lộ nguồn giá trị vẫn xanh** — `tests/support/customer-output.ts:137` · high · AC: AC-4
  bases() chỉ dựng hai căn (full, empty), và ở cả hai căn Listing đều không có giá trị riêng của livingArea, floor, bedroomsTotal, directionFaces, propertySubType. effectiveAttributes (src/modules/listings/unit-attributes.ts) chỉ đọc listing[SOURCE_OF[field]] khi giá trị riêng có mặt. Vì vậy, khi leaks() đổi Listing.livingAreaSource, floorSource, bedroomsTotalSource, directionFacesSource hoặc propertySubTypeSource, effective.<trường>.source luôn là «Catalog» hoặc null. Năm trường này vẫn nằm trong `compared` và được đếm vào tổng 52 + 24, nhưng nhánh đọc chúng không chạy.  Đã chạy thử trên bản chép ngoài kho: dùng brokenDoors cho publicUnit trả thêm `from.effective.livingArea.source`, và publicUnitText nối giá trị ấy vào chữ. leaks(DATA_LAYERS) và leaks(COPY_LAYERS) với bases mặc định đều trả found = []. Cũng bản phá ấy, thêm một căn gốc có listing.livingArea = 70 thì ra ngay «internal field reached the customer: data Listing.livingAreaSource» và dòng tương ứng ở lớp text.  Trục căn gốc thiếu ô «tin rao có giá trị riêng», nên lời hứa «đổi từng trường nội bộ, mỗi trường đều được đo» (AC-2, AC-3) không đúng với năm trường này. E4 cũng không có lần phá nào chạm tới chúng.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Lệnh của E3 lọc theo «bản chép» nên khớp cả nhóm chiều đỏ E4: mất hết ca của E3 thì lệnh vẫn xanh**
  Người dùng thấy gì: Người dùng hôm nay không bị gì. Nhưng nếu sau này phần đo bản chép gửi khách bị gỡ mất, bước nghiệm thu riêng của nó vẫn báo đạt.
  Căn cứ: Hiện không lộ dữ liệu và phần đo vẫn đang chạy; rủi ro chỉ xuất hiện khi có người gỡ phần đo ấy, và sửa thì rẻ.
  file: `_acceptance/do-dau-ra-trang-khach/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **`paths` của E4 thiếu inventory-view.ts dù bài E4 chép và sửa đúng tệp ấy**
  Người dùng thấy gì: Người dùng không thấy gì khác. Về sau, một thay đổi ở màn Bảng hàng có thể không khiến bằng chứng phép đo biết bắt lỗi được đánh dấu là đã cũ.
  Căn cứ: Không đụng dữ liệu hay hành vi sản phẩm, chỉ ảnh hưởng việc biết lúc nào cần đo lại, và sửa rẻ.
  file: `_acceptance/do-dau-ra-trang-khach/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **The E3 name filter also matches the E4 group, so E3 stays green when its own measure is missing**
  Người dùng thấy gì: Người dùng hôm nay không bị gì. Nhưng nếu phần đo bản chép gửi khách bị gỡ hay đổi tên, bước nghiệm thu của nó vẫn báo đạt dù không đo gì.
  Căn cứ: Hiện không lộ dữ liệu và phần đo vẫn đang chạy; rủi ro chỉ đến khi phần đo bị gỡ, và sửa thì rẻ.
  file: `_acceptance/do-dau-ra-trang-khach/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **E4 `paths` omits inventory-view.ts, which the E4 measure copies and edits**
  Người dùng thấy gì: Người dùng không thấy gì khác. Về sau, thay đổi ở màn Bảng hàng hay phần thuộc tính căn có thể không khiến bằng chứng cũ được đo lại.
  Căn cứ: Không đụng dữ liệu hay hành vi sản phẩm, chỉ ảnh hưởng việc biết lúc nào cần đo lại, và sửa rẻ.
  file: `_acceptance/do-dau-ra-trang-khach/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên năm trường, chỉ có một điểm-case): bài «takes the five from there» chỉ khẳng định diện tích**
  Người dùng thấy gì: Nếu sau này bản chép gửi khách bị mất tầng, số phòng ngủ hay hướng lấy từ danh mục, phép đo này không báo.
  Căn cứ: Không lộ dữ liệu nội bộ và hôm nay chữ khách đọc không đổi; đây là việc canh mất thông tin, nằm ngoài lời hứa của hàng này, bổ sung sau cũng rẻ.
  file: `tests/do-dau-ra-trang-khach.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): «two floors of one band on Unit give one copy» xanh cả khi tầng không hề tới bản chép**
  Người dùng thấy gì: Nếu sau này bản chép gửi khách không còn ghi nấc tầng, phép đo về tầng vẫn báo đạt và không ai được nhắc.
  Căn cứ: Số tầng cụ thể không bị lộ và hôm nay chưa mất thông tin nào; chỉ là phép đo yếu ở chỗ canh mất chữ, bổ sung sau rẻ.
  file: `tests/do-dau-ra-trang-khach.test.ts`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 4/8 lỗi rơi vào file không bộ đo nào phủ (_acceptance/do-dau-ra-trang-khach/rang/chay.sh, _acceptance/do-dau-ra-trang-khach/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
