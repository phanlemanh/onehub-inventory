# Review findings: bai-kiem-hop-thu-do-dung-cho (round 1)

Ghi chú về lượt chạy: E2 và E3 đỏ vì `make db-up` trùng tên container `onehub-inventory-db-dohien`, không phải vì một phép kiểm nào đỏ. `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/chay.sh:19` dựng Postgres mà không có bước hạ, còn `mk/db.mk:8` dùng tên container cố định theo lane.

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E2 `paths` lists two helper files the test never imports and leaves out the ones it does, so a later change will not mark the evidence stale**
  Người dùng thấy gì: Sau này màn Hôm nay hoặc phần dùng chung của các bài kiểm đổi mà kết quả kiểm cũ vẫn được coi là còn đúng, nên một lỗi mới có thể lọt tới người dùng vì không ai đo lại.
  Căn cứ: Hôm nay người dùng không bị ảnh hưởng và không mất hay lộ dữ liệu; rủi ro chỉ đến ở lần sửa sau, và bổ sung sau thì rẻ.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **The new "said twice" check can pass before the page has drawn the re-read, so it does not reliably guard against a duplicate line**
  Người dùng thấy gì: Nếu sau này trang hiện hai dòng «Đã ghi» cho cùng một lần ghi, bài kiểm có thể vẫn xanh và người dùng thấy dòng lặp, dễ tưởng mình đã ghi hai lần.
  Căn cứ: Dữ liệu không bị ghi trùng vì phần đó được kiểm riêng, hậu quả chỉ là hiển thị, tải lại trang là xem lại được, và siết phép kiểm sau này rẻ.
  file: `tests/e2e-db/goi-y-tra-loi-dut.ts`
  severity: medium
  Đề xuất: known-limits

- **Phép «said twice» đọc trang trước khi lần đọc lại được vẽ, nên dòng «Đã ghi» bị lặp vẫn xanh**
  Người dùng thấy gì: Trang có thể hiện lặp dòng «Đã ghi» mà bài kiểm không phát hiện, khiến người dùng tưởng có hai lần ghi.
  Căn cứ: Không mất, lộ hay ghi trùng dữ liệu, chỉ là rủi ro hiển thị nếu sản phẩm đổi về sau, và sửa phép kiểm sau này rẻ.
  file: `tests/e2e-db/goi-y-tra-loi-san.ts`
  severity: medium
  Đề xuất: known-limits

- **vung.mjs miễn vô điều kiện hai câu «viết lại»: xoá hẳn chúng thì E4 vẫn báo 0 faults**
  Người dùng thấy gì: Công cụ soát «không bớt điều phải kiểm» sẽ không báo nếu hai câu kiểm được viết lại bị xoá hẳn. Hiện cả hai vẫn còn nên người dùng chưa bị gì.
  Căn cứ: Chưa câu kiểm nào mất, không đụng tới dữ liệu người dùng, và người duyệt có thể tự đối chiếu hai câu ấy.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» thay cho quan hệ): vung.mjs coi câu kiểm còn nguyên chỉ vì chữ của nó nằm đâu đó trong các dòng thêm**
  Người dùng thấy gì: Công cụ soát có thể báo không mất câu kiểm nào dù thật ra có câu đã bị bỏ, nên lời bảo đảm «không bớt điều phải kiểm» yếu hơn vẻ ngoài.
  Căn cứ: Chưa thấy câu kiểm nào thật sự mất và không đụng tới dữ liệu người dùng; người duyệt nên đọc phần thay đổi của bài kiểm thay vì chỉ tin công cụ.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): --thu đưa thẳng mảng bịa vào faults(), không đi qua git diff và bộ tách dòng**
  Người dùng thấy gì: Nếu công cụ soát hỏng ở bước đọc phần thay đổi, nó vẫn báo không có lỗi và không ai biết là nó chẳng soát gì.
  Căn cứ: Đây là rủi ro của công cụ kiểm chứ không phải lỗi đang xảy ra trong sản phẩm, không đụng tới dữ liệu, và bổ sung sau thì rẻ.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): «said twice» được hỏi trước khi trang kịp vẽ lần đọc lại, và không có chiều đỏ nào**
  Người dùng thấy gì: Bài kiểm có thể xanh dù trang hiện hai dòng «Đã ghi» sau khi tự đọc lại, và người dùng sẽ là người đầu tiên thấy.
  Căn cứ: Chỉ là hiển thị, không ghi trùng dữ liệu, tải lại trang là xem lại được, và sửa phép kiểm sau này rẻ.
  file: `tests/e2e-db/goi-y-tra-loi-dut.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): --thu nói «each kind of thing it must catch» nhưng bỏ trống nhiều loại, và test.describe.skip lọt thật**
  Người dùng thấy gì: Công cụ soát không nhận ra khi cả một nhóm bài kiểm bị tắt, nên một phần sản phẩm có thể ngừng được kiểm mà vẫn báo ổn.
  Căn cứ: Chưa thấy bài nào bị tắt trong lần thay đổi này và không đụng tới dữ liệu người dùng; bổ sung công cụ sau thì rẻ.
  file: `_acceptance/bai-kiem-hop-thu-do-dung-cho/rang/vung.mjs`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
