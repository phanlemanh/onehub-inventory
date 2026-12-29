---
slug: ket-ban-va-nhan-tin-khach
at: 2026-12-24T08:15:00Z
route: ban-mau/hop-thu.html?state=… (trang tĩnh, dữ liệu bịa, không nối Zalo)
material: static-mockup
context: host-embedded
context_scenes: [anh/hop-thu-1440.png]
reaction: nac-1 (anh-gui-kem-trang)
divergence: closed — Hộp thư ba cột chủ kho chọn 08/12 và duyệt 24/12 ở ZL-2; hàng này không đổi khuôn
ds_skill: inventory-ui
states: [hop-thu, la-ban, trong, danh-sach, ho-so, het-luot, cot-zalo]
breakpoints: [mobile-360, mobile-414, tablet-1024, desktop-1440]
themes: [light, dark]
patched: 4
deferred: 1
---
# design-pass — ket-ban-va-nhan-tin-khach

Vẽ theo khung Hộp thư ZL-2 và khối người Zalo ZL-4 đã duyệt. Khung trình đơn và lưới Liên hệ là bản vẽ lại, không phải ảnh màn thật, vì ZL-2 và ZL-4 chưa có mã trên nhánh chính.

## Ma trận capture

16 ảnh ở `anh/`: Hộp thư ở 1440, 1024, 414, 360, sáng và tối; đã là bạn mà chưa nhắn, trống, hồ sơ khách với ô lời chào, hết lượt mời ở 1440 và 360; danh sách ở 360; cột «Zalo» ở 1440. Không ảnh nào cuộn ngang.

## Findings

- Đã sửa: nút «Mở Hộp thư» bỏ khỏi hồ sơ vì thuộc ZL-5; câu mẫu tự xưng tên cạnh dòng «khách không thấy tên bạn»; nút «Gửi» lệch trái ở điện thoại; thiếu ảnh cột «Zalo».
- Để vòng dựng: phông Inter thật và khung trình đơn thật.
