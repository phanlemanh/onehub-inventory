# Review findings — them-can-theo-vi-tri, round 3

## Trong hợp đồng

Không có mục nào ở round này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hành vi cửa thêm đổi ở vòng 3 nhưng quyết định 0095 còn ghi luật cũ, wiki không cập nhật**
  Người dùng thấy gì: Người dùng không thấy gì khác, nhưng tài liệu luật thêm căn còn mô tả cách làm cũ. Người sửa sau có thể làm theo đó và đưa lỗi cũ trở lại.
  Căn cứ: Không ảnh hưởng ngay tới người dùng và không lộ dữ liệu; sửa chữ rất rẻ, nên ghi nhận để cập nhật tài liệu mà không coi là lỗi của sản phẩm.
  file: `src/modules/listings/add-listing.ts`
  severity: medium
  Đề xuất: known-limits

- **`pendingIdOf` chép lại phép tra căn chờ theo mã mà `livePending` cùng tệp đã có**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này đổi cách so mã căn mà sót một chỗ, hai người cùng thêm một căn có thể nhận kết quả không nhất quán.
  Căn cứ: Hậu quả hiện tại bằng không, không mất hay lộ dữ liệu; rủi ro chỉ xuất hiện khi luật so mã thay đổi và sửa lúc đó vẫn rẻ.
  file: `src/modules/listings/add-listing.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): dấu vân tay `measured()` của pha-do.py bỏ sót mã của chính hàng này ngoài module listings, nên chứng phá cũ vẫn được tính là «trên đúng mã đang đo»**
  Người dùng thấy gì: Người dùng không gặp gì ngay. Nhưng nếu phần đọc dự án và toà bị đổi sau này, bằng chứng kiểm thử cũ vẫn được coi là còn hiệu lực và có thể không ai phát hiện danh sách toà hiện nhầm dự án.
  Căn cứ: Đây là điểm yếu của khâu kiểm chứng chứ chưa phải lỗi sản phẩm, không lộ dữ liệu; người ký nên biết bằng chứng chỉ bảo đảm một phần mã của hàng này.
  file: `_acceptance/them-can-theo-vi-tri/rang/pha-do.py`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): bảng 24 ô của E4 tự dựng trạng thái tìm mà `search()` không bao giờ sinh ra ở 20 ô**
  Người dùng thấy gì: Người dùng không gặp gì ngay. Nhưng một lỗi về sau, như mỗi lần gõ đúng mã lại hiện «Thử lại», có thể lọt qua bài kiểm này.
  Căn cứ: Không phải lỗi đang xảy ra và không lộ dữ liệu; theo chính mô tả, một phần rủi ro đã được các bài kiểm khác bắt, nên ghi nhận là hạn chế của phép đo.
  file: `tests/them-can-theo-vi-tri.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Luật nghiệp vụ mới «một vị trí là một căn» có trong mã nhưng không được thêm vào ontology/ (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì khác trên màn. Luật «một vị trí là một căn» chạy đúng như thiết kế nhưng chưa được ghi vào bộ định nghĩa nghiệp vụ chung, nên người làm sau có thể không biết tới.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu; hợp đồng đã chủ ý không đụng phần định nghĩa nghiệp vụ, nên chỉ cần ghi lại chỗ lệch để chủ kho quyết.
  file: `src/modules/listings/add-listing.ts`
  severity: low
  Đề xuất: known-limits

- **standingAt bỏ qua tin đang mở của căn chờ cùng mã chưa có dự án khi vị trí thuộc một căn chờ khác, nên ghi được lần chào thứ hai (r2 · tệp đã đổi)**
  Người dùng thấy gì: Sàn đang có một căn chờ chưa rõ dự án và một căn chờ khác ở đúng vị trí cùng số, thì có thể ghi thêm một lần chào mà không được báo căn kia đã có người giữ.
  Căn cứ: Hậu quả là có thể trùng lần chào cho một căn, nhưng chỉ khi dữ liệu đã có hai căn chờ chồng nhau và màn chưa kịp tự chọn căn, nên hiếm; ghi lại để người quyết cân nhắc.
  file: `src/modules/listings/add-listing.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): câu hỏi «toà của dự án A» trong bài cách ly hai sàn không thể đỏ (r2 · tệp đã đổi)**
  Người dùng thấy gì: Chưa thấy lộ dữ liệu giữa hai sàn, nhưng nếu sau này tên toà của sàn này lọt sang sàn kia ở một kiểu hỏi thì bài kiểm không phát hiện.
  Căn cứ: Người dùng hiện không gặp gì, nhưng phần không được canh là cách ly dữ liệu giữa các sàn, nên người ký cần biết và có thể đảo đề xuất; bổ sung kiểm thì rẻ.
  file: `tests/db/them-can-theo-vi-tri.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): `pha-do.py --xet` đọc tệp chứng đã commit, và các chứng ấy thuộc bản mã và bản ca phá cũ (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì. Bằng chứng rằng các bài kiểm thật sự bắt được lỗi đã cũ so với bản hiện tại, nên một bài kiểm mất tác dụng có thể không bị phát hiện.
  Căn cứ: Không đụng tới dữ liệu hay màn hình, chỉ làm yếu độ tin của bằng chứng; người ký nên biết khi dựa vào nó.
  file: `_acceptance/them-can-theo-vi-tri/rang/pha-do.py`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): bảng 29 trạng thái của E8 thiếu nhiều câu lỗi mà ô Căn thật sự hiện (r2 · tệp đã đổi)**
  Người dùng thấy gì: Chưa thấy câu nào còn chữ «mã căn», nhưng vài câu báo lỗi ít gặp chưa được kiểm, nên chữ cũ có thể quay lại ở đó mà không ai biết.
  Căn cứ: Nhẹ với người dùng vì chỉ là cách gọi trên màn, không mất hay lộ dữ liệu, và bổ sung kiểm sau thì rẻ.
  file: `tests/them-can-theo-vi-tri-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E7 hứa kiểm Đầu khách không có lối, bài chỉ đo Quản trị sàn (r2 · tệp đã đổi)**
  Người dùng thấy gì: Chưa thấy Đầu khách nhìn được lối «Gắn sang căn khác», nhưng việc đó chưa được kiểm, nên nếu lối ấy hiện nhầm thì bài kiểm không báo.
  Căn cứ: Chỗ chưa được canh là quyền theo vai, nên người ký cần biết và có thể đảo đề xuất; thêm một ca kiểm thì rẻ.
  file: `tests/e2e-db/them-can-theo-vi-tri.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E10 miễn so ba tệp bài cũ đã sửa mà cũng không chạy chúng (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì trực tiếp. Ba bài kiểm cũ đã sửa không được hồ sơ nghiệm thu này đối chiếu hay chạy lại, nên đường chọn căn thấp tầng có thể hỏng mà bước ấy vẫn báo đạt.
  Căn cứ: Chưa có lỗi nào được chỉ ra và không đụng dữ liệu; đây là độ phủ của bằng chứng, ghi lại để người ký biết.
  file: `_acceptance/them-can-theo-vi-tri/rang/bai-cu.txt`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo vật có sẵn thay vì đầu ra của lượt chạy): kiểm «đủ 40 ảnh» luôn thoả bằng ảnh đã commit (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì. Nếu một màn không được chụp lại, ảnh cũ vẫn được tính là ảnh mới khi nghiệm thu.
  Căn cứ: Chỉ ảnh hưởng bộ ảnh bằng chứng của một hàng, không đụng sản phẩm hay dữ liệu, và các ảnh vừa được chụp lại theo lịch sử kho.
  file: `_acceptance/them-can-theo-vi-tri/rang/bai-cu.py`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
