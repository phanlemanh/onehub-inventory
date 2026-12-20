# DT-7 · Hỏi-E10: tiêu đề hồ sơ bị cắt ở khổ hẹp

Chưa có gì được quyết cho tới khi anh gửi.

## Chuyện gì xảy ra

Lượt chấm 2 của DT-7 (bộ trường theo loại hình) đỏ ở E10. Một lý do: ở khổ điện thoại 360 (và 414 với mã căn dài), tiêu
đề hồ sơ «mã căn · toà» bị cắt bằng dấu «…». Lời E10 anh duyệt ở Cổng Phạm vi nói «Mọi ảnh: không chữ bị cắt», nên
hội đồng chấm đỏ đúng chữ.

Tiêu đề bị cắt **từ trước DT-7**, ở khuôn hồ sơ dùng chung (`src/components/candidate/record-panel.tsx`, dòng
`TITLE_CLASS`, có từ 04/12). DT-7 không chạm tệp này. Máy chụp cùng 8 hồ sơ, cùng dữ liệu, trên main 7517c3d72 và
trên nhánh DT-7: ô tiêu đề rộng như nhau (84 px ở 360, 138 px ở 414), và 16/16 cặp ảnh phần đầu hồ sơ trùng nhau
từng điểm ảnh.

- Ảnh main ở 360: `evidence/tieu-de-main/main-7517c3d72-360.png` («1202 · S1.01» hiện thành «1202 · …»)
- Ảnh main ở 414: `evidence/tieu-de-main/main-7517c3d72-414.png`
- Cùng căn trên nhánh: `evidence/tieu-de-main/nhanh-3fd38462d-360.png`, `…-414.png`
- Bảng số đo: `evidence/tieu-de-main/so.txt`

## Hai lối

**(1) Giữ nguyên lời E10, sửa tiêu đề trong DT-7 cho xuống dòng ở khổ hẹp.** Giá: tiêu đề nằm ở khuôn hồ sơ chung,
ngoài vùng tệp của DT-7. Sửa nó thì đổi mọi màn hồ sơ và bản nháp, ảnh chuẩn của các hồ sơ khác phải ghim lại, và
một PR khác có thể đang giữ tệp ấy. DT-7 trễ thêm ít nhất một lượt chấm.

**(2) Thu lời E10 về phần DT-7 vẽ.** Câu «Mọi ảnh: không chữ bị cắt» đổi thành «Phần căn và bản nháp: không chữ bị
cắt». Tiêu đề bị cắt ghi vào Known limits của DT-7, kèm ảnh main ở trên. Giám sát mở một hàng riêng «tiêu đề hồ sơ
xuống dòng ở 360/414» để việc này không bị mất. Giá: tới khi hàng ấy xong, tiêu đề ở điện thoại vẫn cắt như hôm nay.
Đây là làm phép đo dễ hơn, nên cần chữ của anh (luật 44).

Máy khuyên (2): DT-7 không làm tiêu đề dài ra hay hẹp đi, và sửa khuôn chung là một việc riêng có phép đo riêng.

## Trả lời

```text
Hỏi-E10: 2; duyệt
```

Ô đã điền sẵn theo khuyến nghị. Anh sửa chữ nào anh nghĩ khác rồi gửi.
