---
schema_version: 1
feature: Quản trị sàn khoá người đã nghỉ và Trưởng nhóm bàn giao căn, khách của người đó cho người đang làm, hoàn tác được
slug: khoa-nguoi-ban-giao
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, config]
screens: [members, handover]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-14
design_doc: docs/superpowers/specs/2026-12-14-khoa-nguoi-ban-giao-design.md
---

# Acceptance Contract: khoa-nguoi-ban-giao

## Context

Hàng 18a của lộ trình, mã phạm vi N8 (`docs/plan/pham-vi-mvp-dot-1.md:28`), mốc Ra mắt 21/12. Dựng trên hàng 9 (mời
người, gán vai), hàng 9a (bảng quyền), hàng 10 (người giữ căn), hàng 13 (liên hệ và người phụ trách) và hàng 19a (nhật
ký quản trị).

Quản trị sàn khoá một thành viên đã nghỉ: người ấy ra khỏi sàn ngay, không vào lại được, mọi cửa chặn họ, và tên họ vẫn
đúng trên lịch sử. Trưởng nhóm bàn giao trọn căn và khách của người đã khoá cho người đang làm trong một lần, và hoàn
tác được. Ba việc thêm của câu giao (gỡ thành viên, nhận căn chưa ai giữ, đổi người giữ thường ngày) nằm ngoài vòng này
nếu chủ kho duyệt Hỏi-1.

Luật chạm:
- SP-1: hai hàm hẹp khoá và mở khoá, hai hàm bàn giao thuộc vai danh tính, mọi hàm chỉ chạm sàn của phiên.
- SP-4: không chạm trang khách.

Source input: hàng 18a của `docs/plan/lo-trinh.json`, ô cơ hội `_acceptance/khoa-nguoi-ban-giao/opportunity.md` đã
quyết «build» bởi Phan Le Manh.

## Criteria

- AC-1: Given Quản trị sàn của sàn A ở Cài đặt › Thành viên, When bấm «Khoá» trên dòng [Tên] (Đầu chủ đang làm) rồi xác
  nhận, Then dòng ấy mang nhãn «Đã khoá» và việc cuối dòng thành «Mở khoá». Dòng thành viên của [Tên] ở A ghi lúc khoá và
  người khoá; vai và tên trong sàn giữ nguyên. (cross-layer)
- AC-2: Given [Tên] thuộc hai sàn A và B, đang có phiên ở A, When Quản trị sàn A khoá [Tên], Then:
  - ở lần đọc phiên kế, phiên ấy không còn ở A;
  - xin mã và đăng nhập lại thì chỉ còn sàn B để chọn;
  - ở B, [Tên] làm việc như trước với đúng vai cũ;
  - người chỉ thuộc A thì nhận kết quả «không có sàn». (cross-layer)
- AC-3: Given [Tên] đã bị khoá ở A, When gọi bất kỳ thao tác nào (đọc và ghi), qua API hay gọi thẳng cơ sở dữ liệu dưới
  vai API với phiên đặt ở A, Then mọi thao tác bị từ chối và không dòng nào đổi. Đối chứng: cùng các lời gọi ấy thành công
  trước khi khoá và sau khi mở khoá.
- AC-4: Given Quản trị sàn A, When:
  - tự khoá chính mình → bị từ chối «không khoá được chính mình»;
  - khoá Quản trị sàn cuối cùng chưa bị khoá → bị từ chối «sàn cần ít nhất một Quản trị sàn đang làm»;
  - bỏ vai Quản trị sàn của người đang làm cuối cùng khi các Quản trị sàn khác đã bị khoá → cũng bị từ chối;
  - khoá một người chỉ ở sàn B → «không phải thành viên», B không đổi.

  And hộp Khoá hiện đúng câu từ chối lấy từ bảng nhãn, không hiện mã lỗi thô. Đầu chủ, Đầu khách, Trưởng nhóm không
  thấy «Khoá» hay «Mở khoá» và API trả không đủ quyền. (cross-layer)
- AC-5: Given [Tên] đã bị khoá ở A và căn, khách của họ đã bàn giao, When Quản trị sàn A bấm «Mở khoá», Then [Tên] đăng
  nhập vào lại A với đúng vai cũ, dòng của họ trên màn Thành viên không còn nhãn «Đã khoá», còn các căn và khách đã bàn
  giao vẫn ở người nhận. (cross-layer)
