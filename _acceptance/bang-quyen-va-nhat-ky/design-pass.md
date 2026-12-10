---
slug: bang-quyen-va-nhat-ky
at: 2026-12-09T06:40:00Z
route: http://localhost:3491/proto/bang-quyen-va-nhat-ky (máy dãy I, không cơ sở dữ liệu; bảng quyền là bảng sinh thật, nhật ký là dữ liệu mẫu)
material: real-screen-mockups
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-trang)
options: anh/so-roles-1440.png · anh/so-roles-360.png · anh/so-admin-log-1440.png · anh/so-admin-log-360.png
divergence: closed — chủ kho duyệt Cổng Phạm vi 09/12 («duyệt», Hỏi-4): lối A cho cả hai trang (evidence/loi-chon-roles.png, evidence/loi-chon-admin-log.png)
ds_skill: inventory-ui
states: [roles-ready, roles-forbidden, log-ready, log-filtered, log-empty, log-error, log-loading-more, log-forbidden]
breakpoints: [mobile-360, mobile-414, tablet-1024, desktop-1440]
themes: [light, dark]
patched: 0
deferred: 0
---
# design-pass — bang-quyen-va-nhat-ky

Bản bấm được dựng ở `/proto/bang-quyen-va-nhat-ky` trong App Shell thật của kho (`?man=roles|admin-log`, `?loi=A|B|C`,
`?state=`, `?loai=`). Bảng quyền đọc thẳng `ACTIONS` qua `allowedScope` và nhãn mới của `ontology/labels.yaml` — chữ trên
ảnh là chữ thật của trang. Nhật ký là mười dòng mẫu, người làm ghi `[Tên] 01…04`. Bản mẫu nằm ngoài cột thứ hai của Cài
đặt (dựng thật ở S3 mới có mục trong nhóm «Sàn»).

## Lối

Bảng quyền:

- **A (khuyên)** — họ Trang cài đặt, khối hàng cài đặt của IA-2: tiêu đề nhóm thực thể, mỗi thao tác một hàng, cuối hàng
  ghi những vai được làm và phạm vi («Đầu chủ: Của tôi · Trưởng nhóm: Toàn sàn»). Không khối mới (lời G, I-0912-2 (c)).
- **B** — cũng họ Trang cài đặt, thêm bốn thẻ vai ở đầu: chọn một vai thì thấy các việc vai ấy làm được, cuối hàng ghi
  phạm vi. Dễ đọc «vai này làm được gì», khó so hai vai.
- **C** — ma trận theo ReUI `settings-11`: cột thao tác ghim, bốn cột vai, ô chữ. So vai dễ nhất; cần họ màn mới và một
  khối bảng chưa có trong kho (chữ chủ kho).

Nhật ký quản trị:

- **A (khuyên)** — họ Trang cài đặt: bốn nút loại ở trên (Tất cả, Vai, Cấu hình, Mở số), nhóm theo ngày, mỗi việc một
  hàng: câu việc, dưới là người làm và vai, cuối hàng là giờ; «Xem thêm» ở đáy.
- **B** — Danh sách khung (họ của màn Thành viên): mỗi việc một hàng có ngày giờ và nhãn loại ở cột phải.
- **C** — bảng bốn cột Lúc, Người làm, Loại, Việc theo ReUI `solution-dev-ops-2` (bỏ biểu đồ, xuất tệp, IP). Họ màn mới.

## Ma trận capture

| state | breakpoint | theme | file |
|---|---|---|---|
| roles A, B, C | 1440, 360 | light | anh/roles-{A,B,C}-{1440,360}.png |
| roles A | 414, 1024 | light | anh/roles-A-{414,1024}.png |
| roles A | 1440, 360 | dark | anh/roles-A-{1440,360}-toi.png |
| roles forbidden | 1440 | light | anh/roles-A-forbidden-1440.png |
| admin-log A, B, C | 1440, 360 | light | anh/admin-log-{A,B,C}-{1440,360}.png |
| admin-log A | 414, 1024 | light | anh/admin-log-A-{414,1024}.png |
| admin-log A | 1440, 360 | dark | anh/admin-log-A-{1440,360}-toi.png |
| admin-log A lọc «Mở số», trống, lỗi, đang tải thêm, không đủ quyền | 1440 | light | anh/admin-log-A-{loc,empty,error,loading-more,forbidden}-1440.png |
| so ba lối cạnh nhau | 1440, 360 | light | anh/so-{roles,admin-log}-{1440,360}.png |

## Findings

- Khối hàng cài đặt (`SettingsGroup`) chỉ đặt tên nhóm cho trình đọc màn; lối A và B thêm một tiêu đề nhìn thấy trên mỗi
  nhóm (`h2`, chữ nhỏ). Đó là thêm bên ngoài khối, không đổi khối; ở S3 nếu chủ kho chọn A hay B thì tiêu đề nhóm vào khuôn
  của họ Trang cài đặt bằng một dòng `design/patterns/trang-cai-dat.md`.
- Lối A của bảng quyền ở 360: chữ cuối hàng xuống dưới tên thao tác, không cắt (khuôn hàng cài đặt). Trang dài (45 hàng).
- Tên nhóm là nhãn thực thể của mô hình: «Nhãn riêng» đứng trên bốn việc «tuỳ chỉnh», «Hàng» đứng trên việc «căn»,
  «Khoản phí» trên «thuế phí». Đúng mô hình nhưng đọc lệch; nêu trên thẻ để chủ kho thấy.
- Chưa có lỗi bàn điều khiển sau khi nút liên kết đặt `nativeButton={false}`.
