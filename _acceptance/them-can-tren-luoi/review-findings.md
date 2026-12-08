# Review findings: them-can-tren-luoi (round 1)

## Trong hợp đồng

- **Thêm căn bằng Enter luôn báo nhầm «dòng đang bị lọc ẩn» dù dòng mới đang hiện** — `src/modules/listings/ui/add-row.tsx:119` · high · AC: AC-11
  Effect `[ctx]` (dòng 119-125) coi lần `ctx` đổi đầu tiên sau khi thêm là «các dòng đã đọc lại», nhưng `ctx` là object mới ở MỌI lần DataRegion render (`addRow({ shownIds: new Set(...) })`, data-region.tsx ~1883). Sau `router.refresh()`, InventoryGrid render với props mới trong khi `useListingCellEdit` vẫn giữ `data` cũ; `data` chỉ được đồng bộ bằng `useEffect` (use-listing-cell-edit.tsx 253-259). Vì vậy commit đầu tiên mang `ctx` mới với id CŨ: `shownIds.has(added.id)` sai, toast `addedHidden` bắn ra và `waiting` bị xoá, rồi commit kế mới hiện dòng.  Bằng chứng ngay trong vùng vật: `_acceptance/them-can-tren-luoi/evidence/ui/them-can-tren-luoi-vua-them-1440.png` có toast «Đã thêm 1203 — dòng đang bị lọc ẩn» trong khi dòng 1203 (S1.02, giá «—») hiện ở dòng 4 của lưới và dòng trống nói «Đã thêm 1203».  Hệ quả: AC-11c sai chiều ngược — mọi lần thêm bằng Enter trên trang thật đều báo bị lọc ẩn. E17(c) vẫn xanh vì chỉ đo chiều có toast; E5 không đo việc không có toast. Bất kỳ lần DataRegion render lại nào trước khi dữ liệu mới về cũng gây đúng lỗi này, và hai lần thêm liên tiếp còn ghi đè `waiting` của lần trước.
- **Enter lần hai ở dòng trống khi bản nháp đang mở không đổi mã trong bản nháp** — `src/modules/listings/ui/record-parts/draft-unit.tsx:185` · medium · AC: AC-4
  `DraftUnit` đọc `?ma=` đúng một lần lúc mount (`useState(seedOfAddress)`, dòng 185; effect phụ thuộc `[seed]`). Ở máy tính, ngăn hồ sơ là cột không modal (record-panel.tsx: `aria-modal="false"`, «the grid beside it stays usable»), nên dòng trống vẫn gõ được khi bản nháp đang mở.  Khi Enter một mã khác cần mở bản nháp (không khớp, nhiều toà, hoặc Trưởng nhóm — vai mà Enter nào cũng mở bản nháp), `openSeededDraftAddress` chỉ đổi địa chỉ. `draftOpen` vẫn là true và `shownKey` vẫn là DRAFT_KEY, nên `DraftUnit` không mount lại và `seed` vẫn là mã cũ. Bản nháp giữ mã cũ, không báo gì (trái AC-4/AC-8: «bản nháp mở với mã đã gõ điền sẵn»). Trưởng nhóm bấm lưu sẽ thêm căn của mã trước, không phải mã vừa gõ.  Liên quan: `closeDraft` (record-panel.tsx ~429-432) chỉ xoá `them`, để `ma=<mã>` sót lại trên địa chỉ sau khi đóng bản nháp.
