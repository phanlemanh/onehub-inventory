# Vòng năm: bị trả lúc 1:00 ngày 02/01/2027, hai phép đỏ

- Commit chấm: `e1104a9b57728af81eabc5a795d023d8fdbc0051`, bản kit 3.12.0. Mở 23:38:36 ngày 01/01, xong 01:00 ngày 02/01. Bộ chung và các phép có Postgres hay trình duyệt chạy ở Mini M6.
- Kết quả của kit: `REJECT`. Đạt: 19 phép máy, `npm run build`, `make e2e`. Đỏ: `make check` và E17.
- Người đọc mã nêu 12 mục, không mục nào nặng. Bộ phân loại xếp cả 12 ngoài hợp đồng; với mục «hỏi lại», số đo ở dưới nói khác.

## Hai phép đỏ

| Phép | Vì sao đỏ | Có phải do mã của hàng không |
|---|---|---|
| `make check`, mã 2 | Bốn lỗi TS2307, chỉ trong `.next/types/validator.ts`: bản dựng cũ của hàng khác còn trên máy chấm, trỏ tới bốn cửa không có ở nhánh này | Không |
| E17 | Nội dung cả mười ảnh đúng như mong đợi. Ảnh được commit ở `53575d179`, mà E17 đòi ảnh chụp ở commit chấm | Chưa thấy lỗi màn nào |

- `make check` chạy lại riêng lúc 01:03 trên cùng máy, cùng commit, sau khi phép build đã viết lại tệp cũ: mã 0, 786 tệp, 24.929 ca qua, 8 bỏ qua. Lượt này nằm ngoài kit.
- Ảnh: lượt `chay.sh anh` lúc 22:56 ngày 01/01, trước vòng, đã ghi lại cả mười ảnh ở đúng `e1104a9b5`; mười băm SHA-256 trùng với mười ảnh trong hồ sơ. Dãy C đã không để nhật ký ấy vào chỗ người chấm đọc được.

Giám sát cho chạy lại đúng hai phép đỏ, cùng lượt, một lần, theo luật 48 mục 1 («chỉ chạy lại đúng phép đo đã đỏ»). Kết quả của cả hai lần đều giữ.

## Mục «hỏi lại»: đo ngày 02/01, ngoài nhánh, qua cửa thật và Postgres thật, mã `e1104a9b5`

Đường bấm: nạp tệp kỳ sau của cùng nguồn, «Bỏ cột» một cột sàn đã nhớ vào trường riêng, bấm «hỏi lại», rồi «Giữ».

| Ca | Sau khi bấm «Giữ» |
|---|---|
| Tên trường còn trùng tên cột | Vào đúng trường cũ |
| Sàn đã đổi tên trường | Máy tạo trường mới. Tin cũ giữ chữ ở trường cũ, tin mới ở trường mới; mẫu nhớ của cả sàn trỏ sang trường mới; tốn thêm một trong 20 chỗ |
| Tệp có hai cột cùng tên, hỏi lại cột thứ hai | Cả hai cột bị chặn, cửa ghi trả 400, không ghi gì. Bỏ cột ấy hoặc mở lại tệp thì Áp được |
| Không bấm gì, hoặc bấm «Giữ» ngay | Vào đúng trường cũ |

Ô có số máy mẫu cho cùng kết quả ở cả ba ca đầu. Không ca nào mất chữ đã ghi. Chưa đo: hoàn tác sau khi đã sinh trường trùng.

- **AC-6** («nạp lại tệp ấy, Then cột đã giữ vào đúng trường đã chọn … không hỏi lại»): không trái. Nạp lại thì cột vào đúng; lỗi chỉ hiện sau khi người nạp tự bỏ rồi hỏi lại.
- **AC-10, vế hai** («trong ô có số máy hay email … Then cột về khối chờ, hỏi riêng, và giữ thì vào đúng trường cũ»): **trái câu chữ** ở hai ca giữa. Câu ấy không trừ đường «hỏi lại», và mục Coverage kể «hỏi lại» là một cách trả lời.

Mã không đổi trong lúc này. Người ký quyết ở Cổng Bằng chứng.

## Trọn `tests/db`

Chạy ở `56a194a056f70e712258d7457a86da88e724785e`: 44 tệp, 0 đỏ, gồm `cach-ly`. Không chạy lại ở `e1104a9b5`: giữa hai commit, ngoài hồ sơ này chỉ đổi hai bài ở `tests/e2e-db/`.
