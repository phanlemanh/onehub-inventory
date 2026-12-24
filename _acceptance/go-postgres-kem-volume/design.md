# Thiết kế: go-postgres-kem-volume

## Vì sao ổ nằm lại

Ảnh `postgres:16` khai một ổ cho thư mục dữ liệu, nên mỗi container sinh một ổ không tên. `docker run --rm` chỉ dọn ổ ấy khi container
tự thoát. Kho luôn gỡ bằng `docker rm -f`, đường này giữ ổ lại trừ khi có `-v`.

## Sửa

Thêm `-v` ngay sau `-f` ở sáu chỗ gỡ, trong năm tệp. Không đổi lệnh nào khác, không thêm script dọn. `docker rm -v` chỉ gỡ ổ không tên gắn với
đúng container đang gỡ; ổ có tên và ổ của container khác không bị chạm.

Lối khác đã loại:

- `docker stop` rồi để `--rm` tự dọn: chậm hơn, container treo thì còn lại, và `ci-db-chia-phan.sh` dựng Postgres thứ hai không có `--rm`.
- `docker volume prune` định kỳ: chạm ổ của dãy khác đang chạy song song.
- Đặt dữ liệu lên `tmpfs`: hết ổ, nhưng tốn RAM của máy đang chạy nhiều dãy và đổi tốc độ của mọi phép đo.

## Chặn tái phát

`tests/go-postgres-kem-volume.test.ts` quét mọi tệp git theo dõi, trừ `_acceptance/`, `docs/`, `wiki/` và tệp `.md`. Nó đọc cả hai cách viết đang có
trong kho: `docker rm …` trong shell và Makefile, và `"docker", ["rm", …]` trong Node. Phần đọc lệnh nằm ở `tests/support/lenh-go-container.ts`,
để phép đo AC-1 dùng chung và không chép lại danh sách. Sáu chỗ hiện có là danh sách viết trước, phải nằm trọn
trong tập tìm được; chỗ thứ bảy viết đúng thì vẫn xanh. Mẫu đỏ trong chính bài kiểm được ghép chữ lúc chạy, nên không cần tệp miễn quét. Ba tệp trình duyệt và hai phép đo cũ nằm trong `_acceptance/` nên ngoài vùng quét.

## Phép đo

- **AC-1:** với mỗi chỗ, `docker create postgres:16` cho một container có ổ mà không cần khởi động. Phép đo đọc lệnh từ mã, thay biến tên bằng tên
  container thật rồi chạy. Trước khi gọi Docker, lệnh phải không còn biến nào và đích phải đúng bằng tên container lượt này vừa tạo; sai thì
  dừng, để không bao giờ gỡ nhầm Postgres của dãy khác. Chiều đỏ: cùng phép ấy trên mã của main 6173efabe.
- **AC-2, AC-3:** chạy `make` thật trên dãy `go-vol-<pid>` và một cổng trống. Chiều đỏ của AC-2 lấy `mk/db.mk` hiện tại và chỉ bỏ `-v`,
  nên hàng khác sửa tệp ấy trước cũng không làm phép đo hỏng.
- So ổ theo tên lấy từ `docker inspect` của container của mình. Không so tổng số ổ của máy: các dãy khác đang tạo và gỡ Postgres liên tục.
- Phép đo chỉ gỡ container và ổ do chính lượt ấy tạo, theo tên chính xác, kể cả khi hỏng giữa chừng. Không lệnh dọn chung nào được dùng.
