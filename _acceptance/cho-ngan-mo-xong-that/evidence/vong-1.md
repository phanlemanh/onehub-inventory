# Vòng chấm 1 (22/12, 50eefc9a6): bị trả lại

E2, E3, E8 đỏ; E1, E4, E5, E6, E7 xanh. `make check`, `npm run build` và `make e2e` không chạy vì E2 và E3 đỏ.

## E2 [1440] và E3 [360]: ca đối chứng, không phải hàm mới

| Eval | Ca đỏ | Đòi | Nhận |
| --- | --- | --- | --- |
| E2 | «ngan mo khi khung tre: ham cu tra ve som» [1440] | ngăn còn đang vào lúc hàm cũ trả về | ngăn đã vào xong |
| E3 | «ngan bam tre: ham cu bam hai lan» [360] | 2 lần bấm | 3 lần bấm |

Cả hai ca chạy bản hàm cũ và dựa vào hẹn giờ. Máy bận thì hẹn giờ chạy xong trước khi bài đọc trang. Không ca nào của hàm mới đỏ.

## E8: một lượt đỏ của main, không đi qua hàm chờ chung

`tests/e2e/sua-tren-o.spec.ts` «phim-giu-nguyen» [1440], dòng 291: nhấn phím cách thì `record-panel` không hiện sau 5 giây.
Phần còn lại: 2564 lượt qua ở `tests/e2e`, 357 lượt qua ở `tests/e2e-db`, 0 lượt đỏ khác.

Vết ghi của lượt đỏ, tính bằng mili giây từ phím Escape: Escape ở 0, bài thấy trình sửa ô đã gỡ ở 12, phím cách ở 15, rồi chờ
bảng hồ sơ tới hết 5 giây. Khớp với phân tích đã có của đợt: tiêu điểm chỉ về lại bảng ở khung hình sau, nên phím cách rơi vào
`body`. Các bước tới chỗ đỏ không gọi `openSheet` hay `shown`. Bài này đã được ghi là chập chờn trên main từ 21/12: chạy riêng ba lần ở
847db93ac thì qua 1, đỏ 2.
