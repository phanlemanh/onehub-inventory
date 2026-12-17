# Review findings: thap-tang-danh-muc-bang-hang (round 1)

## Trong hợp đồng

- **The match pass after a catalog load picks the earliest CompanyAdmin without excluding locked members, so a company can be silently left unmatched** — `db/scripts/nap-danh-muc.ts:254` · high · AC: AC-7
  The subquery that picks the acting person filters only `m.company_id = p.company_id and 'CompanyAdmin' = any (m.roles)`, then `order by m.created_at, m.user_id limit 1`. Since migration 038 a member can be locked (`company_members.locked_at`). Migrations 038 and 039 add `m.locked_at is null` everywhere they look for a working CompanyAdmin, and `app.member_roles()` returns `{}` for a locked member.  Failure case: the company's first CompanyAdmin is locked and another admin is active. The pass runs withCompany as the locked person, `app.allowed(...)` is null, and row level security returns 0 pending units. `matchPendingUnits` therefore returns matched 0.  The company is still counted in `companies` and is not listed in `skipped`, so the deploy log looks normal. Every later load picks the same locked person, so the match after a load never works for that company. This breaks AC-7 (automatic match after a catalog load). It also runs in the name of a person whose access was withdrawn.  The subquery needs `and m.locked_at is null`. The existing test covers only a company with no CompanyAdmin at all, not a locked one.
- **Lượt khớp sau nạp danh mục chọn cả Quản trị sàn đã bị khoá, nên căn chờ của sàn ấy không khớp và không có báo lỗi** — `db/scripts/nap-danh-muc.ts:254` · high · AC: AC-7
  matchAfterCatalogLoad chọn người làm thay bằng `select m.user_id from company_members m where m.company_id = p.company_id and 'CompanyAdmin' = any (m.roles) order by m.created_at limit 1`. Câu này thiếu `m.locked_at is null`.  Từ migration 038/039 (khoá người đã nghỉ, đã có trên nhánh), dòng của người bị khoá vẫn giữ vai CompanyAdmin. Nhưng với người ấy app.current_company_id() trả null và app.member_roles() trả '{}', nên luật theo dòng của company_pending_units cho 0 dòng.  Kịch bản: Quản trị sàn đầu tiên của sàn đã nghỉ và bị khoá, sàn còn một Quản trị sàn khác đang làm. Mỗi lần nạp hay triển khai: - withCompany chạy dưới tên người bị khoá. - matchPendingUnits đọc 0 dòng, không ném lỗi, trả {matched: 0, waiting: 0}. - Sàn được đếm vào `companies`, không vào `skipped`. Nhật ký chỉ in «khớp 0 căn chờ ở N sàn», không có dòng «bỏ qua sàn».  Hậu quả: AC-7 (tự khớp sau nạp danh mục) sai vĩnh viễn cho sàn ấy dù vẫn có Quản trị sàn hợp lệ. Các hàm khác của kho (member_set_roles, import_list_agents) đều lọc `locked_at is null`.  Cách sửa: thêm `and m.locked_at is null` vào câu con. Khi đó sàn chỉ còn Quản trị sàn bị khoá cũng rơi đúng vào `skipped`.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **nap-danh-muc does not use the shared write-target rule: with both DB and MIGRATE_DATABASE_URL set it silently writes to the hosted database**
  Người dùng thấy gì: Nếu máy còn giữ địa chỉ cơ sở dữ liệu thật mà người chạy chỉ định nạp vào bản thử, danh mục có thể bị nạp vào bản thật mà không có cảnh báo nào.
  Căn cứ: Nạp nhầm vào bản thật là lỗi nặng nhưng chỉ xảy ra khi người chạy làm tay với shell còn dính địa chỉ thật; bước triển khai không bị ảnh hưởng và sửa là việc riêng, gọn.
  file: `db/scripts/nap-danh-muc.ts`
  severity: high
  Đề xuất: new-contract

- **The import preview now writes to the company layer, and the action table does not declare that write**
  Người dùng thấy gì: Xem trước một tệp nhập có thể đã khớp căn chờ vào danh mục dù người dùng bỏ dở việc nhập, và không thể gỡ lần khớp đó. Bảng mô tả quyền chưa ghi rõ việc ghi này.
  Căn cứ: Lần khớp đã là quyết định ghi nhận và chỉ gắn đúng căn, còn thiếu chỉ là phần mô tả quyền nên không mất dữ liệu; bổ sung mô tả sau rẻ.
  file: `src/modules/company-config/store.ts`
  severity: low
  Đề xuất: known-limits

