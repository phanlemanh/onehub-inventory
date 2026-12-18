# Gỡ thành viên khỏi sàn — thiết kế (hàng 18c)

Hồ sơ: `_acceptance/go-thanh-vien/`. Hàng 18c của `docs/plan/lo-trinh.json`, mốc Ra mắt 21/12. Ô cơ hội đã quyết «build»
(Manh Phan, 2026-12-17). Tách từ hàng 18a ở Cổng Phạm vi của 18a (Hỏi-1, 13/12); lượt cắt 17/12 giữ cho hàng này việc gỡ
thành viên, hai việc về người giữ căn sang 18d.

Đặc tả này nằm trong thư mục hồ sơ, không ở `docs/superpowers/specs/`, vì lượt này chỉ được ghi `_acceptance/go-thanh-vien/`
(lời giao của giám sát đợt, 17/12).

## Vấn đề

Hàng 18a cho Quản trị sàn khoá người đã nghỉ và Trưởng nhóm bàn giao căn, khách của họ. Người bị khoá vẫn nằm mãi trong
danh sách Thành viên với nhãn «Đã khoá», và không có cách nói «người này đã xong với sàn». Câu giao của hàng: Quản trị sàn
gỡ được một thành viên khỏi sàn, và sau khi gỡ không căn hay khách nào còn đứng tên người ấy.

## Cách làm

### Gỡ là một trạng thái của dòng thành viên, không xoá dòng

- Bản đổi cấu trúc `050` thêm `removed_at` và `removed_by` vào `company_members`. Dòng ở lại: căn (013), nạp tệp (015),
  liên hệ (028) và bàn giao (038) đều trỏ khoá ngoại tới nó, và tên người cũ phải còn đúng trên lịch sử (quyết định 0016;
  thiết kế 18a đã loại lối xoá dòng).
- Gỡ theo từng sàn, như khoá: người thuộc hai sàn bị gỡ ở A thì vẫn làm ở B.

### Ai gỡ được ai, khi nào (Hỏi-1)

- Hàm hẹp mới `app.member_remove(người)`, security definer, thuộc vai danh tính, theo khuôn `app.member_lock` của 039:
  - người gọi có quyền `removeMember` (Quản trị sàn, Toàn sàn) ở sàn của phiên;
  - đích là thành viên của sàn ấy và chưa bị gỡ — ngoài ra trả `not-member`;
  - đích **đã bị khoá** — chưa khoá trả `not-locked`;
  - đích **không còn căn chưa xoá nào** (`listings.list_agent_user_id`) **và không còn liên hệ chưa gỡ nào**
    (`contacts.owner_member`) — còn thì trả `still-holds`, không nêu số.
- Hệ quả của «chỉ người đã khoá»: không ai tự gỡ được chính mình (không tự khoá được), và không bao giờ gỡ mất Quản trị
  sàn đang làm cuối cùng (người đã khoá không còn đếm là đang làm). Hàm vẫn tự kiểm hai biên này để không dựa vào
  thứ tự gọi.
- Đường của người nghỉ thành ba bước, mỗi bước một vai: Quản trị sàn khoá → Trưởng nhóm bàn giao (màn Bàn giao của 18a) →
  Quản trị sàn gỡ.
- Lối khác (gỡ kèm bàn giao trong một hộp): Quản trị sàn phải chọn người nhận căn, tức phải biết người ấy giữ bao nhiêu
  căn — trái lời 0016 mà hộp Khoá của 18a giữ («Quản trị sàn không tự có quyền xem hàng»).

### Người đã gỡ

- Mọi cửa đóng như người bị khoá: `app.allowed()` trả sai; `session_read`, `session_companies`, `session_set_company`,
  `login_request_code`, `login_verify_code` coi dòng đã gỡ như không còn là thành viên. Các hàm này đã xét `locked_at` từ
  038; vì người đã gỡ luôn đã khoá trước (giữ `locked_at`), cửa đóng sẵn — bài kiểm vẫn đo lại từng cửa sau khi gỡ.
