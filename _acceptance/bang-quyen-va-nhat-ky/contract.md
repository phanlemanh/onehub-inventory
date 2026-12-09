---
schema_version: 1
feature: Quản trị sàn xem vai nào làm được gì và tra được ai đã đổi vai, đổi cấu hình, mở số
slug: bang-quyen-va-nhat-ky
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, db]
screens: [roles, admin-log]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-09
design_doc: _acceptance/bang-quyen-va-nhat-ky/design.md
---

# Acceptance Contract: bang-quyen-va-nhat-ky

## Context

Hàng 19a của lộ trình (đợt MVP 1, mã N10 của bản phạm vi: «trang chỉ đọc vai nào làm được gì và nhật ký đổi vai, đổi
cấu hình, mở số»). Quyết định 0016 nói chủ sàn phải thấy và kiểm được quyền. Hàng dựng hai trang trong nhóm «Sàn» của
Cài đặt:

- **«Bảng quyền»** (`/settings/roles`): dựng thẳng từ bảng quyền sinh (`ACTIONS` qua `allowedScope`), không có
  bản chép nào của ô quyền (sổ d-4).
- **«Nhật ký quản trị»** (`/settings/admin-log`): đọc bảng mới `admin_events` của migration `032`, chỉ thêm, do trigger của
  cơ sở dữ liệu ghi (sổ d-6), không giữ số hay tên (sổ d-7).

Hàng có migration mới và đổi mô hình dữ liệu (lời G ở I-0912-1, điều kiện a–f): thực thể mới `AdminEvent`, hai thao tác
mới `viewPermissionTable`, `viewAdminLog`. Ai được mở mỗi trang là chữ chủ kho ở Hỏi-1, Hỏi-2; máy không tự chốt ô quyền.
Luật sản phẩm chạm: SP-1 (bảng mới của sàn), SP-3 (không mở đường dữ liệu ra trang khách).

Thiết kế: `_acceptance/bang-quyen-va-nhat-ky/design.md`. «Đổi cấu hình» = năm phần của lớp riêng (nhãn riêng, trường
riêng, cách viết giá trị, khuôn nhập) và Thuế phí (sổ d-8). Hàng chờ khớp căn không tính.

## Criteria

- **AC-1 — Trang «Bảng quyền» đúng bảng quyền.** (cross-layer) Given bảng quyền sinh có 47 thao tác (45 hôm nay
  và hai thao tác mới của hàng), hai còn nháp · When Quản trị sàn mở Cài đặt › «Bảng quyền» · Then trang có mỗi thao tác đang sống đúng một dòng (tập dòng bằng tập
  thao tác `live` của `ACTIONS`, không ghim số), xếp theo nhóm thực thể có tiêu đề nhóm (Căn, Liên hệ, Thành viên…); dòng ghi, với
  mỗi vai trong bốn vai Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn, phạm vi «Toàn sàn» hay «Của tôi», vai không được
  làm thì không ghi (lối ma trận: ô trống, trình đọc màn đọc «Không») — cách bày theo lối chủ kho chọn ở Hỏi-4 — đúng
  `allowedScope(vai, thao tác)` của từng vai; ví dụ dòng «Xem số chủ nhà»: Đầu chủ «Của tôi», Trưởng nhóm «Toàn sàn»,
  Đầu khách và Quản trị sàn không được; tên dòng là nhãn của thao tác ở `ontology/labels.yaml`; trang không
  có nút sửa nào; trang đọc ở máy chủ, không lệnh mạng nào khi mở.
- **AC-2 — Trang không lệch luật thật.** Given bản nháp của kho · When đổi một ô của `ontology/actions.yaml` rồi `make gen`;
  thêm một thao tác sống không có nhãn; đổi một thao tác sống thành nháp · Then trang đổi theo ô mới mà không sửa tệp nào
  của trang; bài kiểm đỏ và nêu tên thao tác thiếu nhãn; thao tác nháp rời trang. Thao tác nháp («Gỡ căn tạo nhầm», «Xoá
  tên và số») không có dòng (sổ d-5). Trang không có tệp nào giữ danh sách thao tác hay ô quyền viết tay.
