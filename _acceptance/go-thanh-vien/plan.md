---
slug: go-thanh-vien
plan_approved_by: Manh Phan
plan_approved_at: 2026-12-17
---

# Kế hoạch — go-thanh-vien (hàng 18c)

Kế hoạch thi công của hàng 18c, trình ở Gate 1.5 (hạng T3). Nằm trong hồ sơ vì lượt này chỉ được ghi
`_acceptance/go-thanh-vien/**`. Phạm vi đã ký ở Cổng Phạm vi ngày 17/12 (Hỏi-1..4 theo khuyến nghị). Bản bấm thử:
`proto/index.html` (trang tĩnh, dữ liệu giả, ngoài `src/`), ảnh ở `evidence/design-pass/`, sổ phiên ở `design-pass.md`.

## Tóm tắt

| #   | Việc                                                                                  | Phục vụ                       | independent |
| --- | ------------------------------------------------------------------------------------- | ----------------------------- | ----------- |
| 1   | Mô hình: thao tác `removeMember`, vòng đời «gỡ» của Thành viên, nhãn, `make gen`      | AC-8                          | false       |
| 2   | Cơ sở dữ liệu: migration 050 — đánh dấu đã gỡ, hàm gỡ, đóng mọi cửa, chặn gán lại     | AC-2, AC-3, AC-4, AC-5, AC-6, AC-7 | false  |
| 3   | Máy chủ: `POST /api/v1/members/[id]/remove`, nhật ký quản trị đọc dòng gỡ             | AC-1, AC-4, AC-7              | false       |
| 4   | Màn Thành viên: mỗi dòng một «…» (luật «…»), mục «Gỡ khỏi sàn», hộp Gỡ, ẩn người đã gỡ | AC-1, AC-3, AC-4              | true        |
| 5   | Bảng quyền: dòng `removeMember`, đếm lại ô sau khi #337 gộp                            | AC-8                          | false       |
| 6   | Bộ chạy eval: bài cơ sở dữ liệu, bài phá, bài trình duyệt (khi được lượt máy)         | mọi tiêu chí                  | false       |
| 7   | Chứng minh màn, trang quyết định wiki, nhật ký, `make check`, `implemented`           | mọi tiêu chí                  | false       |

Thứ tự: 1 → 2 → 3 → (4 song song 5) → 6 → 7. Việc 5 chờ #337 (NT-G của Mac Studio) gộp vì #337 sửa chính
`src/modules/identity/permissions.test.ts` và đổi số ô gốc của bảng quyền.

## Phụ thuộc và chốt chờ

- #340 (18e, migration 049) đã gộp; nhánh đã lấy main `eea04149`. 049 thêm `erased_at`, `merged_into` cho liên hệ và đặt
  `removed_at` khi gộp liên hệ, nên «liên hệ chưa gỡ» (Hỏi-4) đã gồm cả liên hệ bị gộp hay bị xoá dữ liệu cá nhân — việc 2
  đếm `removed_at is null`, không đếm thêm cột nào.
- #337 chưa gộp: việc 5 chỉ bắt đầu sau khi #337 vào main; lúc ấy lấy main một lần, đếm lại số ô bảng quyền từ bản mới
  (232 → 236 là số của bản trước NT-G, phải tính lại), không chép số cũ.
- S3 chỉ bắt đầu khi giám sát G cho, và G duyệt các tệp ngoài vùng hàng ở bảng dưới.
- Điều kiện của G cho vùng lối B (G-1712-44, cấp bằng `hang vung` khi cho sang S3):
  - `framed-list.tsx`: thuộc tính mới mặc định tắt; các màn khác dùng khung (handover-list, today-screen, fee-part,
    fee-versions-part) không đổi một điểm ảnh; bài kiểm hiện có của chúng giữ nguyên và xanh.
  - `tests/e2e-db/thanh-vien.spec.ts`, `tests/e2e-db/khoa-ban-giao.spec.ts`: chỉ đổi cách bấm qua «…», không bỏ hay nới
    ca nào.
  - #337 sửa `tests/db/khoa-ban-giao-scene.ts` (cảnh dùng chung): lấy main sau khi #337 gộp rồi mới sửa hai bộ bài trên.

## Tệp

