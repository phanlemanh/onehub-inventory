# Review findings: hop-thu-canh-ho-so (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Khối `paths` của E1 và E3 bỏ sót chính bộ đo (`rang/chay.sh`, `rang/pha.mjs`) và vài tệp dựng cảnh, nên sửa bộ đo không làm eval chạy lại**
  Người dùng thấy gì: Người dùng chưa gặp gì trên màn hình. Nếu sau này cách đo bị sửa, kết quả đạt cũ vẫn có thể được giữ lại mà không đo lại.
  Căn cứ: Không ảnh hưởng người dùng và không lộ hay mất dữ liệu; rủi ro chỉ đến khi có người sửa cách đo sau vòng này, nên ghi lại là đủ.
  file: `_acceptance/hop-thu-canh-ho-so/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Bản đồ khuôn hứa đọc trọn tin từ 768, trái với OOS-1 và số đo trong hợp đồng**
  Người dùng thấy gì: Tài liệu thiết kế nói từ màn cỡ máy tính bảng cầm dọc đã đọc trọn được tin, trong khi có trường hợp ở cỡ ấy không thấy tin. Người làm các màn sau có thể tin vào một lời hứa rộng hơn thực tế.
  Căn cứ: Màn hình người dùng không đổi và không dính tới dữ liệu; đây là một câu trong tài liệu, sửa rẻ, giới hạn thật đã được ghi trong hợp đồng.
  file: `design/patterns/hop-thu.md`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): E4 xanh rỗng, bước chấm khuôn không đo tệp nào của nhóm hop-thu**
  Người dùng thấy gì: Một bước kiểm tra khuôn màn hình báo đạt nhưng thật ra không xem tệp giao diện nào của Hộp thư. Vì vậy không nên coi nó là bằng chứng rằng những chỗ khác vẫn như cũ.
  Căn cứ: Chưa thấy người dùng bị ảnh hưởng và không dính tới dữ liệu; phần giữ nguyên bố cục còn dựa vào cách làm và bộ kiểm chung, nhưng người ký cần biết bước này không chứng minh gì.
  file: `_acceptance/hop-thu-canh-ho-so/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): cảnh phím Tab không có đối chứng dương, và bộ phân loại gộp nút của danh sách vào «elsewhere»**
  Người dùng thấy gì: Bài kiểm tra phím Tab có thể vẫn báo đạt dù con trỏ dừng vào một nút của danh sách đã cất. Người dùng bàn phím chỉ bị ảnh hưởng nếu lỗi ấy thật sự xảy ra, và phát hiện này chưa cho thấy điều đó.
  Căn cứ: Đây là lỗ hổng trong cách đo chứ chưa phải lỗi người dùng thấy, không mất hay lộ dữ liệu, và có thể làm chặt bài đo sau.
  file: `tests/e2e-db/hop-thu-canh-ho-so.spec.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/4 lỗi rơi vào file không bộ đo nào phủ (_acceptance/hop-thu-canh-ho-so/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
