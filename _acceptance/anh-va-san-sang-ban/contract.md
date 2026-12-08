---
schema_version: 1
feature: Đầu chủ tải ảnh lên hồ sơ căn, đổi ảnh bìa, gỡ ảnh và thấy căn thành Sẵn sàng bán khi đủ điều kiện
slug: anh-va-san-sang-ban
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api]
screens: [inventory]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-05
design_doc: _acceptance/anh-va-san-sang-ban/design.md
---

# Acceptance Contract: anh-va-san-sang-ban

## Context

Hàng 15 của lộ trình (G4 ảnh của căn, G5 Sẵn sàng bán). Hàng điền ba khe khuôn hồ sơ căn đã chừa ở VP10-2: ảnh đầu hồ sơ
(phần 1), phần «Hình ảnh» hai ngăn Gửi được và Nội bộ (phần 7), nút «Sẵn sàng bán» ở đầu phần 4. Chỉ căn Sẵn sàng bán mới
được gửi cho khách (hàng 16). Người dùng: Đầu chủ giữ căn và Trưởng nhóm thêm, sửa, xoá ảnh; Đầu khách và Đầu chủ khác xem
ảnh Gửi được. Máy tính và điện thoại.

Source input: hàng 15 của `docs/plan/lo-trinh.json`, ô cơ hội `opportunity.md` (Cổng Đáng 15/11), khuôn
`design/patterns/ho-so-can.md`, Quỹ hàng ADR-0014, `va-anh-ban-that`, luật 17 (commit `1729b11f`). Hợp đồng viết theo khuyến
nghị của chín câu Hỏi ở `design.md` và sổ quyết định; người đổi câu nào thì tiêu chí ấy đổi theo trước khi duyệt.

## Criteria

- AC-1 (cross-layer): Given Đầu chủ giữ căn (hay Trưởng nhóm) mở hồ sơ một căn trên máy tính hoặc điện thoại, When bấm «Thêm
  ảnh» và chọn ba ảnh JPEG (máy tính còn kéo thả vào phần «Hình ảnh» và dán (⌘V, Ctrl+V)), Then mỗi ảnh hiện một ô chờ có tên tệp và
  tiến độ rồi thành ảnh nhỏ trong ngăn đang mở; ảnh đầu tiên vào ngăn Gửi được của căn chưa có bìa thành ảnh bìa; tải lại
  trang vẫn thấy đủ ba ảnh, đọc từ máy chủ, mỗi ảnh một dòng của sàn và một sự kiện thêm.
- AC-2 (cross-layer): Given phần «Hình ảnh», When chọn một tệp không phải JPEG, PNG, WebP (kể cả HEIC kéo từ máy tính), một
  tệp quá 20 MB, hay ảnh thứ 31 của ngăn Gửi được (thứ 21 của Nội bộ), Then ô của tệp ấy đỏ nói đúng lý do và có «Bỏ», ảnh
  khác vẫn vào; và máy chủ tự từ chối (mã lỗi có tên, không ghi dòng, không ghi byte) khi nhận byte không phải ảnh theo byte
  đầu, bản lưu quá 4 MB hay cạnh dài quá 2560 px, hay vượt số ảnh — dù trình duyệt không chặn. Mạng hay máy chủ lỗi khi đang tải một ảnh → ô ấy đỏ «Chưa tải lên được — thử
  lại» có «Thử lại» và «Bỏ», ảnh khác vẫn vào, lần hỏng không để lại dòng hay byte nào; «Thử lại» thành công thì đúng một
  dòng.
- AC-3 (cross-layer): Given một ảnh JPEG mang thông tin ẩn có vị trí chụp (tệp sinh trong bài kiểm, đọc thấy khối vị trí
  trước khi gửi), When thêm qua trình duyệt và khi gửi thẳng tới cửa ghi của máy chủ không qua bước vẽ lại, Then byte máy chủ lưu (bản lớn và bản nhỏ) không còn khối thông tin ẩn nào (không
  EXIF, không XMP, không vị trí), và không có bản gốc nào được giữ.
