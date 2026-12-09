# Review findings: bang-quyen-va-nhat-ky (round 1)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The permission-table rule is written twice: the prototype keeps its own copy after the real module was added**
  Người dùng thấy gì: Bản mẫu xem thử của trang Bảng quyền giữ một bản luật riêng nên có thể dần lệch so với trang thật. Người dùng thật của sàn không gặp điều này.
  Căn cứ: Chỉ ảnh hưởng bản mẫu dùng để duyệt, không ảnh hưởng dữ liệu hay trang người dùng thật, và sửa sau vẫn rẻ.
  file: `src/app/(app)/proto/[slug]/bang-quyen-va-nhat-ky-data.ts`
  severity: low
  Đề xuất: known-limits

- **Admin log read errors are swallowed with no log line (API handler)**
  Người dùng thấy gì: Khi nhật ký quản trị tải lỗi, người dùng chỉ thấy báo chưa tải được và đội vận hành không có dấu vết để tìm nguyên nhân.
  Căn cứ: Người dùng không mất dữ liệu và tải lại được, chỉ khó chẩn đoán lúc có sự cố; sửa sau rẻ.
  file: `src/modules/identity/admin-log-http.ts`
  severity: medium
  Đề xuất: known-limits

- **Admin log page swallows the first-page query error with no log**
  Người dùng thấy gì: Khi trang nhật ký quản trị mở lỗi, người dùng thấy câu báo lỗi nhưng không còn dấu vết nào để đội vận hành tra nguyên nhân.
  Căn cứ: Không mất dữ liệu, người dùng tải lại được; chỉ làm chẩn đoán sự cố chậm hơn và sửa sau rẻ.
  file: `src/app/(app)/settings/admin-log/page.tsx`
  severity: medium
  Đề xuất: known-limits

- **Permissions API swallows exceptions without logging**
  Người dùng thấy gì: Nếu bảng quyền lỗi, như thiếu tên một thao tác, người dùng chỉ thấy lỗi chung và không ai biết thao tác nào gây ra.
  Căn cứ: Chỉ làm khó chẩn đoán, không mất hay lộ dữ liệu, và bài kiểm nhãn của hàng đã bắt lỗi thiếu nhãn từ trước.
  file: `src/modules/identity/permission-page-http.ts`
  severity: low
  Đề xuất: known-limits

- **Page quietly falls back to «Tất cả» for an unknown ?loai=, while the API rejects it**
  Người dùng thấy gì: Gõ sai loại lọc trên địa chỉ thì trang vẫn hiện toàn bộ nhật ký, trong khi đường lấy dữ liệu từ chối.
  Căn cứ: Hậu quả nhẹ, người dùng chỉ thấy danh sách đầy đủ thay vì báo lỗi, không lộ hay mất dữ liệu.
  file: `src/app/(app)/settings/admin-log/page.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): ca «hai dòng cùng lúc ở mép trang» chỉ chạy trên cơ sở dữ liệu giả, và bản giả tự viết lại phép so (at, id)**
  Người dùng thấy gì: Chưa có bằng chứng trên cơ sở dữ liệu thật rằng hai dòng nhật ký cùng một lúc ở mép trang không bị lặp hay mất khi bấm Xem thêm.
  Căn cứ: Trường hợp hiếm và có thể chỉ làm lệch một dòng khi xem thêm, người dùng tải lại được; thêm bài đo sau không đắt.
  file: `tests/admin-log.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 và 3 (đo chỉ dẫn thay vì đầu ra; kiểm chuỗi có mặt): bài «the runner turns red» chỉ đọc chữ trong tệp chạy và tệp SQL**
  Người dùng thấy gì: Một bài kiểm chỉ đọc chữ trong tệp chứ chưa tự chứng minh bộ cách ly báo đỏ khi nhật ký bị đọc chéo sàn. Phép đo thật vẫn nằm ở bộ cách ly.
  Căn cứ: Phép đo thật đã có ở chỗ khác nên không ai mất gì, chỉ thừa một bài yếu; sửa đắt hơn lợi ích.
  file: `tests/db/cach-ly.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (kiểm âm tính một mình): «không phần tử điều khiển» trên bảng quyền không có ca phá đối chứng, trái với lời đầu tệp**
  Người dùng thấy gì: Có thể có người thêm một nút sửa kiểu lạ vào trang Bảng quyền mà bài kiểm vẫn không báo, dù trang phải chỉ đọc.
  Căn cứ: Rủi ro chỉ xảy ra nếu sau này ai đó cố ý thêm điều khiển, không ảnh hưởng người dùng hôm nay và dễ bổ sung sau.
  file: `tests/bang-quyen-va-nhat-ky.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (kiểm âm tính một mình): lời hứa «tên thao tác xuống dòng, không bị cắt» chỉ được đo bằng «trang không cuộn ngang»**
  Người dùng thấy gì: Tên thao tác dài trên màn nhỏ có thể bị cắt mà bài kiểm vẫn không phát hiện, vì chỉ đo việc trang không cuộn ngang.
  Căn cứ: Chỉ ảnh hưởng cách hiện chữ trên màn hẹp, không mất dữ liệu; người xem vẫn đoán được tên và sửa sau rẻ.
  file: `tests/e2e/bang-quyen-va-nhat-ky.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét cả lớp nhưng chỉ có ca điểm): «mỗi dòng nêu các vai được làm và phạm vi» chỉ đối chiếu chữ hiển thị của 4 dòng viết tay**
  Người dùng thấy gì: Chữ hiển thị của 41 trong 45 dòng quyền chưa được kiểm tự động, nên một dòng ghi sai vai trên trang có thể không bị bắt.
  Căn cứ: Ô quyền được dựng thẳng từ bảng quyền sinh và hàm dựng đã được quét đủ, nên khả năng sai thấp; thêm phép quét sau không đắt.
  file: `tests/bang-quyen-va-nhat-ky.test.tsx`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/10 lỗi rơi vào file không bộ đo nào phủ (src/app/(app)/proto/[slug]/bang-quyen-va-nhat-ky-data.ts, tests/admin-log.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
