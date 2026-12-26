# Ảnh gốc của nút trạng thái (E4)

Mỗi loại máy chấm có một bộ hai ảnh, khổ 1440 và 360, trong thư mục mang tên hệ điều hành. Hai máy khác loại vẽ chữ lệch nhau vài
điểm ảnh dù mã không đổi, nên không máy nào so được với ảnh của máy khác. Mức so giữ nguyên: từng điểm ảnh. Máy chưa có bộ nào thì E4 đỏ.

Mọi bộ chụp từ cùng một bản mã, `74c25d465af8dea751f732fcd43fbade1c303cd9`, trước khi hàng này đổi gì, chỉ thêm bài và bộ đọc của hàng.

| Bộ | Máy | macOS | Chromium | Độ ổn định |
| --- | --- | --- | --- | --- |
| `status-button/macos-26.3/` | Mac Studio, Apple M4 Max | 26.3 (25D125) | 158.0.8127.18 (headless shell 1254), Playwright 1.65.0 | chụp ngày 2026-12-26; hai lượt riêng, mỗi lượt hai ảnh mỗi khổ: 0 điểm lệch; so với mã của hàng `821350039` trên cùng máy: 0 điểm lệch ở cả hai khổ |
| `status-button/macos-27.2.1/` | MacBook Pro, Apple M4 Max | 27.2.1 (26B131) | 158.0.8127.18 (headless shell 1254), Playwright 1.65.0 | chụp ngày 2026-12-26; hai lượt riêng, mỗi lượt hai ảnh mỗi khổ: giống nhau từng byte |
