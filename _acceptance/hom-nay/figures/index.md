# Hình tại điểm quyết định — hom-nay (Cổng Phạm vi)

Ngưỡng N5: từ ba bước nối tiếp, hoặc từ hai nhánh rẽ, thì cần hình.

| Điểm | Đếm | Hình |
| --- | --- | --- |
| Hỏi-1 · Dáng màn | ba hướng đã có ảnh chụp ở `evidence/today-huong-*.png` | không vẽ thêm |
| Hỏi-2 · Ngưỡng cố định 10 ngày | dưới ngưỡng: 1 nhánh rẽ | — |
| Hỏi-3 · Không nghe máy không ghi | dưới ngưỡng: 1 nhánh rẽ | — |
| Hỏi-4 · Ranh hàng 14 / 14a / 14b ở khe «Ghi cuộc gọi» | cần hình: 3 bước nối tiếp | `ranh-14-14a.html` |
| Hỏi-5 · Chỗ đặt mã (workspace / listings) | dưới ngưỡng: 1 nhánh rẽ | — |
| Hỏi-6 · Nhóm khuôn | dưới ngưỡng: 1 nhánh rẽ | — |
| Hỏi-7 · Mốc đếm «giá giữ» | cần hình: 2 nhánh rẽ (giá đổi qua cuộc gọi hay ngoài cuộc gọi × hai luật) | `moc-dem-ngay.html` |
| Hỏi-8 · Ba lối «Đã cọc / bán» | cần hình: 2 tầng rẽ (bốn kết quả → ba lối con → trạng thái đích) | `cay-ket-qua.html` |

## Đề bài

### ranh-14-14a

- Loại: dòng thời gian ba chặng (hàng 14 → 14a → 14b), mỗi chặng một khối.
- Nút: «Ghi cuộc gọi» ở đáy hồ sơ căn (hàng 14 dựng) → ngăn bốn kết quả (14) → màn lúc gọi: giá về tay, phần còn thiếu,
  ghi chú bằng phím, lưu vào lịch sử căn kể cả «Không nghe máy» (14a) → dải giá trong toà, giá đáy (14b).
- Nhãn: «Hàng 14 làm», «Hàng 14a đổi chính nút ấy», «Hàng 14b thêm».
- AC liên quan: AC-3, AC-8.

### moc-dem-ngay

- Loại: so hai luật trên cùng một căn, hai hàng ngang.
- Căn: chủ nhà xác nhận lần cuối ngày 0; giá đổi qua nhập tệp ngày 30; hôm nay ngày 40.
- Luật khuyên (lần muộn hơn): đếm từ ngày 30 → 10 ngày → căn vào danh sách đúng hôm nay; luật khác (chỉ xác nhận): đếm từ
  ngày 0 → 40 ngày → căn ở danh sách từ ngày 10.
- AC liên quan: AC-1, AC-5.

### cay-ket-qua

- Loại: cây rẽ trái sang phải.
- Gốc: «Chủ nhà nói gì?» → Hạ giá (giá mới) · Giữ giá (đã xác nhận) · Đã cọc / bán · Không nghe máy (không ghi).
- Đã cọc / bán → 1 Đã cọc → «Đang giao dịch» · 2 Sàn mình bán → «Đã bán» + giá chốt, ngày chốt · 3 Chủ bán nơi khác →
  «Ngừng hẳn», lý do bán nơi khác.
- Lối khác của Hỏi-8 vẽ nét đứt: Đã cọc → «Tạm ngừng».
- AC liên quan: AC-3, AC-6.
