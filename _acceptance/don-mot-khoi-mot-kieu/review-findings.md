# Review findings: don-mot-khoi-mot-kieu (round 1)

## Trong hợp đồng

- **Nút lọc «Tình trạng» ở Căn chờ khớp mất bộ lọc khi bấm Lùi, rồi tự xoá `?match=` khỏi địa chỉ** — `src/modules/company-config/ui/layer-screen.tsx:241` · medium · AC: AC-5
  `opening` chỉ khởi tạo một lần từ prop `match`, tức searchParams mà máy chủ đọc lúc tải trang. Khi chọn trạng thái, `writeMatchAddress` (match-address.ts:16) chỉ gọi `history.replaceState`. Next giữ nguyên cây và payload RSC cũ của mục lịch sử đó, nên payload trong bộ đệm vẫn mang `match` cũ.  Kịch bản: mở /settings/pending-units, chọn «Chờ khớp» (địa chỉ thành ?match=waiting), bấm sang màn khác hoặc phần cài đặt khác, rồi bấm Lùi.  Kết quả: địa chỉ là ?match=waiting nhưng component dựng lại với `match` = undefined, nên lưới mở không lọc và hiện đủ mọi căn. Ngay sau đó DataRegion báo view với bộ lọc rỗng. Effect ở dòng 262-264 (`if (byState && view) writeMatchAddress(...)`) gọi writeMatchAddress(null) và xoá luôn `match` khỏi địa chỉ. Bộ lọc mất mà không báo gì, tải lại cũng không lấy lại được. Chiều ngược cũng sai: mở bằng ?match=waiting, bỏ lọc, rời đi rồi Lùi thì bộ lọc đã bỏ quay lại. Cả hai trái AC-5 («giữ trong địa chỉ»).  Đã kiểm: dựng một app Next tối thiểu bằng đúng bản Next 16.4.6 của kho, cùng khuôn rewrite `/s/:part` -> `?part=`, component có key={part}, useState(match) và replaceState. Sau goBack, URL là /s/x?match=waiting nhưng prop nhận được là undefined, ở cả ba lượt thử (sang trang khác, sang part khác, và chờ 32 giây rồi mới Lùi). Bước effect xoá `match` là suy từ mã, chưa chạy trên màn thật. Bài e2e «pending · the quick filter…» chỉ thử `page.reload()`, không thử goBack nên không bắt được.  Hướng sửa: lúc mount, đọc trạng thái từ địa chỉ hiện tại (useSearchParams hoặc window.location) thay vì từ prop đã đệm, và thêm ca goBack.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **design/behaviors.md không được cập nhật theo hai hành vi dùng chung mà hàng này chốt**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người dựng màn sau đọc tài liệu quy ước sẽ không biết nút lọc theo tình trạng và kiểu nút chọn một đã là chuẩn chung, nên có thể làm lệch lại.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu lúc này, và bổ sung tài liệu sau rất rẻ.
  file: `design/behaviors.md`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): E16 chỉ đòi «không in dòng lệch» trong khi bước chấm khuôn không đo được tệp nào của nhóm luong-nhieu-buoc**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào từ chỗ này. Phép kiểm bố cục cho màn Nạp tệp báo đạt dù không đo được màn ấy, nên nếu bố cục lệch thì không ai được báo.
  Căn cứ: Chỉ là khoảng trống của việc kiểm tra, không chạm dữ liệu; nên ghi lại để người ký biết phần này chưa được đo.
  file: `_acceptance/don-mot-khoi-mot-kieu/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): «writes = 0» ở ca «chế độ gọi, 1440» không bao giờ có thể khác 0**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào từ chỗ này. Ở chế độ gọi trên màn rộng, bài kiểm không thể phát hiện nếu có một lần lưu xảy ra ngoài ý muốn.
  Căn cứ: Chưa thấy dữ liệu nào bị ghi sai; đây là điểm mù của bài kiểm, siết lại sau được.
  file: `tests/e2e/nut-luu-dung-cho.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): 8 trong 16 ô «màn dựng lại» là cùng một ca với chuỗi key gõ tay**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào từ chỗ này. Bốn việc như tìm căn, chọn toà, bấm lọc trạng thái, mở góc nhìn đã lưu chưa được kiểm riêng trên trang thật, nên nếu một việc làm mất nội dung đang nhập thì bài kiểm không báo.
  Căn cứ: Độ phủ được tuyên rộng hơn thực đo nhưng chưa thấy lỗi cụ thể; người ký cần biết, còn bổ sung sau được.
  file: `tests/don-mot-kieu/call-memory.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): watchWrites chỉ được so với danh sách rỗng, không có ca nào chứng minh nó bắt được một lần ghi**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào từ chỗ này. Các bài kiểm khẳng định không có gì bị lưu khi rời màn, nhưng chưa chứng minh chúng thấy được một lần lưu thật.
  Căn cứ: Chưa có dấu hiệu dữ liệu bị ghi sai; thiếu sót chỉ ở độ tin của bài kiểm và thêm đối chứng sau thì rẻ.
  file: `tests/e2e-db/don-mot-kieu.spec.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/6 lỗi rơi vào file không bộ đo nào phủ (design/behaviors.md, _acceptance/don-mot-khoi-mot-kieu/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
