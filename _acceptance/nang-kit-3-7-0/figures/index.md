# Hình tại điểm quyết định — nang-kit-3-7-0

| Điểm | Đếm | Hình |
| --- | --- | --- |
| Hỏi-1 — chủ kho áp bản vá `KIT_TAG` trên nhánh ở mini trước bước chấm, hay trên PR sau khi Studio đẩy | cần hình: 2 nhánh rẽ, nhánh B có 4 bước nối tiếp (đẩy · áp trên PR · hồ sơ hoá cũ · ghim lại rồi mới gộp) | `ap-ban-va-ci.html` |
| `descope` bỏ coverage-scan, bỏ tiêu chí cho bốn đổi hành vi không qua khoá (mặc-ký) | dưới ngưỡng: mỗi câu 2 lối, máy đi theo khuyến nghị | — |
| `descope` E11 không chạy ở mini; bỏ đặc-tả-UX | dưới ngưỡng: một lối sống | — |

## Đề bài — `ap-ban-va-ci`

- Loại hình: hai làn thời gian song song (swimlane), trái sang phải, chung điểm đầu «Hồ sơ đã soạn, Cổng Phạm vi duyệt» và
  điểm cuối «PR gộp, cả phiên lẫn CI kéo kit v3.7.0».
- **Lối A — áp ở mini trước bước chấm (máy khuyên):** chủ kho gõ một dòng lệnh (`git apply` + `git commit`) → lượt chấm đo
  `ci.yml` thật → ký Cổng Bằng chứng → Studio đẩy, mở PR → CI xanh → gộp.
- **Lối B — áp trên PR sau khi đẩy:** lượt chấm đo bản vá trên merge-base → ký → Studio đẩy, mở PR → chủ kho áp bản vá trên PR
  → hồ sơ hoá cũ (`stale_scope: paths`; E3, E8, E9 đọc `ci.yml`) → Studio chạy một làn ghim lại → CI xanh → gộp.
- Nhãn bằng chữ: «0 lần ghim lại» (A) · «+1 làn ghim lại, cổng CI chặn tới khi ghim» (B).
- AC liên quan: AC-3, AC-8.