- AC-4: Given căn có tám ảnh Gửi được, When mở hồ sơ ở 360, 414, 1024, 1440, Then đầu hồ sơ theo lối chọn ở Hỏi-1 (khuyên A:
  ảnh lớn 4:3 có «1/8», dải ảnh nhỏ dưới, bấm ảnh nhỏ đổi ảnh lớn), điện thoại tràn hết bề ngang, máy tính trong lề của thân;
  ảnh bìa đứng đầu, còn lại theo lúc thêm; căn không ảnh thì phần 1 không để tiêu đề, vạch hay khoảng trống. Phần «Hình ảnh» ở cả bốn khổ: lưới ba cột, «Bìa» không bị «…» che,
  «…» và nút đầu phần 44 px dưới 768 px, trạng thái trống có câu mời; gỡ xong tiêu điểm về ảnh kế.
- AC-5 (cross-layer): Given người được sửa ảnh, When chọn «Đặt làm ảnh bìa» ở một ảnh Gửi được, «Chuyển sang Nội bộ» ở ảnh bìa,
  hay «Chuyển sang Gửi được» ở ảnh Nội bộ, Then ảnh bìa đổi ngay ở phần 1 và phần 7, mỗi lần chào chỉ một ảnh bìa; ảnh bìa
  chuyển sang Nội bộ thì ảnh Gửi được cũ nhất còn lại thành bìa; ảnh Nội bộ không bao giờ là bìa (cơ sở dữ liệu chặn); máy chủ
  trả lỗi thì một thông báo nổi nói việc nào không thành và ảnh về trạng thái máy chủ.
- AC-6 (cross-layer): Given một ảnh, When chọn «Xoá ảnh» (Hỏi-8, khuyên: làm ngay, không hộp xác nhận), Then ảnh rời cả hai
  phần, thông báo nổi «Đã xoá ảnh» có «Hoàn tác», dòng ảnh giữ dấu ai gỡ và lúc nào, đường đọc byte của ảnh ấy trả không tìm
  thấy; «Hoàn tác» đưa ảnh về đúng ngăn và đúng vai bìa; byte của cả hai bản xoá hẳn khỏi kho khi dấu gỡ quá 30 ngày; gỡ
  ảnh bìa thì ảnh Gửi được cũ nhất còn lại thành bìa; lỗi thì thông báo nổi «Không xoá được ảnh — thử lại».
- AC-7 (cross-layer): Given bảng quyền thật, When Đầu chủ giữ căn, Trưởng nhóm, Đầu chủ không giữ căn, Đầu khách và Quản trị
  sàn mở cùng hồ sơ, Then chỉ hai vai đầu có «Thêm ảnh», «…» và thấy ngăn Nội bộ; ba vai còn lại xem ngăn Gửi được, thẻ
  Nội bộ có khoá «Chỉ người giữ căn và trưởng nhóm xem» không số đếm; cơ sở dữ liệu (luật theo dòng) và cửa `/api/v1` từ
  chối thêm, sửa, gỡ, đọc ảnh Nội bộ của ba vai ấy dù gọi thẳng không qua màn.
- AC-8 (cross-layer): Given hai sàn trong bộ kiểm cách ly, When sàn B đọc, sửa, gỡ dòng ảnh hay xin byte ảnh của sàn A (theo mã
  ảnh, theo mã lần chào), Then không thấy gì, không đổi gì, đường byte trả không tìm thấy; byte ảnh của cả hai ngăn trả
  kèm `Cache-Control: private, no-store`; không danh sách, mã hay byte ảnh nào ghi vào bộ nhớ của trình duyệt ngoài bộ nhớ
  trang (không bộ nhớ đệm trên đĩa, IndexedDB, localStorage, sessionStorage hay Cache Storage — xét cả giá trị, không chỉ
  tên khoá).
- AC-9: Given một lần chào có ảnh Gửi được, ảnh Nội bộ và ảnh đã gỡ, When gọi hàm dữ liệu ảnh công khai (đầu vào của trang khách
  hàng 17), Then chỉ ra ảnh Gửi được còn hiệu lực, bìa trước rồi theo lúc thêm, mỗi ảnh chỉ thứ tự, rộng, cao và đường đọc
  của chính nó — không ngăn, không người thêm, không ngày, không mã lần chào hay mã sàn; ảnh Nội bộ không bao giờ ra.
