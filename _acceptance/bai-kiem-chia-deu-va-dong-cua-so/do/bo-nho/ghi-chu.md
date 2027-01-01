# Đo lại bộ nhớ trình duyệt (AC-5, E5), 2/1/2027

Đo lại vì `main` đổi `tests/e2e-db/hop-hoi.spec.ts` sau chữ ký. Ngưỡng đạt của E5 không đổi.

Máy: Mini M6-01, 16 GB. Hai lượt liền nhau trong một lệnh, cùng cấu hình, cùng trần swap, không việc nào khác chạy.

| Lượt | Giờ | Bài đạt | Trình duyệt, đỉnh | Tiến trình | Swap lúc đầu | Swap cao nhất |
|---|---|---|---|---|---|---|
| Trước (`giao-san.ts` của `271dc09cc`) | 2:01 tới 2:18 | 74/74 | 12.388 MB | 3.067 | 1.964 MB | 5.140 MB |
| Nay (`b0ec1253b`) | 2:18 tới 2:35 | 74/74 | 1.815 MB | 1.049 | 1.934 MB | 1.934 MB |

## Lượt đầu tự dừng

Lúc 1:50 có một lượt với trần swap tăng thêm 1 GB. Kịch bản canh máy dừng nó lúc 1:59, khi swap đi từ 541 lên 1.947 MB. Khi đó lượt «trước» mới xong 25 trên 74 bài, cả 25 đạt, trình duyệt ở 9.347 MB. Lượt này không cho số nào.

Trần được nâng lên 6 GB cho cả hai lượt ở trên. Trần là chốt an toàn của kịch bản canh máy, nằm ngoài hồ sơ, không phải ngưỡng của hợp đồng hay `evals.yaml`. Cột bộ nhớ đếm cả trang đã nén và trang đã đẩy ra swap, nên dùng swap không làm số nhỏ đi.
