---
slug: ghi-cuoc-goi
at: 2026-12-11T15:26:26Z
route: http://localhost:3485/proto/ghi-cuoc-goi?role=ListAgent&layout=b&state={dang-goi|hoi-lai|loi|bo|du|so-gia}
material: scaffold
context: host-embedded
context_scenes: []
reaction: nac-1 (ghim — ảnh gửi kèm thẻ Cổng Phạm vi; vòng 2 theo lời chủ kho «Tạm chốt theo khuyến nghị và dựng mẫu cho tôi để tôi hình dung chính xác»; vòng 3 ba phương án, chủ kho «Chọn B»)
options: evidence/design-pass/phuong-an/ (so-sanh--1440.png, so-sanh--1024.png; route ?layout=hien-tai|a|b|c)
divergence: opened
ds_skill: inventory-ui
states: [dang-goi, hoi-lai, loi, bo, du, so-gia]
breakpoints: [desktop-1440, desktop-1024]
themes: [light, dark]
patched: 9
deferred: 2
---
# design-pass — ghi-cuoc-goi

Bản bấm được chạy TRONG Bảng hàng thật (trang `/proto/ghi-cuoc-goi` dựng `InventoryPage` của kho với dữ liệu mẫu, tắt
khi build production); ngăn Gọi là bản dựng tạm phủ lên, chưa sửa `RecordPanel` (tệp ngoài vùng hàng, chờ nới ở S3).
Khổ: 375 không áp — màn Gọi chỉ có trên máy tính (điện thoại giữ ngăn kết quả của hàng 14, sổ d-…-19). Đo bằng máy ở mỗi
ảnh: 1440 → vùng 1360, ngăn 768, bốn nút kết quả một hàng, bảng còn 592; 1024 → vùng 944, ngăn 464, nút kết quả hai
hàng, bảng còn đúng 480. Mọi ảnh của ma trận chụp với bố cục B (`&layout=b`, mặc định của trang từ vòng 3).

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| dang-goi | desktop-1440 | light | evidence/design-pass/dang-goi--1440--light.png |
| dang-goi | desktop-1440 | dark | evidence/design-pass/dang-goi--1440--dark.png |
| dang-goi | desktop-1024 | light | evidence/design-pass/dang-goi--1024--light.png |
| dang-goi | desktop-1024 | dark | evidence/design-pass/dang-goi--1024--dark.png |
| hoi-lai | desktop-1440 | light | evidence/design-pass/hoi-lai--1440--light.png |
| hoi-lai | desktop-1440 | dark | evidence/design-pass/hoi-lai--1440--dark.png |
| hoi-lai | desktop-1024 | light | evidence/design-pass/hoi-lai--1024--light.png |
| hoi-lai | desktop-1024 | dark | evidence/design-pass/hoi-lai--1024--dark.png |
| loi | desktop-1440 | light | evidence/design-pass/loi--1440--light.png |
| loi | desktop-1440 | dark | evidence/design-pass/loi--1440--dark.png |
| loi | desktop-1024 | light | evidence/design-pass/loi--1024--light.png |
| loi | desktop-1024 | dark | evidence/design-pass/loi--1024--dark.png |
| bo | desktop-1440 | light | evidence/design-pass/bo--1440--light.png |
| bo | desktop-1440 | dark | evidence/design-pass/bo--1440--dark.png |
| bo | desktop-1024 | light | evidence/design-pass/bo--1024--light.png |
| bo | desktop-1024 | dark | evidence/design-pass/bo--1024--dark.png |
| du | desktop-1440 | light | evidence/design-pass/du--1440--light.png |
| du | desktop-1440 | dark | evidence/design-pass/du--1440--dark.png |
| du | desktop-1024 | light | evidence/design-pass/du--1024--light.png |
| du | desktop-1024 | dark | evidence/design-pass/du--1024--dark.png |
| so-gia | desktop-1440 | light | evidence/design-pass/so-gia--1440--light.png |
| so-gia | desktop-1440 | dark | evidence/design-pass/so-gia--1440--dark.png |
| so-gia | desktop-1024 | light | evidence/design-pass/so-gia--1024--light.png |
| so-gia | desktop-1024 | dark | evidence/design-pass/so-gia--1024--dark.png |
| tab-con-thieu | desktop-1440 | light | evidence/design-pass/tab-con-thieu--1440--light.png |
| tab-con-thieu | desktop-1440 | dark | evidence/design-pass/tab-con-thieu--1440--dark.png |
| tab-con-thieu | desktop-1024 | light | evidence/design-pass/tab-con-thieu--1024--light.png |
| tab-con-thieu | desktop-1024 | dark | evidence/design-pass/tab-con-thieu--1024--dark.png |
| tab-lich-su | desktop-1440 | light | evidence/design-pass/tab-lich-su--1440--light.png |
| tab-lich-su | desktop-1440 | dark | evidence/design-pass/tab-lich-su--1440--dark.png |
| tab-lich-su | desktop-1024 | light | evidence/design-pass/tab-lich-su--1024--light.png |
| tab-lich-su | desktop-1024 | dark | evidence/design-pass/tab-lich-su--1024--dark.png |

## Phân kỳ — ba phương án bố cục (vòng 3)

