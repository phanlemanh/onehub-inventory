---
type: evidence
title: Chiều đỏ trên trình duyệt thật của ca lọc rồi ghi cuộc gọi
---

# Lọc «Đang bán», ghi cuộc gọi, gõ trong lúc trang đọc lại

Ngày 26/12/2026, Mac Studio (máy M6-01, cây sạch) chạy ca thứ mười một của E4 ở 360 và 1440, trên hai nhánh thử của cùng một bài.

| Bản | Mã của lưới | 360 | 1440 |
| --- | --- | --- | --- |
| `507d34d38` | như trước khi sửa | đỏ | đỏ |
| `ac8486336` | đã sửa | xanh | xanh |

Câu đỏ, ở phép so chữ đang gõ: «read again, the words went … toHaveValue(expected) failed · Expected: "[Tên] vừa gõ" · Error: element(s) not found».

Đỏ vì cả ô không còn trên trang, không phải ô còn mà rỗng: lưới dựng lại thì hồ sơ dựng lại theo, và người dùng mất chữ đúng theo cách ấy. Đó là
đúng điều ca này canh.
