# Vòng một, E7: hai lần chạy và nguyên nhân

| Lần | Lúc | Kết quả |
| --- | --- | --- |
| Trong vòng một, M6-01, `9faef495e` | 2026-12-26, đỏ lúc 10:14:50 | thoát 1: 19 qua, 4 bỏ qua, 1 đỏ: `[1440] field`, chờ mục «Sửa» của trình đơn dòng tới hết 180 giây |
| Chạy lại riêng một lần, cùng lệnh, cùng commit, máy yên | 2026-12-26, 10:25 tới 10:33 | thoát 0: 20 qua, 4 bỏ qua, chiều đỏ 7/7 |

Lần chạy lại xanh **không** xoá lần đỏ: nguyên nhân đã tìm ra và chưa mất đi.

## Nguyên nhân

Trình đơn «…» của một dòng tự đóng khi danh sách đọc lại xong. Ca `field` đóng hộp «Sửa» sau một lần bị từ chối, màn đọc lại
danh sách, và ca bấm «…» ngay lúc ấy.

Đo ngày 2026-12-26 trên Mac Studio, khổ 1440, lượt đọc lại bị làm chậm 1,5 giây (`vong-1-e7-trinh-don.spec.ts.txt`):

| Commit | Đường | Số mục của trình đơn trước khi danh sách về | Sau khi về |
| --- | --- | --- | --- |
| `9faef495e` | bị từ chối rồi đóng hộp | 2 | 0 |
| `9faef495e` | lưu bình thường | 2 | 0 |
| `main` `26e7b28ff` | lưu bình thường | 2 | 0 |

Đọc mã: màn tạo hàm `rowActions` mới ở mỗi lần vẽ, bảng dùng chung dựng lại cột theo hàm ấy, nên nút «…» là một nút khác.

## Đã làm

- Ca `field` chờ lựa chọn mới hiện trên bảng rồi mới mở trình đơn. Đích của ca giữ nguyên.
- Lỗi trình đơn có sẵn trên `main`, chữa ở khối bảng dùng chung là việc riêng. Hàng này thêm một đường tới nó.

## Máy lúc chấm vòng một

- Lệnh sinh tham số cảnh báo thư mục chấm có tệp môi trường. Chấp nhận: `chay.sh` để trống `DATABASE_URL` và
  `ANTHROPIC_API_KEY`; hai phép chạy ở máy ấy, E4 và E9, xanh.
- M6-01 có dãy khác chạy cùng: 09:11–09:39 và 09:56–09:59 (K), 09:26–09:30 và 09:32–09:40 (L), khoảng 09:20–09:43 (Zalo). Từ
  09:59 chỉ còn vòng này, nên ca đỏ lúc 10:14:50 không do máy bận.