Chủ kho: «Tôi thấy bố cục chưa được gọn gàng và cách sắp xếp chưa cân đối, Gợi ý sử dụng các template/block/component của reui ultimate, dùng tabs,...tạo một số option để tôi dễ lựa chọn». Cùng các khối, chỉ khác cách xếp; thành phần đều có sẵn trong kho (Tabs của shadcn theo mẫu ReUI c-tabs-2 «Line» và c-tabs-1 «Basic», Badge, Button). Không cài khối ReUI Pro mới.

| Phương án | Trục | Động cơ | Đánh đổi |
|---|---|---|---|
| A · Tab bên trái | cột nói với chủ thành tab (Tính giá · So giá · Lịch sử) | hai cột cao gần bằng nhau; Kết quả và Còn thiếu luôn thấy | so giá và tính giá không thấy cùng lúc |
| B · Kết quả cố định + tab ngang (máy khuyên) | Kết quả ghim trên cùng, phần còn lại một hàng tab | gọn nhất, cùng một cấu trúc ở 1440 và 1024; tab Tính giá đặt so giá rút gọn bên cạnh | Còn thiếu nằm sau một tab (có số đếm trên tab) |
| C · Hai thẻ cân, không tab | hai thẻ viền, khối rút gọn | thấy hết không bấm gì; Còn thiếu dạng dòng ngắn hơn | ở 1024 một cột vẫn phải cuộn |

Máy khuyên B: lúc gọi, việc chính là chọn kết quả — B giữ nó trên cùng ở mọi khổ, và là phương án duy nhất không cuộn ở 1024 với tab đang mở.

Chủ kho: «Chọn B». Hợp đồng sửa AC-2, AC-3, AC-5, AC-6 theo B (sổ d-20261211T150726Z-68…70). Tab «So giá» chỉ hiện ở trạng thái xem trước `so-gia` — nó là của hàng 14b.

## Cảnh ngữ-cảnh

- Không cần cảnh riêng: `context: host-embedded` — mọi ảnh đã là Bảng hàng thật với ngăn Gọi bên phải.

## Findings

### Nhóm 1 — vá-được-trong-từ-vựng-token (đã vá tại chỗ)

Vòng 2, sau bản đánh giá bố cục và lời chủ kho «Tạm chốt theo khuyến nghị…» (chưa phải lời duyệt Cổng Phạm vi):

- Đầu ngăn: năm dữ kiện thành năm cặp nhãn – số thay một dòng nối «·»; bỏ danh sách «thiếu …» lặp với khối Còn thiếu; bỏ nhãn «Bản mẫu · px» (độ rộng vẫn ở `data-call-width`).
- Đầu ngăn thêm dòng «Gọi lần trước · ngày · kết quả · «ghi chú»» (đề xuất 1 — đổi AC-3, chờ chủ kho xác nhận).
- «Giá mới» của Hạ giá cùng một số với «Giá chủ báo» của Tính giá, gõ chỗ nào cũng là một số (đề xuất 2 — đổi AC-4/AC-5, chờ xác nhận).
- Ghi chú ghim ở chân ngăn trên thanh nút, hai dòng, bốn dòng khi con trỏ ở trong; bỏ «(Hỏi-3)» khỏi màn.
- Câu hỏi lại khi giá lệch quá 20 % dùng tông cảnh báo; lỗi lưu vẫn tông lỗi. Nút «Bao phí» hạ xuống kiểu phụ để màu nhấn chỉ còn ở kết quả đã chọn và «Lưu cuộc gọi».
- Trạng thái `so-gia`: khối «So giá trong toà», xem trước hàng 14b, dữ liệu mẫu (dải giá chốt quy theo m², vị trí căn, dải đề xuất, năm căn so, dòng thị trường OneHub Invest chờ quyết định sửa điểm 3 của 0065). Không thuộc phạm vi 14a.

Vòng 3, sau lời «Chọn B»:

- Bố cục B: Kết quả cuộc gọi ngay dưới đầu ngăn, bốn nút một hàng từ 672, hai hàng hai nút khi hẹp hơn; hàng tab Tính giá · Còn thiếu (kèm số) · Lịch sử; ghi chú ở đáy.
- Trong tab cùng tên, tiêu đề «Tính giá» và «Còn thiếu» chỉ còn cho trình đọc màn hình (không lặp chữ của tab).
- Còn thiếu thành mỗi mục một dòng: tên mục bên trái, câu trả lời đánh số bên phải; pháp lý và tài chính có «Gõ khác…» mở ô chữ.

### Nhóm 2 — đòi-đổi-DS/component (chờ Gate 1)

- Tab «Tính giá» ở ngăn 768 kéo ô nhập dài hết ngăn (ảnh `dang-goi--1440--light.png`): ở S3 đặt «Giá chủ báo» và «Về tay» cạnh nhau khi ngăn từ 672 — sửa trong khối Tính giá, không cần component mới.

- `RecordPanel` chưa có trạng thái thứ ba «Gọi» và luật độ rộng min(768, 3/5 vùng, vùng − 480): S3 thêm vào `src/components/candidate/record-panel.tsx` + `record-pin.ts` (ngoài vùng hàng — đã xin G nới, L-1112-6); dòng `design/decisions.yaml` do G ghi.