- **AC-3 — Ai mở được trang «Bảng quyền».** (cross-layer) Given bốn phiên, mỗi phiên một vai · When từng người mở
  `/settings/roles` và nhìn cột thứ hai của Cài đặt · Then đúng ô `viewPermissionTable` theo lời chủ kho ở Hỏi-1 (lối
  khuyên: chỉ Quản trị sàn): người có ô thấy trang và mục «Bảng quyền» trong nhóm «Sàn»; người không có ô không
  thấy mục, gõ thẳng địa chỉ thì thấy «Không đủ quyền», trang không lộ dòng hay ô nào.
- **AC-4 — Nhật ký ghi mời người và đổi vai.** (cross-layer) Given Quản trị sàn A của sàn S · When A mời «[Tên] Mới 01» làm
  Đầu khách, rồi đổi vai người ấy thành Đầu khách và Trưởng nhóm, rồi lưu lại đúng bộ vai cũ, rồi một lần đổi vai bị từ
  chối · Then `admin_events` có đúng hai dòng mới, trong cùng giao dịch với thay đổi: (1) «mời người» — người làm A, vai
  của A lúc làm, người được mời, vai sau [Đầu khách]; (2) «đổi vai» — vai trước [Đầu khách], vai sau [Đầu khách, Trưởng
  nhóm]; lưu bộ vai y cũ không ghi dòng; lần bị từ chối không để lại dòng nào; thay đổi đi bằng đường nào (API, hàm đặc
  quyền, câu lệnh của chủ bảng lúc dựng sàn) cũng ghi, trừ khi phiên không có người (`app.user_id` trống) thì dòng ghi
  người làm trống.
- **AC-5 — Nhật ký ghi đổi cấu hình.** (cross-layer) Given Quản trị sàn A · When A thêm một nhãn riêng, sửa một trường riêng,
  ngừng dùng một cách viết giá trị, đổi tên một khuôn nhập, và đặt một bảng Thuế phí mới có ngày hiệu lực · Then mỗi việc
  thêm đúng một dòng «đổi cấu hình» trong cùng giao dịch: người làm, vai lúc làm, phần (nhãn, trường, cách viết, khuôn
  nhập, Thuế phí), kiểu đổi (thêm, sửa, ngừng dùng, đặt) và mã mục (mã của nhãn, trường, khuôn; ngày hiệu lực của bảng
  Thuế phí) — không chép giá trị người gõ; ghép hàng chờ khớp căn không ghi dòng (sổ d-8).
- **AC-6 — Nhật ký ghi mở số, kể cả lần mở cũ.** (cross-layer) Given trước khi chạy `032`, sàn S có 3 dấu mở số chủ nhà
  và 2 dấu mở số liên hệ · When chạy `032`, rồi Đầu chủ P bấm «Hiện số» ở hồ sơ căn X và Trưởng nhóm bấm «Hiện số» ở màn
  Liên hệ · Then `admin_events` có 5 dòng «mở số» chép từ dấu cũ (đúng người, đúng lúc) và 2 dòng mới, mỗi dòng ghi người
  mở, lúc mở, chỗ mở — «hồ sơ căn» kèm mã căn, hay «màn Liên hệ» — theo lời chủ kho ở Hỏi-3 (lối khuyên: không tên liên
  hệ); không cột nào giữ số hay tên; chạy lại phần chép dấu cũ không nhân đôi dòng.
- **AC-7 — Đọc nhật ký.** (cross-layer) Given sàn S có 120 dòng nhật ký đủ ba loại · When Quản trị sàn mở Cài đặt › «Nhật
  ký quản trị» · Then trang hiện 50 dòng mới nhất trước, mỗi dòng: lúc (giờ Việt Nam), người làm (tên lấy từ danh sách
  thành viên; người đã rời sàn theo lời chủ kho ở Hỏi-6 — lối khuyên: tên trong hồ sơ người, còn sau khi rời sàn;
  không người ghi «Hệ thống»), việc bằng một câu thường
  («Đổi vai [Tên] Mới 01: Đầu khách → Đầu khách, Trưởng nhóm», «Thêm nhãn riêng …», «Mở số ở hồ sơ căn A-12-03»); chọn
  loại (Tất cả, Vai, Cấu hình, Mở số) giữ đúng tập dòng của loại ấy và ghi vào địa chỉ (`?kind=`); «Xem thêm» nạp 50 dòng
  kế bằng đúng một GET `/api/v1/admin-log`; không còn dòng thì nút mất; loại không có dòng nào hiện câu trống của loại.
