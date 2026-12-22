# Phá thử — cho-ngan-mo-xong-that

Chạy `rang/pha.sh` trên M6-01 (khe phu-2) tại c2e990db2, 22/12. Mỗi lô trả điều kiện của hàm mới về như trên 51ea28c0a
trong bản sao trên mini, chỉ chạy các ca nhắm vào nó, rồi trả `settle.ts` về như cũ. Bên cạnh đó, các ca đối chứng
(`…: ham cu …`) chạy hàm cũ chép trong `tests/e2e/settle.spec.ts` ở mọi lượt E2, E3, E5; chúng xanh nghĩa là hàm cũ bị lừa đúng
như mong đợi.

| Lô | Trả về như cũ | Ca nhắm | Kết quả | Thông điệp ghim |
| --- | --- | --- | --- | --- |
| 1 | `openSheet` bước 2 chỉ chờ «không còn hoạt ảnh» và trả về ở khung đầu; `shown` bỏ xét phần tử cha; bỏ chờ `data-hydrated` | ngan truot vao muon, ngan mo khi khung tre, bang trong toast, ngan truoc hydrate (×4 khổ) | 16 đỏ / 16 | 48 dòng khớp `ngan chua mo xong` · `toast chua hien xong` · `bam truoc hydrate` · `ngan khong mo` |
| 2 | bước 1 bấm lại mỗi 2 giây khi ngăn chưa hiện (tối đa 3 lần) | ngan bam tre (×4 khổ) | 4 đỏ / 4 | 12 dòng khớp `ngan bi dong lai` |
| 3 | phép chờ hydrate đọc `documentElement` không có `?.` | ngan khi chua co trang (×4 khổ) | 4 đỏ / 4 | 8 dòng khớp `ngan khong mo` |

Ca không tất định: ở lượt trước (202f0ea) «ngan truoc hydrate» khổ 1024 xanh một lần khi đã bỏ chờ hydrate, nên lô 1 khi ấy
đỏ 15 / 16. Lần bấm rơi sau khi trang hydrate xong dù các mảnh mã bị giữ 1,5 s.

Giới hạn của bàn: `pha.sh` đếm thông điệp ghim theo lô, không giữ thông điệp của từng ca.

## Ca «ngan khi chua co trang» đỏ 2 trên 80 dưới tải (22/12, 0f9695523)

Chạy ca này 20 lần ở bốn khổ, bóp CPU ×4, 8 worker. Hai lượt đỏ `ngan khong mo`; vết ghi của cả hai kể cùng một chuyện
(giây tính theo đồng hồ của vết ghi):

| | [360], lần 16 | [414], lần 9 |
| --- | --- | --- |
| Ca gỡ `<html>` | 41,69–41,70 | 48,61–48,62 |
| React của trang hỏng: `pageError … null (reading 'insertBefore')` | 41,80 | 48,82 |
| `openSheet` thấy lại `data-hydrated` | 42,25 | 49,19 |
| Bấm nút, một lần | 42,27–42,35 | 49,20–49,35 |
| Hết 20 giây không có ngăn | 62,36 | 69,38 |

`openSheet` làm đúng; trang hỏng vì ca gỡ gốc khỏi một trang React đang sống. Ngoài đời `<html>` chỉ vắng trước khi có
React. Từ 4dcd3f8ab ca chạy trên một trang tĩnh và kiểm rằng `<html>` vắng thật lúc gọi hàm chờ.