- AC-10 (cross-layer): Given lần chào Chưa đủ để rao hay Tạm ngừng, When bất kỳ vai nào mở hồ sơ, Then phần 4 có nhãn trạng
  thái (Hỏi-9, khuyên B): «Sẵn sàng bán» khi đủ điều kiện (Hỏi-2, khuyên: mã căn, giá chào, pháp lý, hiện trạng; ảnh không
  chặn), hoặc «Chưa sẵn sàng bán» kèm đúng điều thiếu theo thứ tự; người có quyền đưa lên Đang bán thấy nút «Đưa lên Đang
  bán» chỉ khi đủ điều kiện. When bấm nút ấy, Then trạng thái thành Đang bán, nhãn và nút rời phần 4; máy chủ kiểm lại cùng
  một luật ở cửa ghi của nút và từ chối khi thiếu (mã lỗi có tên, danh sách thiếu, thông báo nổi «Chưa lên Đang bán được»
  · «Còn thiếu: …», trạng thái không đổi); người không có quyền không thấy nút; lần chào ở trạng thái khác không có nhãn
  hay nút.

## Coverage

Quét không gian bằng `morphological-scan` (preset entity-feature):

- Trục thao tác: thêm · xem · đổi bìa · chuyển ngăn · gỡ · đưa lên Đang bán → AC-1, AC-4, AC-5, AC-6, AC-10.
- Trục vai: Đầu chủ giữ căn · Đầu chủ khác · Trưởng nhóm · Đầu khách · Quản trị sàn → AC-7 (cả năm), AC-10 (quyền nút).
- Trục ngăn: Gửi được · Nội bộ → AC-1, AC-5, AC-7, AC-9.
- Trục khổ: 360 · 414 · 1024 · 1440 → AC-4 (đủ bốn: phần 1 ở E4; phần 7 và nút phần 4 ở E11), AC-1 (máy tính và điện thoại).
- Trục lỗi: loại · cỡ · số · mạng/máy chủ khi tải · việc sau tải → AC-2 (cả lỗi khi tải), AC-5, AC-6.
- Trục ranh dữ liệu: sàn khác · trang khách · thông tin ẩn trong tệp · bản trên máy → AC-8, AC-9, AC-3, AC-8.
- Thước CE: mỗi ô (thao tác × vai) có ít nhất một tiêu chí; ô (đổi thứ tự × mọi vai) dời Out of scope theo Hỏi-4.
  [CE chưa kiểm chứng] ô (vai Quản trị sàn × đưa lên Đang bán) suy từ bảng quyền hiện có, chưa có bài riêng.

## Vai × Màn

Đầu chủ giữ căn và Trưởng nhóm: thấy «Thêm ảnh», «…» của mỗi ảnh và ngăn Nội bộ; thấy nhãn «Sẵn sàng bán» hay «Chưa sẵn
sàng bán» và, khi đủ điều kiện, nút «Đưa lên Đang bán». Đầu chủ không giữ căn, Đầu khách và Quản trị sàn: xem ảnh Gửi được,
thẻ Nội bộ khoá, thấy nhãn, không nút nào của ảnh, không «Đưa lên Đang bán» (đầu chủ được bấm ở căn chưa ai giữ). Bảng dưới
chép đúng AC-7 và AC-10 theo màn (chép lại sau Cổng Phạm vi cho bộ kiểm vai × màn đọc được, không đổi nghĩa).

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — căn mình giữ: «Thêm ảnh», «…», ngăn Nội bộ, nhãn, «Đưa lên Đang bán» khi đủ; căn người khác giữ: xem ảnh Gửi được và nhãn | được — xem ảnh Gửi được và nhãn, Nội bộ khoá, không nút nào của ảnh | được — mọi căn: «Thêm ảnh», «…», ngăn Nội bộ, nhãn, «Đưa lên Đang bán» khi đủ | được — xem ảnh Gửi được và nhãn, Nội bộ khoá, không nút nào của ảnh |

## Đường đo