| Tệp                                                       | Việc | Trong vùng hàng |
| --------------------------------------------------------- | ---- | --------------- |
| `ontology/actions.yaml`, `ontology/entities/Member.yaml`, `ontology/labels.yaml` | 1 | không — xin G |
| `src/generated/**` (`make gen`)                           | 1    | không — xin G   |
| `db/migrations/050_go_thanh_vien.sql`                     | 2    | không — số đã giữ, xin G |
| `db/tests/cach-ly.sql`                                    | 2    | không — xin G   |
| `src/modules/identity/members.ts`, `members-http.ts`, `admin-log.ts`, `admin-log-copy.ts`, `handover.ts` | 2, 3 | có |
| `src/app/api/v1/members/[id]/remove/route.ts`             | 3    | có              |
| `src/app/(app)/settings/members/members-screen.tsx`, `member-dialogs.tsx`, `copy.ts`, `remove-dialog.test.tsx` | 4 | có |
| `src/modules/identity/ui/members-list.tsx`                | 4    | có              |
| `src/components/candidate/framed-list.tsx`, `framed-list.test.tsx` | 4 | không — lối B, xin G |
| `tests/e2e-db/thanh-vien.spec.ts`, `tests/e2e-db/khoa-ban-giao.spec.ts` | 4 | không — lối B, xin G |
| `src/modules/identity/permissions.test.ts`, `permission-table.test.ts` | 5 | có — sau #337 |
| `tests/db/go-thanh-vien.db.test.ts`, `tests/db/go-thanh-vien-pha.db.test.ts`, `tests/db/go-thanh-vien-scene.ts` | 2, 6 | không — xin G |
| `tests/db/bang-quyen.db.test.ts`, `tests/db/bang-quyen-api.db.test.ts` | 5 | không — xin G |
| `tests/e2e-db/go-thanh-vien.spec.ts`                      | 6    | không — xin G   |
| `wiki/decisions/<số>-go-thanh-vien.md`, `wiki/log/…`, `wiki/entities/member.md` | 7 | không — xin G |

## Việc 1 — Mô hình

- Thêm thao tác `removeMember` vào `ontology/actions.yaml` (vai Quản trị sàn, phạm vi Toàn sàn, cửa API
  `POST /api/v1/members/[id]/remove`), cạnh `lockMember`, `unlockMember`.
- `ontology/entities/Member.yaml`: `vong_doi.go` → `{ co: removeMember }`; thuộc tính `removedAt`, `removedBy`.
- `ontology/labels.yaml`: «Gỡ khỏi sàn» (nút mở hộp), «Gỡ» (nút xác nhận), tiêu đề và ba dòng của hộp, câu từ chối
  «Người này còn căn hoặc khách đứng tên. Nhờ Trưởng nhóm bàn giao trước.», câu lỗi mạng, dòng nhật ký «Gỡ khỏi sàn [Tên]».
- `make gen`, `make ontology`.
- Kiểm: `make ontology`; `npx vitest run src/modules/identity/permission-table.test.ts`.
- Đổi nghĩa nghiệp vụ trong `ontology/` — nêu ở mô tả PR.

## Việc 2 — Cơ sở dữ liệu (migration 050)

- `company_members`: thêm `removed_at timestamptz`, `removed_by uuid` (khoá ngoại về người dùng), ràng buộc «đã gỡ thì đã
  khoá».
- `app.member_remove(uuid)` security definer, chủ là vai danh tính, trả `ok` · `forbidden` · `not-member` · `not-locked` ·
  `still-holds` · `self`; một giao dịch: kiểm quyền `removeMember`, kiểm khoá, đếm căn chưa xoá
  (`listings.list_agent_user_id`, `deleted_at is null`) và liên hệ chưa gỡ (`contacts.owner_member`, `removed_at is
  null`), ghi `removed_at/by`, ghi `admin_events` loại `member-removed`.
- Mọi cửa đọc người đã gỡ như người đã khoá: `app.allowed`, hàm phiên, đăng nhập, danh sách sàn của người dùng.
- `member_unlock` → `not-member` cho người đã gỡ; `member_hand_over_undo` → `removed`; `member_list` ẩn người đã gỡ;
  danh sách màn Bàn giao bỏ người đã gỡ.
- `member_invite` cùng email người đã gỡ: dòng cũ sống lại (vai mới, `removed_*` và `locked_*` về rỗng, người mời và lúc mời
  mới), ghi `member-invited`.
