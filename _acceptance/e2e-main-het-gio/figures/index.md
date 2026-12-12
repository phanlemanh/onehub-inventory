---
slug: e2e-main-het-gio
---

# Hình tại điểm quyết định — Cổng Phạm vi

| Điểm | Đếm | Hình |
|---|---|---|
| Hỏi-1 — ba lượt Liên hệ ở 414 vào #217 hay tách hàng | hai nhánh rẽ | `nguong-luot-di.html` |
| Hỏi-2 — tập khổ máy tính dựng từ sổ hay kê tay | hai nhánh rẽ | `nguong-luot-di.html` (cùng hình) |
| Sáu dòng sổ máy đã quyết (nạp luật, tra tri thức, ngưỡng 20 s, ba dòng bỏ) | dưới ngưỡng: 1 bước, không rẽ | — |

## Đề bài: `nguong-luot-di`

- Loại hình: threshold chart (thanh ngang), một thanh mỗi nhóm lượt đi, dài bằng số giây lớn nhất trên hai lượt job
  của main (48737010193, 48825648935).
- Ba vạch dọc: 20 s (ngưỡng cấp 60 s của tệp), 30 s (hạn của tệp), 60 s (hạn nới).
- Màu thanh theo hạn sau hàng này: đã có 60 s trên main · mới được 60 s · mới được 60 s nhờ Hỏi-1 · 60 s nhưng dưới 20 s
  (Hỏi-2: contacts × CompanyAdmin · 1024/1440).
- Số liệu: bảng ở mục «Điều phát hiện khi đọc lại trên main» của `../design.md`.
- AC liên quan: AC-2, AC-4.
