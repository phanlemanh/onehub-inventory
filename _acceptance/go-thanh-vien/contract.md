---
schema_version: 1
feature: Quản trị sàn gỡ được một thành viên khỏi sàn, và sau khi gỡ không căn hay khách nào còn đứng tên người ấy
slug: go-thanh-vien
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api]
screens: [members, handover]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-17
design_doc: _acceptance/go-thanh-vien/design.md
---

# Acceptance Contract: go-thanh-vien

## Context

Hàng 18c của lộ trình, mốc Ra mắt 21/12. Tách từ hàng 18a ở Cổng Phạm vi của 18a (Hỏi-1, chủ kho 13/12); lượt cắt 17/12
giữ cho hàng này việc gỡ thành viên. Dựng trên hàng 18a (khoá, bàn giao, hoàn tác), hàng 9a (bảng quyền), hàng 9e (bộ nút
theo quyền) và hàng 19a (nhật ký quản trị).

Đường của người nghỉ thành ba bước, mỗi bước một vai: Quản trị sàn khoá → Trưởng nhóm bàn giao → Quản trị sàn gỡ. Gỡ giữ
dòng thành viên (tên người cũ còn đúng trên lịch sử) và đóng hẳn người ấy khỏi sàn; mời lại cùng email làm sống lại dòng ấy.

Luật chạm:
- SP-1: một hàm hẹp mới `app.member_remove` thuộc vai danh tính, chỉ chạm sàn của phiên; hai hàm có sẵn
  (`member_invite`, `member_hand_over_undo`) đổi luật. Bộ kiểm cách ly đo hàm mới.
- SP-4: không chạm trang khách.

Source input: hàng 18c của `docs/plan/lo-trinh.json`, ô cơ hội `_acceptance/go-thanh-vien/opportunity.md` đã quyết «build»
bởi Manh Phan.

## Criteria

- AC-1: Given Quản trị sàn của sàn A ở Cài đặt › Thành viên, và [Tên] (Đầu chủ) đã bị khoá, không còn căn chưa xoá hay
  khách chưa gỡ nào đứng tên, When bấm «Gỡ khỏi sàn» trên dòng [Tên] rồi «Gỡ», Then:
  - dòng [Tên] rời danh sách và số đếm đầu khung giảm một; tải lại trang vẫn vậy;
  - dòng thành viên của [Tên] ở A vẫn còn, ghi lúc gỡ và người gỡ; vai và tên trong sàn giữ nguyên;
  - tên [Tên] vẫn đúng ở chỗ lịch sử trỏ tới họ (căn đã xoá họ giữ lúc xoá, lần bàn giao từ họ);
  - bấm «Gỡ» hai lần nhanh chỉ tạo một lần gỡ và một dòng nhật ký, không hiện lỗi; «Thôi» hay Esc đóng hộp mà không đổi
    gì; lỗi mạng lúc gỡ thì hộp giữ mở và có «Thử lại». (cross-layer)
- AC-2: Given [Tên] thuộc hai sàn A và B, đang có phiên ở A, đã khoá ở A, When Quản trị sàn A gỡ [Tên], Then:
  - ở lần đọc phiên kế, phiên ấy không còn ở A; xin mã và đăng nhập lại thì chỉ còn B; ở B [Tên] làm như trước với vai cũ;
  - mọi thao tác ở A (đọc và ghi), qua API hay gọi thẳng cơ sở dữ liệu dưới vai API với phiên đặt ở A, bị từ chối và
    không dòng nào đổi;
  - gọi mở khoá [Tên] (API hay cơ sở dữ liệu) bị từ chối «không phải thành viên» — mở khoá không đưa người đã gỡ về.
    (cross-layer)