- `app.member_unlock` trả `not-member` cho người đã gỡ: mở khoá không đưa người đã gỡ về; đường về là mời lại.
- Danh sách chọn người (người nhận bàn giao, người giữ căn, người phụ trách khách) không có người đã gỡ — đã đúng từ 18a vì
  họ đã khoá; bài kiểm đo lại.
- Màn Bàn giao: dòng của người đã gỡ rời màn; `app.member_hand_over_undo` trả `removed` cho lần bàn giao từ người đã gỡ và
  không đổi dòng nào. Hoàn tác sau gỡ sẽ đưa căn về người không còn trong sàn.
- Màn Thành viên (Hỏi-2): `app.member_list()` không trả người đã gỡ; số đếm đầu khung trừ đi. Dấu vết ở Nhật ký quản trị và
  trên lịch sử căn.

### Mời lại (Hỏi-3)

- `app.member_invite` với email của người đã gỡ ở sàn này: dòng cũ sống lại — vai theo lời mời mới, `removed_at`,
  `removed_by`, `locked_at`, `locked_by` về null, `invited_by` và `invited_at` mới; trả `ok` và ghi dòng `member-invited`
  như mọi lần mời. Căn và khách đã bàn giao không tự về.
- Email của người đang trong sàn (chưa gỡ, kể cả đang khoá) vẫn trả `already-member` như hôm nay.

### «Không căn hay khách nào còn đứng tên» đếm gì (Hỏi-4)

- Khuyên: căn chưa xoá và liên hệ chưa gỡ. Căn đã xoá ở lại với người giữ lúc xoá (migration 048: bàn giao không chuyển, không đếm
  nó) và liên hệ đã gỡ cũng vậy: đó là lịch sử, không phải việc đang giữ.
- Lối khác: đếm cả căn đã xoá — phải mở lối sửa người giữ cho căn đã xoá (trái luật của 18b: căn đã xoá không đổi), hoặc
  chấp nhận không bao giờ gỡ được người từng xoá căn.
- Về sau không ai gán lại căn hay khách cho người đã gỡ: `050` thêm chốt ở cơ sở dữ liệu trên cột người giữ căn và người
  phụ trách khách (người được gán phải là thành viên chưa gỡ của sàn), nên mọi cửa ghi — thêm căn, đổi người giữ, nạp tệp,
  thêm hay sửa người phụ trách — cùng từ chối, không sửa mã của `listings` hay `contacts` (như 038 định nghĩa lại các danh
  sách chọn người). Ma trận cửa ghi đo ở E8.

### Bảng quyền, nhật ký, nhãn

- `ontology/actions.yaml`: dòng sống `removeMember` (entity Member, kind delete, `CompanyAdmin: company`, cửa
  `POST /api/v1/members/[id]/remove` và `function app.member_remove(uuid)`); `app.permissions` chép đúng ô ấy.
- `ontology/entities/Member.yaml`: ô vòng đời `go` thành `{ co: removeMember }`.
- Nhật ký quản trị: loại mới `member-removed` (người làm, vai lúc làm, người bị gỡ). Chữ của loại lấy từ bảng nhãn.
- `ontology/labels.yaml` (tệp trục, chỉ thêm dòng): nút «Gỡ khỏi sàn», tiêu đề và lời hộp, ba câu từ chối, chữ nhật ký.
- Số ô quyền: bài đếm ô của `permissions.test.ts` và ma trận phủ cộng ô mới; đếm lại trên `origin/main` sau khi NT-G gộp
  (LUAT-rieng 27-gói).

## Lựa chọn đã loại

- Xoá dòng thành viên: bị bốn khoá ngoại chặn, mất tên người cũ trên lịch sử.
- Gỡ người đang làm (chưa khoá) trực tiếp: người bấm nhầm mời thì gỡ bằng hai bước Khoá rồi Gỡ; đổi lại chỉ một luật và
  không cần biên «Quản trị sàn cuối cùng» riêng cho gỡ.
