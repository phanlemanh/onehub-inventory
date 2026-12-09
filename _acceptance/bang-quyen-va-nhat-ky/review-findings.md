# Review findings: bang-quyen-va-nhat-ky (round 3)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Prototype page uses two different value sets for the same ?kind= query word**
  Người dùng thấy gì: Trên trang xem thử thiết kế, cùng một đường dẫn lọc loại có thể cho kết quả khác nhau giữa các phương án: bấm lọc «Mở số» ở phương án này rồi chuyển sang phương án kia thì quay về «Tất cả». Trang thật của người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ ảnh hưởng trang xem thử nội bộ của nhóm thiết kế, không mất dữ liệu, tải lại là hết, và sửa sau rẻ hay đắt đều không đáng kể.
  file: `src/app/(app)/proto/[slug]/bang-quyen-va-nhat-ky.tsx`
  severity: low
  Đề xuất: known-limits

- **Comment says every query word in the repo is English, but the contacts list still uses ?loai=**
  Người dùng thấy gì: Người dùng không thấy gì khác; chỉ là một ghi chú nội bộ nói sai rằng mọi đường dẫn lọc trong sản phẩm đều bằng tiếng Anh, trong khi danh bạ vẫn dùng chữ tiếng Việt.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ có nguy cơ người viết mã sau hiểu nhầm, sửa bất cứ lúc nào cũng rẻ.
  file: `src/modules/identity/admin-log.ts`
  severity: low
  Đề xuất: known-limits

- **New admin log uses Vietnamese address and API words (?loai=, ?sau=), and E7 locks them in, in the same diff that moved 12b to English words (r2 · tệp đã đổi)**
  Người dùng thấy gì: Bộ lọc và nút «Xem thêm» của nhật ký quản trị dùng từ tiếng Việt trên địa chỉ, trái với quy ước từ tiếng Anh vừa áp cho các màn khác. Người dùng không thấy khác biệt, nhưng đường API công khai sẽ khó đổi hơn khi đã có người dùng.
  Căn cứ: Đã xử lý trong hàng, trước lượt chấm 3: anh chọn «Từ khoá nhật ký: đổi ngay» (d-20261209T124053Z-48); địa chỉ và đường lấy dữ liệu nay dùng ?kind= và ?after=, từ cũ bị từ chối, và E7 xanh trên từ mới ở lượt 3. Không còn gì để sửa hay tách việc.
  file: `_acceptance/bang-quyen-va-nhat-ky/evals.yaml`
  severity: medium
  Đề xuất: wont-fix — đã sửa ngay trong hàng theo lời chủ kho (d-48), không mở việc mới