- **AC-8 — Ai đọc nhật ký; nhật ký không sửa được.** (cross-layer) Given bốn phiên, mỗi phiên một vai · When từng người
  mở `/settings/admin-log`, gọi `GET /api/v1/admin-log`, và đọc `admin_events` dưới vai API · Then đúng ô `viewAdminLog`
  theo lời chủ kho ở Hỏi-2 (lối khuyên: chỉ Quản trị sàn): người có ô đọc được; người không có ô không thấy mục, trang
  hiện «Không đủ quyền», API trả 403, câu đọc ra 0 dòng. Không vai nào (vai API, vai đăng nhập, vai công khai) thêm, sửa
  hay xoá được một dòng `admin_events` trực tiếp; chỉ trigger ghi.
- **AC-9 — Cách ly sàn và không lộ số, tên.** (cross-layer) Given hai sàn A, B cùng có nhật ký · When người sàn B đọc
  `admin_events`, gọi `GET /api/v1/admin-log`, và bộ cách ly chạy · Then B chỉ thấy dòng của B; ca `admin_events` của bộ
  cách ly in «ok», bỏ điều kiện sàn trên bản nháp thì in «HỎNG»; bảng không có cột chữ tự do ngoài mã (mã mục ≤ 80 ký
  tự); câu trả lời của API và trang không chứa chuỗi 10 chữ số nào; không tệp nào của trang khách nhập phần nhật ký.
- **AC-10 — Bốn khổ, trạng thái, sáng tối.** Given hai trang trên dữ liệu mẫu · When mở ở 360, 414, 1024, 1440, sáng và
  tối · Then mỗi trạng thái của bảng trạng thái hiện đúng câu viết trước (trang quyền: sẵn sàng, không đủ quyền; nhật ký:
  sẵn sàng, đang tải thêm, trống, trống theo loại, lỗi, không đủ quyền); ở 360 bảng quyền cuộn ngang với cột tên thao
  tác ghim; axe không vi phạm ở sáng và tối; dáng hai trang theo lối chủ kho chọn ở Hỏi-4; `chung-minh-man.md` qua
  `proof_gate`.
- **AC-11 — Mô hình, bảng quyền và sổ màn khai đủ.** Given `ontology/`, `design/`, `db/` · When `make ontology`, `make gen`,
  bài bảng quyền và bài sổ màn chạy · Then `viewPermissionTable`, `viewAdminLog` là `live` với cửa api và db, ô theo
  Hỏi-1, Hỏi-2; `AdminEvent` có tệp thực thể, mục từ điển và trang wiki; `app.permissions` khớp từng dòng ô sống; hai màn
  `roles`, `admin-log` là `built` trong sổ màn, mỗi màn một dòng `design/structure.yaml` mang lời chủ kho; bài «vai × màn
  × nút» xanh với số thao tác mới.

## Coverage

Quét bằng morphological-scan (preset entity-feature cho nhật ký, test-matrix cho quyền).

- Trục phần của hàng: trang quyền | nhật ký → AC-1–AC-3 | AC-4–AC-9.
- Trục nguồn sự kiện của nhật ký: mời người | đổi vai | gỡ người khỏi sàn | nhãn riêng | trường riêng | cách viết giá trị |
  khuôn nhập | Thuế phí | hàng chờ khớp căn | mã của sàn | trạng thái riêng, cài đặt chung của sàn | mở số chủ nhà | mở số
  liên hệ → AC-4 | AC-4 | Out of scope (chưa có thao tác gỡ) | AC-5 ×4 | AC-5 | Out of scope (sổ d-8) | Out of scope |
  Out of scope (chưa có bảng) | AC-6 | AC-6.
- Trục kiểu đổi cấu hình: thêm | sửa | ngừng dùng | đặt → AC-5.
- Trục đường ghi: API | hàm đặc quyền | câu lệnh của chủ bảng | phiên không có người | lần ghi bị từ chối | ghi y cũ → AC-4,
  AC-5 | AC-4 | AC-4 | AC-4 | AC-4 | AC-4.