- Ngưỡng của ô cơ hội «ảnh có đủ vòng đời: tải lên, xem, đổi ảnh bìa, gỡ» — số từ bài trình duyệt của AC-1, AC-4, AC-5, AC-6
  (bốn việc, bốn khổ). «Sẵn sàng bán khi đủ điều kiện» — AC-10.

## Out of scope

- Đổi thứ tự ảnh bằng kéo (Hỏi-4, khuyên không làm ở hàng này).
- Chặn đi thẳng lên Đang bán ở Bảng hàng và ở nhập tệp (Hỏi-3); hàng 16 kiểm cùng luật khi chọn căn gửi khách.
- Trang khách hiện ảnh (17), gửi link (16), xem trước link trên Zalo (K7).
- Che vùng ảnh; ảnh tự có từ mã căn; mang ảnh sang lần chào mới của cùng căn.
- Ảnh chờ trên máy khi mất mạng (ngoại tuyến sau MVP); số ảnh tối thiểu theo sàn.

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2026-12-07:
  - SP-1: tệp phá thử `db/tests/pha-thu/anh-can-khong-ep.sql` cố ý tắt cách ly ép buộc của bảng ảnh để chứng minh bộ kiểm cách ly bắt được lỗi; chủ kho chấp nhận có tên.
  - Ngoài-1: Khi nhiều bài kiểm chạy cùng lúc, hai lần chạy cơ sở dữ liệu có thể đè lên nhau và làm một bài kiểm đỏ giả.
  - Ngoài-3: Hai lượt kiểm cơ sở dữ liệu có thể chạy đè nhau và làm bài kiểm đỏ giả theo kiểu lỗi cũ.
  - Ngoài-4: Nếu một lượt chấm bị ngắt giữa chừng, các lượt sau có thể chờ mãi hoặc chạy trên bản chép thiếu thành phần.
  - Ngoài-5: Công việc dọn ảnh đã xoá lâu ngày chạy xuyên qua mọi sàn bằng quyền cao hơn bình thường; chủ kho chấp nhận ngoại lệ này ở Cổng Bằng chứng.
  - Ngoài-6: Phần dọn ảnh tự tra danh sách thành viên và quyền của sàn thay vì hỏi qua cửa chính thức.
  - Ngoài-7: Luật căn phải đủ mã căn, giá, pháp lý, hiện trạng mới lên Đang bán đã chạy đúng, nhưng chưa được ghi trong bản mô tả nghiệp vụ chung.
  - Ngoài-8: Điều kiện khi nào hiện nút Đưa lên Đang bán được viết ở ba chỗ.
  - Ngoài-9: Sàn nào đã đổi tên gọi như Giá chào hay Pháp lý sẽ thấy dòng Còn thiếu và thông báo từ chối vẫn dùng tên mặc định, lệch với phần còn lại của hồ sơ.
  - Ngoài-10: Dữ liệu ảnh dùng tên trường riêng thay vì tên chuẩn của mô hình nghiệp vụ, kể cả ở giao diện lập trình công khai.
  - Ngoài-15: Hiếm khi một lần tải ảnh hỏng, tệp tạm có thể nằm lại trong kho mà không ai biết.
  - Ngoài-16: Hiếm khi ảnh đã lưu xong mà đọc lại danh sách bị lỗi mạng, ảnh vừa thêm biến mất khỏi màn mà không báo lỗi; người dùng có thể tải lại ảnh và tạo ảnh trùng.
  - Ngoài-18: Bài kiểm việc dọn sạch sau lần tải ảnh hỏng không thật sự thử được phía máy chủ, nên chưa có bằng chứng máy chủ không để lại tệp thừa.
  - Ngoài-19: Bài kiểm ảnh không bị lưu trên máy người dùng bỏ sót trường hợp ảnh vừa thêm rồi xoá, nên chưa chắc chắn hoàn toàn ảnh ấy không để lại dấu vết trong trình duyệt.
  - Ngoài-21: Bài kiểm chỉ xác nhận ảnh bìa đứng đầu, không kiểm các ảnh còn lại có xếp theo lúc thêm hay không, nên thứ tự sai sẽ không bị phát hiện.
