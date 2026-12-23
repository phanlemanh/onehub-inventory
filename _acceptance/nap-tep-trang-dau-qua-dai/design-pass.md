---
slug: nap-tep-trang-dau-qua-dai
at: 2026-12-22T09:14:40Z
route: http://127.0.0.1:3495/proto/nap-tep-chon-tep-ro (máy dev không cơ sở dữ liệu, mã của main aa56d4bd)
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-the)
options:
  - hoi1: [A ở nguyên chỗ trong dãy trang và lý do ngay dưới, B rời dãy nút thành một dòng chữ]
divergence: skipped — khung màn giữ khối đã duyệt (solution-crm-6); hàng chỉ thêm một dòng chữ
ds_skill: inventory-ui
states: [trang-qua-tran, tep-loi]
breakpoints: [desktop-1024, desktop-1440]
themes: [light, dark]
patched: 0
deferred: 0
---

# design-pass — nap-tep-trang-dau-qua-dai

- Màn chạy thật: `ImportWizard` của main đọc tệp xlsx thật trong trình duyệt. Ảnh «hôm nay» không sửa gì.
- Hàng chưa có dòng mã nào, nên chữ của hai lối và câu từ chối mới được chèn vào trang đang chạy lúc chụp. Tệp mẫu của hai lối có trang
  «Lưu trữ» 6.000 dòng; nhãn «hơn 50.000 dòng» trên ảnh là chữ chèn.
- Ảnh chụp từ main trước NT-D. NT-D sắp vẽ lại phần lớn màn này, nên màn cuối theo bố cục của NT-D; dãy trang (`read-from-file.tsx`) thì
  NT-D không sửa.
- Khổ 360 và 414 không chụp: màn Nạp tệp dưới 768 nói dùng trên máy tính.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| tep-loi (hôm nay) | desktop-1440 | light | evidence/design-pass/hom-nay-1440.jpg |
| tep-loi (hôm nay) | desktop-1024 | dark | evidence/design-pass/hom-nay-1024-toi.jpg |
| trang-qua-tran (lối A) | desktop-1440 | light | evidence/design-pass/loi-A-1440.jpg |
| trang-qua-tran (lối A) | desktop-1024 | dark | evidence/design-pass/loi-A-1024-toi.jpg |
| trang-qua-tran (lối B) | desktop-1440 | light | evidence/design-pass/loi-B-1440.jpg |
| trang-qua-tran (lối B) | desktop-1024 | dark | evidence/design-pass/loi-B-1024-toi.jpg |
| tep-loi (câu mới) | desktop-1440 | light | evidence/design-pass/tu-choi-1440.jpg |
| tep-loi (câu mới) | desktop-1024 | dark | evidence/design-pass/tu-choi-1024-toi.jpg |

## Cảnh ngữ-cảnh

- Không cần: khối nằm ở bước 1 của luồng năm bước đã có, chụp trong App Shell thật.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token (đã vá tại chỗ)

- Không có.

### Nhóm 2 — đòi-đổi-DS/component (chờ Gate 1)

- Không có.

### Ghi chú cho người xem ảnh

- Ở lối A, chữ trên nút mờ nhạt hơn chữ thường; tên trang và lý do nhắc lại bằng chữ thường ngay dưới, nên không ai phải đọc nút mờ.
