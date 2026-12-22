# Review findings: do-dau-ra-trang-khach (vòng 2)

## Trong hợp đồng

- **Phép đo tính customFields là «đã so» nhưng không thấy lộ khi mã đọc một trường riêng theo mã của nó** — `tests/support/customer-output.ts:113` · medium · AC: AC-4
  valuesOf() cho kiểu Record chỉ hai giá trị {a: "[Tên]"} và {a: "0900 000 001"}, cộng undefined. Mọi giá trị chỉ có đúng khoá "a". Trong mã sản phẩm, customFields là bản ghi phẳng theo mã trường của sàn (huong_view, ghi_chu, phap_ly_rieng...; xem save-door.ts, events.ts, inventory-sample-data.ts) và được đọc theo mã. Khi đường gửi khách đọc customFields.<mã>, mọi lần dựng đều ra undefined, nên các lần dựng giống nhau và leaks() báo không lộ.   Đã chạy thử trên bản chép ngoài kho, dùng chính brokenDoors, sửa customer-copy.ts để nối thêm vào copyText: (a) `l.customFields?.chu_nha ?? ""` cho found = [] ở cả năm lớp; (b) `l.customFields?.["so_chu"] ? " x" : ""` cũng cho found = []. Đối chứng: nối JSON.stringify(l.customFields) thì đỏ đủ copy, page, copy-all.   AC-2 nêu đích danh «tên và số của chủ trong trường riêng của sàn», AC-4 hứa phép đo gọi tên trường bị lộ. Listing.customFields vẫn nằm trong `compared` và bài E2 khẳng định nó có mặt, nên kết quả xanh gây hiểu là đã đo. Ma trận (13) không bắt được vì leakCells chỉ có ô «value» (JSON cả bản ghi) và «present» cho kiểu Record.   Hướng sửa: dùng giá trị trả lời cho mọi khoá (ví dụ Proxy vẫn liệt kê được), hoặc điền các mã trường riêng có thật, và thêm một lần phá đọc theo mã. Hôm nay mã sản phẩm không có lộ kiểu này.
- **Tầng thô chỉ được đo ở nấc giữa: lộ số tầng ở nấc thấp hoặc nấc cao vẫn xanh** — `tests/support/customer-output.ts:236` · low · AC: AC-4
  SAME_BAND chỉ có một cặp («15A», «16»), cả hai ở nấc giữa. floorBand có ba nấc (1–10, 11–20, từ 21), và AC-2, AC-3 hứa «hai số tầng cùng nấc cũng cho kết quả như nhau», không giới hạn nấc nào. Listing.floor và Unit.floor là đầu vào công khai nên không được đo ở chỗ nào khác, trừ Unit.floor khi tin rao có giá trị riêng.   Đã chạy thử trên bản chép ngoài kho, dùng brokenDoors sửa customer-copy.ts để nối tầng thô khi parseInt(l.floor) > 20, rồi khi parseInt(l.floor) <= 10: leaks() trả found = [] ở cả năm lớp cho cả hai bản, dù khách đọc được đúng số tầng. Ô «raw floor» của leakCells cũng dựng từ chính SAME_BAND nên ma trận (13) không lộ ra chỗ thiếu này.   Hướng sửa: một cặp tầng cho mỗi nấc, so trong từng cặp. Hôm nay mã sản phẩm không lộ số tầng.
- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): «hai số tầng cùng nấc» chỉ đo một cặp ở nấc trung, số tầng thô lộ ở nấc thấp và nấc cao vẫn xanh** — `tests/support/customer-output.ts:236` · high · AC: AC-4
  `SAME_BAND = ["15A", "16"]` là cặp duy nhất dùng để đo tầng thô trong `leaks()` (dòng 267), trong ô «raw floor» của `leakCells()` (dòng 337-344) và trong các ca floor của E2, E3. `floorBand` có ba nấc (low, middle, high) và trường hợp null. AC-2 và AC-3 hứa hai số tầng cùng nấc cho kết quả như nhau, không giới hạn ở nấc trung. Ca (13) mang tên «every internal field × every way it can show», nhưng trục nấc tầng chỉ có một phần tử.  Đã chạy thử trên bản chép ngoài kho, dùng chính `brokenDoors` và `found`. Cửa chép được sửa để nối " tầng " + số tầng thô khi `floorBand === "low"`; chữ khách nhận thành «Giá chào 3,2 tỷ tầng 7», nhưng `found` = []. Với nấc "high", chữ có «tầng 28», `found` cũng = []. Chỉ khi điều kiện là "middle" phép đo mới gọi tên Listing.floor và Unit.floor. Sửa hàm đọc `floorBand` trong public-unit.ts để trả tầng thô ở nấc low hoặc high cũng cho `found` = [].  Bài đã ký chep-cho-khach-luat-an chỉ quét nhiều tầng ở chữ của luật ẩn, không đo tầng thô ở cửa chép, màn hay «Chép tất cả». Mã sản phẩm hôm nay không có lỗi lộ này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 5 (ma trận không viết trước): bảng ô của ca (13) sinh từ chính `valuesOf` mà nó phải canh, số ô chỉ in ra chứ không khẳng định**
  Người dùng thấy gì: Hôm nay không có gì lộ ra khách. Nhưng nếu sau này ai đó vô tình làm phép đo bỏ bớt vài lựa chọn của một ô nội bộ, bài kiểm vẫn báo xanh và không ai hay.
  Căn cứ: Không lộ dữ liệu ở bản hiện tại, chỉ là phép kiểm chưa tự canh được việc nó bị thu hẹp, nên ghi thành hạn chế đã biết là đủ.
  file: `tests/support/customer-output.ts`
  severity: medium
  Đề xuất: known-limits

- **Lệnh của E3 lọc theo «bản chép» nên khớp cả nhóm chiều đỏ E4: mất hết ca của E3 thì lệnh vẫn xanh (r1)**
  Người dùng thấy gì: Người dùng hôm nay không bị gì. Nhưng nếu sau này phần đo bản chép gửi khách bị gỡ mất, bước nghiệm thu riêng của nó vẫn báo đạt.
  Căn cứ: Hiện không lộ dữ liệu và phần đo vẫn đang chạy; rủi ro chỉ xuất hiện khi có người gỡ phần đo ấy, và sửa thì rẻ.
  file: `_acceptance/do-dau-ra-trang-khach/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **`paths` của E4 thiếu inventory-view.ts dù bài E4 chép và sửa đúng tệp ấy (r1)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Về sau, một thay đổi ở màn Bảng hàng có thể không khiến bằng chứng phép đo biết bắt lỗi được đánh dấu là đã cũ.
  Căn cứ: Không đụng dữ liệu hay hành vi sản phẩm, chỉ ảnh hưởng việc biết lúc nào cần đo lại, và sửa rẻ.
  file: `_acceptance/do-dau-ra-trang-khach/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **The E3 name filter also matches the E4 group, so E3 stays green when its own measure is missing (r1)**
  Người dùng thấy gì: Người dùng hôm nay không bị gì. Nhưng nếu phần đo bản chép gửi khách bị gỡ hay đổi tên, bước nghiệm thu của nó vẫn báo đạt dù không đo gì.
  Căn cứ: Hiện không lộ dữ liệu và phần đo vẫn đang chạy; rủi ro chỉ đến khi phần đo bị gỡ, và sửa thì rẻ.
  file: `_acceptance/do-dau-ra-trang-khach/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **E4 `paths` omits inventory-view.ts, which the E4 measure copies and edits (r1)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Về sau, thay đổi ở màn Bảng hàng hay phần thuộc tính căn có thể không khiến bằng chứng cũ được đo lại.
  Căn cứ: Không đụng dữ liệu hay hành vi sản phẩm, chỉ ảnh hưởng việc biết lúc nào cần đo lại, và sửa rẻ.
  file: `_acceptance/do-dau-ra-trang-khach/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên năm trường, chỉ có một điểm-case): bài «takes the five from there» chỉ khẳng định diện tích (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu sau này bản chép gửi khách bị mất tầng, số phòng ngủ hay hướng lấy từ danh mục, phép đo này không báo.
  Căn cứ: Không lộ dữ liệu nội bộ và hôm nay chữ khách đọc không đổi; đây là việc canh mất thông tin, nằm ngoài lời hứa của hàng này, bổ sung sau cũng rẻ.
  file: `tests/do-dau-ra-trang-khach.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): «two floors of one band on Unit give one copy» xanh cả khi tầng không hề tới bản chép (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu sau này bản chép gửi khách không còn ghi nấc tầng, phép đo về tầng vẫn báo đạt và không ai được nhắc.
  Căn cứ: Số tầng cụ thể không bị lộ và hôm nay chưa mất thông tin nào; chỉ là phép đo yếu ở chỗ canh mất chữ, bổ sung sau rẻ.
  file: `tests/do-dau-ra-trang-khach.test.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
