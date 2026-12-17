# Hình tại điểm quyết định — nang-kit-3-9-0

| Điểm | Đếm | Hình |
| --- | --- | --- |
| Hỏi-1 — chủ kho áp bản vá `KIT_TAG` trên nhánh trước bước chấm, hay trên PR sau khi đẩy | cần hình: 2 nhánh rẽ, nhánh B có 4 bước nối tiếp (đẩy · áp trên PR · hồ sơ hoá cũ · ghim lại rồi mới gộp) | `ap-ban-va-ci.html` |
| Hỏi-2 chấm từ bản chép ngoài kho; Hỏi-3 `review_skill` để PR riêng (mặc-ký) | dưới ngưỡng: mỗi câu 2 lối, máy đi theo khuyến nghị | — |
| `descope` bỏ coverage-scan, bỏ tiêu chí cho các đổi hành vi không qua khoá (mặc-ký); bỏ đặc-tả-UX | dưới ngưỡng: mỗi câu 2 lối hoặc một lối sống | — |

## Đề bài — `ap-ban-va-ci`

- Loại hình: hai làn thời gian song song (swimlane), trái sang phải, chung điểm đầu «Hồ sơ đã soạn, Cổng Phạm vi duyệt» và
  điểm cuối «PR gộp, cả phiên lẫn CI kéo kit v3.9.0».
- **Lối A — áp trên nhánh trước bước chấm (máy khuyên):** chủ kho gõ một dòng lệnh (`git apply` + `git commit`) → máy đẩy
  nhánh, mở PR → CI chạy cổng bằng kit v3.9.0 → lượt chấm đo `ci.yml` thật và nhật ký CI thật → ký Cổng Bằng chứng → gộp.
- **Lối B — áp trên PR sau khi đẩy:** máy đẩy, mở PR → CI chạy cổng bằng kit v3.7.0 → lượt chấm đo bản vá trên merge-base, nhật
  ký CI còn v3.7.0 → chủ kho áp bản vá trên PR → hồ sơ hoá cũ (`stale_scope: paths`; E3, E8, E9 đọc `ci.yml`) → máy chạy một
  làn ghim lại → ký → gộp.
- Nhãn bằng chữ: «0 lần ghim lại» (A) · «+1 làn ghim lại, cổng CI chặn tới khi ghim» (B).
- AC liên quan: AC-3, AC-8.