- Gỡ kèm bàn giao (Hỏi-1, lối khác).
- Giữ người đã gỡ trong danh sách với nhãn «Đã gỡ» (Hỏi-2, lối khác).

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Quản trị sàn ở Cài đặt › Thành viên → dòng [Tên] mang nhãn «Đã khoá» → «…» → «Gỡ khỏi sàn» → hộp xác nhận → «Gỡ» →
  dòng rời danh sách, số đếm đầu khung giảm một (điểm ra: vẫn ở Thành viên).
- Biên:
  - «…» của dòng chưa khoá không có «Gỡ khỏi sàn»; có «Đổi vai» và «Khoá».
  - Người còn giữ căn hay khách: hộp hiện câu từ chối «Người này còn căn hoặc khách đứng tên. Nhờ Trưởng nhóm bàn giao
    trước.» lấy từ bảng nhãn, không nêu số, không mã lỗi thô.
  - Vai khác Quản trị sàn không thấy «Gỡ khỏi sàn»; API trả không đủ quyền.
- Lỗi và quay lại: gỡ hỏng vì lỗi mạng thì hộp giữ mở và hiện lỗi kèm «Thử lại»; Esc hay «Thôi» đóng hộp, không đổi gì.

### 2. Kiểm kê màn

| Màn                 | MỘT việc của màn                                                               | Vào từ / ra tới                          |
| ------------------- | ------------------------------------------------------------------------------ | ---------------------------------------- |
| Settings (members)  | Quản trị sàn xem ai trong sàn, đổi vai, khoá, mở khoá và gỡ một người đã khoá | Cài đặt / hộp Khoá, hộp Đổi vai, hộp Gỡ |
| Settings (handover) | Trưởng nhóm chuyển căn và khách của người đã khoá cho người đang làm           | Cài đặt / hộp Bàn giao                   |

Màn Bàn giao không đổi giao diện; chỉ bớt dòng của người đã gỡ.

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái             | Màn      | Hiển thị gì                                                              | Người làm gì tiếp           |
| ---------------------- | -------- | ------------------------------------------------------------------------ | --------------------------- |
| ST-members-loading     | members  | Khung «Thành viên» với dòng chờ như hôm nay                              | chờ                         |
| ST-members-empty       | members  | Không xảy ra: sàn luôn có ít nhất người đang xem                         | —                           |
| ST-members-error       | members  | Lỗi tải danh sách kèm «Thử lại», như hôm nay                             | Thử lại                     |
| ST-members-no-results  | members  | Không áp: màn không có ô tìm                                             | —                           |
| ST-members-locked-row  | members  | Nhãn «Đã khoá»; «…» có Đổi vai, Mở khoá, Gỡ khỏi sàn (đỏ)                | Mở khoá hay Gỡ khỏi sàn     |
| ST-members-remove-held | members  | Hộp Gỡ hiện câu «còn căn hoặc khách đứng tên — nhờ Trưởng nhóm bàn giao» | Thôi, nhờ Trưởng nhóm       |
| ST-handover-loading    | handover | Như 18a                                                                  | chờ                         |
| ST-handover-empty      | handover | «Không ai đang chờ bàn giao», như 18a                                    | rời màn                     |
| ST-handover-error      | handover | Như 18a                                                                  | Thử lại                     |
| ST-handover-no-results | handover | Không áp: màn không có ô tìm                                             | —                           |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Hộp Gỡ theo hành vi hộp thoại của `design/behaviors.md`: Esc đóng, tiêu điểm về đúng nút đã mở hộp.
- Nút xác nhận trong hộp là «Gỡ», khác chữ nút mở hộp «Gỡ khỏi sàn» (luật chữ nút của hộp Khoá, 18a AC-7 của bộ nút).
- Trong lúc ghi, nút hiện trạng thái đang làm và không nhận lần bấm thứ hai.
- Việc trên dòng theo luật «…» của `design/behaviors.md` (chủ kho chọn lối B ở Gate 1.5, 17/12, «Áp lối B trong 18c»):
  tập việc có thể có của dòng là Đổi vai, Khoá, Mở khoá, Gỡ khỏi sàn — từ ba việc và có việc gỡ, nên mọi dòng mang một nút
  «…» (`RowActions`), không nút chữ. Trong «…»: Đổi vai, rồi Khoá (dòng đang làm) hay Mở khoá (dòng đã khoá), sau một vạch
  «Gỡ khỏi sàn» chữ đỏ (chỉ dòng đã khoá); chọn «Gỡ khỏi sàn» mở hộp Gỡ (việc `danger` của `RowActions`). Vai không có quyền
  việc nào thì việc ấy không hiện; không việc nào thì không có «…». Tên đọc «Việc với [Tên]».
