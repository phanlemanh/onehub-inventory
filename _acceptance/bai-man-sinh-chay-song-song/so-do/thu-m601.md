# Lượt thử trên Mini M6-01, 23/12 (bước 1 của kế hoạch)

Đây là lượt thử bằng bản nháp ba dòng chưa commit, trên commit fedb2c9d5. Nó không phải một trong bốn lượt bấm giờ và không phải lượt chấm.
Nhật ký trọn: `thu-m601.log.gz`.

| | Cách cũ, Mini M6, 23/12 | Bản nháp, Mini M6-01, 23/12 |
|---|---|---|
| Playwright tự in | 30,8 phút | 22,4 phút |
| Trọn lệnh `make e2e` | không bấm riêng | 22 phút 27 giây |
| Bài khai · xanh · bỏ qua · đỏ | 5.436 · 2.589 · 2.847 · 0 | 5.436 · 2.589 · 2.847 · 0 |
| Bản «hãm CPU»: 142 bài, tổng phút | 7,3 | 10,2 (chậm hơn 39 %) |
| Bản «hãm CPU»: bài lâu nhất | 8 giây | 12 giây, hạn là 90 giây |

- So từng bài: 0 thiếu, 0 thêm, 0 đổi kết quả.
- Hai lượt ở hai máy mini cùng loại (12 nhân, 6 tiến trình), không phải cùng một máy. Lượt cũ nằm trong một lượt chấm, nên máy khi ấy có thể bận hơn.
- Mô phỏng ước 22,4 phút cho mini, đúng bằng số thật. Cùng cách ước ấy cho Studio là 22,7 tới 22,9 phút. Tính theo tỉ lệ giảm của mini (−27 %) thì
  Studio là khoảng 24,3 phút. Mức 24 phút trên Studio vì vậy có triển vọng hơn trước nhưng vẫn chưa chắc.