- AC-6: Given [Tên] đã bị khoá ở A và đang giữ 3 căn, 4 khách, When Trưởng nhóm A mở Cài đặt › Bàn giao, Then dòng [Tên]
  ghi «3 căn · 4 khách». When bấm «Bàn giao», chọn Đầu chủ [Tên A] nhận căn và [Tên B] nhận khách, Then:
  - hộp xem trước ghi «Sẽ chuyển 3 căn cho [Tên A] và 4 khách cho [Tên B]»;
  - bấm «Bàn giao» thì trong một giao dịch cả 3 căn sang [Tên A] (người giữ và tên người giữ) và cả 4 khách sang [Tên B];
  - sau đó không căn hay khách nào của A còn đứng tên [Tên];
  - dòng thành «Đã bàn giao cho …» kèm «Hoàn tác». (cross-layer)
- AC-7: Given sàn A có [Tên] đã bị khoá, When Trưởng nhóm mở hộp Bàn giao, Then:
  - ô người nhận căn chỉ gồm Đầu chủ đang làm của A;
  - ô người nhận khách chỉ gồm thành viên đang làm của A;
  - [Tên] không còn trong danh sách chọn người giữ căn (nạp tệp, thêm căn) hay người phụ trách khách.

  When gọi thẳng bàn giao cho người đã khoá, cho người không phải Đầu chủ (nhận căn), cho người sàn khác, hay bàn giao
  từ người chưa bị khoá, Then bị từ chối có tên và không dòng nào đổi. (cross-layer)
- AC-8: Given lần bàn giao của AC-6, sau đó [Tên A] đã chuyển 1 trong 3 căn cho người khác, When Trưởng nhóm bấm
  «Hoàn tác», Then:
  - 2 căn vẫn đứng tên [Tên A] lúc hoàn tác trở về [Tên] (người giữ và tên người giữ), và 4 khách trở về [Tên];
  - căn đã sang [Tên C] giữ nguyên, và màn báo «1 mục đã đổi sau bàn giao, giữ nguyên»;
  - bấm hoàn tác lần nữa thì không đổi gì thêm. (cross-layer)
- AC-9: Given các việc của AC-1, AC-5, AC-6 và AC-8, Then Nhật ký quản trị của A có đúng bốn dòng mới (khoá, mở khoá, bàn
  giao, hoàn tác), mỗi dòng ghi ai làm, lúc nào, và với ai. Dòng bàn giao ghi người nhận căn, người nhận khách, số căn và
  số khách. Chữ của mỗi loại lấy từ bảng nhãn. Vai API không sửa, không xoá được dòng nào.
- AC-10: Given bảng quyền sinh từ `ontology/actions.yaml`, Then:
  - có bốn dòng sống `lockMember`, `unlockMember` (Quản trị sàn, Toàn sàn), `handOverMember`, `undoHandover` (Trưởng
    nhóm, Toàn sàn), không vai nào khác có ô;
  - `app.permissions` chép đúng bốn dòng ấy;
  - bài kiểm bảng quyền đo từng ô ở API và cơ sở dữ liệu;
  - Trưởng nhóm sàn B không thấy, không bàn giao và không hoàn tác được người của A.

## Coverage

Quét bằng `morphological-scan` (preset entity-feature). Chân sản phẩm: `[SUY-TỪ-REPO: docs/plan/lo-trinh.json]`,
`[SUY-TỪ-REPO: wiki/decisions/0016-permission-model.md]`. Chân ngành:
`[NGÀNH: Salesforce — Freeze user, Mass Transfer Records]`, `[NGÀNH: HubSpot — gán lại bản ghi khi gỡ người dùng]`.

- Trục A — trạng thái thành viên: đang làm | đã khoá | mở khoá lại | đã gỡ. [thước CE: vòng đời `Member.vong_doi` và cột
  của `company_members` sau 037] → AC-1, AC-2, AC-5; «đã gỡ» → Out of scope (18c).
- Trục B — người làm × việc:
  - Quản trị sàn khoá, mở khoá;
  - Trưởng nhóm bàn giao, hoàn tác;
  - Đầu chủ, Đầu khách bị chặn;
  - người bị khoá bị đẩy ra;
  - người sàn khác bị cách ly.

  [thước CE: bảng quyền `ontology/actions.yaml` × bốn vai × hai sàn] → AC-3, AC-4, AC-10.
