# Lượt thử trước các vòng chấm

## Trước vòng 1

Số ở phần này là của vòng 1, đo ở `5e044cb19` và `479589eb1`; mã và số ca đã đổi từ đó.

**Trọn bộ, Mini M6-01, 24/12/2026, 19:43 tới 20:57, ở `5e044cb19`:** cả 18 mục thoát 0, cây sạch sau lượt.

| Mục | Kết quả |
|---|---|
| Kiểm kiểu, build | đạt |
| `make check` | 15.276 ca đạt, 4 bỏ qua |
| E1 tới E9 | đủ số ca khai |
| `cach-ly`, `cach-ly-hai-luot` | 18/18 và 9/9 ca |
| `tests/db` còn lại | 87/87 tệp |
| `make e2e` | 2.599 ca đạt, 2.925 bỏ qua |
| `tests/e2e-db`, 13 tệp nạp tệp và dán dòng | 107 ca đạt, 177 bỏ qua |

**Chiều đỏ trên mã cũ:** cùng các bài, bốn tệp mã (`targets.ts`, `mark.ts`, `redact.ts`, `ui/paste-add-plan.ts`) lấy lại bản của `main` `09a07a378`, chạy ở `479589eb1`. Trên mã mới cả chín phép thoát 0 ở cùng cây.

| Phép | Mã cũ | Ca đạt trên mã cũ |
|---|---|---|
| E1 | đỏ | 1/4 |
| E2 | đỏ | 1/3 |
| E3 | xanh | 2/2; AC-3 canh cái đang giữ nên mã cũ phải đạt, chiều đỏ nằm trong bài |
| E4 | đỏ | 2/4 |
| E5 | đỏ | 2/4 |
| E6 | đỏ | 1/3 |
| E7 | đỏ | 0/2 |
| E8 | đỏ | 0/5 |
| E9 | đỏ | 1/4 |

E6 và E7 chạy trên Mini M6-01, bảy phép kia trên Mac Studio.

## Trước vòng 4

**Bản sửa sau vòng 3, chưa ghép `main` mới, Mac Studio, 25/12/2026, ở `aeb9e2b99`:** 13/13 bước thoát 0. `make check` 15.535 ca đạt, 6 bỏ qua; build đạt; E1 tới E9 đủ số ca khai; `make e2e` 2.617 ca đạt.

**Phiên soát độc lập đo ở cùng bản**, mẫu do máy sinh và cố ý khó:

| | Đang chạy | Vòng 3 | Bản này |
|---|---|---|---|
| Cột chủ nhà còn lọt, trên 81.437 mẫu | 58.054 | 7.812 | 0 |
| Cột thường bị bỏ nhầm, trên 23.021 mẫu | 0 | 1.091 | 1.031 |
| Bộ khó hơn, còn lọt, trên 158.513 mẫu | 139.413 | 5.596 | 2.750 |

Dòng đầu không tính các cách viết «chu ky» không dấu; 308 cách như vậy vẫn vào sàn.