- **Thêm căn đầu tiên vào Bảng hàng trống làm dòng trống mount lại: mất tiêu điểm và mất câu «Đã thêm»** — `src/components/candidate/data-region.tsx:1893` · low · AC: AC-3
  Khi `rows.length === 0`, dòng trống được vẽ trong `<div data-slot="grid-add-row">` dưới `RegionEmpty` (dòng 1893-1904). Khi có dòng, nó được vẽ qua `appendRow` của DataGrid (dòng 1917-1925). Hai vị trí khác nhau trong cây React, nên sau lần thêm đầu tiên ở sàn chưa có tin, `router.refresh()` chuyển nhánh và `AddRowField` bị gỡ rồi dựng mới.  Ô nhập cũ rời DOM nên tiêu điểm rơi về trang, và `message` «Đã thêm <mã>» cùng ref `waiting` mất theo. Điều này trái AC-3 («dòng trống trống lại và con trỏ ở ô mã») cho đúng nhánh AC-11a. E17(a) chỉ đếm số tin sau Enter, không đo tiêu điểm hay câu báo ở nhánh này. Tôi kết luận từ cấu trúc mã, chưa chạy thử.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **PasteAddDialog dùng prop `refused` của FormDialog (nghĩa: máy chủ trả 403) chỉ để giấu nút gửi**
  Người dùng thấy gì: Hộp xem trước khi dán nhiều dòng hiện chạy đúng. Chỉ có điều nếu sau này khung hộp thoại đổi cách báo bị từ chối thì hộp dán có thể hiện nhầm câu từ chối.
  Căn cứ: Hiện không ai thấy lỗi nào, rủi ro chỉ có khi sửa khung dùng chung sau này, và sửa lúc đó rẻ hơn nhiều.
  file: `src/modules/imports/ui/paste-add-dialog.tsx`
  severity: medium
  Đề xuất: wont-fix

- **Luật «dán có tab hay xuống dòng là một khối» nằm ở hai nơi; bản được test (`isBlock`, `pasteBlockOf`) không chạy trong sản phẩm**
  Người dùng thấy gì: Cách nhận biết một lần dán là nhiều dòng hay một mã đơn đang được viết ở hai chỗ. Hiện cả hai cho cùng kết quả, nhưng sau này sửa một chỗ có thể quên chỗ kia.
  Căn cứ: Người dùng không bị ảnh hưởng ngay, và gộp lại là việc dọn mã có thể làm sau mà không mất dữ liệu.
  file: `src/modules/listings/ui/add-row.tsx`
  severity: low
  Đề xuất: known-limits

- **Chữ khái niệm «căn» viết cứng trong tệp lời của lưới dùng chung**
  Người dùng thấy gì: Một câu hướng dẫn dán vào dòng trống luôn nói «căn», dù sàn đã đặt tên khác cho khái niệm này.
  Căn cứ: Chỉ sai chữ ở một câu cho những sàn đổi tên, không mất dữ liệu và không ảnh hưởng thao tác.
  file: `src/components/candidate/paste-copy.ts`
  severity: low
  Đề xuất: known-limits

- **Chú thích hợp đồng của thân POST /api/v1/listings lệch với nghĩa mới của `listPrice` khi `reuse` bật (AC-10)**
  Người dùng thấy gì: Người viết tích hợp gọi cửa thêm căn có thể hiểu sai việc bỏ trống giá và không gửi giá khác nhau khi lấy lại thông tin cũ. Người dùng trên màn hình không bị ảnh hưởng.
  Căn cứ: Chỉ là mô tả lệch, màn hình làm đúng, và sửa lời mô tả về sau rất rẻ.
  file: `src/modules/listings/add-listing-body.ts`
  severity: low
  Đề xuất: known-limits

- **Mỗi lượt dán áp xong âm thầm dạy sàn một mẫu nạp tệp bỏ các cột Toà, Dự án, Diện tích…**
  Người dùng thấy gì: Sau khi dán, hệ thống có thể nhớ một mẫu và lần sau nạp tệp có cùng đầu cột sẽ lặng lẽ bỏ các cột như toà, dự án, diện tích. Người dùng có thể mất dữ liệu cột mà không biết.
  Căn cứ: Có thể làm thiếu dữ liệu ở lần nạp tệp sau mà không có lời báo, nhưng chưa được chạy thử xác nhận và chỉ xảy ra khi tệp trùng đúng dãy đầu cột.
  file: `src/modules/imports/ui/paste-add-dialog.tsx`
  severity: medium
  Đề xuất: new-contract