- Trục C — vật mang tên người:
  - căn (người giữ), khách (người phụ trách);
  - danh sách chọn người;
  - lịch sử và cuộc gọi đã ghi;
  - cuộc trò chuyện.

  [thước CE: mọi khoá ngoại tới `company_members` trong `db/migrations/` — 013, 015, 019, 022, 025, 028, 032, 034] →
  AC-6, AC-7. Lịch sử và cuộc gọi giữ tên người cũ (Never: đó là sự thật đã xảy ra). Cuộc trò chuyện → Later (hàng 13).
- Trục D — lớp chặn: nút trên màn | API | hàm cơ sở dữ liệu và `app.allowed` | phiên và đăng nhập.
  [thước CE: một cửa `withCompany` và cửa thao tác của 0016] → AC-2, AC-3, AC-4.
- Thời gian: hoàn tác, gọi hai lần, người nhận đã đổi sau bàn giao → AC-8; nhật ký chỉ thêm → AC-9.
- `[GIẢ ĐỊNH]` mỗi sàn có vài chục thành viên, nên hộp chọn dùng `Select`, không cần ô tìm.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| members | chặn — Không đủ quyền | chặn — Không đủ quyền | chặn — Không đủ quyền (trừ khi kiêm Quản trị sàn) | được — Khoá, Mở khoá, Đổi vai, Mời |
| handover | chặn — Không đủ quyền | chặn — Không đủ quyền | được — Bàn giao, Hoàn tác | chặn — Không đủ quyền (trừ khi kiêm Trưởng nhóm) |

## Đường đo

- «Sau khi khoá và bàn giao xong, không căn hay khách nào còn đứng tên người ấy»: đếm `listings` và `contacts` có người
  giữ là người bị khoá, ngay sau bàn giao → AC-6 (E8).
- «Khoá có dòng trong bảng quyền», «bàn giao là thao tác có tên»: bốn dòng sống → AC-10 (E14).
- Các vế ngưỡng thuộc ba việc thêm — «Đầu chủ nhận được một căn chưa ai giữ», «Trưởng nhóm đổi được người giữ căn trong
  lúc làm việc thường ngày», «gỡ thành viên … có dòng quyền», «khoá hay gỡ» — bỏ đo ở vòng này, có tên: chúng thuộc hàng
  18c nếu chủ kho duyệt Hỏi-1. Vòng này giữ lối cho chúng bằng E19: hàng 18c có trong lộ trình cùng mốc 21/12 và ba ô vòng
  đời trỏ sang 18c. Duyệt Hỏi-1 thì S3 sửa ngưỡng của `opportunity.md` cho khớp phần lõi.
- Số lần khoá và bàn giao mỗi sàn sau khi ra mắt: các dòng `member-locked` và `handover` của Nhật ký quản trị → AC-9.

## Out of scope

- Gỡ thành viên khỏi sàn, Đầu chủ nhận căn chưa ai giữ, Trưởng nhóm đổi người giữ căn thường ngày: hàng mới 18c, nếu
  chủ kho duyệt Hỏi-1.
- Bàn giao từ người còn đang làm (chưa khoá).
- Chia căn của một người cho nhiều người nhận, hoặc chọn từng căn.
- Cuộc trò chuyện của Hộp thư đi theo người nhận căn (hàng 13).
- Ghi lần bàn giao vào Lịch sử của từng căn.
- Lịch sử, cuộc gọi đã ghi, nhật ký và các lần mở số giữ tên người cũ, không chuyển.
- Huỷ hay gửi lại lời mời chưa nhận.

## Notes

