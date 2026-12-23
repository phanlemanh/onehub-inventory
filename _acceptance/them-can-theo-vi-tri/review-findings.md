# Review findings — them-can-theo-vi-tri, round 2

## Trong hợp đồng

- **Hộp «Gắn sang căn khác» báo «Chưa tìm được» và «Thử lại» vô hạn khi mã gõ là của căn chờ khớp** — `src/modules/listings/ui/record-parts/draft-suggest.ts:100` · medium · AC: AC-10
  Hai tệp hiểu `places: null` khác nhau. `search()` trong draft-search.ts bỏ kết quả tìm theo chữ (`places: null`) khi `exactUnits(result).length > 0`, và phép đếm này gồm cả căn chờ khớp. `shownOf()` với `byPlace = false` (hộp gắn sang căn khác) lại lọc bỏ căn chờ, nên `exact` rỗng. Khi đó `halfFailed = exact.length === 0 && places === null` thành true dù không lượt tìm nào hỏng.  Kịch bản: mở «Gắn sang căn khác», gõ mã chỉ có ở một căn chờ của sàn, ví dụ chính mã của tin đang chờ. Máy chủ trả 200 với `units: [pending]`. Danh sách hiện «Chưa tìm được» kèm «Thử lại», bấm lại vẫn ra y như vậy. Các căn danh mục mà lượt tìm theo chữ đã tìm ra cũng bị bỏ.  Trước diff, cùng đầu vào này hiện «Danh mục chưa có căn …», nên đây là hồi quy. Đã chạy `statusLine` và `suggestionGroups` với đúng trạng thái ấy: kết quả là «Chưa tìm được» và một dòng retry.  Bài «the move: catalog units only, never a place to point at» trong draft-suggest.test.ts vẫn xanh vì nó dựng `places: NOTHING` cùng một căn chờ khớp đúng mã. `useUnitSearch` không bao giờ sinh ra trạng thái đó.
- **Hộp «Gắn sang căn khác»: gõ đúng mã một căn chờ khớp thì luôn báo «Chưa tìm được», «Thử lại» không bao giờ thoát được** — `src/modules/listings/ui/record-parts/draft-suggest.ts:100` · medium · AC: AC-10
  Hai chỗ hiểu `places === null` khác nhau. `search()` (draft-search.ts:25) đặt `places: null` khi có căn mang đúng mã, đếm cả căn chờ khớp, và bỏ luôn kết quả tìm theo chữ. `shownOf()` ở chế độ `byPlace=false` (hộp gắn sang căn khác) lọc bỏ căn chờ khớp nên `exact` rỗng, rồi `halfFailed = exact.length === 0 && view.places === null` coi đó là «tìm theo chữ bị hỏng».  Đã chạy thật trên component `MoveToOtherUnitDialog`, cửa trả 200 cho cả `?code=` và `?text=`, mã «S1.05-1502» là một căn chờ khớp: danh sách hiện «Chưa tìm được» và chỉ có dòng «Thử lại». Bấm «Thử lại» gọi lại cả hai cửa thành công, màn vẫn y nguyên.   Hậu quả: máy báo lỗi giả trong khi tìm thành công, người dùng lặp vô hạn. Các căn danh mục mà phép tìm theo chữ có thể đã ra cũng bị giấu. Trước thay đổi này, cùng tình huống hiện câu «danh mục chưa có căn ấy» (`statusLine` cũ ở ce5a2bf7b). Trường hợp `lowRise` chỉ gồm căn chờ khớp đi cùng nhánh này. Bài hiện có («the move lists units of the catalog only») chỉ đặt căn chờ vào kết quả theo chữ, không đặt vào kết quả theo mã, nên không bắt được. Hướng sửa: `search` phải biết `byPlace` khi quyết định bỏ kết quả chữ, hoặc phân biệt «không hỏi» với «hỏng».