- Chốt ở cửa ghi: trigger trên `listings` và `contacts` từ chối đặt người giữ căn hay chủ liên hệ là người đã gỡ.
- `db/tests/cach-ly.sql`: một ca cho hàm mới (sàn khác không gỡ được).
- Kiểm: `bash _acceptance/go-thanh-vien/rang/chay.sh E3` … `E13` (bài cơ sở dữ liệu ở cổng làn P, khi được lượt máy) và `make cach-ly-dich`.

## Việc 3 — Máy chủ

- `members.ts`: `removeMember(id)` gọi `app.member_remove`, ánh xạ sáu kết quả sang lỗi có tên (không mã thô).
- `src/app/api/v1/members/[id]/remove/route.ts`: một cửa ghi qua `withCompany`, kiểm `removeMember`.
- `admin-log.ts`, `admin-log-copy.ts`: đọc dòng `member-removed` thành «Gỡ khỏi sàn [Tên]».
- Kiểm: `npx vitest run src/modules/identity` (bài đơn vị), E1, E2, E12.

## Việc 4 — Màn Thành viên

- Lối B (chủ kho, Gate 1.5, 17/12): mọi dòng một nút «…» (`RowActions`) ở mép phải ngay dòng tên, mọi khổ; trong «…»
  Đổi vai, Khoá hay Mở khoá theo trạng thái, sau một vạch «Gỡ khỏi sàn» chữ đỏ (chỉ dòng đã khoá, việc `danger`). Vai không
  có quyền thì mục ấy không hiện; không mục nào thì không «…». Tên đọc «Việc với [Tên]»; vùng bấm 44px trên điện thoại.
- `FramedList`: thêm cách giữ khe `control` trên dòng tên khi khung hẹp (danh sách khai thế; mặc định như cũ để màn khác của
  họ không đổi); nhãn xuống dòng dưới.
- Sửa `tests/e2e-db/thanh-vien.spec.ts` và `tests/e2e-db/khoa-ban-giao.spec.ts`: bấm Đổi vai, Khoá, Mở khoá qua «…»; giữ
  đủ mọi ca, không bỏ ca nào.
- Hộp Gỡ trên `FormDialog`: tiêu đề, ba dòng, «Thôi» và «Gỡ»; đang ghi thì nút hiện «Đang gỡ…» và không nhận lần bấm
  thứ hai; lỗi mạng giữ hộp mở kèm «Thử lại»; còn căn hay khách thì hiện câu từ chối và chỉ còn «Thôi» (như bản bấm thử,
  cảnh 3); Esc đóng, tiêu điểm về «…» của dòng.
- Gỡ xong: dòng rời danh sách, số đếm đầu khung giảm một.
- Kiểm: `npx vitest run "src/app/(app)/settings/members"`; E14, E15, E16, E17 ở lượt chấm.

## Việc 5 — Bảng quyền (sau #337)

- Lấy main có #337; thêm `removeMember` vào bảng quyền; đếm lại ô trong `permissions.test.ts`,
  `permission-table.test.ts`, `tests/db/bang-quyen*.db.test.ts` từ bản mới.
- Kiểm: E13.

## Việc 6 — Bộ chạy eval

- Ba tệp bài theo tên trong đầu `evals.yaml`: tám ca chính, chín ca phá có thông điệp ghim, bảy ca trình duyệt.
- Chạy toàn bộ chỉ khi giữ lượt máy (`s4`) do G cấp.
- Kiểm: `bash _acceptance/go-thanh-vien/rang/chay.sh E1` … `E15`.

## Việc 7 — Khép

- `chung-minh-man.md`: ma trận trạng thái của members, ảnh cạnh màn mẫu và mặt so của handover, bảng Khối.
- Trang quyết định wiki «gỡ thành viên giữ dòng, chỉ gỡ người đã khoá và đã bàn giao»; `wiki/entities/member.md`;
  `make log`.
- `make check` xanh, contract `implemented`.

## Chưa làm ở vòng này

Giữ đúng Out of scope của hợp đồng: không gỡ kèm bàn giao, không gỡ người đang làm, không huỷ lời mời, không xoá tên và
email, không trả căn và khách về người được mời lại, không làm việc của hàng 18d.
