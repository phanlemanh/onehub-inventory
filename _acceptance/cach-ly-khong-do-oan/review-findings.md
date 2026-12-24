# Review findings: cach-ly-khong-do-oan (round 3)

## Trong hợp đồng

Không có phát hiện nào trong hợp đồng ở round này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **bai.sh lọc ca bằng -t mà không đếm ca đã chạy: bộ lọc không khớp ca nào vẫn thoát 0**
  Người dùng thấy gì: Nếu sau này có người đổi tên ca kiểm cách ly giữa các sàn, phép đo nghiệm thu có thể vẫn báo đạt dù không kiểm gì. Hôm nay kết quả chưa sai và người dùng sản phẩm không thấy khác biệt.
  Căn cứ: Chưa có dữ liệu nào bị lộ hay mất và hành vi này đã có từ trước, nên ghi thành hạn chế đã biết; việc sửa nhỏ nếu người duyệt muốn làm sau.
  file: `_acceptance/cach-ly-khong-do-oan/bai.sh`
  severity: medium
  Đề xuất: known-limits

- **bai.sh thoát 0 khi bộ lọc tên ca không khớp ca nào, nên E1, E2, E4 tới E7 có thể báo đạt mà không chạy ca nào**
  Người dùng thấy gì: Phép đo nghiệm thu có thể báo đạt mà không chạy ca kiểm nào nếu tên ca bị đổi về sau. Hiện tại các tên vẫn khớp nên chưa có kết quả nào sai.
  Căn cứ: Rủi ro chỉ xảy ra khi có người đổi tên ca, không chạm dữ liệu hay sản phẩm đang chạy, nên ghi hạn chế đã biết là đủ.
  file: `_acceptance/cach-ly-khong-do-oan/bai.sh`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): bai.sh coi «vitest thoát 0» là đạt, không đòi bộ lọc -t khớp được ca nào**
  Người dùng thấy gì: Phép đo của vòng nghiệm thu chỉ biết không có ca nào đỏ, không biết có ca nào đã chạy. Về sau một lần đổi tên ca có thể khiến nó báo đạt mà không đo gì.
  Căn cứ: Hậu quả chỉ nằm ở bằng chứng nghiệm thu về sau, hôm nay chưa sai và không lộ dữ liệu, nên chấp nhận và ghi lại.
  file: `_acceptance/cach-ly-khong-do-oan/bai.sh`
  severity: medium
  Đề xuất: known-limits

- **Chú thích đầu evals.yaml nói mỗi eval có Postgres riêng, nhưng E4-E7 chạy trên Postgres chung của dãy c (r1 · tệp đã đổi)**
  Người dùng thấy gì: Ghi chú của hồ sơ nói mỗi phép đo chạy trên cơ sở dữ liệu riêng, nhưng bốn phép dùng chung một cái. Người chấm có thể tưởng chúng độc lập với nhau.
  Căn cứ: Người dùng sản phẩm không bị ảnh hưởng và không lộ dữ liệu; đây chỉ là ghi chú nội bộ sai, nên ghi lại hạn chế là đủ.
  file: `_acceptance/cach-ly-khong-do-oan/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **E10 báo đạt dù vitest của luồng cách ly thoát khác 0, hoặc hai ca được đo đã bị bỏ qua (r1)**
  Người dùng thấy gì: Phép đo dưới tải nặng có thể báo đạt dù một bài kiểm cách ly gặp lỗi lúc dọn dẹp hoặc không hề chạy. Người ký có thể tin là đã đo đủ trong khi chưa.
  Căn cứ: Không lộ dữ liệu và không chạm người dùng cuối, nhưng làm giảm độ tin của bằng chứng nghiệm thu; người quyết nên biết và đối chiếu kết quả từng bài của lượt đã ghi.
  file: `_acceptance/cach-ly-khong-do-oan/rang/tai-bon-luong.mjs`
  severity: medium
  Đề xuất: known-limits

- **E9 không thấy hạn giờ viết bằng biểu thức: âm thầm coi là 60 giây (r1)**
  Người dùng thấy gì: Công cụ canh việc nới giờ cho bài kiểm cách ly có thể không nhận ra một lần nới viết dưới dạng phép tính. Thay đổi hiện tại không bị ảnh hưởng.
  Căn cứ: Hôm nay không có hạn nào bị nới và không lộ dữ liệu; lỗ chỉ có hại nếu công cụ này được dùng lại cho một thay đổi sau.
  file: `_acceptance/cach-ly-khong-do-oan/rang/so-bai.mjs`
  severity: medium
  Đề xuất: known-limits

- **E9 không thấy ca bị tắt bằng skipIf/runIf (r1)**
  Người dùng thấy gì: Công cụ canh việc bài kiểm cách ly bị tắt không nhận ra kiểu tắt có điều kiện. Nếu sau này có bài bị tắt kiểu đó, nó vẫn báo đạt.
  Căn cứ: Chưa có bài nào được nêu là bị tắt nên chưa hại gì cho người dùng; rủi ro nằm ở những lần sửa sau, người quyết nên biết vì đây là bài canh việc tách dữ liệu giữa các sàn.
  file: `_acceptance/cach-ly-khong-do-oan/rang/so-bai.mjs`
  severity: medium
  Đề xuất: known-limits

- **Lỗi áp migration cho cơ sở so mẫu bị nuốt, rồi mọi tệp phá bị báo oan (r1)**
  Người dùng thấy gì: Khi bước chuẩn bị cơ sở dữ liệu bị lỗi, bộ kiểm cách ly báo hàng loạt lỗi ở chỗ khác mà không nói nguyên nhân thật. Người sửa lỗi sẽ mất thời gian tìm sai chỗ.
  Căn cứ: Lượt vẫn báo đỏ nên không lọt lỗi và không lộ dữ liệu; chỉ tốn công chẩn đoán, và thường chạy lại là rõ.
  file: `db/scripts/cach-ly.sh`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 (đo CHỈ DẪN thay vì ĐẦU RA): bài 'every kind of object' đọc hằng LOAI_VAT mà bộ chạy không dùng (r1)**
  Người dùng thấy gì: Nếu sau này phép so bản sao được thêm một loại đối tượng mới mà quên khai báo, bài kiểm vẫn xanh dù loại đó chưa được thử.
  Căn cứ: Hiện mọi loại đều đã được thử, không lộ dữ liệu; chỉ đáng lo khi có người mở rộng phép so.
  file: `tests/db/cach-ly-ban-mau.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): judge của E10 chỉ đòi «không đỏ» và «không quá trần», không đòi hai ca đã thật sự chạy và đạt (r1)**
  Người dùng thấy gì: Phép đo dưới tải nặng không đòi hai bài kiểm chính phải thật sự chạy và đạt. Một bài bị bỏ qua vẫn được tính là nhanh và đạt.
  Căn cứ: Không chạm người dùng cuối hay dữ liệu, nhưng làm yếu bằng chứng nghiệm thu; người quyết nên đối chiếu rằng hai bài đó đã chạy trong lượt đã ghi.
  file: `_acceptance/cach-ly-khong-do-oan/rang/tai-bon-luong.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
