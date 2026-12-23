---
slug: nap-tep-chon-tep-ro
at: 2026-12-21T04:58:00Z
route: http://localhost:3470/proto/nap-tep-chon-tep-ro (máy dev không cơ sở dữ liệu; tham số loi=A|B cho Hỏi-2, cot=scroll|first8 cho Hỏi-3)
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-the)
options:
  - hoi2: [A khung lớn có nút «Chọn tệp» bên trong, B một dòng gọn]
  - hoi3: [A cuộn ngang đủ cột, B tám cột đầu và «+N»]
divergence: skipped — hai câu chọn lối đã có ảnh cạnh nhau trên khối thật; khung màn giữ khối đã duyệt (solution-crm-6)
ds_skill: inventory-ui
states: [chua-chon, da-doc, o-loi, may-doan-hong]
breakpoints: [desktop-1024, desktop-1440]
themes: [light, dark]
patched: 1
deferred: 0
---

# design-pass — nap-tep-chon-tep-ro

- Bản bấm được dựng bước 1 của Nạp tệp bằng khối thật: `FilePick` mới và `ReadFromFile` vẽ lại bằng `DataGrid` của kho, đọc tệp
  thật ngay trên trình duyệt (`readBook`, `defaultShape`), không đường ghi. Tệp thử `tests/fixtures/nhap-excel/chon-tep/nhieu-cot.csv`:
  28 cột, dòng tên tài liệu và dòng trống trên tiêu đề, ô tiêu đề trống ở F và «Column 22» ở V, sáu ô lỗi (#REF!, #N/A, #VALUE! ×4).
- Trang mẫu đặt khối trong `Frame` như màn thật; bước 2–5 không đổi nên không dựng lại.
- Khổ 360 và 414 không chụp: màn Nạp tệp dưới 768 nói dùng trên máy tính (họ Luồng nhiều bước, như nay).
- Ảnh chụp bằng Playwright (`.acceptance-runs/nap-tep-chon-tep-ro/chup.mjs`), JPEG.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| chua-chon (lối A) | desktop-1440 | light | evidence/design-pass/hoi2-A-truoc.jpg |
| chua-chon (lối B) | desktop-1440 | light | evidence/design-pass/hoi2-B-truoc.jpg |
| da-doc + o-loi + may-doan-hong (cuộn ngang) | desktop-1440 | light | evidence/design-pass/hoi3-A-cuon-1440.jpg |
| da-doc + o-loi + may-doan-hong (tám cột) | desktop-1440 | light | evidence/design-pass/hoi3-B-tam-cot-1440.jpg |
| da-doc + o-loi + may-doan-hong (cuộn ngang) | desktop-1024 | light | evidence/design-pass/hoi3-A-cuon-1024.jpg |
| da-doc + o-loi + may-doan-hong (tám cột) | desktop-1024 | light | evidence/design-pass/hoi3-B-tam-cot-1024.jpg |
| da-doc + o-loi + may-doan-hong (cuộn ngang) | desktop-1440 | dark | evidence/design-pass/toi-1440.jpg |

## Cảnh ngữ-cảnh

- Không cần: khối nằm ở bước 1 của luồng năm bước đã có; trang mẫu dựng trong App Shell thật.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token (đã vá tại chỗ)

- Lối cuộn ngang: cột không có chữ co lại, huy hiệu «(trống)» bị cắt → bảng dùng độ rộng cố định của DataGrid (`width: "fixed"`), mỗi
  cột chữ 144 px; đo lại trên trình duyệt: 28 cột đều 144 px, bảng 4.256 px.

### Nhóm 2 — đòi-đổi-DS/component (chờ Gate 1)

- Không có.

### Ghi chú cho người xem ảnh

- Ở lối cuộn ngang, cột «Tiêu đề» dính phải nằm đè lên phần cột vừa khuất (cột F trong ảnh) — cuộn ngang thì cột ấy hiện đủ; đó là
  cách cột dính của lưới chung, không phải cột hẹp.
- Ở lối tám cột, các cột chia nhau bề ngang khung; ô lỗi và tiêu đề hỏng ở cột bị giấu (V, W) vẫn vào ghi chú dưới bảng.
