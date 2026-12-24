# Review findings: cach-ly-khong-do-oan (round 1)

## Trong hợp đồng

- **Chiều đỏ của E1 không tất định trên Linux: danh sách 120 KB chưa đủ dài, nên CI thỉnh thoảng đỏ oan** — `tests/cach-ly-so-ca.test.ts:18` · medium · AC: AC-1
  Chú thích đầu tệp (dòng 3-4) và ca dòng 40 nói danh sách dài hơn bộ đệm ống 64 KiB thì ống vỡ MỌI lần, «so the red direction does not depend on luck». Điều đó sai trên Linux. NAMES chỉ khoảng 120 KB. grep đọc một lượt tới 64 KiB rồi mới thoát, printf kịp đổ phần còn lại (dưới 64 KiB) vào ống trước khi grep đóng, nên không có SIGPIPE.  Đã đo bằng image postgres:16 (GNU grep 3.11, bash 5.2): - Riêng phép `printf '%s\n' "${CA_SQL[@]}" | grep -qxF ca-dau` với đúng danh sách của bài: 44/1000 lần vẫn tìm thấy tên, tức không đỏ. - Chạy nguyên hàm chay_bo_kiem rút từ tests/fixtures/cach-ly-d85d815.sh: 5/300 lượt thiếu dòng ghim «HỎNG ca-dau: ca không có trong danh sách». - Trên macOS, phép ống: 0/300 lần sót, nên chạy ở Studio không thấy lỗi.  Hệ quả: ca «red direction: the runner of d85d815…» (dòng 48-52) đòi `old.faults` chứa unlisted(FIRST), nên sẽ đỏ oan khoảng 2% lượt. Tệp nằm ngoài tests/db nên vitest.config không loại nó, và các job CI chạy trên ubuntu-24.04. Đây đúng loại đỏ oan mà hàng này sinh ra để chữa.  Hướng sửa: danh sách phải dài hơn hẳn bộ đệm ống cộng một lượt đọc của grep. Đã thử danh sách khoảng 2 MB: 0/500 lần sót. Ngưỡng ở ca dòng 40-42 cũng phải nâng theo, vì hiện nó chỉ khẳng định > 64 KiB.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Chú thích đầu evals.yaml nói mỗi eval có Postgres riêng, nhưng E4-E7 chạy trên Postgres chung của dãy c**
  Người dùng thấy gì: Ghi chú của hồ sơ nói mỗi phép đo chạy trên cơ sở dữ liệu riêng, nhưng bốn phép dùng chung một cái. Người chấm có thể tưởng chúng độc lập với nhau.
  Căn cứ: Người dùng sản phẩm không bị ảnh hưởng và không lộ dữ liệu; đây chỉ là ghi chú nội bộ sai, nên ghi lại hạn chế là đủ.
  file: `_acceptance/cach-ly-khong-do-oan/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **E10 báo đạt dù vitest của luồng cách ly thoát khác 0, hoặc hai ca được đo đã bị bỏ qua**
  Người dùng thấy gì: Phép đo dưới tải nặng có thể báo đạt dù một bài kiểm cách ly gặp lỗi lúc dọn dẹp hoặc không hề chạy. Người ký có thể tin là đã đo đủ trong khi chưa.
  Căn cứ: Không lộ dữ liệu và không chạm người dùng cuối, nhưng làm giảm độ tin của bằng chứng nghiệm thu; người quyết nên biết và đối chiếu kết quả từng bài của lượt đã ghi.
  file: `_acceptance/cach-ly-khong-do-oan/rang/tai-bon-luong.mjs`
  severity: medium
  Đề xuất: known-limits

- **E9 không thấy hạn giờ viết bằng biểu thức: âm thầm coi là 60 giây**
  Người dùng thấy gì: Công cụ canh việc nới giờ cho bài kiểm cách ly có thể không nhận ra một lần nới viết dưới dạng phép tính. Thay đổi hiện tại không bị ảnh hưởng.
  Căn cứ: Hôm nay không có hạn nào bị nới và không lộ dữ liệu; lỗ chỉ có hại nếu công cụ này được dùng lại cho một thay đổi sau.
  file: `_acceptance/cach-ly-khong-do-oan/rang/so-bai.mjs`
  severity: medium
  Đề xuất: known-limits

- **E9 không thấy ca bị tắt bằng skipIf/runIf**
  Người dùng thấy gì: Công cụ canh việc bài kiểm cách ly bị tắt không nhận ra kiểu tắt có điều kiện. Nếu sau này có bài bị tắt kiểu đó, nó vẫn báo đạt.
  Căn cứ: Chưa có bài nào được nêu là bị tắt nên chưa hại gì cho người dùng; rủi ro nằm ở những lần sửa sau, người quyết nên biết vì đây là bài canh việc tách dữ liệu giữa các sàn.
  file: `_acceptance/cach-ly-khong-do-oan/rang/so-bai.mjs`
  severity: medium
  Đề xuất: known-limits

- **Lỗi áp migration cho cơ sở so mẫu bị nuốt, rồi mọi tệp phá bị báo oan**
  Người dùng thấy gì: Khi bước chuẩn bị cơ sở dữ liệu bị lỗi, bộ kiểm cách ly báo hàng loạt lỗi ở chỗ khác mà không nói nguyên nhân thật. Người sửa lỗi sẽ mất thời gian tìm sai chỗ.
  Căn cứ: Lượt vẫn báo đỏ nên không lọt lỗi và không lộ dữ liệu; chỉ tốn công chẩn đoán, và thường chạy lại là rõ.
  file: `db/scripts/cach-ly.sh`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo CHỈ DẪN thay vì ĐẦU RA): bài 'every kind of object' đọc hằng LOAI_VAT mà bộ chạy không dùng**
  Người dùng thấy gì: Nếu sau này phép so bản sao được thêm một loại đối tượng mới mà quên khai báo, bài kiểm vẫn xanh dù loại đó chưa được thử.
  Căn cứ: Hiện mọi loại đều đã được thử, không lộ dữ liệu; chỉ đáng lo khi có người mở rộng phép so.
  file: `tests/db/cach-ly-ban-mau.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): judge của E10 chỉ đòi «không đỏ» và «không quá trần», không đòi hai ca đã thật sự chạy và đạt**
  Người dùng thấy gì: Phép đo dưới tải nặng không đòi hai bài kiểm chính phải thật sự chạy và đạt. Một bài bị bỏ qua vẫn được tính là nhanh và đạt.
  Căn cứ: Không chạm người dùng cuối hay dữ liệu, nhưng làm yếu bằng chứng nghiệm thu; người quyết nên đối chiếu rằng hai bài đó đã chạy trong lượt đã ghi.
  file: `_acceptance/cach-ly-khong-do-oan/rang/tai-bon-luong.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
