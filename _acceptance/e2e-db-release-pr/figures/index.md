# Hình tại Cổng Phạm vi — e2e-db-release-pr

| Điểm | Đếm | Hình |
|---|---|---|
| Hỏi-1 — việc e2e-db trên PR so khoá với main mà PR gộp vào | 3 nhánh rẽ (lượt xanh có sẵn · không đổi đầu vào so với main · chạy trọn) | cần hình: `e2e-db-tren-pr.html` |
| Danh sách: thêm tệp phát hành và .repo-setup.json, giữ .gitignore và tools/deploy | 1 bước, không rẽ | dưới ngưỡng: 1 |
| So với cha thứ nhất, không với base.sha | 1 bước | dưới ngưỡng: 1 |
| Không ghi lượt xanh khi bỏ qua; không đọc được main thì chạy | 1 bước | dưới ngưỡng: 1 |

## Đề bài: e2e-db-tren-pr

- Loại hình: sơ đồ luồng (flowchart), hai cột so sánh «hôm nay» và «sau Hỏi-1».
- Nút: PR được đẩy → tính khoá đầu vào → có lượt xanh cùng khoá? (có → không chạy, «dùng lại lượt xanh») → [chỉ sau Hỏi-1] khoá
  bằng khoá của main mà PR gộp vào? (có → không chạy, «không đổi đầu vào so với main; xem lượt main», không ghi lượt xanh)
  → không đọc được main hoặc khác → chạy trọn 45–66 phút.
- Nhãn bằng chữ thường tiếng Việt; một ghi chú: «main luôn chạy trọn sau mỗi lần gộp».
- Số: 22 lượt PR phát hành 28/11–02/12, hôm nay bỏ được 0, sau Hỏi-1 bỏ được 22 (~950 phút).
- AC liên quan: AC-3, AC-4, AC-5, AC-6, AC-8.