- AC-3: Given [Tên] đã khoá ở A, còn 2 căn chưa xoá, 1 khách chưa gỡ, 1 căn đã xoá và 1 liên hệ đã gỡ đứng tên, When Quản trị sàn bấm
  «Gỡ khỏi sàn» rồi «Gỡ», Then:
  - bị từ chối, không dòng nào đổi, và hộp hiện câu «Người này còn căn hoặc khách đứng tên. Nhờ Trưởng nhóm bàn giao
    trước.» lấy từ bảng nhãn, không nêu số, không mã lỗi thô.

  When Trưởng nhóm bàn giao trọn cho người đang làm rồi Quản trị sàn gỡ lại, Then gỡ được, và ngay sau đó số căn chưa xoá
  và số liên hệ chưa gỡ của A còn đứng tên [Tên] là 0; căn đã xoá và liên hệ đã gỡ vẫn ở [Tên] (cách
  hiểu ngưỡng theo Hỏi-4). (cross-layer)
- AC-4: Given Quản trị sàn A, When:
  - gỡ một người chưa bị khoá → bị từ chối «chỉ gỡ được người đã khoá», và dòng chưa khoá không có nút «Gỡ khỏi sàn»;
  - gỡ chính mình qua API → bị từ chối;
  - gỡ một người chỉ ở sàn B → «không phải thành viên», B không đổi;
  - gỡ lại một người đã gỡ → «không phải thành viên», không dòng nào đổi.

  And Đầu chủ, Đầu khách, Trưởng nhóm (không kiêm Quản trị sàn) không thấy «Gỡ khỏi sàn» và API trả không đủ quyền.
  (cross-layer)
- AC-5: Given [Tên] đã khoá, có một lần bàn giao chưa hoàn tác sang [Tên A], When Quản trị sàn gỡ [Tên], Then:
  - dòng [Tên] rời màn Bàn giao của Trưởng nhóm;
  - gọi hoàn tác lần bàn giao ấy bị từ chối có tên và không căn, khách nào đổi;
  - [Tên] không có trong ô chọn người nhận bàn giao, danh sách chọn người giữ căn (nạp tệp, thêm căn) và người phụ trách
    khách;
  - mọi cửa ghi người giữ căn hay người phụ trách khách (thêm căn, đổi người giữ, nạp tệp ghép theo email, thêm hay sửa
    người phụ trách) gọi thẳng với mã [Tên] đều bị từ chối và số dòng không đổi; cùng lời gọi với một người đang làm thì
    được. (cross-layer)
- AC-6: Given [Tên] đã bị gỡ khỏi A sau khi bàn giao, When Quản trị sàn A mời lại email của [Tên] với vai Đầu khách, Then:
  - lời mời thành công và [Tên] trở lại danh sách Thành viên với vai Đầu khách, không nhãn «Đã khoá»;
  - đó là cùng một người với dòng cũ (lịch sử cũ và mới cùng tên một người), và [Tên] đăng nhập vào được A;
  - căn và khách đã bàn giao vẫn ở người nhận.

  And mời email của một người đang trong A (kể cả đang khoá) vẫn bị từ chối «đã là thành viên» như hôm nay. (cross-layer)
- AC-7: Given các lần gỡ của AC-1 và AC-3, Then Nhật ký quản trị của A có đúng một dòng mới cho mỗi lần gỡ thành công —
  ai gỡ, lúc nào, gỡ ai — chữ của loại lấy từ bảng nhãn và màn Nhật ký quản trị hiện nó; lần gỡ bị từ chối không ghi dòng
  nào; vai API không sửa, không xoá được dòng nào. Trên màn Nhật ký quản trị dòng ấy hiện chữ của loại và tên người bị
  gỡ, không chuỗi mã thô. (cross-layer)
- AC-8: Given bảng quyền sinh từ `ontology/actions.yaml`, Then:
  - có dòng sống `removeMember` (Quản trị sàn, Toàn sàn), không vai nào khác có ô;
  - `app.permissions` chép đúng ô ấy, và bài kiểm bảng quyền đo ô ấy ở API và cơ sở dữ liệu;
  - ô vòng đời `Member.vong_doi.go` trỏ `co: removeMember`;
  - Quản trị sàn của sàn B không thấy và không gỡ được người của A.

