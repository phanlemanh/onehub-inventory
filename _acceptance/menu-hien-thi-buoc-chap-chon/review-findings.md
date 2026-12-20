# Review findings: menu-hien-thi-buoc-chap-chon (round 1)

## Trong hợp đồng

Không có finding nào map vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E3 vẫn so với cây làm việc, trái với chú thích «Both ends are fixed commits»**
  Người dùng thấy gì: Sau khi gộp, nếu hàng khác sửa tệp bước kiểm dùng chung thì phép đo của hàng này có thể báo đỏ oan. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ gây báo đỏ nhầm trong phép đo nội bộ, không ảnh hưởng người dùng, và chạy lại hoặc ghim lại là xử lý được.
  file: `_acceptance/menu-hien-thi-buoc-chap-chon/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Chú thích E1 nói lấy bước cũ từ lịch sử, mã thì luôn dùng bản chép**
  Người dùng thấy gì: Một dòng ghi chú trong công cụ đo nói chưa đúng cách nó làm việc. Người dùng sản phẩm không thấy gì khác.
  Căn cứ: Chỉ là lời chú thích sai lệch, không đổi kết quả đo hay hành vi nào, nên sửa không đáng công.
  file: `_acceptance/menu-hien-thi-buoc-chap-chon/rang/chay.sh`
  severity: low
  Đề xuất: wont-fix

- **E3 'no other test file changed' check compares two hard-coded commits, so it can never go red again**
  Người dùng thấy gì: Phép đo khẳng định chỉ một tệp kiểm đổi, nhưng nếu về sau có ai đổi thêm bài kiểm thì phép đo vẫn báo xanh. Hiện tại khẳng định vẫn đúng và người dùng không bị ảnh hưởng.
  Căn cứ: Hiện chưa có bài kiểm nào bị đổi sai, nên chưa có hại; rủi ro chỉ xuất hiện nếu nhánh còn sửa tiếp và có thể ghi nhận làm hạn chế đã biết.
  file: `_acceptance/menu-hien-thi-buoc-chap-chon/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **E3 pattern misses setTimeout, setDefaultTimeout and test.slow, so a longer wait passes silently**
  Người dùng thấy gì: Phép đo có thể bỏ sót vài cách kéo dài thời gian chờ nếu sau này ai đó thêm vào. Hiện chưa có chỗ nào như vậy.
  Căn cứ: Chưa có vi phạm thật, hậu quả chỉ là bộ kiểm nội bộ chờ lâu hơn mà không bị phát hiện, người dùng không bị ảnh hưởng.
  file: `_acceptance/menu-hien-thi-buoc-chap-chon/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 6 (đo cây cố định thay vì cây đang kiểm): E3 so hai commit ghim cứng nên vế «chỉ một tệp bước kiểm đổi» không bao giờ đỏ được**
  Người dùng thấy gì: Phép đo về việc chỉ một tệp kiểm đổi không thể đỏ được nữa, nên thay đổi sau này có thể lọt. Hiện trạng vẫn đúng và người dùng không thấy khác biệt.
  Căn cứ: Không có hại hiện tại với người dùng; điểm yếu chỉ lộ ra nếu nhánh sửa tiếp, và người duyệt có thể tự đối chiếu khi gộp.
  file: `_acceptance/menu-hien-thi-buoc-chap-chon/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): mẫu «không nới chờ, không thử lại» của E3 lọt các cách nới chờ thông dụng, đối chứng chỉ thử 2 trên 6 nhánh**
  Người dùng thấy gì: Phép đo "không nới chờ, không thử lại" chưa bắt hết các cách viết khác nhau. Hiện chưa có chỗ nào nới chờ thật.
  Căn cứ: Chưa thấy vi phạm thật và chỉ ảnh hưởng độ tin cậy của phép đo nội bộ, không ảnh hưởng người dùng.
  file: `_acceptance/menu-hien-thi-buoc-chap-chon/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (ma trận menu × thời điểm thiếu ô): ca «đang tắt» chỉ chạy cho «Hiển thị», không có cho danh sách trạng thái**
  Người dùng thấy gì: Phép thử chưa chạy riêng ca menu trạng thái đang tắt, nên độ phủ thiếu một ô. Menu ấy dùng chung cách xử lý với menu còn lại.
  Căn cứ: Hai menu dùng chung cách mở nên rủi ro thấp, chỉ là độ phủ của bài kiểm nội bộ, người dùng không bị ảnh hưởng.
  file: `_acceptance/menu-hien-thi-buoc-chap-chon/rang/hai-cau-hoi.pw.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
