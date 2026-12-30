# Review findings: bai-kiem-hop-thu-do-dung-cho (round 2)

## Trong hợp đồng

Không có mục nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **AC-4 vẫn hứa so với `main`, nhưng E4 nay so với commit cuối của #480; hợp đồng chưa được sửa theo và không có máy nào buộc chạy lại trước khi gộp**
  Người dùng thấy gì: Phép kiểm «chỉ sửa bài kiểm» hiện so với phần việc nằm ngay bên dưới chưa được gộp, chưa phải so với bản chính. Người ký cần biết phải đo lại với bản chính trước khi gộp, vì chưa có gì tự động buộc làm việc đó.
  Căn cứ: Người dùng sản phẩm không bị ảnh hưởng và không lộ dữ liệu, nhưng nên ghi rõ trên thẻ rằng đo lại với bản chính là điều kiện để gộp, vì việc này hiện chỉ dựa vào người nhớ.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
  severity: medium
  Đề xuất: known-limits

- **chay.sh thoát 1 khi không dựng được Postgres, trái với quy ước mã thoát ghi ở đầu tệp (2 = không đo được gì)**
  Người dùng thấy gì: Khi máy không dựng được cơ sở dữ liệu để chạy thử, kết quả trông giống như bài kiểm bị đỏ, dù thật ra chưa bài nào chạy. Người đọc có thể đi tìm lỗi ở chỗ không có lỗi.
  Căn cứ: Hậu quả nhẹ, không chạm người dùng sản phẩm hay dữ liệu, chỉ tốn công đọc nhật ký rồi chạy lại, và sửa sau rẻ.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

