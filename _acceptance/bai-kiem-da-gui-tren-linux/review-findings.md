# Review findings: bai-kiem-da-gui-tren-linux (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **`paths` of E2, E3 and E4 leave out the screens, labels and helpers they measure, so a signed record stays fresh when it should go stale**
  Người dùng thấy gì: Sau này nếu màn «Đã gửi», dữ liệu mẫu hay tên nhãn thay đổi, hồ sơ này có thể vẫn được coi là còn mới và không ai được nhắc đo lại.
  Căn cứ: Người dùng cuối không thấy gì khác và không lộ hay mất dữ liệu; rủi ro là một kết quả cũ được tin thêm, bổ sung sau thì rẻ.
  file: `_acceptance/bai-kiem-da-gui-tren-linux/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Header comment of thu.mjs states the old time limit of the axe parts**
  Người dùng thấy gì: Người đọc ghi chú của công cụ đo có thể tưởng mức giờ cho phép rộng hơn thực tế; kết quả đo không đổi.
  Căn cứ: Hậu quả rất nhẹ, không chạm người dùng hay dữ liệu, sửa sau rất rẻ.
  file: `_acceptance/bai-kiem-da-gui-tren-linux/rang/thu.mjs`
  severity: low
  Đề xuất: known-limits

- **E1 không thấy dòng chèn thêm làm tắt bài kiểm ở HEAD (return, continue, test.fail, comment khối), vẫn in «none gone or looser at HEAD»**
  Người dùng thấy gì: Nếu sau này ai chèn một dòng làm bài kiểm bỏ qua một phần, phép canh của hồ sơ vẫn báo là không có gì bị nới, và lỗi của màn «Đã gửi» có thể lọt.
  Căn cứ: Hiện chưa có dòng nới nào lọt và người dùng chưa bị ảnh hưởng; người ký nên biết phép canh hẹp hơn lời nó in ra.
  file: `_acceptance/bai-kiem-da-gui-tren-linux/rang/doi.mjs`
  severity: medium
  Đề xuất: known-limits

- **run() bỏ qua mã thoát của Playwright và gỡ gác hydration, nên lượt Playwright báo đỏ vẫn được in là «green»**
  Người dùng thấy gì: Phép đo của hồ sơ có thể báo đạt trong khi máy kiểm tự động vẫn báo đỏ vì cảnh báo khi dựng trang hoặc lỗi chung của lượt chạy.
  Căn cứ: Người dùng không bị ảnh hưởng trực tiếp và máy kiểm tự động của nhánh chính vẫn bắt được, nhưng chỉ sau khi đã gộp.
  file: `_acceptance/bai-kiem-da-gui-tren-linux/rang/thu.mjs`
  severity: medium
  Đề xuất: known-limits

- **paths của E2, E3, E4 thiếu mã và tệp mà phép đo thật sự đọc, nên kết quả cũ có thể được coi là còn mới**
  Người dùng thấy gì: Sau này đổi màu chữ, màu nền hay khung của màn «Đã gửi», kết quả đo độ tương phản và lời cũ vẫn có thể được dùng lại mà không đo lại.
  Căn cứ: Không lộ hay mất dữ liệu; rủi ro là tin vào kết quả cũ, bổ sung sau thì rẻ.
  file: `_acceptance/bai-kiem-da-gui-tren-linux/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Lệnh `clean` chạy các phép kiểm khớp mã trước khi dọn, nên chính lỗi «break không còn khớp» làm hỏng cả bước dọn**
  Người dùng thấy gì: Khi một lượt đo hỏng hoặc bị ngắt giữa chừng, máy chấm có thể còn sót bản sao tạm và tiến trình chạy nền phải dọn tay.
  Căn cứ: Chỉ ảnh hưởng máy chấm trong trường hợp hiếm, không chạm người dùng hay dữ liệu thật, dọn tay được.
  file: `_acceptance/bai-kiem-da-gui-tren-linux/rang/thu.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 — Tuyên quét LỚP nhưng chỉ có điểm-case: E1 nói «không có dòng nới nào thêm» ở HEAD nhưng chỉ dò một danh sách từ khoá**
  Người dùng thấy gì: Phép canh nói rằng bài kiểm không bị nới thêm, nhưng nó chỉ nhận ra vài kiểu nới; một kiểu khác thêm sau này sẽ không bị phát hiện.
  Căn cứ: Hiện chưa có gì lọt và người dùng không bị ảnh hưởng; ghi lại để người ký không tin phép canh hơn mức nó làm được.
  file: `_acceptance/bai-kiem-da-gui-tren-linux/rang/doi.mjs`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/7 lỗi rơi vào file không bộ đo nào phủ (_acceptance/bai-kiem-da-gui-tren-linux/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
