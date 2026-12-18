# Tách bộ dò số điện thoại khỏi NT-C (sau vòng 3)

Vòng 3 không đạt vì bộ dò: `make check` đỏ ở `tests/tin-rao-gia-tri-rieng.test.ts:581` (G-2811-91). Ô bedroomsTotal «2147483647» bị
hỏi «có thể là số điện thoại», đúng như AC-5(b) đòi, nên AC-5 mâu thuẫn với bài biên của hàng kia. Ở Hỏi-2, chủ kho đã chọn trước: vòng 3 còn
hỏng vì bộ dò thì tách bộ dò thành hàng riêng, không có vòng 4. Giám sát duyệt cách tách dưới đây ngày 18/12; chủ kho duyệt ở Cổng Bằng chứng.

- Mã đầy đủ của bộ dò, cả lớp che bản ghi, nằm ở commit `a056343ea`. Hàng mới `nap-tep-so-dien-thoai-trong-o` bắt đầu từ đó.
- Main (3b016c4a1) chưa có `personal-cell.ts` và không che gì trong bản ghi nạp. Vì vậy cả lớp che đi theo bộ dò, kể cả lỗi HIGH t3 của vòng 3
  (keptCell và markValue đọc khác nhau). Phần còn lại không mang đường che nào: số điện thoại trong ô vào tin như main hôm nay.
- Gỡ khỏi nhánh này bằng commit mới, không sửa lịch sử:
  - `src/modules/imports/personal-cell.ts`;
  - các móc AC-5 trong `mark.ts`, `table.ts`, `store.ts`, `column-facts.ts`;
  - phần AC-5 của `ui/value-questions.tsx`, `ui/copy.ts`, `ui/asked-reasons.tsx`;
  - phần dữ liệu người của `tests/nhap-tep-gia-tri-dong.test.ts`, và toàn bộ `tests/nhap-tep-gia-tri-luoi-doc-lap.test.ts`;
  - ca «personal data stays out» của `tests/db/nhap-tep-gia-tri.db.test.ts`, ca thứ hai của `tests/e2e-db/nhap-tep-gia-tri.spec.ts`, và
    `tests/fixtures/nhap-excel/gia-tri/khong-chac.csv`;
  - luật `personal-data-stays-out` của `ontology/entities/ImportRun.yaml` và đoạn tương ứng của `wiki/entities/import-run.md`, trả về chữ của main.
- Hợp đồng bỏ AC-5. Phép đo bỏ nửa dữ liệu người của E2, cùng E4 và E12; ảnh E8 «khong-chac» cũng bỏ.
- Sau khi gỡ: chạy suite hẹp; chạy thử trên mini đủ mọi bộ kiểm của `suite_keys`, kể cả `make check`; xanh thì xin s4 và chấm phần còn lại một vòng.
- Hàng mới mang theo: AC-5; lỗi HIGH t3; chữ «tin» so với `ontology/labels.yaml` (Listing có pref «Hàng», avoid «Tin»); và ca 2147483647 của G-2811-91.
