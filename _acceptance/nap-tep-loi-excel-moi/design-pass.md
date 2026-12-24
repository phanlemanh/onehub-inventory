---
slug: nap-tep-loi-excel-moi
at: 2026-12-22T09:14:40Z
route: http://127.0.0.1:3495/proto/nap-tep-chon-tep-ro (máy dev không cơ sở dữ liệu, mã của main aa56d4bd)
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-the)
options: []
divergence: skipped — khối ghi chú và dấu ô lỗi giữ nguyên hình của NT-P; hàng chỉ thêm chữ
ds_skill: inventory-ui
states: [o-loi]
breakpoints: [desktop-1024, desktop-1440]
themes: [light, dark]
patched: 0
deferred: 0
---

# design-pass — nap-tep-loi-excel-moi

- Màn chạy thật: `ImportWizard` của main đọc tệp csv thật trong trình duyệt. Ảnh «hôm nay» không sửa gì: #SPILL! và #CALC! là chữ thường.
- Hàng chưa có dòng mã nào, nên ảnh «sau hàng này» là màn thật đọc một tệp có hai lỗi cũ (#NULL!, #NUM!) ở đúng các ô ấy, rồi thay chữ
  lỗi và câu nghĩa lúc chụp. Dấu ở ô, số ô và chỗ đứng là của màn thật.
- Ảnh chụp từ main trước NT-D; màn cuối theo bố cục của NT-D.
- Khổ 360 và 414 không chụp: màn Nạp tệp dưới 768 nói dùng trên máy tính.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| o-loi (hôm nay) | desktop-1440 | light | evidence/design-pass/hom-nay-1440.jpg |
| o-loi (sau hàng này) | desktop-1440 | light | evidence/design-pass/sau-1440.jpg |
| o-loi (sau hàng này) | desktop-1024 | dark | evidence/design-pass/sau-1024-toi.jpg |

## Cảnh ngữ-cảnh

- Không cần: khối nằm ở bước 1 của luồng năm bước đã có, chụp trong App Shell thật.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token (đã vá tại chỗ)

- Không có.

### Nhóm 2 — đòi-đổi-DS/component (chờ Gate 1)

- Không có.