## Coverage

Quét không gian tiêu chí theo khuôn entity-feature quanh thực thể `Member` (dòng thành viên), đối chiếu Coverage của 18a.
Chân sản phẩm: `[SUY-TỪ-REPO: docs/plan/lo-trinh.json#18c]`, `[SUY-TỪ-REPO: _acceptance/khoa-nguoi-ban-giao/contract.md]`.
Chân ngành: `[NGÀNH: Salesforce — Freeze rồi Deactivate user]`, `[NGÀNH: HubSpot — gỡ người dùng sau khi gán lại bản ghi]`.

- Trục A — trạng thái thành viên: đang làm | đã khoá | đã gỡ | mời lại. [thước CE: vòng đời `Member.vong_doi` và cột của
  `company_members` sau 050] → đang làm→gỡ: AC-4; đã khoá→gỡ: AC-1, AC-3; đã gỡ→mở khoá: AC-2; đã gỡ→mời lại: AC-6.
- Trục B — người làm × việc: Quản trị sàn gỡ; Đầu chủ, Đầu khách, Trưởng nhóm bị chặn; Quản trị sàn sàn khác bị cách ly;
  người bị gỡ bị đẩy ra. [thước CE: bảng quyền × bốn vai × hai sàn] → AC-2, AC-4, AC-8.
- Trục C — vật mang tên người: căn chưa xoá, khách chưa gỡ (chặn gỡ); căn đã xoá, liên hệ đã gỡ, lần bàn giao, nhật ký
  (lịch sử, giữ tên); danh sách chọn người. [thước CE: mọi khoá ngoại tới `company_members` — 013, 015, 028, 038] →
  AC-1, AC-3, AC-5. Cuộc trò chuyện Hộp thư → Later (hàng 13, như 18a).
- Trục D — lớp chặn: nút trên màn | API | hàm cơ sở dữ liệu và `app.allowed` | phiên và đăng nhập. [thước CE: một cửa
  `withCompany` và cửa thao tác của 0016] → AC-2, AC-4.
- Thời gian: gỡ khi còn lần bàn giao chưa hoàn tác → AC-5; gỡ hai lần → AC-4; nhật ký chỉ thêm → AC-7.
- `[GIẢ ĐỊNH]` không ai cần tra người đã gỡ từ màn Thành viên; Nhật ký quản trị đủ (Hỏi-2).
- Cách hiểu ngưỡng «không căn hay khách nào còn đứng tên» (Hỏi-4): khuyên đếm căn chưa xoá và liên hệ chưa gỡ; căn đã xoá
  và liên hệ đã gỡ là lịch sử, ở lại với người giữ lúc ấy → AC-3.

## Vai × Màn

| Màn      | Đầu chủ                | Đầu khách              | Trưởng nhóm                                        | Quản trị sàn                                       |
| -------- | ---------------------- | ---------------------- | -------------------------------------------------- | -------------------------------------------------- |
| members  | chặn — Không đủ quyền  | chặn — Không đủ quyền  | chặn — Không đủ quyền (trừ khi kiêm Quản trị sàn)  | được — Khoá, Mở khoá, Gỡ khỏi sàn, Đổi vai, Mời    |
| handover | chặn — Không đủ quyền  | chặn — Không đủ quyền  | được — Bàn giao, Hoàn tác (người đã gỡ không còn)  | chặn — Không đủ quyền (trừ khi kiêm Trưởng nhóm)   |

## Đường đo