- **Tạo căn mới ở dự án B bị từ chối «danh mục đã có căn này» khi một dự án khác có căn chung cư trùng mã «toà-số»** — `src/modules/listings/add-listing.ts:137` · medium · AC: AC-5
  `withProject` tra vị trí và tra mã trong đúng dự án, không thấy gì thì gọi `pendingOf` (dòng 412). `pendingOf` lại gọi `lookupInCompany(run, unit.code)` không kèm dự án, nên tìm thấy căn danh mục của dự án KHÁC và trả `unit-in-catalog`.  Đã chạy trên Postgres qua cửa thật: căn S1.05/1260 của dự án [MAU] Phố Sao có mã gốc `mau-pho-sao/S1.05-1260`. Đầu chủ chỉ vị trí [MAU] Đảo Xanh › S1.05 › 1260, danh mục của Đảo Xanh chỉ có 0701. Cửa trả 400 `{why:"unit-in-catalog"}`. Đối chứng cùng toà, số 1261 thì 201.  Màn khi ấy hiện nhãn «Căn chờ khớp», lưu xong lại nói «Danh mục đã có căn này — chọn trong danh sách gợi ý», nhưng danh sách của bước Căn không có căn đó (đã kiểm: cửa `?project=&building=` chỉ trả 0701). Người dùng không có lối đi tiếp ngoài việc sửa sai số căn. Trái AC-5: vị trí mà danh mục chưa có căn thì phải ghi được một căn chờ khớp. Nhánh tra này có từ trước, nhưng thay đổi này làm nó dễ gặp: `savedCode` tự ghép mã «toà-số căn», đúng dạng mã gốc chung cư (`op1/S1.05-1206`), và bản nháp nay bắt buộc có dự án. Bảng «eleven typed places» không có ca trùng mã với căn danh mục của dự án khác.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật nghiệp vụ mới «một vị trí là một căn» có trong mã nhưng không được thêm vào ontology/**
  Người dùng thấy gì: Người dùng không thấy gì khác trên màn. Luật «một vị trí là một căn» chạy đúng như thiết kế nhưng chưa được ghi vào bộ định nghĩa nghiệp vụ chung, nên người làm sau có thể không biết tới.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu; hợp đồng đã chủ ý không đụng phần định nghĩa nghiệp vụ, nên chỉ cần ghi lại chỗ lệch để chủ kho quyết.
  file: `src/modules/listings/add-listing.ts`
  severity: low
  Đề xuất: known-limits

- **standingAt bỏ qua tin đang mở của căn chờ cùng mã chưa có dự án khi vị trí thuộc một căn chờ khác, nên ghi được lần chào thứ hai**
  Người dùng thấy gì: Sàn đang có một căn chờ chưa rõ dự án và một căn chờ khác ở đúng vị trí cùng số, thì có thể ghi thêm một lần chào mà không được báo căn kia đã có người giữ.
  Căn cứ: Hậu quả là có thể trùng lần chào cho một căn, nhưng chỉ khi dữ liệu đã có hai căn chờ chồng nhau và màn chưa kịp tự chọn căn, nên hiếm; ghi lại để người quyết cân nhắc.
  file: `src/modules/listings/add-listing.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): câu hỏi «toà của dự án A» trong bài cách ly hai sàn không thể đỏ**
  Người dùng thấy gì: Chưa thấy lộ dữ liệu giữa hai sàn, nhưng nếu sau này tên toà của sàn này lọt sang sàn kia ở một kiểu hỏi thì bài kiểm không phát hiện.
  Căn cứ: Người dùng hiện không gặp gì, nhưng phần không được canh là cách ly dữ liệu giữa các sàn, nên người ký cần biết và có thể đảo đề xuất; bổ sung kiểm thì rẻ.
  file: `tests/db/them-can-theo-vi-tri.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): `pha-do.py --xet` đọc tệp chứng đã commit, và các chứng ấy thuộc bản mã và bản ca phá cũ**
  Người dùng thấy gì: Người dùng không gặp gì. Bằng chứng rằng các bài kiểm thật sự bắt được lỗi đã cũ so với bản hiện tại, nên một bài kiểm mất tác dụng có thể không bị phát hiện.
  Căn cứ: Không đụng tới dữ liệu hay màn hình, chỉ làm yếu độ tin của bằng chứng; người ký nên biết khi dựa vào nó.
  file: `_acceptance/them-can-theo-vi-tri/rang/pha-do.py`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): bảng 29 trạng thái của E8 thiếu nhiều câu lỗi mà ô Căn thật sự hiện**
  Người dùng thấy gì: Chưa thấy câu nào còn chữ «mã căn», nhưng vài câu báo lỗi ít gặp chưa được kiểm, nên chữ cũ có thể quay lại ở đó mà không ai biết.
  Căn cứ: Nhẹ với người dùng vì chỉ là cách gọi trên màn, không mất hay lộ dữ liệu, và bổ sung kiểm sau thì rẻ.
  file: `tests/them-can-theo-vi-tri-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E7 hứa kiểm Đầu khách không có lối, bài chỉ đo Quản trị sàn**
  Người dùng thấy gì: Chưa thấy Đầu khách nhìn được lối «Gắn sang căn khác», nhưng việc đó chưa được kiểm, nên nếu lối ấy hiện nhầm thì bài kiểm không báo.
  Căn cứ: Chỗ chưa được canh là quyền theo vai, nên người ký cần biết và có thể đảo đề xuất; thêm một ca kiểm thì rẻ.
  file: `tests/e2e-db/them-can-theo-vi-tri.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E10 miễn so ba tệp bài cũ đã sửa mà cũng không chạy chúng**
  Người dùng thấy gì: Người dùng không gặp gì trực tiếp. Ba bài kiểm cũ đã sửa không được hồ sơ nghiệm thu này đối chiếu hay chạy lại, nên đường chọn căn thấp tầng có thể hỏng mà bước ấy vẫn báo đạt.
  Căn cứ: Chưa có lỗi nào được chỉ ra và không đụng dữ liệu; đây là độ phủ của bằng chứng, ghi lại để người ký biết.
  file: `_acceptance/them-can-theo-vi-tri/rang/bai-cu.txt`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo vật có sẵn thay vì đầu ra của lượt chạy): kiểm «đủ 40 ảnh» luôn thoả bằng ảnh đã commit**
  Người dùng thấy gì: Người dùng không gặp gì. Nếu một màn không được chụp lại, ảnh cũ vẫn được tính là ảnh mới khi nghiệm thu.
  Căn cứ: Chỉ ảnh hưởng bộ ảnh bằng chứng của một hàng, không đụng sản phẩm hay dữ liệu, và các ảnh vừa được chụp lại theo lịch sử kho.
  file: `_acceptance/them-can-theo-vi-tri/rang/bai-cu.py`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
