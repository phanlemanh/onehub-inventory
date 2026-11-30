# Tệp mẫu của bài ảnh căn (hàng 15)

Ảnh giữ chỗ tự sinh, không có ảnh thật hay dữ liệu thật. Sinh bằng Python và Pillow:

- `anh-mau.jpg` — 64×48, nền xanh có dải đậm ngang, JPEG chất lượng 80.
- `anh-mau.png` — 48×64, nền cam có dải đậm ngang, PNG.
- `anh-mau.webp` — 56×56, nền lục có dải đậm ngang, WebP chất lượng 80.
- `so-do.jpg` — một tệp PDF ba dòng (bắt đầu bằng `%PDF-`) đặt tên `.jpg`: máy phải xét byte đầu, không xét đuôi tên.
- `IMG_0001.heic` — đầu tệp HEIC (hộp `ftyp` nhãn `heic`, 40 byte), không có ảnh bên trong: chỉ để thử mã `unsupported-format`.

Sinh lại: `python3` với `PIL.Image.new("RGB", (w, h), màu)`, vẽ một dải ngang từ 40% tới 60% chiều cao bằng màu
đậm hơn 40%, rồi lưu theo định dạng ghi trên.
