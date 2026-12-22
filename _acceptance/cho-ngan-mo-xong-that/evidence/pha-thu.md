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

## Sau vòng chấm 1 (22/12): bảy lô

Các bảng ở trên là của bàn cũ. Bàn cũ đạt khi chỉ một lượt đỏ; bàn mới (`pha.sh` với `pha-doc.mjs`) đọc báo cáo JSON và đòi mọi lượt
của mọi ca nhắm đều đỏ, mỗi ca với thông điệp của chính nó. Chạy trên Studio, bốn khổ:

| Lô | Gỡ điều kiện | Ca nhắm | Đỏ đúng thông điệp |
| --- | --- | --- | --- |
| trang-thai-cuoi | `openSheet` xét trạng thái cuối và giữ hai khung (gỡ cả nhóm cùng lúc) | ngan mo khi khung tre, ngan truot vao muon | 8 / 8 |
| cho-hydrate | chờ `data-hydrated` | ngan truoc hydrate | 4 / 4 |
| chua-co-trang | `documentElement` có `?.` | ngan khi chua co trang | 4 / 4 |
| mot-lan-bam | chỉ bấm khi chưa có ngăn | ngan bam tre | 4 / 4 |
| phan-tu-cha | `shown` xét phần tử cha | bang trong toast | 4 / 4 |
| bang-cho-dung | `shown` chờ phần tử dừng | bang chua dung, bang chay muon | 8 / 8 |
| bang-bi-thay | `shown` tìm lại phần tử bị thay | bang bi thay giua chung | 4 / 4 |

Lượt đầu, lô `cho-hydrate` cho 0 / 4: ca «ngan truoc hydrate» giữ cả tệp kiểu của trang, trang chưa vẽ gì nên lần bấm sớm cũng phải chờ
theo và ca xanh dù đã bỏ điều kiện. Ca nay chỉ giữ tệp `.js`; chạy lại lô ấy cho 4 / 4.

## Bàn E8 với danh sách bỏ qua của gốc

Chạy `doi-chieu.mjs` trên báo cáo thật của lượt E8 ngày 22/12: 1092 lượt của 25 tệp, 774 qua, 318 bỏ qua như gốc, 0 sai, thoát 0.
Đổi một bài qua thành bỏ qua trong bản sao: thoát 1, nêu tên bài ấy.
