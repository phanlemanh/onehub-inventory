---
type: note
title: Danh sách trắng của bộ cách ly — dòng đổi theo migration 063
---

# Danh sách trắng của bộ cách ly — dòng đổi theo migration 063

Tệp: `db/tests/cach-ly.sql`, khối `insert into luat_thu_hep values` (dòng 76–262). Mỗi lời gọi trần
`app.allowed(''<việc>''::text)` trong khối ấy được thay bằng `( SELECT app.allowed(''<việc>''::text) AS allowed)`,
cùng phép thay của `rang/sinh-063.sql`; ngoài khối không đổi gì (ba lời gọi trong mã kiểm `if app.allowed(...)` ở dòng
2737, 2751, 2759 không phải chữ của luật nên giữ nguyên).

- **66 dòng đổi cho 65 luật.** Luật `listing_owners_update_by_permission` có biểu thức đọc và biểu thức ghi khác nhau nên
  chiếm hai dòng (177, 179).
- Dòng đổi: 79, 81, 82, 85, 87, 91, 93, 95, 97, 100, 101, 103, 104, 105, 107, 108, 109, 111, 115, 117, 118, 119, 121, 123, 124, 125, 127, 128, 131, 133, 134, 135, 143, 146, 153, 155, 157, 159, 161, 163, 165, 173, 175, 177, 179, 187, 191, 193, 199, 207, 209, 211, 217, 221, 226, 228, 234, 239, 241, 244, 247, 253, 258, 259, 260, 262.
- Sau khi đổi: `db/scripts/cach-ly.sh` — «cach-ly: 78 ca đạt» (Studio, cơ sở dữ liệu dãy C, 2026-12-21); trước khi đổi 74/78.
