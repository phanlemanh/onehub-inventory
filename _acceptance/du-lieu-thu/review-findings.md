# Review findings: du-lieu-thu (round 1)

## Trong hợp đồng

- **Owner's address that is already a member keeps its old roles, yet the run reports it as company admin** — `tests/db/du-lieu-thu.ts:322` · medium · AC: AC-6
  member() writes the membership with `insert into company_members ... on conflict do nothing`. When DU_LIEU_THU_EMAIL already belongs to a member of the trial company, the roles are never set to OWNER_ROLES (['CompanyAdmin']). This happens if the owner was invited earlier, if he changed his own role under Thành viên while trying the features, or if he passes one of his '+' addresses that he invited as Đầu chủ/Đầu khách. The return value is ignored at lines 366-371, and db/scripts/nap-du-lieu-thu.ts:63 always prints `quản trị sàn: c***@…`. So the run reports success even though the address did not get the role the guide promises (docs/van-hanh/du-lieu-thu.md section 'Đăng nhập từng vai', step 1). The test at tests/db/du-lieu-thu.db.test.ts:132 only covers a user who exists but is not a member yet. Fix: for the owner's address, use `on conflict (company_id, user_id) do update set roles = …`, or check the stored roles and fail with a clear message.
- **Hình dạng 5 (tuyên quét lớp nhưng chỉ kiểm một điểm): «không chung mã link nào» chỉ kiểm mã đầu tiên của sàn B** — `tests/du-lieu-thu.test.ts:49` · medium · AC: AC-4
  Ca «gives another company none of its ids or link codes» và AC-4 trong contract.md («hai sàn không chung mã định danh hay mã link nào») nói về cả lớp mã link. Assert lại là `expect(a.links.map((l) => l.code)).not.toContain(b.links[0]!.code)`: chỉ kiểm 1 trong 14 mã link của B. Nếu trialShareCode trùng ở bất kỳ link nào khác của hai sàn, ca vẫn xanh. Phần id ở dòng 47-48 thì quét toàn bộ, gồm `allIds(a)` đối với `allIds(b)`. Phần mã link cần quét toàn bộ theo cùng cách, tức giao của hai tập mã phải rỗng.
- **Hình dạng 5 (tuyên quét lớp nhưng chỉ kiểm một số trường): «uses only placeholder names … example.test addresses» không quét người giữ hàng và câu lệnh tin rao** — `tests/du-lieu-thu.test.ts:84` · low · AC: AC-4
  Tên ca và AC-4 tuyên bố toàn bộ dữ liệu thử chỉ dùng tên `[Tên]`, số 0900 000 0xx và e-mail @example.test. Test chỉ duyệt ba nguồn: p.sellers/p.buyers (fullName, phones), link.recipientName và TRIAL_PEOPLE. Test không duyệt sampleKeepers(companyId), tức những người được nạp làm thành viên với tên và e-mail `giu-…@example.test` do du-lieu-thu.ts ghi. Test cũng không duyệt values của p.listings, nơi mang tên người giữ hàng và các trường chữ của tin rao. Một tên hay số thật lọt qua người giữ hàng hoặc câu lệnh tin rao sẽ không làm ca đỏ.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Trial share-link code is derived from the company and link id, which breaks rule code-is-random**
  Người dùng thấy gì: Mã link của sàn mẫu trên bản thử có thể suy ra được từ mã định danh, nên người biết các mã này có thể đoán đường dẫn trang khách của sàn mẫu. Chỉ ảnh hưởng dữ liệu mẫu, không phải khách thật.
  Căn cứ: Chỉ dữ liệu mẫu trên bản thử bị đoán được, không lộ dữ liệu thật; chủ kho tự đổi được bằng cách xoá link và tạo lại, sửa thì cần đổi cả cách nạp lặp lại.
  file: `tests/db/du-lieu-thu.ts`
  severity: medium
  Đề xuất: known-limits

- **Contact phones normalised by hand instead of the contacts module's phoneDigits/PHONE_SEPARATOR**
  Người dùng thấy gì: Hôm nay số điện thoại mẫu được ghi đúng như app. Nếu sau này cách app đọc số thay đổi, số của sàn mẫu có thể lệch và tạo liên hệ trùng hoặc không khớp.
  Căn cứ: Hiện chưa gây sai gì cho người dùng, chỉ là rủi ro về sau với dữ liệu mẫu; sửa rẻ nhưng không cấp bách.
  file: `tests/db/du-lieu-thu.ts`
  severity: low
  Đề xuất: known-limits

- **.env.example still says MIGRATE_DATABASE_URL is used only by make deploy**
  Người dùng thấy gì: Một dòng ghi chú cho người vận hành nói biến này chỉ dùng khi phát hành, trong khi lệnh nạp dữ liệu thử cũng dùng. Có thể làm người đọc hiểu sai nhưng không ảnh hưởng chạy.
  Căn cứ: Chỉ là lời chú thích, không làm mất hay lộ dữ liệu, người vận hành đọc trang hướng dẫn vẫn biết; sửa một dòng bất cứ lúc nào.
  file: `.env.example`
  severity: low
  Đề xuất: wont-fix

- **The guide says a re-run brings back deleted trial data, but the loader skips a row that still exists**
  Người dùng thấy gì: Trang hướng dẫn nói chạy lại lệnh sẽ có lại dữ liệu đã xoá, nhưng một số dòng đã gỡ sẽ không quay lại. Chủ kho có thể xoá thử rồi không lấy lại được dữ liệu mẫu như tưởng.
  Căn cứ: Chỉ làm chủ kho hiểu sai trên bản thử, không mất dữ liệu thật; chỉnh lời hướng dẫn rẻ, còn dữ liệu mẫu thiếu thì tạo lại bằng tay được.
  file: `docs/van-hanh/du-lieu-thu.md`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): nhóm chạy bằng vitest -t trong rang/chay.sh xanh dù không có ca nào chạy**
  Người dùng thấy gì: Bộ kiểm tra nghiệm thu có thể báo xanh dù một số ca đã không chạy do đổi tên. Người duyệt có thể tin là đã kiểm trong khi thực tế chưa.
  Căn cứ: Không ảnh hưởng người dùng cuối nhưng làm giảm độ tin cậy của lần nghiệm thu sau; sửa không đắt nhưng nằm ngoài phạm vi hợp đồng này.
  file: `_acceptance/du-lieu-thu/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert số đếm trong khi lời hứa là quan hệ giữa các giá trị): «leaves another company … exactly as it was» chỉ so count(*)**
  Người dùng thấy gì: Phép kiểm chỉ chắc chắn rằng sàn khác không bị thêm hay mất dòng, chưa chắc nội dung dòng không bị sửa. Một lỗi sửa nhầm dữ liệu sàn khác có thể lọt qua.
  Căn cứ: Nếu xảy ra thì rất nặng với sàn khác, nhưng đường ghi đã được giới hạn theo sàn nên khả năng thấp; thêm phép so nội dung thì tốn thêm công.
  file: `tests/db/du-lieu-thu.db.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