- Khổ: «…» luôn ở mép phải ngay dòng tên, ở mọi khổ 360, 414, 1024, 1440; dưới 42rem nhãn xuống dòng dưới tên, «…» không
  rớt xuống. Vùng bấm của «…» trên điện thoại ít nhất 44px. So ba lối: `evidence/design-pass/nut-tren-dong-360.png`.
- Chữ của hợp đồng «bấm «Gỡ khỏi sàn» trên dòng» đọc là chọn mục «Gỡ khỏi sàn» trong «…» của dòng; «dòng chưa khoá không có
  nút «Gỡ khỏi sàn»» đọc là «…» của dòng ấy không có mục ấy.

### 5. Xuất xứ component

| Component            | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                    |
| -------------------- | --------------------------------- | -------------------------------------------------- |
| FramedList, ListFace | dùng                              | Khuôn họ `danh-sach-khung`, màn mẫu `members`      |
| FormDialog           | dùng                              | Hộp xác nhận của kho, như hộp Khoá của 18a         |
| PermittedAction      | dùng                              | «Mời người» ở đầu màn, như hôm nay                 |
| RowActions           | dùng                              | Nút «…» của dòng theo luật «…» (hàng 9e, 0051)     |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail), nhóm khuôn `danh-sach-khung` của kho.
Căn cứ: việc làm ngay trên dòng và mở hộp, như Khoá; không cần tra mẫu ngoài. Lối tương tự: Salesforce «Freeze» rồi
«Deactivate», HubSpot gỡ người dùng sau khi gán lại bản ghi.

### 7. Thẻ việc

| Trường     | Giá trị                                                           |
| ---------- | ----------------------------------------------------------------- |
| Ai dùng    | Quản trị sàn                                                      |
| Việc chính | Đưa hẳn một người đã nghỉ và đã bàn giao xong ra khỏi sàn          |
| Tần suất   | hiếm                                                              |
| Số bản ghi | vài chục                                                          |
| Thiết bị   | cả hai                                                            |

<!-- UX-SPEC-TEMPLATE>>> -->

## Vùng tệp (cho S3)

- Trong vùng của hàng: `src/modules/identity/**` (hàm gọi, http, `ui/members-list.tsx`),
  `src/app/(app)/settings/members/**` (nút và hộp Gỡ), `src/app/api/v1/members/**` (`[id]/remove/route.ts`).
- Ngoài vùng, phải khai thêm trước S3 (giám sát đợt):
  - `db/migrations/050_go_thanh_vien.sql` (số đã giữ);
  - `ontology/actions.yaml`, `ontology/entities/Member.yaml`, `ontology/labels.yaml` (tệp trục), `src/generated/**` (sinh
    bằng `make gen`);
  - bài kiểm `tests/db/go-thanh-vien.db.test.ts`, `tests/e2e-db/go-thanh-vien.spec.ts`, ô mới trong
    `tests/db/bang-quyen.db.test.ts`, `db/tests/cach-ly.sql` nếu bộ cách ly liệt hàm mới;
  - `src/modules/identity/permissions.test.ts` và ma trận phủ (đếm ô) — sau khi NT-G (#337) gộp.
  - lối B (Gate 1.5): `src/components/candidate/framed-list.tsx` (giữ khe `control` trên dòng tên khi khung hẹp, cho danh
    sách khai thế), và hai bộ bài trình duyệt cũ bấm nút chữ của màn Thành viên: `tests/e2e-db/thanh-vien.spec.ts`,
    `tests/e2e-db/khoa-ban-giao.spec.ts` (đổi sang mở «…» rồi chọn mục; không bỏ ca nào).
- Không chạm `src/modules/listings/` và `src/modules/contacts/`.
