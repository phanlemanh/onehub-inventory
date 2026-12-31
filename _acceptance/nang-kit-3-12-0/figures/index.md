# Hình tại điểm quyết định — nang-kit-3-12-0

| Điểm | Đếm | Hình |
| --- | --- | --- |
| Hỏi-1: chủ kho áp bản vá `KIT_TAG` trên nhánh trước bước chấm, hay trên PR sau khi chấm | cần hình: 2 nhánh rẽ, nhánh B có 4 bước nối tiếp | `ap-ban-va-ci.html` |
| Hỏi-2: để khoá «chấm lại cùng lượt» bật mặc định, hay khai tắt | dưới ngưỡng: một câu hai lối, mỗi lối một bước | — |
| Hỏi-3: cho nâng hai bộ trên máy trước khi gộp, hay chưa | dưới ngưỡng: một câu hai lối, mỗi lối một bước | — |
| Hỏi-4: cho bỏ phần design-assembly khi nó đỏ, hay hai phần luôn đi cùng | dưới ngưỡng: một câu hai lối, mỗi lối một bước | — |
| `descope` bỏ coverage-scan, bỏ tiêu chí cho bộ máy chấm và đợt (mặc-ký); bỏ đặc-tả-UX | dưới ngưỡng: mỗi câu hai lối hoặc một lối sống | — |

## Đề bài — `ap-ban-va-ci`

Hình chép từ `nang-kit-3-10-0`, đổi cặp thẻ thành v3.10.0 → v3.12.0:

- **Lối A, áp trên nhánh trước bước chấm (máy khuyên):** chủ kho gõ một dòng lệnh → máy đẩy nhánh, mở PR → CI chạy cổng bằng kit
  v3.12.0 → lượt chấm đo `ci.yml` thật và nhật ký CI thật → ký → gộp.
- **Lối B, áp trên PR sau khi chấm:** CI chạy cổng bằng kit v3.10.0 → sửa AC-3, AC-9 rồi chấm → chủ kho áp bản vá trên PR → hồ sơ
  hoá cũ → một làn ghim lại → ký → gộp.
- AC liên quan: AC-3, AC-9.