- «Quản trị sàn gỡ được một thành viên khỏi sàn»: dòng thành viên mang lúc gỡ và rời danh sách → AC-1 (E1, E2).
- «Sau khi gỡ một người, không căn hay khách nào còn đứng tên người ấy»: đếm căn chưa xoá và liên hệ chưa gỡ đứng tên
  người đã gỡ ngay sau khi gỡ (cách hiểu theo Hỏi-4), cộng hàm từ chối gỡ khi còn giữ, từ chối hoàn tác sau gỡ và mọi cửa
  ghi từ chối gán cho người đã gỡ về sau → AC-3 (E5), AC-5 (E8).
- «Gỡ thành viên có dòng quyền trong bảng quyền, nút đi qua bộ nút theo quyền của hàng 9e»: dòng sống `removeMember` và
  bài kiểm ô → AC-8 (E13); nút trong `PermittedAction` → AC-4 (E7).
- Số lần gỡ mỗi sàn sau khi ra mắt: các dòng `member-removed` của Nhật ký quản trị → AC-7 (E12).

## Out of scope

- Gỡ kèm bàn giao trong một hộp (Hỏi-1, lối khác).
- Gỡ trực tiếp người đang làm, không qua khoá.
- Huỷ hay gửi lại lời mời chưa nhận.
- Xoá dữ liệu cá nhân của người đã gỡ (tên, email) — gỡ giữ tên trên lịch sử; xoá theo yêu cầu là việc khác.
- Căn và khách đã bàn giao tự về khi mời lại.
- Đầu chủ nhận căn chưa ai giữ, Trưởng nhóm đổi người giữ căn thường ngày (hàng 18d).

## Notes

- Hỏi-1 (khi nào gỡ được), Hỏi-2 (người đã gỡ trên màn Thành viên), Hỏi-3 (mời lại), Hỏi-4 (căn đã xoá, liên hệ đã gỡ
  có tính là «đứng tên» không): xem sổ quyết định.
- Mã chỉ bắt đầu khi PR #337 (NT-G) và PR #340 (18e) đã gộp (LUAT đợt macbook, mục «18c mở ở dãy P»). Bản đổi cấu trúc
  mang số `050` (đã giữ). Số ô quyền đếm lại trên `origin/main` sau NT-G.
- Tệp ngoài vùng hàng mà S3 cần (giám sát khai trước S3): `db/migrations/050_*.sql`, `ontology/actions.yaml`,
  `ontology/entities/Member.yaml`, `ontology/labels.yaml`, `src/generated/**`, `tests/db/go-thanh-vien*.db.test.ts`,
  `tests/e2e-db/go-thanh-vien.spec.ts`, `tests/db/bang-quyen*.db.test.ts`, `db/tests/cach-ly.sql`.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-18:
  - Ngoài-1: Phép kiểm «không còn chỗ nào đứng tên người đã gỡ» chỉ quét các cột có khai liên kết; một loại dữ liệu mới gắn với người mà không khai liên kết sẽ lọt qua.
  - Ngoài-2: Bài kiểm hộp Gỡ chỉ so hai chữ nút khác nhau, chưa so chữ đầu, nên chưa bắt được nút mở hộp và nút xác nhận bắt đầu cùng một chữ.
  - Ngoài-3: Bài chấm quyền của mục «Gỡ khỏi sàn» không ghim số ca phải qua, nên một ca bị bỏ đi mà bài vẫn xanh.
  - Ngoài-4: Chữ nút xác nhận gỡ từng viết cứng ở lượt chấm 1; lượt 2 đã chuyển sang bảng nhãn, dòng này giữ vết.
  - Ngoài-5: Chọn «Mở khoá» hai lần nhanh trong menu từng hiện báo nhầm «người khác vừa đổi dòng này»; lượt 2 đã chặn, dòng này giữ vết.
  - Ngoài-6: Bấm «Mở khoá» khi lần đầu còn chạy từng gửi lần thứ hai; lượt 2 đã chặn, dòng này giữ vết.
  - Ngoài-7: Bài kiểm khung danh sách chỉ xem tên class; nút «…» rơi xuống dòng dưới trên màn hẹp chỉ thấy được khi xem ảnh.