- Trục thời điểm: dấu mở số trước `032` | sau `032` | chạy lại phần chép → AC-6.
- Trục vai × trang × lớp: 4 vai × 2 trang × 3 lớp (màn, API, dữ liệu) → AC-3, AC-8.
- Trục quyền của bảng `admin_events`: đọc | thêm | sửa | xoá × vai API, vai đăng nhập, vai công khai → AC-8, AC-9.
- Trục ô quyền trên trang: Toàn sàn | Của tôi | không | thao tác nháp | thao tác thiếu nhãn | ô đổi → AC-1 | AC-1 | AC-1 |
  AC-2 | AC-2 | AC-2.
- Trục đọc nhật ký: mới nhất trước | lọc theo loại | trang kế | hết dòng | loại trống | người đã rời sàn | không người →
  AC-7.
- Trục đường ra của dữ liệu: trang | API | trang khách | vai công khai | sàn khác → AC-7 | AC-9 | AC-9 | AC-8 | AC-9.
- Trục khổ × trạng thái × sáng tối: 4 × 8 × 2 → AC-10.
- Trục lớp: màn | API | cơ sở dữ liệu | mô hình → AC-1, AC-3, AC-7, AC-10 | AC-7–AC-9 | AC-4–AC-9 | AC-2, AC-11.

## Đường đo

Bỏ (sổ d-9): ô cơ hội không khai ngưỡng nào — các dòng ngưỡng còn «…». Câu giao của hàng phủ bằng AC-1 («xem vai nào
làm được gì»), AC-4, AC-5, AC-6 («ai đã đổi vai, đổi cấu hình, mở số»), AC-7 («tra được»), AC-2 («trang sinh từ bảng
quyền nên không lệch»).

## Vai × Màn

Ô của hai màn theo lời chủ kho ở Hỏi-1, Hỏi-2; bảng dưới là lối khuyên, chép lại sau cổng.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| roles | chặn — «Không đủ quyền» (AC-3) | chặn — «Không đủ quyền» (AC-3) | chặn — «Không đủ quyền» (AC-3) | được — xem bảng quyền (AC-1–AC-3) |
| admin-log | chặn — «Không đủ quyền» (AC-8) | chặn — «Không đủ quyền» (AC-8) | chặn — «Không đủ quyền» (AC-8) | được — đọc, lọc, xem thêm (AC-7, AC-8) |

## Out of scope

- Sửa quyền trên trang (bảng quyền chỉ đổi bằng thay đổi mã và cổng của hàng mở thao tác — quyết định 0016); quyền riêng
  từng sàn.
- Nhật ký gỡ người khỏi sàn (bảng quyền chưa có thao tác gỡ người; hàng mở nó thêm trigger của mình); mã riêng của sàn
  cho toà và căn (việc hằng ngày của Đầu chủ, Trưởng nhóm, không phải cấu hình); trạng thái riêng và cài đặt chung của sàn
  (cơ sở dữ liệu chưa có bảng nào cho chúng).
- Nhật ký ghép hàng chờ khớp căn, sửa căn, sửa liên hệ, đăng nhập, gửi link (mỗi thứ có dấu riêng của nó hoặc thuộc hàng
  khác); xuất nhật ký ra tệp; tìm theo người hay theo khoảng ngày; giữ nhật ký bao lâu và xoá dòng cũ.
- Chép lại lịch sử đổi vai và đổi cấu hình trước `032` (cơ sở dữ liệu chưa giữ dấu nào của chúng; chỉ mở số và Thuế phí
  có dấu cũ — Thuế phí đã có lịch sử phiên bản riêng nên không chép).
- Tên liên hệ trong dòng mở số (Hỏi-3); đường từ dòng nhật ký mở sang hồ sơ căn hay liên hệ.
- Hai thao tác nháp `removeListing`, `eraseContactPersonalData` (hàng mở chúng thêm dòng của mình).

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Hàng có migration mới (`032`) và đổi mô hình dữ liệu — chủ kho soi ở PR: thực thể mới `AdminEvent`, hai thao tác mới
  `viewPermissionTable`, `viewAdminLog`, trigger ghi trên `company_members`, năm bảng lớp riêng, bảng phiên bản Thuế phí,
  hai bảng dấu mở số.
