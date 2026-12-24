# 23 ca phá của DT-6 trên cây có DT-11

Chạy ngày 24/12/2026, 04:11 tới 04:27, trên Mini M6, ở `896ac636c845a04c069c328684374c6868adbea5`: DT-11 đã ghép DT-6 bản đạt (`11b40e7c4`).
Mỗi ca phá một chỗ của sản phẩm rồi chạy bài của DT-6. Đối chứng là chính lệnh ấy khi chưa phá gì, chạy ở một cây và một Postgres riêng.

**21 ca đạt:** đối chứng xanh, phá thì đỏ đúng câu đã ghim. **2 ca không tính.** Không ca nào hỏng.

| Ca phá | Chưa phá | Phá | Câu đã ghim | Kết luận |
| --- | --- | --- | --- | --- |
| E1-bo-moi-tu | xanh | đỏ đúng câu | units found differ | đạt |
| E2-chon-san | xanh | đỏ đúng câu | a row is chosen before the person chose | đạt |
| E3-bo-liet-du-an | xanh | đỏ đúng câu | low-rise code says nothing | đạt |
| E4-dao-nhan | xanh | đỏ đúng câu | wrong place badge | đạt |
| E5-giu-can-cu | xanh | đỏ đúng câu | the old unit is still chosen | đạt |
| E6-bo-tra-vi-tri | xanh | đỏ đúng câu | a waiting twin of a catalog unit | đạt |
| E6-ma-du-an-khac | xanh | đỏ đúng câu | a code of another project refuses the place | đạt |
| E7-bo-ten | xanh | đỏ đúng câu | nobody is named | đạt |
| E8-nhan-cu | xanh | đỏ đúng câu | the old word is back | đạt |
| E9-bo-loc-san | xanh | đỏ đúng câu | another company is seen | đạt |
| E10-bai-doi-khong-dem | đỏ sẵn | đỏ đúng câu | a changed older test is not counted | không tính |
| E10-bot-bai | xanh | đỏ đúng câu | fewer old cases ran | đạt |
| E10-hop-gan-thoi-cho | xanh | đỏ đúng câu | the move asks to try again for ever | đạt |
| E10-sua-bai-cu | đỏ sẵn | đỏ đúng câu | an old case changed | không tính |
| E11-nhan-tra-loi-muon | xanh | đỏ đúng câu | an old answer won | đạt |
| E15-toa-du-an-khac | xanh | đỏ đúng câu | a tower of another project | đạt |
| E16-bo-chan-tin-mo | xanh | đỏ đúng câu | a second open listing | đạt |
| E16-can-cho-chua-noi-cho | xanh | đỏ đúng câu | a second open listing | đạt |
| E16-can-cho-dang-chao | xanh | đỏ đúng câu | a second open listing | đạt |
| E17-chon-san-thap-tang | xanh | đỏ đúng câu | chosen without being asked | đạt |
| E18-bo-kiem-du-an | xanh | đỏ đúng câu | saved without a project | đạt |
| E19-bo-cong-quyen | xanh | đỏ đúng câu | a way in for a role without the right | đạt |
| E19-mo-thang-ban-nhap | xanh | đỏ đúng câu | a way in for a role without the right | đạt |

- **Hai ca không tính** (`E10-sua-bai-cu`, `E10-bai-doi-khong-dem`) đo bảng bài cũ của DT-6. Ở cây DT-11 lệnh ấy đỏ sẵn, vì DT-11 có sửa bài cũ
  mà bảng của DT-6 không kê; ở cây này việc đó thuộc E14 của DT-11, và E14 xanh. Chứng gốc của DT-6 cho hai ca vẫn khớp mã chúng đo.
- **`E10-bot-bai` chạy hai lần.** Lần đầu ra `NOT PROVEN` và đối chứng cũng đỏ (70 bài), vì cây thử mới dựng chưa chạy `make derived` nên thiếu
  `design/screens.yaml`. Sinh tệp rồi chạy lại: đối chứng 415 bài của 26 tệp đủ và xanh, phá thì đỏ đúng câu. Mã không đổi giữa hai lần.
- Cùng lượt: E7, E9 và E14 của DT-11 thoát 0.
