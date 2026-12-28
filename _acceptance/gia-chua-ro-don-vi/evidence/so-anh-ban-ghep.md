# Hai phép xem ảnh sau khi ghép ZL-5: so ảnh, chưa có người chấm lại

- **Hai phép:** E7 của `gia-chua-ro-don-vi` (chín ảnh) và E6 của `gia-so-tran-dung-don-vi` (hai ảnh).
- **Tệp chạm chúng:** `src/modules/imports/ui/copy.ts`, do ZL-5 (PR 463) sửa.
- **Câu đổi:** câu báo khi hoàn tác một lần nạp tệp mà còn căn chưa gỡ (`undoneKept`). Trước: «đã có người sửa». Nay thêm: liên hệ chủ nhà của căn, thêm ảnh, gửi khách. Câu này không có mặt trên ảnh nào trong 11 ảnh.
- **Chưa có người chấm lại hai phép này.** Thay vào đó là so từng byte, chụp cùng một máy (Mac Studio) ở bản đã ký `94b4d610b` và bản ghép `8132f2803`, ngày 28/12.

## Kết quả

Mười ảnh trùng từng byte ngay lần đầu. Ảnh thứ mười một, `e7-4-mot-cau-ca-cot-768.png`, chụp năm lần ở mỗi bản:

| Bản | Kiểu `81c68031b9` | Kiểu `fc8a15afc6` |
| --- | --- | --- |
| Đã ký, `94b4d610b` | 5 trên 5 | 0 |
| Ghép, `8132f2803` | 3 trên 5 | 2 trên 5 |

- **Chắc được:** bản ghép ra đúng từng byte ảnh đã ký ở ba lần chụp.
- **Chưa rõ:** hai kiểu lệch nhau 10 điểm mờ, ở góc bo của khung và ở mép phải trang. Bản đã ký chưa lần nào ra kiểu thứ hai, và loạt này chạy lúc máy tải nặng. Chưa tìm ra nguyên nhân.

## Phép so có biết đỏ không

Có. Thử trên Mini M6 ngày 28/12, 18:14–18:16, ở bản `1814a2da4` (bản ghép trên, thêm danh sách 15 dòng và PR 465), hai ảnh của E6, cả ba lượt chụp trên cùng máy:

| Lượt chụp | `e6-1` khổ 1440 | `e6-2` khổ 768 |
| --- | --- | --- |
| Gốc, lần một | `5cab92ffa5` | `ee6f3f6af9` |
| Gốc, lần hai | `5cab92ffa5` | `ee6f3f6af9` |
| Đổi «Sai thì quay lại» thành «Sai thì trở lại» | `31d396d64e` | `0010246d91` |

Không đổi gì thì hai lượt trùng từng byte; đổi một chữ thì cả hai ảnh khác. Chín ảnh của E7 không thử chiều đỏ riêng, vì cùng một phép so từng byte.

## Từ bản so ảnh tới bản ghim

Bản ghim là `1814a2da4`. So với bản ghép `8132f2803`, nó chỉ thêm danh sách 15 dòng của phép E2 và PR 465 (trần giờ của CI); không tệp nào của hai màn có ảnh đổi.

## Xuất xứ lượt ghim

Chạy ngày 28/12, 21:48:40–23:00:03, trên Mac Studio, ở `1814a2da4`, Node 24.16.0. Mọi phép máy của hai hồ sơ chạy lại, đều đạt ngay lần đầu, không phép nào phải chạy lại lần hai.

- Không yên trọn: từ 21:49 tới 22:02 có việc của ba dãy khác trên cùng máy (giám sát báo, bản chốt):
  - Dãy A, 21:49–21:57: dựng cây và sao `node_modules`, kiểm kiểu, lint; nặng nhất là 4.752 bài đơn vị hai luồng, 21:52:13–21:56:29.
  - Dãy So khung, 21:56:01–21:58:05: một lệnh tìm chữ.
  - Dãy L, khoảng 21:59–22:02: một kịch bản gọi `git show` liên tục.
- Bộ canh khổ màn của chính dãy U quét thư mục kết quả mười giây một lần, 21:49 tới 22:23:50; mỗi lần quét ăn gần nửa nhân (giám sát đo). Nó chồng lên cả đoạn từ `make check` tới lúc `make e2e` vừa vào phần 1440.
