# Review findings: giu-chu-khi-ho-so-dung-lai (round 1)

## Trong hợp đồng

- **Hình dạng 5: E4 tuyên quét Bảng hàng, Danh bạ và Đã gửi cho AC-9 nhưng chỉ có ca ở Bảng hàng** — `_acceptance/giu-chu-khi-ho-so-dung-lai/evals.yaml:35` · medium · AC: AC-9
  AC-9 (contract.md:52) là ma trận 3 màn (Bảng hàng, Danh bạ, Đã gửi) × 3 nguyên nhân (tự gỡ từ «…», liên kết tới thứ không còn, lần đọc lại hỏng) = 9 ô. `expected` của E4 ghi «Tự gỡ, liên kết cũ, đọc hỏng, Danh bạ và Đã gửi: như trước». Lệnh `chay.sh gone` chỉ chạy `tests/giu-chu-dang-go/page.test.tsx -t '^gone '`. Tệp ấy chỉ import và vẽ trang `src/app/(app)/inventory/page`; ba ca AC-9 ở dòng 659, 667, 678 đều là Bảng hàng. Không ca nào trong nhóm này mở Danh bạ hay Đã gửi, dù `contacts-grid.tsx` và `sent-units.tsx` cùng dùng `DataRegion`, nơi diff đổi cách đóng hồ sơ khi dòng rời dữ liệu (`last`/`shown`/`gone`). Bài mới có chạm hai màn này (`bang-tren-dien-thoai.spec.ts`, ở E5) chỉ đo bề rộng bảng, không đo ba nguyên nhân trên. E4 vì vậy xanh với 3/9 ô được đo mà lời tuyên là cả lớp.
- **Hình dạng 5: trục khổ 1440 và 1024 viết trước cho AC-5, AC-6 nhưng chỉ đo ở 1440** — `tests/e2e-db/giu-chu-dang-go.spec.ts:235` · medium · AC: AC-5
  Mục Coverage của hợp đồng (contract.md:66) ghi «Khổ: 1440 và 1024 cho AC-1, AC-5, AC-6». Trong spec chỉ nhóm status lặp `for (const width of [1440, 1024])` (dòng 135). Ca «link · a unit opened by its link…» (dòng 235, AC-5) và ca «people · … · a unit somebody else removed» (dòng 359, AC-6) gọi `scene(browser, info, tag)` không truyền size, nên lấy khổ của project. `chay.sh` chạy `--project=1440`, và dòng 31 bỏ qua mọi viewport khác 1440. Bài jsdom `page.test.tsx` cũng đặt `width = 1440` cho nhóm link và gone; chỉ hai ca ngăn trượt chuyển sang 390. Ở 1024 không có assert nào cho AC-5 và AC-6, nên hỏng riêng ở khổ này vẫn xanh.
- **Hình dạng 4: ca mất quyền (AC-7) chỉ khẳng định những thứ vắng mặt, không đòi màn «không có quyền» hiện ra** — `tests/e2e-db/giu-chu-dang-go.spec.ts:398` · medium · AC: AC-7
  AC-7 hứa «cả trang nhường chỗ cho màn không có quyền». Sau `readByItself(page)`, ca «people · … · the person may see nothing any more» chỉ có bốn assert âm (dòng 398-405): record-panel `toHaveCount(0)`, body `not.toContainText(unit.code)`, body `not.toContainText(unit.price)`, textarea `toHaveCount(0)`. Không assert nào đòi màn thay thế (ví dụ PageState forbidden hoặc hết phiên). Trang trắng, trang lỗi máy chủ hay khung chờ kẹt đều làm cả bốn câu xanh. Đối chứng trong `calling()` chỉ chứng minh mã và giá có trên màn TRƯỚC khi đọc lại, không chứng minh kết cục sau đó đúng. Ca đổi sàn ở cùng tệp (dòng 454-457) có đối chứng dương sau khi đọc lại («control: the list of the company now chosen»); ca này thì không. Lỗi có ở cả hai vòng lặp inventory và today.
- **Hình dạng 4: ca «người khác cùng sàn, căn còn» chỉ có ba assert âm, không đòi hồ sơ mở lại** — `tests/giu-chu-dang-go/page.test.tsx:638` · medium · AC: AC-8
  AC-8 hứa «cùng sàn mà căn còn thì hồ sơ đọc theo quyền của người mới», và `expected` của E4 ghi «người khác cùng sàn mà căn còn: hồ sơ mở lại, không chữ của người trước». Sau khi đổi `site.who` và `readAgain`, ca này chỉ kiểm ba điều vắng mặt: `queryByDisplayValue(/7,77/)` là null, `gone()` là null, ô sửa là null. Không có `expect(P.recordShown()).toBe(P.HERE)` hay đối chứng dương nào. Nếu hồ sơ bị đóng hẳn hoặc trang không vẽ gì, cả ba câu vẫn xanh trong khi nửa dương của lời hứa đã hỏng. Ca «a reading that failed takes no unit away» trong cùng tệp có assert `recordShown()` bằng `P.HERE`; ca này thiếu.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **filtersWithStatus thành mã chết: chỉ còn bài kiểm gọi, còn luật thật được viết lại ở inventory-grid**
    Người dùng thấy gì: Người dùng chưa gặp gì khác. Rủi ro là về sau việc chọn trạng thái có thể hỏng mà bài kiểm cũ vẫn báo xanh.
    Căn cứ: Không mất hay lộ dữ liệu, người dùng không thấy khác biệt, và dọn sau này rẻ.
    file: `src/modules/listings/ui/status-strip.tsx`
    severity: low
    Đề xuất: known-limits

- **Chú thích còn nói chọn trạng thái dựng lại vùng lưới, ngược với hành vi mới**
    Người dùng thấy gì: Người dùng không gặp gì. Ghi chú cũ cho người sửa sau có thể khiến họ đưa lại đúng lỗi mất chữ mà đợt này vừa sửa.
    Căn cứ: Không ảnh hưởng người dùng hay dữ liệu hôm nay, và sửa lời ghi chú lúc nào cũng rẻ.
    file: `src/modules/listings/ui/inventory-grid.tsx`
    severity: low
    Đề xuất: known-limits

- **Reopening a record puts focus on its foot button instead of its name, because `inFoot` is never cleared when the record closes**
    Người dùng thấy gì: Mở lại một căn vừa xem, sau khi đã bấm nút gọi ở chân hồ sơ, thì bàn phím nằm ở nút gọi thay vì tên căn. Người dùng trình đọc màn hình không nghe tên căn, và bấm Enter có thể bắt đầu cuộc gọi.
    Căn cứ: Không mất hay lộ dữ liệu và chỉ xảy ra theo một chuỗi thao tác hẹp, nhưng người dùng bàn phím có thể bấm nhầm nút gọi.
    file: `src/components/candidate/record-panel.tsx`
    severity: medium
    Đề xuất: known-limits

- **While the record's new leave question stands over the call sheet, the sheet's shortcut keys still change the call result behind it**
    Người dùng thấy gì: Khi màn đang hỏi có bỏ chữ vừa gõ không, bấm nhầm phím tắt trên bàn phím rời vẫn đổi kết quả cuộc gọi phía sau. Chọn ở lại thì có thể thấy kết quả khác và ô giá đã gõ không còn trên màn.
    Căn cứ: Chỉ xảy ra khi màn hẹp có bàn phím rời và bấm đúng phím trong lúc câu hỏi đang hiện; chưa lưu gì sai, người dùng chọn lại được.
    file: `src/modules/listings/ui/record-parts/call-result.tsx`
    severity: low
    Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
