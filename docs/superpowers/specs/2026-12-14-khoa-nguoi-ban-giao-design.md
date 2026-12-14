# Khoá người nghỉ và bàn giao căn, khách — thiết kế (hàng 18a)

Hồ sơ: `_acceptance/khoa-nguoi-ban-giao/`. Hàng 18a của `docs/plan/lo-trinh.json`, mã phạm vi N8
(`docs/plan/pham-vi-mvp-dot-1.md:28`: «Quản trị sàn khoá người đã nghỉ, Trưởng nhóm bàn giao căn và khách của người
đó»). Mốc Ra mắt 21/12. Ô cơ hội đã quyết «build» (Phan Le Manh, 2026-12-13).

## Vấn đề

Quyết định 0016 đòi dữ liệu ở lại sàn khi nhân viên rời đi. Hôm nay một thành viên chỉ có hai trạng thái: có trong
`company_members` hay không. Không có cách chặn người đã nghỉ mà vẫn giữ lại tên họ trên lịch sử. Căn (`listings.list_agent_user_id`)
và khách (`contacts.owner_member`) của người ấy không ai chuyển được: luật sửa người giữ ở migration 013 chỉ cho chính
người giữ đổi, và luật ở migration 028 chỉ cho người có quyền sửa liên hệ Toàn sàn đổi từng dòng một.

## Phạm vi đề xuất (Hỏi-1)

Câu giao của hàng gộp hai việc khác nhau, do Cổng Phạm vi của hàng 10 và hàng 1t (15/11) dồn về:

- **Lõi — lối ra khi người nghỉ** (đúng N8): Quản trị sàn khoá và mở khoá một thành viên; Trưởng nhóm bàn giao trọn
  căn và khách của người đã khoá, hoàn tác được.
- **Ba việc thêm** — gỡ thành viên khỏi sàn, Đầu chủ nhận căn chưa ai giữ, Trưởng nhóm đổi người giữ căn thường ngày.

Máy khuyên: vòng này làm phần lõi; ba việc thêm thành hàng mới 18c trong cùng mốc 21/12. Ba ô vòng đời đang trỏ 18a sẽ
trỏ sang 18c: `Listing.vong_doi.rieng.nhan`, `Listing.vong_doi.rieng.doi_nguoi_giu` và phần «gỡ» của `Member.vong_doi.go`.
Phần «khoá» của ô ấy sang `co: lockMember`. Căn cứ:

- 18a là T3 và chạm bảng quyền; mấy hàng T3 gần đây tốn từ ba vòng chấm trở lên (`docs/plan/ra-soat-lo-trinh-2026-12-13.md`
  mục «Đề xuất cắt lại»).
- Lõi đứng riêng được. Khoá giữ nguyên dòng thành viên, nên tên người cũ vẫn đúng trên lịch sử. Gỡ thì cần thêm luật
  riêng: mời lại cùng email, tên trên lịch sử, danh sách còn hiện người đã gỡ hay không.
