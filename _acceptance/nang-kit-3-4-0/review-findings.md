# Review findings: nang-kit-3-4-0 (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **fetchKit lost its try/catch around cache reuse, so a half-built cache now throws instead of being refetched (unlike fetchKitWithTag)**
  Người dùng thấy gì: Nếu một lần chạy kiểm tra bị ngắt giữa chừng, các lần kiểm tra sau sẽ báo lỗi khó hiểu cho đến khi ai đó xoá thư mục tạm bằng tay. Kết quả kiểm tra lúc chạy bình thường không bị ảnh hưởng.
  Căn cứ: Hậu quả nhẹ, không mất hay lộ dữ liệu, chỉ gặp sau một lần chạy bị ngắt và người dùng tự gỡ được bằng cách xoá thư mục tạm; sửa thì rẻ nhưng không cần gấp.
  file: `_acceptance/nang-kit-3-4-0/rang/kit.mjs`
  severity: low
  Đề xuất: known-limits

- **fetchKit now runs `git rev-parse HEAD` outside any try, so a half-built cache makes it throw instead of refetching**
  Người dùng thấy gì: Sau một lần kiểm tra bị ngắt giữa chừng, nhiều phép đo của đợt nâng cấp sẽ báo lỗi cho đến khi xoá thư mục tạm bằng tay. Lần chạy sạch vẫn cho kết quả đúng.
  Căn cứ: Chỉ gây phiền sau một lần chạy bị ngắt, không mất hay lộ dữ liệu, người dùng tự khắc phục được bằng cách xoá thư mục tạm.
  file: `_acceptance/nang-kit-3-4-0/rang/kit.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 5 (claims the whole class, tests one point case): the cache-rule test checks only one of the three kit caches that the round-1 finding named**
  Người dùng thấy gì: Phép kiểm tra chỉ soi một trong ba chỗ dùng lại bản kéo kit. Nếu hai chỗ còn lại bị đổi về cách cũ thì phép kiểm tra vẫn báo xanh, nên có thể lọt một bản kéo giả mà không ai thấy.
  Căn cứ: Rủi ro trung bình nhưng chỉ nằm ở độ chắc của chính phép đo, không ảnh hưởng người dùng cuối; kết quả của lần chấm này vẫn đúng và bổ sung kiểm tra sau cũng rẻ.
  file: `_acceptance/nang-kit-3-4-0/rang/two-way.mjs`
  severity: medium
  Đề xuất: known-limits

- **Dấu thời gian `at` trong sổ quyết định và gap-probe muộn hơn commit đã ghi chúng (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nhật ký ghi lại việc chủ kho duyệt có vài mốc giờ sai lệch khoảng nửa tiếng so với lúc thực tế ghi. Ai đọc lại lịch sử để đối chiếu sẽ thấy giờ không khớp.
  Căn cứ: Chỉ lệch giờ trong nhật ký, không làm mất hay sai nội dung quyết định, và không ảnh hưởng người dùng cuối; sửa lại giờ sau này rẻ nhưng cũng không gấp.
  file: `_acceptance/nang-kit-3-4-0/decisions.jsonl`
  severity: medium
  Đề xuất: known-limits

- **Phép đo dẫn chiếu tiêu chí AC-12 không có trong hợp đồng (r1)**
  Người dùng thấy gì: Một phép kiểm tự ghi nhầm số tiêu chí nó thuộc về, nên người lần theo sẽ bị chỉ tới một mục không tồn tại. Kết quả kiểm vẫn đúng.
  Căn cứ: Chỉ gây nhầm khi đọc tài liệu, không ảnh hưởng kết quả hay người dùng, và chi phí sửa không đáng so với hậu quả.
  file: `_acceptance/nang-kit-3-4-0/rang/key-reads.mjs`
  severity: low
  Đề xuất: wont-fix

- **libOnly tạo thư mục tạm mà không bao giờ dọn (r1)**
  Người dùng thấy gì: Mỗi lần chạy phép kiểm này để lại thêm vài thư mục tạm trên máy người chạy, chiếm dung lượng dần. Sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ tốn chút dung lượng ở thư mục tạm, hệ điều hành tự dọn khi khởi động lại; không mất dữ liệu.
  file: `_acceptance/nang-kit-3-4-0/rang/key-reads.mjs`
  severity: low
  Đề xuất: wont-fix

- **Vòng đã ở trạng thái implemented nhưng chưa có mục nhật ký wiki (r1)**
  Người dùng thấy gì: Việc nâng kit chưa được ghi vào nhật ký thay đổi của kho, nên người sau tra lịch sử sẽ không thấy mục này. Chức năng không bị ảnh hưởng.
  Căn cứ: Chỉ thiếu một dòng lịch sử, người dùng không thấy gì; thêm sau rất rẻ và không mất gì.
  file: `_acceptance/nang-kit-3-4-0/contract.md`
  severity: low
  Đề xuất: known-limits

- **Shape 3 (substring presence where the promise is a relation): kit-diff checks the fetch and the run in the gate job only as separate regex matches (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm việc kéo kit của CI có thể bỏ sót một lỗi hiếm khi kéo đúng bản kit nhưng chạy nhầm thư mục khác. Hiện CI vẫn chạy đúng.
  Căn cứ: Chỉ là phép kiểm hơi lỏng cho lỗi hiếm; CI thật chạy mỗi PR sẽ lộ ra ngay nếu hỏng, người dùng không bị ảnh hưởng.
  file: `_acceptance/nang-kit-3-4-0/rang/kit-diff.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims to cover a class with point cases only): E13 claims 'every reader' but has no red case for the gate's red_on_base reader (docKhoaDoSan) (r1 · tệp đã đổi)**
  Người dùng thấy gì: Một nhánh kiểm về cách cổng đọc cấu hình chưa có ca thử cố ý làm hỏng, nên nếu nhánh đó hỏng thật thì phép kiểm có thể không báo. Hiện nó đang đọc đúng.
  Căn cứ: Chỉ là khoảng trống trong độ phủ của phép kiểm, hành vi thực tế đang đúng; bổ sung ca thử sau không tốn nhiều.
  file: `_acceptance/nang-kit-3-4-0/rang/two-way.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion without a real positive control): the E6 two-way tests use a run compared with itself as the positive control (r1 · tệp đã đổi)**
  Người dùng thấy gì: Ca thử xác nhận phép so sánh hai bản kit lại so kết quả với chính nó nên luôn xanh, chưa chứng minh phép so sánh đúng trên dữ liệu hai bản thật. Phép đo chính vẫn chạy trên hai bản thật.
  Căn cứ: Chỉ làm ca thử đối chứng yếu, kết quả thật được đo ở chỗ khác; không ảnh hưởng người dùng và sửa không gấp.
  file: `_acceptance/nang-kit-3-4-0/rang/two-way.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 3 (substring presence where the promise is a numeric value): gate-control accepts `rules ran=0` as 'ran rules' (r1)**
  Người dùng thấy gì: Một phép so sánh cổng giữa hai bản kit có thể coi là đạt khi cổng không chạy luật nào. Phép đo chính về số luật đã chạy vẫn đòi lớn hơn không.
  Căn cứ: Chỉ là lỗ hổng hẹp ở phép so sánh phụ, đã có phép đo chính chặn; người dùng không bị ảnh hưởng.
  file: `_acceptance/nang-kit-3-4-0/rang/gate-control.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 6 (hardcoded ROOT): settings.measure reads the base from repoRoot() instead of the root it receives (r1)**
  Người dùng thấy gì: Nếu chạy phép kiểm cài đặt trên một bản sao khác của kho, nó sẽ so với nhánh gốc của kho gốc nên có thể cho kết quả lệch. Khi chạy bình thường thì đúng.
  Căn cứ: Chỉ xảy ra khi chạy ngoài cách dùng thông thường, kết quả sai sẽ lộ ra ngay; sửa không đáng công.
  file: `_acceptance/nang-kit-3-4-0/rang/settings.mjs`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
