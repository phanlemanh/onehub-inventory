# Hình tại điểm quyết định — nang-kit-3-10-0

| Điểm | Đếm | Hình |
| --- | --- | --- |
| Hỏi-1 — chủ kho áp bản vá `KIT_TAG` trên nhánh trước bước chấm, hay trên PR sau khi đẩy | cần hình: 2 nhánh rẽ, nhánh B có 4 bước nối tiếp (đẩy · áp trên PR · hồ sơ hoá cũ · ghim lại rồi mới gộp) | `ap-ban-va-ci.html` |
| `descope` bỏ coverage-scan, bỏ tiêu chí cho đường máy phụ (mặc-ký); bỏ đặc-tả-UX | dưới ngưỡng: mỗi câu 2 lối hoặc một lối sống | — |
| Chấm qua lõi đợt studio; không chạy lại cổng và thẻ bằng hai kit; không bật khoá | dưới ngưỡng: một lối sống | — |

## Đề bài — `ap-ban-va-ci`

Cùng đề bài của `nang-kit-3-9-0` (hình chép rồi đổi cặp thẻ v3.9.0 → v3.10.0):

- Loại hình: hai làn thời gian song song, chung điểm đầu «Hồ sơ đã soạn, Cổng Phạm vi duyệt» và điểm cuối «PR gộp, cả phiên
  lẫn CI kéo kit v3.10.0».
- **Lối A — áp trên nhánh trước bước chấm (máy khuyên):** chủ kho gõ một dòng lệnh (`git apply` + `git commit`) → máy đẩy
  nhánh, mở PR → CI chạy cổng bằng kit v3.10.0 → lượt chấm đo `ci.yml` thật và nhật ký CI thật → ký → gộp.
- **Lối B — áp trên PR sau khi đẩy:** CI chạy cổng bằng kit v3.9.0 → chủ kho áp bản vá trên PR → hồ sơ hoá cũ → một làn ghim
  lại → ký → gộp.
- AC liên quan: AC-3, AC-8.
