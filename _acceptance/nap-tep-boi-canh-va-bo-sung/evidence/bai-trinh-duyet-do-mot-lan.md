# Hai bài trình duyệt đỏ một lần, và thời gian chờ sau nút «Tiếp»

Ngày 23/12, Mac Studio, năm phần của `tests/e2e-db` cùng chạy trên `b94c9f7aa` (mã sản phẩm giống bản được chấm). CI GitHub trên cùng commit
xanh cả tám phần có đăng nhập: https://github.com/phanlemanh/onehub-inventory/actions/runs/51203826471

| Bài | Khổ | Câu đỏ | Chạy riêng | Kết luận |
| --- | --- | --- | --- | --- |
| `nhap-excel.spec.ts:1302`, ghép cột theo chuẩn | 1024 | bảng ghép cột chưa hiện sau 10 giây, màn còn «Đang đọc tệp…» | xanh 3/3 | máy tải góp phần; NT-D có làm bước này chậm hơn, đo dưới đây |
| `ghi-cuoc-goi-hien-ngay.spec.ts:205`, `can-co-san` | 360 | không lệnh ghi nào được gửi sau khi nhấn phím | xanh 5/5 | do máy tải; NT-D không chạm phần gọi điện |

## Chờ sau «Tiếp», tệp 1.515 dòng

Đo 04:23Z tới 04:25Z, máy yên, hai bản chạy xen kẽ ba lần, mỗi lần bốn lượt bấm (12 lượt mỗi bên), khổ 1024, máy chủ chạy ở chế độ phát triển.

| | main `d9215a671` | NT-D |
| --- | --- | --- |
| Từ lúc bấm «Tiếp» tới khi bảng ghép cột hiện | 0,06–0,10 giây | 1,84–1,88 giây |
| Lượt hỏi máy chủ thêm | 0 | 1 |
| Từ lúc chọn tệp tới khi đọc xong | 1,9–2,5 giây | 1,9–2,5 giây |

NT-D chờ thêm khoảng 1,8 giây, vì sau «Tiếp» màn hỏi máy chủ tệp nói về đâu. Chưa đo với tệp 5.000 dòng, và chưa đo trên bản chạy thật.