- **No decision page for the new deploy step that writes company data as a CompanyAdmin**
  Người dùng thấy gì: Việc triển khai nay tự khớp căn chờ của các sàn nhưng lý do chọn cách này chưa có trang quyết định riêng, nên người sau khó tra lại vì sao.
  Căn cứ: Chỉ thiếu tài liệu, không ảnh hưởng người dùng và có thể viết bù bất cứ lúc nào.
  file: `tools/deploy/len-ban.mjs`
  severity: low
  Đề xuất: known-limits

- **nap-danh-muc bỏ qua luật chọn nơi ghi chung: có cả DB lẫn MIGRATE_DATABASE_URL thì lặng lẽ ghi vào bản thật**
  Người dùng thấy gì: Nếu máy còn giữ địa chỉ cơ sở dữ liệu thật mà người chạy chỉ định nạp vào bản thử, danh mục có thể bị nạp vào bản thật, kể cả khớp luôn căn chờ của sàn thật, không có cảnh báo.
  Căn cứ: Nạp nhầm vào bản thật là lỗi nặng nhưng chỉ xảy ra khi chạy tay với môi trường còn dính địa chỉ thật; sửa riêng được và bước triển khai không dính.
  file: `db/scripts/nap-danh-muc.ts`
  severity: medium
  Đề xuất: new-contract

- **Đóng hộp «Gán dự án» khi lượt gửi đang chạy thì lỗi của lượt ấy bị nuốt, kể cả 403**
  Người dùng thấy gì: Nếu người dùng đóng hộp «Gán dự án» khi đang lưu và máy chủ báo lỗi, họ không thấy báo lỗi nào dù có thể chưa căn nào được gán.
  Căn cứ: Không mất hay lộ dữ liệu và người dùng chỉ cần mở lại danh sách thấy căn còn chờ để gán lại; chỉ xảy ra khi đóng hộp giữa chừng.
  file: `src/modules/company-config/ui/assign-project.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): rào «mọi migration sau 010» chỉ nhận một kiểu viết câu ALTER TABLE**
  Người dùng thấy gì: Bài kiểm chặn việc thêm cột lạ vào bảng căn chờ có thể bỏ sót nếu migration viết theo kiểu nhiều dòng quen dùng của kho.
  Căn cứ: Sản phẩm hiện không sai, chỉ là lưới an toàn cho thay đổi tương lai còn thủng; bổ sung sau không làm mất gì.
  file: `tests/lop-rieng-ontology.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture VIẾT TAY đúng khuôn bên đọc): ca «chạy hai lần … lần hai thêm 0 căn, khớp 0; sàn không có Quản trị sàn chỉ là một dòng, không dừng» chỉ đo bản giả**
  Người dùng thấy gì: Lời hứa là sàn không có Quản trị sàn thì bị bỏ qua mà việc triển khai không dừng mới chỉ được thử trên bản giả, chưa trên lệnh thật.
  Căn cứ: Hành vi thật có thể vẫn đúng, chỉ là chưa có bài kiểm chắc chắn; không ảnh hưởng người dùng và thêm bài kiểm sau rẻ.
  file: `tools/deploy/deploy.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình, không đối chứng dương): sàn B «không thấy dự án của sàn A» trong E6**
  Người dùng thấy gì: Bài kiểm việc sàn khác không thấy dự án của sàn này chỉ thử chiều không thấy, nên có thể xanh dù màn đọc luôn trả rỗng.
  Căn cứ: Cách ly đã được bộ kiểm cách ly riêng chứng minh ở chỗ khác, nên rủi ro thật thấp và sửa chỉ thêm một bài kiểm trùng.
  file: `tests/db/danh-muc-thap-tang.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (không đối chứng): ở khổ điện thoại, bước lọc Dự án của E10 có tập kết quả trước và sau lọc giống hệt nhau**
  Người dùng thấy gì: Bài kiểm trên điện thoại cho bước lọc theo Dự án không chứng minh được ô lọc thật sự loại bớt căn, vì mọi căn thử đều cùng một dự án.
  Căn cứ: Không có lỗi sản phẩm được chỉ ra, chỉ là bài kiểm yếu ở một khổ màn hình; bổ sung dữ liệu thử tốn công hơn rủi ro.
  file: `tests/e2e-db/thap-tang.spec.ts`
  severity: low
  Đề xuất: wont-fix

⚠ Cụm ngoài vùng phủ: 3/11 lỗi rơi vào file không bộ đo nào phủ (tools/deploy/len-ban.mjs, tests/lop-rieng-ontology.test.ts, tools/deploy/deploy.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
