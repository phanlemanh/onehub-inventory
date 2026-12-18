# Hai tiêu đề cùng lúc ở trang mẫu chậm: số đo cuối

Đo trên Mac mini ngày 17/12, bằng bài tạm `do-hai-tieu-de.txt`. Cách đọc số đã chốt trước khi có số (sổ quyết định, dòng 44).
Cây main là `dc39fa407` (gốc `89a903b2f`), cây nhánh là `e8c054a41` (gốc `9a2901365`); mỗi cây chỉ thêm bài tạm.

| Phần đo | main có hai tiêu đề | nhánh có hai tiêu đề |
| --- | --- | --- |
| Không tải | 35/60 | 27/60 |
| Có tải, vòng 1 | 29/30 | 28/30 |
| Có tải, vòng 2 | 25/30 | 29/30 |
| Có tải, vòng 3 | 25/30 | 26/30 |
| Có tải, vòng 4 | 29/30 | 25/30 |
| Có tải, cộng | 108/120 | 108/120 |

- Cùng một chỗ đứng ở cả 216 lần có tải: một tiêu đề đang hiện, một tiêu đề trong khối ẩn `S:1` chờ thay khung chờ.
- Thời gian có hai tiêu đề: giữa 0,2 ms ở cả hai cây; dài nhất 26,6 ms ở main, 21,3 ms ở nhánh; trên 1 ms 35 lần ở mỗi cây.
- Tải máy cuối mỗi lượt: main 10,7–11,7, nhánh 11,1–13,5. Tải đầu lượt không đều: main thấp hơn ở vòng 1, 2 và 3.

Kết luận: trang mẫu chậm đã có lúc hai tiêu đề trên main, cùng tần suất với nhánh. Chưa bắt được chính bài
`frame.spec.ts:282` đỏ trên main, nên không nói bài ấy đỏ sẵn trên main.

Số lần và chỗ đứng đếm lại từ nhật ký gốc trên Mac mini (`ban-m6-logs/h1-doi/`); thời gian và tải máy chép theo báo cáo của
phiên chạy đo.