- **Cột dán thừa bên phải các cột lưới bị cắt lặng lẽ ở bước xem trước**
  Người dùng thấy gì: Nếu dán nhiều cột hơn số cột đang hiện trên bảng, phần cột thừa bên phải bị bỏ mà bước xem trước không nói gì.
  Căn cứ: Người dùng không thấy cảnh báo nhưng dữ liệu còn nguyên trong Sheet và có thể dán lại; ít gặp vì thường dán đúng các cột của bảng.
  file: `src/modules/imports/ui/paste-add-plan.ts`
  severity: medium
  Đề xuất: known-limits

- **Trưởng nhóm chọn một dòng gợi ý thì lựa chọn bị bỏ: bản nháp mở với mã đã gõ**
  Người dùng thấy gì: Trưởng nhóm bấm chọn một toà trong danh sách gợi ý nhưng bản nháp mở ra lại hiện danh sách chọn như chưa chọn gì. Phải chọn lại lần nữa.
  Căn cứ: Chỉ tốn thêm một lần bấm lại, không mất dữ liệu, và chỉ ảnh hưởng vai Trưởng nhóm.
  file: `src/modules/listings/ui/add-row-state.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình, đối chứng không thể đỏ): «blocked row written» của E9 so mã chặn với raw_code của căn chờ**
  Người dùng thấy gì: Một bài kiểm tra có thể vẫn xanh dù bước áp ghi nhầm vài dòng đáng ra bị chặn. Người dùng không gặp lỗi hiện tại, nhưng lỗi tương lai có thể lọt qua.
  Căn cứ: Không ảnh hưởng người dùng hôm nay, chỉ làm lưới kiểm thử lỏng hơn, và bổ sung sau không mất gì.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, thiếu ma trận toàn phần): bảng 9 cột của «cot dan» có 4 hàng không khẳng định gì**
  Người dùng thấy gì: Bài kiểm tra ghi là kiểm chín cột nhưng thực chất chỉ đọc lại năm cột từ cơ sở dữ liệu. Nếu bốn cột còn lại ghi sai thì bài vẫn xanh.
  Căn cứ: Chỉ là khoảng hở trong kiểm thử, người dùng chưa gặp hậu quả, và bốn cột đó còn được đo ở bước xem trước.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): dán của Đầu khách (E10b) và dán trên điện thoại (E12) không có đối chứng dương, không ghim thông điệp**
  Người dùng thấy gì: Bài kiểm tra việc Đầu khách và điện thoại không dán thêm căn được có thể xanh dù cú dán chưa hề tới bảng. Người dùng không bị ảnh hưởng ngay.
  Căn cứ: Chỉ làm bài kiểm tra kém chắc chắn, sản phẩm chưa sai, và gia cố sau rất rẻ.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (quan hệ giữa các giá trị bị thay bằng hằng số): «rows over the limit dropped silently» của E17d chạy trên số viết tay**
  Người dùng thấy gì: Bài kiểm tra trên trình duyệt về việc dán quá 5000 dòng dùng số cố định thay vì số thật của trang. Phần đếm này đã được kiểm ở tầng khác.
  Căn cứ: Hành vi thật đã được kiểm ở chỗ khác nên rủi ro người dùng gặp lỗi rất thấp, sửa thêm ít giá trị.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 3 (assert chuỗi có mặt thay cho quan hệ): E17c chỉ tìm «đang bị lọc ẩn» trong thông báo**
  Người dùng thấy gì: Bài kiểm tra chỉ tìm cụm «đang bị lọc ẩn» nên không phát hiện được khi thông báo này hiện nhầm lúc dòng vẫn đang hiện.
  Căn cứ: Chỉ là lưới kiểm thử lỏng, lỗi thật liên quan được xử lý riêng, và siết lại bài thử sau là việc nhẹ.
  file: `tests/e2e-db/them-can-tren-luoi.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): ô «paid: row 15» khớp regex trên mã nguồn của bài DB**
  Người dùng thấy gì: Một ô kiểm tra ảnh đi theo tin rao chỉ đọc chữ trong bài kiểm tra khác chứ không chạy nó, nên có thể xanh dù bài kia không chạy. Người dùng không bị ảnh hưởng.
  Căn cứ: Không đụng tới hành vi sản phẩm của lần này và chỉ làm bài thử kém chặt, nên không đáng mở việc riêng.
  file: `tests/them-can-canh-noi.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
