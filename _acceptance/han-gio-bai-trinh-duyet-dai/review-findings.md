# Review findings: han-gio-bai-trinh-duyet-dai (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hạn chung 90 s trên CI đảo ngược các bài đã được nới riêng lên 60 s**
  Người dùng thấy gì: Trên máy GitHub, vài bài kiểm vốn được cho thêm giờ nay lại có ít giờ hơn bài thường, nên có thể vẫn đỏ chỉ vì máy chậm.
  Căn cứ: Người dùng sản phẩm không bị ảnh hưởng và không mất dữ liệu; hợp đồng đã chấp nhận giữ mức này, lần đo lâu nhất là 44 giây, nên ghi lại là đủ.
  file: `playwright.config.ts`
  severity: medium
  Đề xuất: known-limits

- **`paths` của E3 thiếu các tệp sản phẩm mà phép đo cài lỗi vào**
  Người dùng thấy gì: Nếu sau này ai đổi phần sản phẩm mà phép thử lỗi dựa vào, kết quả đạt cũ vẫn có thể được coi là còn đúng.
  Căn cứ: Người dùng sản phẩm không thấy gì và không lộ dữ liệu; rủi ro chỉ nằm ở bằng chứng nghiệm thu về sau, sửa rẻ khi cần.
  file: `_acceptance/han-gio-bai-trinh-duyet-dai/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Chú thích nói hàng gộp sau không làm E1 đổi, nhưng E1 có đọc HEAD**
  Người dùng thấy gì: Người làm sau gặp phép kiểm này đỏ có thể bị lời ghi chú dẫn đi tìm sai nguyên nhân.
  Căn cứ: Chỉ là một lời ghi chú nội bộ, không chạm người dùng hay dữ liệu, và người đọc kết quả đỏ vẫn tự tìm ra được.
  file: `_acceptance/han-gio-bai-trinh-duyet-dai/evals.yaml`
  severity: low
  Đề xuất: wont-fix

- **pha.mjs để lại thư mục tạm sau mỗi lần chạy**
  Người dùng thấy gì: Mỗi lần chạy phép thử lỗi để lại vài thư mục tạm trên máy chấm.
  Căn cứ: Người dùng sản phẩm không bị ảnh hưởng, rác tạm xoá tay được và nhỏ khi chạy bình thường.
  file: `_acceptance/han-gio-bai-trinh-duyet-dai/rang/pha.mjs`
  severity: low
  Đề xuất: wont-fix

- **E3 không khai các tệp sản phẩm mà nó cài lỗi vào, nên sửa các tệp ấy không làm bằng chứng E3 cũ đi**
  Người dùng thấy gì: Một thay đổi sau này ở màn hộp thư, trang người liên hệ hay phần giá có thể không làm phép thử lỗi chạy lại, nên kết quả đạt cũ vẫn được giữ.
  Căn cứ: Người dùng sản phẩm không thấy gì ngay và không lộ dữ liệu; chỉ ảnh hưởng độ tươi của bằng chứng, sửa rẻ khi cần.
  file: `_acceptance/han-gio-bai-trinh-duyet-dai/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **E1 đỏ oan khi hàng khác thêm dòng vô hại vào bảy tệp, trái với lời ghi «rows merged later cannot turn it»**
  Người dùng thấy gì: Một việc sau này thêm bài kiểm bình thường vào Hộp thư hay Kết bạn có thể làm phép kiểm của hồ sơ này báo đỏ dù không nới gì.
  Căn cứ: Không chạm người dùng hay dữ liệu; nếu xảy ra thì thấy ngay và sửa được lúc đó với chi phí nhỏ.
  file: `_acceptance/han-gio-bai-trinh-duyet-dai/rang/doi.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E1 báo «none looser at HEAD» nhưng chỉ dò một danh sách từ khoá ngắn**
  Người dùng thấy gì: Nếu sau này ai bỏ qua một bài kiểm hoặc xoá một câu kiểm theo cách ít gặp, phép canh này có thể không báo, và một lỗi của sản phẩm có thể lọt tới người dùng.
  Căn cứ: Hiện chưa có bài nào bị nới theo các cách đó và mọi thay đổi sau vẫn qua xem xét riêng, nên ghi là hạn chế đã biết.
  file: `_acceptance/han-gio-bai-trinh-duyet-dai/rang/doi.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert có mặt thay vì quan hệ): E1 nói «every line as written down» nhưng chỉ so tập dòng, bỏ mất dòng thuộc tệp nào**
  Người dùng thấy gì: Phép đối chiếu sẽ không nhận ra nếu bản kê ghi nhầm hạn giờ giữa hai tệp; kết quả hiện tại vẫn đúng.
  Căn cứ: Đã so trực tiếp thấy trùng khít, hai bản được so đã cố định và người dùng không bị ảnh hưởng.
  file: `_acceptance/han-gio-bai-trinh-duyet-dai/rang/doi.mjs`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5 (số assert không bằng số phần tử): E2 hứa «8 of the colours have 120 s» nhưng chỉ kiểm số ấy khác 0**
  Người dùng thấy gì: Nếu một bài so màu bị chuyển khỏi nhóm và mất phần giờ thêm, không có cảnh báo nào, và bài đó có thể đỏ trên máy chậm.
  Căn cứ: Hậu quả chỉ là một bài kiểm đỏ vì chậm, thấy được ngay, không chạm người dùng hay dữ liệu, sửa rẻ.
  file: `_acceptance/han-gio-bai-trinh-duyet-dai/rang/han.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E2 nói không hạn nào trong tests/e2e hỏi CI nhưng chỉ nhận hai cách viết**
  Người dùng thấy gì: Phép kiểm có thể bỏ sót một hạn giờ viết khác kiểu làm máy GitHub và máy mình chạy khác nhau, và con số hạn giờ nó báo đã xét còn thiếu.
  Căn cứ: Hiện chưa thấy hạn nào vi phạm, người dùng và dữ liệu không bị ảnh hưởng, nên ghi lại là đủ.
  file: `_acceptance/han-gio-bai-trinh-duyet-dai/rang/han.mjs`
  severity: low
  Đề xuất: known-limits

## Chi tiết kỹ thuật của các mục trên

Phần này chỉ để đọc thêm, theo đúng thứ tự các mục ở trên. Mục thứ hai và mục thứ năm cùng nói một lỗ hổng, do hai nguồn chấm độc lập nêu.

### 1. playwright.config.ts:68 (nguồn: conventions)

Trên CI hạn chung thành 90 s, nhưng ba chỗ từng được nới lên 60 s (khi mặc định là 30 s) vẫn ghi đè bằng `test.setTimeout(60_000)`: `tests/e2e/may-giu-nut.spec.ts:151` (danh sách SAU_MUOI_GIAY), `tests/e2e/nut-luu-dung-cho.spec.ts:356` (`60_000 * SLOW`) và `tests/e2e/landing.spec.ts:22`. Trên CI các bài được kê là dài có hạn ngắn hơn bài thường 30 s, và chú thích ở may-giu-nut («given 60 s … keeps 30 s») sai trên CI. OOS-2 nói ba chỗ này giữ 60 s nhưng không nói chúng nay thấp hơn mặc định. E2 không thấy vì chỉ đọc hạn ở cấu hình và ở nhóm. Triage: AC-2 chỉ đòi hạn chung 90/30 s, hạn nhóm như nhau và không hạn nào hỏi CI.

### 2. _acceptance/han-gio-bai-trinh-duyet-dai/evals.yaml:26 (nguồn: conventions)

`rang/pha.mjs` (BREAKS, dòng 18-31) thay chuỗi đúng nguyên văn trong `src/modules/messaging/ui/inbox/copy.ts`, `inbox/inbox-screen.tsx`, `person/copy.ts`, `person/person.tsx`, `src/modules/listings/ui/record-price-ask.tsx` và nối thêm vào `src/app/globals.css`. `paths` của E3 không kê tệp nào dưới `src/`. Trái mẫu của kho: bai-kiem-hop-thu-do-dung-cho và gia-chua-ro-don-vi E2b kê các thư mục module tương ứng.

### 3. _acceptance/han-gio-bai-trinh-duyet-dai/evals.yaml:3 (nguồn: conventions)

Chú thích ghi E1 so hai commit cố định nên hàng gộp sau không làm nó đổi. Thực tế `doi.mjs` dòng 54-58 còn so bảy tệp ở HEAD với commit đã ghim: dòng mới khớp LOOSER hoặc dòng của bản kê bị mất đều làm E1 đỏ. Phần đọc HEAD được thêm sau phản biện mà chú thích không sửa theo. Câu đầu chú thích của `doi.mjs` (dòng 2) cũng dễ hiểu sai.

### 4. _acceptance/han-gio-bai-trinh-duyet-dai/rang/pha.mjs:100 (nguồn: conventions)

`run()` tạo thư mục `han-gio-kq-*` và không xoá; mỗi lượt E3 để lại hai thư mục, đã thấy trong thư mục tạm của máy chấm. `const dir = copy()` (dòng 138) nằm trước `try`, nên nếu chép hay `git init` lỗi giữa chừng thì cả bản chép ở lại. `han.mjs` dòng 15-28 cũng chỉ xoá thư mục tạm ở đường thành công.

### 5. _acceptance/han-gio-bai-trinh-duyet-dai/evals.yaml:24 (nguồn: bugs)

`paths` của E3 chỉ có cấu hình Playwright, các tệp spec và `rang/**`. Bài giá còn dựa vào `src/components/candidate/own-press.ts`. Kịch bản: một hàng khác đổi câu «Đã là bạn với …» hoặc bỏ `{...own.guard}`; E3 chạy thật sẽ đỏ nhưng phần xét theo `paths` vẫn giữ kết quả xanh cũ. Cách sửa: thêm các tệp đó vào `paths`. Đã kiểm sáu lỗi cài vẫn khớp mã (`pha.mjs vua`); chưa chạy trọn E3 khi soát.

### 6. _acceptance/han-gio-bai-trinh-duyet-dai/rang/doi.mjs:37 (nguồn: bugs)

`later()` (dòng 40-58) đọc bảy tệp ở HEAD và báo «looser» cho mọi dòng mới khớp LOOSER, gồm chuỗi con `timeout` và mọi `.skip(`. Đã thử: `await page.waitForTimeout(OWN_PRESS_MS + 77);` và `test.skip(!phone(page), "phones only, new case");` thêm vào `ket-ban.spec.ts` đều bị báo đỏ. Cách sửa: thu hẹp LOOSER vào chỗ đặt hạn, loại `waitForTimeout` và `test.skip` có điều kiện, sửa lời ở evals.yaml.

### 7. _acceptance/han-gio-bai-trinh-duyet-dai/rang/doi.mjs:37 (nguồn: measurement)

Chạy nguyên hàm `later()` trên nội dung HEAD đã sửa thử, E1 vẫn xanh với cả năm ca: thêm `testIgnore` cho hop-thu; thêm `grepInvert: /axe/`; thêm `test.fail();` vào bài dài; thêm `return;` sau `test.setTimeout(480_000);`; xoá câu `expect(await axe(page), name).toEqual([]);`. Ca đối chứng `retries: 2` thì bị bắt. Phần so hai commit đã ghim không bị lỗ này.

### 8. _acceptance/han-gio-bai-trinh-duyet-dai/rang/doi.mjs:23 (nguồn: measurement)

`faults()` (dòng 19-27) chỉ kiểm có mặt và tổng số dòng. Đổi chỗ hai dòng `setTimeout` giữa hop-thu và ket-ban trong bản kê thì `faults()` trả về mảng rỗng, và `later()` không bù được (dòng 48). Đã so trực tiếp: diff của hai commit ghim hiện trùng khít `doi.txt`, kể cả thứ tự.

### 9. _acceptance/han-gio-bai-trinh-duyet-dai/rang/han.mjs:57 (nguồn: measurement)

Mã chỉ có `if (coloured === 0)`; việc kiểm 120 s (dòng 38) chỉ áp cho tên còn khớp regex COLOURS. Một bài so màu chuyển ra khỏi describe sẽ rơi về hạn 30/90 s mà E2 vẫn xanh. Thiếu một assert `coloured === 8`.

### 10. _acceptance/han-gio-bai-trinh-duyet-dai/rang/han.mjs:45 (nguồn: measurement)

`asksCi` chỉ khớp `process.env.CI` hoặc `process.env["CI"]`; bỏ sót `const { CI } = process.env`, `"CI" in process.env`, `process.env["GITHUB_ACTIONS"]`. Regex LINE (dòng 44) cũng không đếm `info.setTimeout(info.timeout * SLOW)` ở `tests/e2e/hai-cu.ts:21`.

⚠ Cụm ngoài vùng phủ: 3/10 lỗi rơi vào file không bộ đo nào phủ (_acceptance/han-gio-bai-trinh-duyet-dai/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
