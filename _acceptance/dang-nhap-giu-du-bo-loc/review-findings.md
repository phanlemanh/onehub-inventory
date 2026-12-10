# Review findings: dang-nhap-giu-du-bo-loc (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Sign-in e2e cases capture the returned address before the grid's client address writer runs, so a writer that strips place= passes by timing**
  Người dùng thấy gì: Bài kiểm tra trình duyệt có thể không phát hiện nếu sau này trang làm rơi mất một nơi lọc ngay sau khi đăng nhập xong. Hôm nay sản phẩm vẫn giữ đủ bộ lọc; rủi ro là một lỗi tương lai lọt qua mà không ai biết.
  Căn cứ: Người dùng hôm nay không bị ảnh hưởng, chỉ là lưới an toàn cho lần sửa sau hơi lỏng; có thể bổ sung sau với chi phí thấp.
  file: `tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **The picture capture appends to bo-loc-mong-doi.txt without clearing it, so each `chay.sh anh` run adds duplicate or stale lines that E3 grades against**
  Người dùng thấy gì: Nếu chụp lại ảnh nhiều lần, tệp ghi các bộ lọc mong đợi có thể có dòng thừa hoặc cũ, làm người chấm đối chiếu ảnh dễ nhầm. Người dùng cuối không thấy gì.
  Căn cứ: Chỉ ảnh hưởng người chấm bằng chứng, không chạm dữ liệu hay người dùng; tệp hiện đã sạch và dọn tay được khi cần.
  file: `tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 4 (negative assertion with no positive control): E2's control ky-tu-don also asserts a repeated value, so it goes red in the break run**
  Người dùng thấy gì: Ca đối chứng của bài kiểm tra cũng đỏ khi chạy trên bản lỗi, nên không chứng minh được rằng chỉ các ca nhiều giá trị mới hỏng. Sản phẩm sau sửa vẫn đúng; chỉ là bằng chứng bản lỗi kém sắc nét.
  Căn cứ: Không ảnh hưởng người dùng; chỉ làm bằng chứng trước-khi-sửa kém thuyết phục, và bản sau khi sửa đã xanh nên chi phí bỏ qua thấp.
  file: `tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts`
  severity: high
  Đề xuất: known-limits

- **Shape 5 (claims a sweep across the 4 sizes but measures only some): row count and filter-strip count are checked only at 1024/1440**
  Người dùng thấy gì: Ở màn hình nhỏ, bài kiểm tra chỉ so địa chỉ chứ không đọc số dòng và dải lọc trên lưới. Một lỗi chỉ hiện ở màn hình nhỏ có thể lọt qua.
  Căn cứ: Rủi ro thấp vì cùng một đường dẫn dữ liệu được đo ở khổ rộng; người dùng không mất dữ liệu và có thể tải lại trang.
  file: `tests/e2e-db/dang-nhap-giu-du-bo-loc.spec.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Không có.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
