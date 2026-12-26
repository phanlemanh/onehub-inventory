---
slug: man-ket-neu-dong-bi-bo
at: 2026-12-24T07:19:02Z
route: trang tạm /proto/zz-man-ket và /proto/zz-man-ket/nap (máy dev không cơ sở dữ liệu, mã của main 5944d61ad); hai trang đã gỡ sau khi chụp
material: real-components
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-the)
options: []
divergence: skipped — một khối chữ trong bước đã có và một hộp đã có; hàng không dựng bố cục mới
ds_skill: inventory-ui
states: [da-doc, da-ap]
breakpoints: [desktop-1024, desktop-1440]
themes: [light, dark]
patched: 2
deferred: 0
---

# design-pass — man-ket-neu-dong-bi-bo

- Màn chạy thật: `ImportWizard` của main đọc tệp csv, qua đủ năm bước tới màn kết; máy chủ do bài chụp trả lời.
- Hàng chưa có dòng mã nào. Ảnh «sau hàng này» là màn thật được đặt thêm khối danh sách lúc chụp; hộp dán là `FormDialog` thật với nội dung
  mẫu, chữ «Đóng» thay lúc chụp.
- Ảnh hộp dán đứng trên trang tạm, không trên Bảng hàng; bước chấm chụp lại trên Bảng hàng thật.
- Ảnh chụp trước khi sửa theo phản biện: bản dựng thêm chữ «không tính dòng trống» ở câu về số dòng. Bố cục không đổi.
- Khổ dưới 768 không chụp: màn Nạp tệp ở đó nói dùng trên máy tính, và Bảng hàng ở đó không có dòng dán.
- axe trên trang tạm báo hai điều của chính trang tạm (thiếu tiêu đề trang và vùng bao); bước chấm chạy lại axe trên màn thật.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| màn kết (hôm nay) | desktop-1440 | light | evidence/design-pass/hom-nay-1440.png |
| màn kết (hôm nay) | desktop-1024 | dark | evidence/design-pass/hom-nay-1024.png |
| màn kết (sau hàng này) | desktop-1440 | light | evidence/design-pass/sau-1440.png |
| màn kết (sau hàng này) | desktop-1024 | dark | evidence/design-pass/sau-1024.png |
| hộp dán (sau hàng này) | desktop-1440 | light | evidence/design-pass/sau-dan-1440.png |
| hộp dán (sau hàng này) | desktop-1024 | dark | evidence/design-pass/sau-dan-1024.png |

## Cảnh ngữ-cảnh

- Không cần: khối nằm ở bước 5 của luồng đã có, chụp trong App Shell thật.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token (đã vá tại chỗ)

- Ở hộp hẹp, lý do đứng cột thứ ba bị bẻ thành ba dòng ngắn: nay lý do xuống dòng riêng dưới số dòng và mã.
- Hộp dán nói hai lần cùng một ý ở câu mô tả và câu đầu danh sách: nay chỉ nói ở câu mô tả.

### Nhóm 2 — đòi-đổi-DS/component (chờ Gate 1)

- Khung hộp thoại chung chỉ có nút «Thôi». Việc thêm đã xong nên cần «Đóng»: thêm một tham số chữ cho nút, mặc định vẫn «Thôi».