- Tệp ngoài vùng đầu của hàng chờ lời G ở I-0912-2 (nới vùng một lần): tệp trục chỉ thêm (`settings/routes.ts`, `nav.ts`,
  `ontology/labels.yaml`, `design/structure.yaml`, các bài sổ màn và bảng quyền), `architecture/modules.yaml` (một dòng
  `owns` cho `AdminEvent`), `src/generated/**` (sinh lại).
- Khoảng 34 thao tác đang sống chưa có nhãn ở `labels.yaml`; hàng thêm nhãn cho chúng (chỉ thêm, theo `design/language.md`).
- Known limits — chọn ở Cổng Bằng chứng 2026-12-09:
  - Ngoài-1: Trên trang xem thử thiết kế, cùng một đường dẫn lọc loại có thể cho kết quả khác nhau giữa các phương án: bấm lọc «Mở số» ở phương án này rồi chuyển sang phương án kia thì quay về «Tất cả».
  - Ngoài-2: Người dùng không thấy gì khác; chỉ là một ghi chú nội bộ nói sai rằng mọi đường dẫn lọc trong sản phẩm đều bằng tiếng Anh, trong khi danh bạ vẫn dùng chữ tiếng Việt.
  - Ngoài-4: Nếu ai đó đổi tên một nhóm bài kiểm ở phần nhật ký hay bảng quyền, vài phép chấm vẫn báo xanh dù không bài nào chạy.
  - Ngoài-5: Phép dò từ khoá cũ trên địa chỉ bỏ sót một kiểu viết, nên một trang dùng lại từ tiếng Việt cũ có thể lọt mà không bị báo.
  - Ngoài-6: Bộ chấm có thể báo xanh cho một số phép kiểm về nhật ký quản trị mà thật ra không bài nào chạy, vì không có phép đếm số bài đã chạy.
  - Ngoài-7: Phép dò từ tiếng Việt cũ trên địa chỉ mới chứng minh là bắt được một ca trong chín từ và hai kiểu đọc.
  - Ngoài-8: Bản mẫu xem thử của trang Bảng quyền giữ một bản luật riêng nên có thể dần lệch so với trang thật.
  - Ngoài-9: Khi nhật ký quản trị tải lỗi, người dùng chỉ thấy báo chưa tải được và đội vận hành không có dấu vết để tìm nguyên nhân.
  - Ngoài-10: Khi trang nhật ký quản trị mở lỗi, người dùng thấy câu báo lỗi nhưng không còn dấu vết nào để đội vận hành tra nguyên nhân.
  - Ngoài-11: Nếu bảng quyền lỗi, như thiếu tên một thao tác, người dùng chỉ thấy lỗi chung và không ai biết thao tác nào gây ra.
  - Ngoài-12: Gõ sai loại lọc trên địa chỉ thì trang vẫn hiện toàn bộ nhật ký, trong khi đường lấy dữ liệu từ chối.
  - Ngoài-13: Chưa có bằng chứng trên cơ sở dữ liệu thật rằng hai dòng nhật ký cùng một lúc ở mép trang không bị lặp hay mất khi bấm Xem thêm.
  - Ngoài-15: Có thể có người thêm một nút sửa kiểu lạ vào trang Bảng quyền mà bài kiểm vẫn không báo, dù trang phải chỉ đọc.
  - Ngoài-16: Tên thao tác dài trên màn nhỏ có thể bị cắt mà bài kiểm vẫn không phát hiện, vì chỉ đo việc trang không cuộn ngang.
  - Ngoài-17: Chữ hiển thị của 41 trong 45 dòng quyền chưa được kiểm tự động, nên một dòng ghi sai vai trên trang có thể không bị bắt.
  - Ngoài-18: Trên trang Bảng quyền thật ở màn rộng, cột nội dung hẹp hơn ảnh lối A chủ kho đã chọn: dòng có bốn vai xuống tầng hai, dòng ngắn vẫn nằm bên phải, nên một trang có hai dáng dòng.