- Thu vùng: lõi chỉ chạm `identity`, cơ sở dữ liệu và hai màn Cài đặt. Nó không đụng mã của `listings` hay `contacts`,
  nên chạy song song được với 18b (`sua-go-xoa-du-lieu`) và 14b (#306).

Lối khác: giữ «gỡ thành viên» trong 18a, như bản rà soát lộ trình. Giá phải trả: thêm hai tiêu chí, một trạng thái
thành viên thứ ba và câu hỏi mời lại, trên một hàng đã ở cỡ chín tiêu chí.

## Cách làm

### Khoá

- Bản đổi cấu trúc mới (037) thêm `locked_at` và `locked_by` vào `company_members`. Khoá theo từng sàn: người thuộc hai
  sàn bị khoá ở sàn A thì vẫn làm ở sàn B.
- Cơ sở dữ liệu giữ luật, không chỉ màn hình (0016: «API, cơ sở dữ liệu và màn hình cùng đọc từ bảng»):
  - `app.allowed()` trả sai cho người bị khoá, nên mọi thao tác của họ bị chặn ở mọi cửa.
  - `app.session_read`, `session_companies`, `session_set_company`, `login_request_code` và `login_verify_code` coi dòng
    bị khoá như không còn là thành viên. Phiên đang mở ở sàn A rơi khỏi A ở lần đọc phiên kế, giống ca người bị xoá khỏi
    sàn mà migration 002 đã xử.
- Hai hàm hẹp mới thuộc vai danh tính, `app.member_lock` và `app.member_unlock`, theo khuôn `member_set_roles`:
  - người gọi phải là Quản trị sàn của sàn trong phiên;
  - đích phải ở sàn ấy;
  - không khoá được chính mình;
  - không khoá được Quản trị sàn cuối cùng còn hoạt động;
  - cùng khoá theo sàn với việc đổi vai.
- Luật «còn ít nhất một Quản trị sàn» đổi thành «còn ít nhất một Quản trị sàn chưa bị khoá». Từ nay đổi vai cũng xét
  theo luật này.
- Người bị khoá biến khỏi các danh sách chọn người: người giữ căn (nạp tệp, migration 019; thêm căn) và người phụ trách
  khách (`app.contact_members`, migration 028). Các hàm này được định nghĩa lại trong 037, không sửa mã của hai module ấy.
- Màn Thành viên:
  - Dòng của người đang làm có thêm việc «Khoá» ở khe `control`, cạnh «Đổi vai».
  - Bấm «Khoá» mở hộp xác nhận nêu ba điều: người này sẽ ra khỏi sàn ngay, không đăng nhập vào sàn được nữa, và Trưởng
    nhóm sẽ bàn giao căn, khách của họ.
  - Hộp không nêu số căn hay số khách. Theo 0016, Quản trị sàn không tự có quyền xem hàng.
  - Dòng bị khoá mang nhãn «Đã khoá» ở khe `tags`, và việc ở cuối dòng là «Mở khoá».

### Bàn giao

- Màn mới Cài đặt › Bàn giao (`/settings/handover`), họ màn `list-frame` theo màn mẫu `members`. Cửa vào là quyền
  `handOverMember` (Trưởng nhóm, Toàn sàn).
- Mỗi dòng là một người đã khoá còn giữ căn hay khách, hoặc đã có lần bàn giao chưa hoàn tác. Khe `main` là tên. Khe
  `secondary` là «12 căn · 30 khách» hoặc «Đã bàn giao cho [Tên] · 13/12 20:05». Khe `control` là «Bàn giao» hoặc
  «Hoàn tác».
- «Bàn giao» mở `FormDialog` với hai ô chọn:
  - «Người nhận căn»: chỉ Đầu chủ đang làm của sàn;
  - «Người nhận khách»: mọi thành viên đang làm.
  - Ô nào không có gì để chuyển thì ẩn.
  - Dưới hai ô là dòng xem trước: «Sẽ chuyển 12 căn cho [Tên A] và 30 khách cho [Tên B]».
  - Nút xác nhận là «Bàn giao».
- Hàm `app.member_hand_over(người cũ, người nhận căn, người nhận khách)`, security definer, thuộc vai danh tính:
  - Một giao dịch chuyển mọi căn có `list_agent_user_id` là người cũ, đặt cả `list_agent_full_name` theo tên trong sàn
    của người nhận, và chuyển mọi liên hệ có `owner_member` là người cũ.
  - Mỗi dòng chuyển được ghi vào bảng `member_handover_items` (lần bàn giao, loại, mã dòng, người cũ, người nhận).
  - Lần bàn giao ghi vào `member_handovers`.
  - Hàm từ chối khi người cũ chưa bị khoá, khi người nhận đã bị khoá hay không ở sàn, và khi người nhận căn không có vai
    Đầu chủ.
- «Hoàn tác» gọi `app.member_hand_over_undo(lần bàn giao)`:
  - Trả về người cũ đúng những dòng của lần ấy mà người giữ vẫn là người nhận.
  - Dòng đã đổi sang người khác thì để yên, và màn báo «3 mục đã đổi sau bàn giao, giữ nguyên».
  - Gọi lần hai không đổi gì thêm.
- Căn và khách bàn giao bằng một lối hàm hẹp, không đi qua module `listings` hay `contacts` (Hỏi-4, máy đã đi theo
  khuyến nghị):
  - Đây là thay đổi chủ cho cả lô, phải nằm trong một giao dịch.
  - Luật sửa người giữ của 013 và 028 cố ý không cho Trưởng nhóm đổi từng dòng.
  - Bảng `member_handovers` thuộc thực thể mới `MemberHandover` của `identity` (thêm vào `ontology/` cùng vòng).

### Bảng quyền và nhật ký

- Bốn dòng mới trong `ontology/actions.yaml`, mỗi dòng có ô ở `app.permissions` và có bài kiểm từng ô:
  - `lockMember`, `unlockMember`: Quản trị sàn, Toàn sàn;
  - `handOverMember`, `undoHandover`: Trưởng nhóm, Toàn sàn.
- Nhật ký quản trị (`admin_events`, migration 032) nhận bốn loại mới: `member-locked`, `member-unlocked`, `handover`,
  `handover-undone`.
  - Dòng `handover` mang người cũ, người nhận căn, người nhận khách, số căn và số khách.
  - Nhật ký vẫn chỉ thêm dòng, không sửa không xoá.
  - Màn Nhật ký quản trị (hàng 19a) có thêm chữ cho bốn loại, lấy từ bảng nhãn.

## Lựa chọn đã loại

- Bắt bàn giao xong mới cho khoá (Hỏi-2): người nghỉ vẫn vào được sàn cho tới khi Trưởng nhóm làm xong. Khoá là việc an
  toàn nên đi trước. Bàn giao không có hạn, và màn Bàn giao cho thấy ai còn chờ.
- Chia bàn giao từng căn cho nhiều người (Hỏi-3): đắt hơn nhiều (lưới chọn, phân trang). Lối một người nhận căn, một người
  nhận khách đủ cho lối ra khi người nghỉ. Chia lại sau đó là việc «đổi người giữ thường ngày» của 18c.
- Xoá dòng thành viên khi người nghỉ: mất tên người cũ trên lịch sử. Khoá giữ dòng.

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ:
  - Quản trị sàn: Cài đặt › Thành viên → «Khoá» trên dòng [Tên] → hộp xác nhận → «Khoá» → dòng mang nhãn «Đã khoá».
  - Trưởng nhóm: Cài đặt › Bàn giao → dòng [Tên] «12 căn · 30 khách» → «Bàn giao» → chọn hai người nhận → xem trước →
    «Bàn giao» → dòng thành «Đã bàn giao cho …» kèm «Hoàn tác» (điểm ra: vẫn ở Bàn giao).
- Biên:
  - Không ai chờ bàn giao thì màn hiện trạng thái rỗng.
  - Người bị khoá không giữ gì thì không có dòng.
  - Sàn không có Đầu chủ nào đang làm thì ô «Người nhận căn» báo không có ai và nút bị tắt.
  - Vai khác mở `/settings/handover` thì thấy «Không đủ quyền».
  - Không khoá được chính mình hay Quản trị sàn cuối cùng: nút vẫn hiện; máy chủ trả lỗi có tên và hộp hiện câu ấy.
- Lỗi và quay lại: bàn giao hỏng thì hộp giữ lựa chọn và hiện lỗi kèm «Thử lại». Người nhận vừa bị khoá giữa chừng thì
  hộp báo đúng người ấy và cho chọn lại.

### 2. Kiểm kê màn

| Màn                 | MỘT việc của màn                                                     | Vào từ / ra tới                 |
| ------------------- | -------------------------------------------------------------------- | ------------------------------- |
| Settings (members)  | Quản trị sàn xem ai trong sàn, đổi vai và khoá hay mở khoá một người | Cài đặt / hộp Khoá, hộp Đổi vai |
| Settings (handover) | Trưởng nhóm chuyển căn và khách của người đã khoá cho người đang làm | Cài đặt / hộp Bàn giao          |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái            | Màn      | Hiển thị gì                                           | Người làm gì tiếp |
| --------------------- | -------- | ----------------------------------------------------- | ----------------- |
| ST-members-loading    | members  | Khung «Thành viên» với dòng chờ như hôm nay           | chờ               |
| ST-members-empty      | members  | Không xảy ra: sàn luôn có ít nhất người đang xem      | —                 |
| ST-members-error      | members  | Lỗi tải danh sách kèm «Thử lại», như hôm nay          | Thử lại           |
| ST-members-no-results | members  | Không áp: màn không có ô tìm                          | —                 |
| ST-members-locked-row | members  | Dòng mang nhãn «Đã khoá», việc cuối dòng là «Mở khoá» | Mở khoá           |
| ST-handover-loading   | handover | Khung «Bàn giao» với dòng chờ                         | chờ               |
| ST-handover-empty     | handover | «Không ai đang chờ bàn giao»                          | rời màn           |
| ST-handover-error     | handover | Lỗi tải kèm «Thử lại»                                 | Thử lại           |
| ST-handover-forbidden | handover | «Không đủ quyền» (RegionForbidden)                    | rời màn           |
| ST-handover-done-row  | handover | «Đã bàn giao cho [Tên] · ngày giờ» kèm «Hoàn tác»     | Hoàn tác          |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Hộp Khoá và hộp Bàn giao theo hành vi hộp thoại của `design/behaviors.md`: Esc đóng, tiêu điểm về đúng nút đã mở hộp.
- Nút «Bàn giao» trong hộp luôn bấm được; bấm khi còn ô chưa chọn thì báo thiếu dưới đúng ô ấy và không gửi gì (Hỏi-6, Cổng 1.5, luật submit-not-disabled).
- Trong lúc ghi, nút hiện trạng thái đang làm và không nhận lần bấm thứ hai.
- Khung co theo khuôn `FramedList`: khe `secondary` ẩn dưới 56rem, dòng dồn hai hàng dưới 42rem. Đo ở bốn khổ 360, 414,
  1024 và 1440.

### 5. Xuất xứ component

| Component                    | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                                  |
| ---------------------------- | --------------------------------- | ---------------------------------------------------------------- |
| FramedList, ListFace         | dùng                              | Khuôn họ `list-frame`, màn mẫu `members`                         |
| FormDialog                   | dùng                              | Hộp có biểu mẫu của kho (0022, N-6) cho hộp Khoá và hộp Bàn giao |
| Select                       | dùng                              | Hai ô chọn người nhận, danh sách vài chục người                  |
| Badge                        | dùng                              | Nhãn «Đã khoá» ở khe `tags`, như nhãn vai                        |
| RegionEmpty, RegionForbidden | dùng                              | Trạng thái rỗng và «Không đủ quyền» của kho                      |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: hai màn đều là danh sách ngắn, việc làm ngay trên dòng và mở hộp; không cần tra mẫu ngoài. Lối tương tự ở các
CRM: Salesforce có «Freeze user» rồi «Mass Transfer Records»; HubSpot gán lại bản ghi khi gỡ người dùng.

### 7. Thẻ việc

| Trường     | Giá trị                                                                |
| ---------- | ---------------------------------------------------------------------- |
| Ai dùng    | Quản trị sàn (Khoá), Trưởng nhóm (Bàn giao)                            |
| Việc chính | Chặn người đã nghỉ và chuyển trọn căn, khách của họ cho người đang làm |
| Tần suất   | hiếm                                                                   |
| Số bản ghi | vài chục                                                               |
| Thiết bị   | cả hai                                                                 |

<!-- UX-SPEC-TEMPLATE>>> -->

## Vùng tệp

- Code:
  - `src/modules/identity/` (khoá, bàn giao, chữ của nhật ký, `ui/`);
  - `src/app/(app)/settings/members/`, `src/app/(app)/settings/handover/` (mới), `src/app/(app)/settings/routes.ts`;
  - `src/app/api/v1/members/`, `src/app/api/v1/handovers/` (mới).
- Cơ sở dữ liệu và mô hình:
  - `db/migrations/037_*.sql`;
  - `ontology/actions.yaml`, `ontology/entities/Member.yaml`, `ontology/entities/Listing.yaml` (chỉ ba ô vòng đời),
    thực thể mới `MemberHandover`, `ontology/labels.yaml`;
  - `design/screens.yaml` (màn `handover`).
- Bài kiểm: `tests/db/khoa-ban-giao.db.test.ts`, `tests/e2e-db/khoa-ban-giao.spec.ts`. Hai tệp chung với 18b là
  `ontology/actions.yaml` và `tests/db/bang-quyen.db.test.ts`, gộp theo thứ tự.
- Không chạm `src/modules/listings/` và `src/modules/contacts/`.