- Hỏi-1 (cắt phạm vi), Hỏi-2 (khoá trước bàn giao), Hỏi-3 (một người nhận cho mỗi loại), Hỏi-4 (bàn giao qua hàm hẹp), Hỏi-5 (bản bấm được ở Gate 1.5): xem sổ quyết định.
- Hai tệp chung với 18b, `ontology/actions.yaml` và `tests/db/bang-quyen.db.test.ts`, gộp theo thứ tự.
- Known limits — ghi ở S3 2026-12-14:
  - Số migration: hợp đồng và đặc tả viết 037, mã dùng `db/migrations/038_khoa_nguoi_ban_giao.sql` vì 037 là của hàng 14b; `paths` của các eval đổi theo, phép đo và kỳ vọng giữ nguyên.
  - Migration 038 định nghĩa lại `app.member_roles()` — hàm mọi lần kiểm quyền đều hỏi (SP-1): nó tự bỏ dòng đã khoá thay vì gọi lồng `app.current_company_id()`, để đọc không chậm thêm. Ca cách ly 42 `khoa-mat-moi-vai` giữ nó: người bị khoá ở một sàn mất mọi vai ở sàn ấy, vẫn giữ vai sàn khác giao; người chưa khoá giữ nguyên vai.
  - Migration `db/migrations/039_va_bao_mat_khoa_ban_giao.sql` vá bốn điều lượt rà bảo mật của 038 tìm ra. Nó phải đứng ngay sau 038, trước mọi migration của hàng 18b; nếu thứ tự gộp đổi thì đánh số lại.
  - Khoá và vai của một phiên dựa vào việc `withCompany` là cửa duy nhất đặt `app.company_id` và `app.user_id`: `app.current_company_id()` và `app.member_roles()` không kiểm người của phiên có thuộc sàn ấy không. Điều này có từ trước 038. 038 chỉ thêm một việc: một phiên tự đặt hai giá trị ấy dò được một người có bị khoá ở một sàn hay không. Vai API không chạy câu SQL tự do nào, nên đường này đóng chừng nào cửa ấy còn là cửa duy nhất.
  - Danh mục dùng chung (`readCatalog`) vẫn đọc được với người đã khoá, như với mọi phiên chưa chọn sàn: luật đọc của nó là `true` và nó không phải dữ liệu của sàn. Ca `nguoi-khoa-bi-chan-moi-cua` đo `app.allowed('readCatalog')` đóng, và chứng cửa ấy đọc được khi không có sàn nào.

- Known limits — chọn ở Cổng Bằng chứng 2026-12-14:
  - Ngoài-1: Phần thành viên sửa người giữ căn và khách khi bàn giao, mà sơ đồ phân quyền giữa các phần mã chưa ghi điều ấy; người dùng không thấy khác.
  - Ngoài-2: Khi hai Trưởng nhóm cùng bàn giao hay hoàn tác một dòng, người đến sau được bảo đóng hộp để thấy dòng mới, nhưng phải tải lại trang mới thấy.
  - Ngoài-3: Khi hai Quản trị sàn cùng khoá hay mở khoá một người, người đến sau thấy câu báo dòng đã đổi nhưng dòng trên màn chỉ mới sau khi tải lại trang.
  - Ngoài-4: Bài kiểm bàn giao và hoàn tác chạy trên căn dựng tay, nên có thể sót lỗi chỉ hiện với căn sản phẩm thật tạo ra.
  - Ngoài-5: Bài kiểm ảnh màn hình có thể không báo khi thiếu một ảnh minh chứng.
  - Ngoài-6: Bài kiểm «người không đủ quyền không làm kẹt thao tác khoá của sàn» có thể xanh mà không đo được điều nó hứa.
  - Ngoài-8: Bài kiểm chặn sửa, xoá nhật ký quản trị có thể xanh vì một lỗi khác, không phải vì bị từ chối quyền.
  - Ngoài-10: Chưa kiểm chắc rằng người đã khoá không đưa được căn lên «đang bán» qua đường thật của thao tác ấy.

- Known limits — chọn ở Cổng Bằng chứng 2026-12-15:
  - Ngoài-1: Phần thành viên ghi vào căn và khách khi bàn giao, mà chưa trang quyết định nào ghi việc ấy; người dùng không thấy khác.
  - Ngoài-2: Màn Bàn giao và Nhật ký quản trị gọi cùng một thứ bằng hai tên, chỗ «khách», chỗ «Liên hệ».
  - Ngoài-3: Khi hai Trưởng nhóm cùng hoàn tác một lần bàn giao, người đến sau vẫn thấy «Đã trả lại» dù không có gì được trả thêm; dữ liệu không đổi, không mất, không sai.
  - Ngoài-4: Bài kiểm «người đã khoá không đổi được dòng nào» không thể báo đỏ, nên không bắt được lỗi cho người đã khoá đổi dữ liệu.
  - Ngoài-5: Bài thử phá của khoá và hoàn tác ghim thông điệp của chính nó, nên chưa chứng được bài kiểm thật đỏ đúng chỗ đã hứa.
  - Ngoài-6: Bài kiểm trình duyệt «ba vai không thấy nút Khoá» có thể xanh chỉ vì trang đã bị chặn.
  - Ngoài-7: Bộ ảnh minh chứng sáng tối có thể thiếu ảnh mà bài kiểm vẫn xanh.
  - Ngoài-8: Bài kiểm bàn giao dùng căn và khách dựng tay, nên có thể sót lỗi chỉ hiện với căn, khách do sản phẩm thật tạo ra.
  - Ngoài-9: Bài kiểm đường gọi bàn giao chạy trên cơ sở dữ liệu giả, nên đổi cột thật vẫn có thể xanh.