- **The 19a grading script passes when its test filter matches nothing, though its header says every case fails on zero tests (r2)**
  Người dùng thấy gì: Nếu ai đó đổi tên một nhóm bài kiểm ở phần nhật ký hay bảng quyền, vài phép chấm vẫn báo xanh dù không bài nào chạy. Người dùng cuối không thấy gì, nhưng bộ chấm có thể báo đạt khi chưa kiểm gì.
  Căn cứ: Chỉ làm bộ chấm kém tin cậy khi có người đổi tên bài, không làm mất hay lộ dữ liệu của người dùng; sửa rẻ nhưng không cấp bách.
  file: `_acceptance/bang-quyen-va-nhat-ky/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **The 12b read-scan misses `(await searchParams).<word>`, a pattern already used in this same diff (r2)**
  Người dùng thấy gì: Phép dò từ khoá cũ trên địa chỉ bỏ sót một kiểu viết, nên một trang dùng lại từ tiếng Việt cũ có thể lọt mà không bị báo. Người dùng không bị ảnh hưởng trực tiếp.
  Căn cứ: Chỉ là lỗ hổng của công cụ dò ở hàng khác, nhẹ với người dùng, và có thể vá sau khi gặp ca thật.
  file: `_acceptance/english-query-words-12b/rang/doc-tach-khoa.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): các ca chỉ lọc bằng vitest -t vẫn thoát 0 khi không bài nào chạy, trái với lời ở đầu tệp «Each case fails on zero tests run» (r2)**
  Người dùng thấy gì: Bộ chấm có thể báo xanh cho một số phép kiểm về nhật ký quản trị mà thật ra không bài nào chạy, vì không có phép đếm số bài đã chạy. Người dùng cuối không thấy gì.
  Căn cứ: Chỉ làm giảm độ tin của bộ chấm khi tên bài bị đổi, không chạm dữ liệu người dùng; gộp xử lý cùng lỗi tương tự.
  file: `_acceptance/bang-quyen-va-nhat-ky/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có một ca): doc-tach-khoa.mjs nói dò hai kiểu đọc với đủ chín từ, nhưng không có ma trận tự kiểm, và chiều đỏ chỉ có một ca (r2)**
  Người dùng thấy gì: Phép dò từ tiếng Việt cũ trên địa chỉ mới chứng minh là bắt được một ca trong chín từ và hai kiểu đọc. Người dùng không thấy ảnh hưởng, chỉ là độ chắc của phép dò chưa được chứng đủ.
  Căn cứ: Là thiếu bằng chứng cho công cụ kiểm của hàng khác, không gây hại cho người dùng, và bổ sung ca thử sau cũng không đắt.
  file: `_acceptance/english-query-words-12b/rang/doc-tach-khoa.mjs`
  severity: low
  Đề xuất: known-limits

- **The permission-table rule is written twice: the prototype keeps its own copy after the real module was added (r1)**
  Người dùng thấy gì: Bản mẫu xem thử của trang Bảng quyền giữ một bản luật riêng nên có thể dần lệch so với trang thật. Người dùng thật của sàn không gặp điều này.
  Căn cứ: Chỉ ảnh hưởng bản mẫu dùng để duyệt, không ảnh hưởng dữ liệu hay trang người dùng thật, và sửa sau vẫn rẻ.
  file: `src/app/(app)/proto/[slug]/bang-quyen-va-nhat-ky-data.ts`
  severity: low
  Đề xuất: known-limits

- **Admin log read errors are swallowed with no log line (API handler) (r1 · tệp đã đổi)**
  Người dùng thấy gì: Khi nhật ký quản trị tải lỗi, người dùng chỉ thấy báo chưa tải được và đội vận hành không có dấu vết để tìm nguyên nhân.
  Căn cứ: Người dùng không mất dữ liệu và tải lại được, chỉ khó chẩn đoán lúc có sự cố; sửa sau rẻ.
  file: `src/modules/identity/admin-log-http.ts`
  severity: medium
  Đề xuất: known-limits

- **Admin log page swallows the first-page query error with no log (r1 · tệp đã đổi)**
  Người dùng thấy gì: Khi trang nhật ký quản trị mở lỗi, người dùng thấy câu báo lỗi nhưng không còn dấu vết nào để đội vận hành tra nguyên nhân.
  Căn cứ: Không mất dữ liệu, người dùng tải lại được; chỉ làm chẩn đoán sự cố chậm hơn và sửa sau rẻ.
  file: `src/app/(app)/settings/admin-log/page.tsx`
  severity: medium
  Đề xuất: known-limits

- **Permissions API swallows exceptions without logging (r1)**
  Người dùng thấy gì: Nếu bảng quyền lỗi, như thiếu tên một thao tác, người dùng chỉ thấy lỗi chung và không ai biết thao tác nào gây ra.
  Căn cứ: Chỉ làm khó chẩn đoán, không mất hay lộ dữ liệu, và bài kiểm nhãn của hàng đã bắt lỗi thiếu nhãn từ trước.
  file: `src/modules/identity/permission-page-http.ts`
  severity: low
  Đề xuất: known-limits

- **Page quietly falls back to «Tất cả» for an unknown ?loai=, while the API rejects it (r1 · tệp đã đổi)**
  Người dùng thấy gì: Gõ sai loại lọc trên địa chỉ thì trang vẫn hiện toàn bộ nhật ký, trong khi đường lấy dữ liệu từ chối.
  Căn cứ: Hậu quả nhẹ, người dùng chỉ thấy danh sách đầy đủ thay vì báo lỗi, không lộ hay mất dữ liệu.
  file: `src/app/(app)/settings/admin-log/page.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): ca «hai dòng cùng lúc ở mép trang» chỉ chạy trên cơ sở dữ liệu giả, và bản giả tự viết lại phép so (at, id) (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa có bằng chứng trên cơ sở dữ liệu thật rằng hai dòng nhật ký cùng một lúc ở mép trang không bị lặp hay mất khi bấm Xem thêm.
  Căn cứ: Trường hợp hiếm và có thể chỉ làm lệch một dòng khi xem thêm, người dùng tải lại được; thêm bài đo sau không đắt.
  file: `tests/admin-log.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 và 3 (đo chỉ dẫn thay vì đầu ra; kiểm chuỗi có mặt): bài «the runner turns red» chỉ đọc chữ trong tệp chạy và tệp SQL (r1)**
  Người dùng thấy gì: Một bài kiểm chỉ đọc chữ trong tệp chứ chưa tự chứng minh bộ cách ly báo đỏ khi nhật ký bị đọc chéo sàn. Phép đo thật vẫn nằm ở bộ cách ly.
  Căn cứ: Phép đo thật đã có ở chỗ khác nên không ai mất gì, chỉ thừa một bài yếu; sửa đắt hơn lợi ích.
  file: `tests/db/cach-ly.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (kiểm âm tính một mình): «không phần tử điều khiển» trên bảng quyền không có ca phá đối chứng, trái với lời đầu tệp (r1 · tệp đã đổi)**
  Người dùng thấy gì: Có thể có người thêm một nút sửa kiểu lạ vào trang Bảng quyền mà bài kiểm vẫn không báo, dù trang phải chỉ đọc.
  Căn cứ: Rủi ro chỉ xảy ra nếu sau này ai đó cố ý thêm điều khiển, không ảnh hưởng người dùng hôm nay và dễ bổ sung sau.
  file: `tests/bang-quyen-va-nhat-ky.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (kiểm âm tính một mình): lời hứa «tên thao tác xuống dòng, không bị cắt» chỉ được đo bằng «trang không cuộn ngang» (r1 · tệp đã đổi)**
  Người dùng thấy gì: Tên thao tác dài trên màn nhỏ có thể bị cắt mà bài kiểm vẫn không phát hiện, vì chỉ đo việc trang không cuộn ngang.
  Căn cứ: Chỉ ảnh hưởng cách hiện chữ trên màn hẹp, không mất dữ liệu; người xem vẫn đoán được tên và sửa sau rẻ.
  file: `tests/e2e/bang-quyen-va-nhat-ky.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét cả lớp nhưng chỉ có ca điểm): «mỗi dòng nêu các vai được làm và phạm vi» chỉ đối chiếu chữ hiển thị của 4 dòng viết tay (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chữ hiển thị của 41 trong 45 dòng quyền chưa được kiểm tự động, nên một dòng ghi sai vai trên trang có thể không bị bắt.
  Căn cứ: Ô quyền được dựng thẳng từ bảng quyền sinh và hàm dựng đã được quét đủ, nên khả năng sai thấp; thêm phép quét sau không đắt.
  file: `tests/bang-quyen-va-nhat-ky.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Real permission page at 1440 is narrower than the chosen option, so four-role rows wrap to a second line**
  Người dùng thấy gì: Trên trang Bảng quyền thật ở màn rộng, cột nội dung hẹp hơn ảnh lối A anh đã chọn: dòng có bốn vai xuống tầng hai, dòng ngắn vẫn nằm bên phải, nên một trang có hai dáng dòng. Vẫn đọc đủ vai và phạm vi. Ảnh cạnh nhau: evidence/E10U-ngoai-18-1440-dong-bon-vai.png.
  Căn cứ: Độ rộng ấy là của khuôn trang cài đặt dùng chung cho mọi trang Cài đặt; nới riêng một trang là tách khuôn, nới chung là đổi mọi trang — việc của một hàng riêng, không mất hay lộ dữ liệu.
  file: `src/modules/identity/ui/permission-table.tsx`
  severity: low
  Đề xuất: known-limits

- **At 360 a role's scope breaks across lines («Toàn / sàn»)**
  Người dùng thấy gì: Trên điện thoại, câu vai của một dòng quyền xuống dòng giữa hai chữ của một phạm vi («Quản trị sàn: Toàn» rồi «sàn» ở dòng sau), có dòng mới mở đầu bằng dấu «·». Chữ không bị cắt nhưng đọc kém gọn. Ảnh: evidence/E10U-ngoai-19-360-toan-san-tach-dong.png.
  Căn cứ: Sửa nhỏ (giữ mỗi cặp «vai: phạm vi» liền một khối khi xuống dòng) nhưng là đổi mã sau lượt chấm cuối, nên phải đi bằng một hàng riêng có phép đo của nó.
  file: `src/modules/identity/ui/permission-table.tsx`
  severity: low
  Đề xuất: new-contract

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
