# Hình tại điểm quyết định — nang-kit-3-8-0

| Điểm | Đếm | Hình |
| --- | --- | --- |
| Bản vá `KIT_TAG` do chủ kho áp trên nhánh trước bước chấm, cùng lượt với Cổng Phạm vi; lượt chấm theo hàng máy của giám sát đợt; E11 đọc nhật ký CI sau khi đẩy | cần hình: 6 bước nối tiếp, hai bước của chủ kho, một chốt chặn trước lời gộp | `trinh-tu-sau-cong.html` |
| Không bật khoá nào của 3.8.0; mỗi khoá một PR sau khi mọi máy cài 3.8.0 | dưới ngưỡng: một lối sống | — |
| `descope` bỏ coverage-scan; bỏ đặc-tả-UX; bỏ tiêu chí cho sáu đổi hành vi không qua khoá | dưới ngưỡng: một lối sống, mỗi câu 2 lối | — |

## Đề bài — `trinh-tu-sau-cong`

- Loại hình: dòng thời gian trái sang phải (process), một làn «chủ kho» phía trên, một làn «máy» phía dưới.
- Các bước: (1) chủ kho duyệt Cổng Phạm vi và áp bản vá một dòng `KIT_TAG v3.7.0 → v3.8.0` [chủ kho] → (2) chờ lượt máy do
  giám sát đợt macbook gọi, khoảng 90 phút [máy] → (3) chấm 14 phép đo, `make check`, 63 bài hai chiều [máy] → (4) ký Cổng
  Bằng chứng [chủ kho] → (5) đẩy nhánh, mở PR hạng high, không bật tự gộp; đọc nhật ký việc `gate` của CI (E11: `KIT_TAG
  v3.8.0`, có luật chạy) [máy] → (6) gộp khi CI xanh và ba hồ sơ đang chấm của đợt (V-2 #263, GC-2,
  goi-y-nep-cho-trang-gan) xong lượt [chủ kho].
- Chốt chặn: giữa (5) và (6), nhãn «E11 đỏ thì PR không xin lời gộp».
- Nhãn bằng chữ tiếng Việt, không mã eval nào khác ngoài E11.
- AC liên quan: AC-3, AC-8.
