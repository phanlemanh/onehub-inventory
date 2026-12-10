# Review findings: dang-nhap-giu-du-bo-loc (round 2)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E2's rewritten expected text still says the control case ky-tu-don stays green, but the red-run log shows it red at all 4 sizes**
  Người dùng thấy gì: Sản phẩm vẫn giữ đủ bộ lọc sau khi đăng nhập như đã hứa. Chỉ có phần mô tả bài kiểm tra ghi sai rằng ca đối chứng xanh trước khi sửa, nên người đọc hồ sơ có thể hiểu nhầm.
  Căn cứ: Không ảnh hưởng người dùng cuối, không mất hay lộ dữ liệu; chỉ là câu chữ trong hồ sơ kiểm thử, sửa lại sau rất rẻ.
  file: `_acceptance/dang-nhap-giu-du-bo-loc/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **E2's rewritten red-side claim says the ky-tu-don control is green before the fix, but the red log shows it red at all 4 sizes**
  Người dùng thấy gì: Người dùng vẫn được đưa về Bảng hàng với đủ bộ lọc. Chỉ có lời mô tả ca đối chứng trong hồ sơ kiểm thử không khớp nhật ký, có thể làm người chấm sau này băn khoăn.
  Căn cứ: Hậu quả chỉ nằm ở tài liệu kiểm thử, không đụng tới người dùng, không mất dữ liệu; ghi thành hạn chế đã biết là đủ và sửa lúc nào cũng rẻ.
  file: `_acceptance/dang-nhap-giu-du-bo-loc/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **After the split, E2 and E7 point back to text that now lives in another eval**
  Người dùng thấy gì: Không có gì thay đổi với người dùng: bộ lọc vẫn về nguyên vẹn sau khi đăng nhập. Chỉ là hai mục mô tả bài kiểm tra tham chiếu sang nhau nên đọc riêng từng mục hơi thiếu ý.
  Căn cứ: Chỉ là chuyện đọc hiểu tài liệu kiểm thử, không ảnh hưởng người dùng và không mất dữ liệu; công sửa không đáng so với hậu quả.
  file: `_acceptance/dang-nhap-giu-du-bo-loc/evals.yaml`
  severity: low
  Đề xuất: wont-fix

- **Shape 4 (control not a real positive control): rewritten E2 still says control ky-tu-don stays green in the break run, but the cited log shows it red at all 4 sizes**
  Người dùng thấy gì: Sản phẩm giữ đủ bộ lọc như cam kết. Điểm yếu chỉ là ca đối chứng của bài kiểm tra không thật sự xanh trước khi sửa, nên bài kiểm tra kém sắc hơn mô tả.
  Căn cứ: Rủi ro chỉ là một lỗi tương lai có thể lọt qua bài kiểm tra mà không ai biết; hôm nay người dùng không bị ảnh hưởng, và sửa sau không đắt.
  file: `_acceptance/dang-nhap-giu-du-bo-loc/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Sign-in e2e cases capture the returned address before the grid's client address writer runs, so a writer that strips place= passes by timing (r1)**
  Người dùng thấy gì: Bài kiểm tra trình duyệt có thể không phát hiện nếu sau này trang làm rơi mất một nơi lọc ngay sau khi đăng nhập xong. Hôm nay sản phẩm vẫn giữ đủ bộ lọc; rủi ro là một lỗi tương lai lọt qua mà không ai biết.
  Căn cứ: Người dùng hôm nay không bị ảnh hưởng, chỉ là lưới an toàn cho lần sửa sau hơi lỏng; có thể bổ sung sau với chi phí thấp.
  file: `tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **The picture capture appends to bo-loc-mong-doi.txt without clearing it, so each `chay.sh anh` run adds duplicate or stale lines that E3 grades against (r1)**
  Người dùng thấy gì: Nếu chụp lại ảnh nhiều lần, tệp ghi các bộ lọc mong đợi có thể có dòng thừa hoặc cũ, làm người chấm đối chiếu ảnh dễ nhầm. Người dùng cuối không thấy gì.
  Căn cứ: Chỉ ảnh hưởng người chấm bằng chứng, không chạm dữ liệu hay người dùng; tệp hiện đã sạch và dọn tay được khi cần.
  file: `tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 4 (negative assertion with no positive control): E2's control ky-tu-don also asserts a repeated value, so it goes red in the break run (r1)**
  Người dùng thấy gì: Ca đối chứng của bài kiểm tra cũng đỏ khi chạy trên bản lỗi, nên không chứng minh được rằng chỉ các ca nhiều giá trị mới hỏng. Sản phẩm sau sửa vẫn đúng; chỉ là bằng chứng bản lỗi kém sắc nét.
  Căn cứ: Không ảnh hưởng người dùng; chỉ làm bằng chứng trước-khi-sửa kém thuyết phục, và bản sau khi sửa đã xanh nên chi phí bỏ qua thấp.
  file: `tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts`
  severity: high
  Đề xuất: known-limits

- **Shape 5 (claims a sweep across the 4 sizes but measures only some): row count and filter-strip count are checked only at 1024/1440 (r1)**
  Người dùng thấy gì: Ở màn hình nhỏ, bài kiểm tra chỉ so địa chỉ chứ không đọc số dòng và dải lọc trên lưới. Một lỗi chỉ hiện ở màn hình nhỏ có thể lọt qua.
  Căn cứ: Rủi ro thấp vì cùng một đường dẫn dữ liệu được đo ở khổ rộng; người dùng không mất dữ liệu và có thể tải lại trang.
  file: `tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 4/4 lỗi rơi vào file không bộ đo nào phủ (_acceptance/dang-nhap-giu-du-bo-loc/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
