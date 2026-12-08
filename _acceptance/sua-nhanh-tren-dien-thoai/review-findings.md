# Review findings: sua-nhanh-tren-dien-thoai (round 2)

## Trong hợp đồng

- **A conflict save from the price or status sheet loses its error sentence and the typed value, because the sheet's key changes and it remounts** — `src/modules/listings/ui/record-parts/quick-edit.tsx:262` · medium · AC: AC-6
  When the door answers `conflict` with `current` (someone changed the listing elsewhere), the shared `write` in use-listing-cell-edit.tsx (around lines 301-328) runs `saved.set(id, current)`. Then quick-edit's `write` runs `api.changed()` (line ~114), which bumps `detailsTick`. On the next render, `useListingPrice` and `useListingStatus` in listing-details-edit.tsx read `api.saved(id)`, so `picked.listPrice` and `picked.standardStatus` now hold the server's current values. PriceSheet is keyed `${listing.id}:${price}` (line 262) and StatusSheet is keyed `${listing.id}:${status}` (line 273). If the other edit changed the price or the status, the key changes and the sheet remounts with fresh state. The `setError(await onSave(value))` in PriceSheet.send, or `setError(await onPick(to))` in StatusSheet.choose, then lands on the unmounted instance. As a result, the conflict sentence («Chưa lưu … căn vừa đổi từ chỗ khác …») is never shown, the person's typed price is replaced by the server's price, and no toast is shown either: the sheetClosed=false path keeps failures in place only. The person is left with an unexplained reset. The AC-6 unit tests miss this because `fakeApi` never updates `saved` on conflict. Fix: keep the sheet's key stable while it is open (key on listing.id only, or snapshot the values when it opens), or show a conflict through the toast.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Quick-edit buttons that lead to a write skip PermittedAction, so the role × screen × button walk never records them**
  Người dùng thấy gì: Đúng vai thì thấy nút, sai vai thì không, người dùng không thấy khác biệt. Chỉ có bảng kiểm tra vai × màn × nút tự động không ghi nhận hai nút này.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ làm bảng kiểm tra nội bộ thiếu hai dòng, sửa sau không đắt.
  file: `src/modules/listings/ui/record-parts/quick-edit.tsx`
  severity: medium
  Đề xuất: known-limits

- **Second copy of row 4's ListingEdit → standardStatus change mapping**
  Người dùng thấy gì: Hôm nay đổi trạng thái trên điện thoại vẫn lưu đúng. Nếu sau này hộp hỏi thêm có thêm trường, đường điện thoại có thể bỏ sót trường đó.
  Căn cứ: Chưa gây lỗi nào cho người dùng, rủi ro chỉ xuất hiện khi có thay đổi sau này và lúc đó sẽ bị bài đo bắt; sửa sau không đắt.
  file: `src/modules/listings/ui/record-parts/quick-edit.tsx`
  severity: low
  Đề xuất: known-limits

- **The price sheet sends again on Enter while a save is in flight; the status sheet has no in-flight guard**
  Người dùng thấy gì: Nếu bấm Enter liên tiếp hoặc chạm hai nấc trạng thái nhanh khi đang lưu, có thể hiện báo lỗi căn vừa đổi không đúng hoặc thông báo đổi thừa.
  Căn cứ: Chỉ xảy ra khi thao tác dồn dập lúc mạng chậm, dữ liệu không bị hỏng và người dùng xem lại hồ sơ là thấy giá trị thật.
  file: `src/modules/listings/ui/record-parts/quick-edit.tsx`
  severity: low
  Đề xuất: known-limits

- **writeSafely swallows any thrown error as 'fault' without logging it or classifying it**
  Người dùng thấy gì: Nếu cửa lưu có lúc báo lỗi bất thường, người dùng luôn thấy câu lỗi máy chủ dù thật ra là mất mạng hay hết phiên. Hiện cửa lưu không gây tình huống này.
  Căn cứ: Hôm nay chưa xảy ra và người dùng chỉ thấy câu lỗi chung, thử lại được; chi phí xử lý trước cho trường hợp chưa có là không đáng.
  file: `src/modules/listings/ui/record-parts/quick-edit.tsx`
  severity: low
  Đề xuất: wont-fix

