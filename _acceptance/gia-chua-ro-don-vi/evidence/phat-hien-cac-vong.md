# Phát hiện của bốn vòng chấm: mục nào còn mở

Vòng bốn chấm lại từ đầu, không mang mục cũ sang (`--no-carry`), nên `review-findings.md` chỉ có mục của vòng bốn. Bảng này gom đủ mười chín mục đã ghi trong `run-log.jsonl`. Cột «Nay» đối chiếu bằng cách đọc mã và bài kiểm ở `314c2ab6c`, ngày 28/12.

| Vòng | Mục | Nay |
| --- | --- | --- |
| 1 | Bỏ trống Đơn vị giá mà `8,000` vẫn bị ghi 8 tỷ (AC-6) | đã sửa trước vòng hai (-51) |
| 1 | `paths` trong evals.yaml thiếu tệp | đã bổ sung (-54) |
| 1 | Dòng «Hiểu là: …» ở hồ sơ căn chưa gắn với ô giá cho trình đọc màn hình | **còn mở** |
| 1 | Câu riêng của một giá vẫn ghi lý do đang hỏi dù đã trả lời | **còn mở**, trùng mục thứ nhất của vòng bốn |
| 1 | Bài quét chỗ gọi `readPrice` gộp theo tệp và tên biến | đã siết: đếm số lần gọi (-54) |
| 1 | Hàng PriceLowered xanh cả khi gỡ luật | đã siết, có phép phá riêng (-54) |
| 1 | Bản nháp thêm căn chưa đo trên màn | đã siết: đo trên màn thật (-54) |
| 1 | «Tệp sau vẫn hỏi» chỉ đo bằng cờ | đã siết: nạp tệp thứ hai trên Postgres (-54) |
| 2 | `priceBefore` chưa có trong ontology | đã ghi ở `ontology/entities/ImportRun.yaml`, commit `1d22cfc69` |
| 2 | Câu hỏi thừa sau khi trả lời riêng giá xa (AC-10) | đã sửa trước vòng ba (-59, -60) |
| 2 | Bảng thứ tự gõ thiếu ô giá của kết quả SAU «thực nhận» | đã siết ở `1d22cfc69`: mỗi thứ tự gõ ở cả hai ô giá |
| 2 | Bài «every caller…» bỏ lọt hàm bọc `priceOf` | đã siết ở `1d22cfc69`: bài tự tìm hàm bọc |
| 3 | Đi qua ô trả lời mà không gõ vẫn ghi giá riêng (AC-10) | đã sửa ở `e180a16fc` (-64) |
| 3 | `design/patterns/ho-so-can.md` chưa tả câu hỏi giá ở chân hồ sơ căn | **còn mở**, cố ý để lượt tài liệu cuối đợt (-49) |
| 3 | Bốn ca Enter của E2b không chứng minh câu hỏi đã hiện | đã siết ở `e180a16fc` |
| 3 | Lưới 2.288 cột xanh cả khi không có câu hỏi nào | đã siết ở `e180a16fc`: đếm số lần bấm |
| 3 | Nút của câu hỏi chỉ đo theo chiều ngang | đã siết ở `e180a16fc`: đo cả hai chiều |
| 4 | Câu riêng của một giá báo «Chưa đọc ra số tiền» dù đã trả lời | **còn mở**, `Ngoài-1` |
| 4 | Bảng thứ tự gõ thiếu ca phí môi giới ngoài khoảng khi chưa gõ giá, và ở các kết quả cuộc gọi khác | **còn mở**, `Ngoài-2` |

Còn mở thật: bốn việc. Hai việc của vòng bốn, dòng «Hiểu là: …» cho trình đọc màn hình, và tệp khuôn hồ sơ căn.