- **evidence-report.md nói có 9 mục ngoài hợp đồng, nhưng review-findings.md và run-log.jsonl chỉ có 8**
  Người dùng thấy gì: Báo cáo nói có 9 mục chờ quyết nhưng danh sách chỉ có 8. Người ký có thể đi tìm một mục không tồn tại hoặc nghĩ có mục đã bị bỏ sót.
  Căn cứ: Chỉ là sai con số trong hồ sơ, không ảnh hưởng người dùng hay dữ liệu, và chỉnh lại rất rẻ.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/evidence-report.md`
  severity: low
  Đề xuất: known-limits

- **vung.mjs liệt tệp đổi mà không tắt nhận diện đổi tên: tệp bị dời khỏi src/ vào thư mục hồ sơ thì E4 vẫn báo 0 faults**
  Người dùng thấy gì: Nếu có ai dời một tệp của sản phẩm vào thư mục hồ sơ, phép kiểm «chỉ sửa bài kiểm» sẽ không phát hiện. Lần này không có tệp nào bị dời hay xoá.
  Căn cứ: Lần này người dùng không bị ảnh hưởng và kết quả vẫn đúng; rủi ro chỉ xuất hiện nếu phép đo được dùng lại cho thay đổi có dời tệp.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» thay cho quan hệ): vung.mjs coi câu kiểm còn nguyên khi chữ của nó nằm ở bất kỳ dòng thêm nào, và miễn hẳn hai câu REWRITTEN**
  Người dùng thấy gì: Phép kiểm «không bớt điều phải kiểm» có thể vẫn xanh dù một câu kiểm quan trọng bị xoá. Ở bản này các câu ấy vẫn còn.
  Căn cứ: Người dùng không gặp gì ở lần này và không lộ dữ liệu; việc không câu kiểm nào mất cần người xem lại bằng mắt, còn làm phép đo chặt hơn thì tốn công hơn.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): --thu đưa mảng bịa thẳng vào faults(), và 7 cảnh kho tạm mới cũng không đi qua bộ tách dòng của git diff**
  Người dùng thấy gì: Phần kiểm tra chính công cụ đo không phát hiện được nếu công cụ ngừng đọc các dòng bị bỏ hay bị thêm. Khi đó kết quả vẫn báo xanh.
  Căn cứ: Không chạm người dùng sản phẩm hay dữ liệu, chỉ làm giảm độ tin của một phép kiểm phạm vi, và có thể củng cố sau mà không ảnh hưởng gì đang chạy.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): --thu nói «each kind of thing it must catch», nhưng nhiều loại không có ca và test.describe.skip lọt thật**
  Người dùng thấy gì: Nếu có ai tắt cả một nhóm bài kiểm, phép kiểm phạm vi có thể không phát hiện. Không có dấu hiệu lần này có nhóm nào bị tắt.
  Căn cứ: Người dùng không bị ảnh hưởng ở lần này và không lộ dữ liệu; rủi ro là về sau một nhóm bài bị tắt lọt qua, có thể bù bằng việc người duyệt xem thay đổi.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
  severity: medium
  Đề xuất: known-limits

- **E2 `paths` lists two helper files the test never imports and leaves out the ones it does, so a later change will not mark the evidence stale (r1 · tệp đã đổi)**
  Người dùng thấy gì: Sau này màn Hôm nay hoặc phần dùng chung của các bài kiểm đổi mà kết quả kiểm cũ vẫn được coi là còn đúng, nên một lỗi mới có thể lọt tới người dùng vì không ai đo lại.
  Căn cứ: Hôm nay người dùng không bị ảnh hưởng và không mất hay lộ dữ liệu; rủi ro chỉ đến ở lần sửa sau, và bổ sung sau thì rẻ.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **The new "said twice" check can pass before the page has drawn the re-read, so it does not reliably guard against a duplicate line (r1)**
  Người dùng thấy gì: Nếu sau này trang hiện hai dòng «Đã ghi» cho cùng một lần ghi, bài kiểm có thể vẫn xanh và người dùng thấy dòng lặp, dễ tưởng mình đã ghi hai lần.
  Căn cứ: Dữ liệu không bị ghi trùng vì phần đó được kiểm riêng, hậu quả chỉ là hiển thị, tải lại trang là xem lại được, và siết phép kiểm sau này rẻ.
  file: `tests/e2e-db/goi-y-tra-loi-dut.ts`
  severity: medium
  Đề xuất: known-limits

- **Phép «said twice» đọc trang trước khi lần đọc lại được vẽ, nên dòng «Đã ghi» bị lặp vẫn xanh (r1)**
  Người dùng thấy gì: Trang có thể hiện lặp dòng «Đã ghi» mà bài kiểm không phát hiện, khiến người dùng tưởng có hai lần ghi.
  Căn cứ: Không mất, lộ hay ghi trùng dữ liệu, chỉ là rủi ro hiển thị nếu sản phẩm đổi về sau, và sửa phép kiểm sau này rẻ.
  file: `tests/e2e-db/goi-y-tra-loi-san.ts`
  severity: medium
  Đề xuất: known-limits

- **vung.mjs miễn vô điều kiện hai câu «viết lại»: xoá hẳn chúng thì E4 vẫn báo 0 faults (r1 · tệp đã đổi)**
  Người dùng thấy gì: Công cụ soát «không bớt điều phải kiểm» sẽ không báo nếu hai câu kiểm được viết lại bị xoá hẳn. Hiện cả hai vẫn còn nên người dùng chưa bị gì.
  Căn cứ: Chưa câu kiểm nào mất, không đụng tới dữ liệu người dùng, và người duyệt có thể tự đối chiếu hai câu ấy.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» thay cho quan hệ): vung.mjs coi câu kiểm còn nguyên chỉ vì chữ của nó nằm đâu đó trong các dòng thêm (r1 · tệp đã đổi)**
  Người dùng thấy gì: Công cụ soát có thể báo không mất câu kiểm nào dù thật ra có câu đã bị bỏ, nên lời bảo đảm «không bớt điều phải kiểm» yếu hơn vẻ ngoài.
  Căn cứ: Chưa thấy câu kiểm nào thật sự mất và không đụng tới dữ liệu người dùng; người duyệt nên đọc phần thay đổi của bài kiểm thay vì chỉ tin công cụ.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): --thu đưa thẳng mảng bịa vào faults(), không đi qua git diff và bộ tách dòng (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu công cụ soát hỏng ở bước đọc phần thay đổi, nó vẫn báo không có lỗi và không ai biết là nó chẳng soát gì.
  Căn cứ: Đây là rủi ro của công cụ kiểm chứ không phải lỗi đang xảy ra trong sản phẩm, không đụng tới dữ liệu, và bổ sung sau thì rẻ.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): «said twice» được hỏi trước khi trang kịp vẽ lần đọc lại, và không có chiều đỏ nào (r1)**
  Người dùng thấy gì: Bài kiểm có thể xanh dù trang hiện hai dòng «Đã ghi» sau khi tự đọc lại, và người dùng sẽ là người đầu tiên thấy.
  Căn cứ: Chỉ là hiển thị, không ghi trùng dữ liệu, tải lại trang là xem lại được, và sửa phép kiểm sau này rẻ.
  file: `tests/e2e-db/goi-y-tra-loi-dut.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): --thu nói «each kind of thing it must catch» nhưng bỏ trống nhiều loại, và test.describe.skip lọt thật (r1 · tệp đã đổi)**
  Người dùng thấy gì: Công cụ soát không nhận ra khi cả một nhóm bài kiểm bị tắt, nên một phần sản phẩm có thể ngừng được kiểm mà vẫn báo ổn.
  Căn cứ: Chưa thấy bài nào bị tắt trong lần thay đổi này và không đụng tới dữ liệu người dùng; bổ sung công cụ sau thì rẻ.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
