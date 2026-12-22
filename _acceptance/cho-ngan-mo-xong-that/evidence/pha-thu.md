# Phá thử — cho-ngan-mo-xong-that

Chạy `rang/pha.sh` trên M6-01 (khe phu-2) tại 202f0ea, 22/12. Mỗi lô trả điều kiện của hàm mới về như trên 51ea28c0a
trong bản sao trên mini, chỉ chạy các ca nhắm vào nó, rồi trả `settle.ts` về như cũ. Bên cạnh đó, các ca đối chứng
(`…: ham cu …`) chạy hàm cũ chép trong `rang/settle-cu.ts` ở mọi lượt E2, E3, E5; chúng xanh nghĩa là hàm cũ bị lừa đúng
như mong đợi.

| Lô | Trả về như cũ | Ca nhắm | Kết quả | Thông điệp ghim |
| --- | --- | --- | --- | --- |
| 1 | `openSheet` bước 2 chỉ chờ «không còn hoạt ảnh» và trả về ở khung đầu; `shown` bỏ xét phần tử cha; bỏ chờ `data-hydrated` | ngan truot vao muon, ngan mo khi khung tre, bang trong toast, ngan truoc hydrate (×4 khổ) | 15 đỏ / 16 | 46 dòng khớp `ngan chua mo xong` · `toast chua hien xong` · `bam truoc hydrate` · `ngan khong mo` |
| 2 | bước 1 bấm lại mỗi 2 giây khi ngăn chưa hiện (tối đa 3 lần) | ngan bam tre (×4 khổ) | 4 đỏ / 4 | 12 dòng khớp `ngan bi dong lai` |

Ca không đỏ: «ngan truoc hydrate» ở khổ 1024 xanh khi đã bỏ chờ hydrate (2,3 s; ba khổ kia đỏ sau 22 s). Chiều đỏ của ca
này không tất định: lần bấm ở khổ ấy rơi sau khi trang hydrate xong dù các mảnh mã bị giữ 1,5 s. Ba khổ còn lại đỏ.

Giới hạn của bàn: `pha.sh` đếm thông điệp ghim theo lô, không giữ thông điệp của từng ca.