- **Shape 3 (string presence instead of a relation): AC-1 checks the price box against itself, not against the stored price**
  Người dùng thấy gì: Bài kiểm tra không chứng minh được ô giá mở ra đúng giá đang lưu, nên nếu sau này ô giá mở sai giá thì bài vẫn xanh.
  Căn cứ: Sản phẩm hiện chạy đúng, rủi ro là một lỗi tương lai lọt qua bài đo; người dùng chưa gặp gì và bài đo siết lại sau không đắt.
  file: `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`
  severity: high
  Đề xuất: known-limits

- **Shape 3: the read-back line and the lock sentences are checked with hand-written substrings, not the repo's copy functions**
  Người dùng thấy gì: Bài kiểm tra chỉ đối chiếu một phần câu chữ, nên câu «Hiểu là» hay câu khoá nấc cuối có thể sai một nửa mà bài vẫn xanh.
  Căn cứ: Chữ hiển thị hôm nay không sai, chỉ là lưới bắt lỗi thưa; sửa bài đo sau rẻ và không ảnh hưởng người dùng.
  file: `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion on its own): the E5 run has no positive control for 'no price input' or 'no write'**
  Người dùng thấy gì: Bài kiểm tra căn Đã bán khoá giá có thể xanh nhầm nếu tên ô nhập đổi, nên khó chắc rằng ngăn thật sự không có ô giá.
  Căn cứ: Không có bằng chứng người dùng đang gặp lỗi; đây là độ tin cậy của bài đo, sửa sau không đắt.
  file: `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims a full matrix, has only point cases): E8 promises 2 widths × 2 fields = 4 cases counted, but the spec only tests price**
  Người dùng thấy gì: Việc thẻ danh sách đổi theo khi đổi trạng thái và khi hoàn tác chưa được bài kiểm tra tự động phủ hết, chỉ phủ phần giá.
  Căn cứ: Chưa thấy lỗi thật, nhưng một lỗi ở trạng thái có thể lọt qua mà không ai biết; bổ sung bài sau không đắt.
  file: `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5: E1, E3 and E9 promise counters ('measured <n> of 10/24/5 cases') that no test contains**
  Người dùng thấy gì: Các bài đo không đếm số ca đã chạy, nên nếu ai đó bớt ca đi thì bài vẫn xanh mà không báo thiếu.
  Căn cứ: Không ảnh hưởng người dùng hiện tại; chỉ là rủi ro bài đo bị teo dần về sau, sửa sau không đắt.
  file: `tests/sua-nhanh-tren-dien-thoai.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 3: AC-4 checks the handler's write with contains-string over every SQL parameter, not the value-to-column relation, and never reads the record back**
  Người dùng thấy gì: Bài kiểm tra chưa chứng minh giá chốt và ngày bán vào đúng cột; nếu ghi nhầm cột thì bài vẫn xanh và hồ sơ có thể đọc sai.
  Căn cứ: Chưa có dấu hiệu ghi sai, nhưng nếu xảy ra thì dữ liệu căn bị sai nên đáng siết bài đo; sửa bài đo không đắt.
  file: `tests/sua-nhanh-tren-dien-thoai.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 5: the E6 own-sentence scan only covers quoted literals, and its break test has one point case per kind**
  Người dùng thấy gì: Bài quét câu chữ riêng chỉ bắt chữ nằm trong dấu nháy, nên chữ viết thẳng giữa thẻ giao diện có thể lọt qua.
  Căn cứ: Chưa có câu riêng nào lọt vào và người dùng không bị ảnh hưởng; lỗ hổng nhỏ của bài quét, chi phí hoàn thiện cao hơn lợi ích.
  file: `tests/sua-nhanh-tren-dien-thoai.test.tsx`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
