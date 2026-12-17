# du-lieu-thu — thiết kế

## Vì sao

Chủ kho muốn thử mọi tính năng đã có trên bản thử (`thu.inventory.onehub.center`). Bản thử hiện rỗng: chủ kho quyết ngày
16/11 ở hồ sơ `moi-truong-thu-va-ban-that` (Hỏi-5, «bản thử rỗng như bản thật — không bộ mẫu, không lối chọn vai»). Một
bản thử rỗng không cho thấy bảng hàng nhiều trạng thái, cuộc gọi chủ nhà, link đã gửi hay lớp riêng của sàn, nên chủ kho
phải tự gõ hàng chục dòng trước khi thử được việc gì. Giám sát G giao việc này (14/12): dựng một sàn mẫu có đủ dữ liệu, nạp
bằng một lệnh, kèm trang hướng dẫn thử từng tính năng.

Việc này lật Hỏi-5 ở một chỗ: bản thử có MỘT sàn mẫu mang nhãn `[MAU]`. Hai vế còn lại của Hỏi-5 giữ nguyên: cùng bản dựng
với bản thật, không lối chọn vai, ai cũng đăng nhập bằng mã gửi qua e-mail. Lật quyết định của người là câu hỏi ở Cổng
Phạm vi (Hỏi-1), không phải lựa chọn của máy.

Mã đã viết trước khi mở hồ sơ (nhánh `feat/du-lieu-thu-ban-thu`, commit f0d0ca43); hồ sơ đo nó. Hồ sơ mở vì `db/**` và
`mk/**` là đường hạng T3 của cổng.

## Cách làm

- `tests/db/du-lieu-thu.ts` dựng kế hoạch nạp từ chính các bộ mẫu đã có, không viết dữ liệu mới:
  `listingLoadStatements` (90 tin rao: 60 tin mẫu đủ sáu trạng thái cộng 30 tin trước đó), `buildSampleContacts`,
  `buildSampleShareLinks`, `sampleCatalog`, và `sampleKeepers` (người giữ hàng của bộ mẫu, tách ra từ
  `seedSampleInventory` để hai đường dùng chung). Mọi mã định danh suy tất định từ mã sàn và mã mẫu
  (`companyListingId(companyId, "<loại>:<mã mẫu>")`), nên lần nạp thứ hai tìm thấy từng dòng và bỏ qua.
- `loadTrialData(owner, pool, { ownerEmail })`:
  - Phần danh tính (người, thành viên, danh mục dùng chung) đi bằng kết nối chủ bảng, như `nap-mau.ts` — đây là phần
    được miễn ở luật SP-1 (module `identity`, danh mục chung).
  - Mọi bảng của sàn ghi qua `withCompany` dưới vai không sở hữu bảng, bằng đúng người mà luật theo dòng đòi: Trưởng nhóm
    ghi tin rao và chủ nhà của căn, Đầu chủ ghi liên hệ bên bán và cuộc gọi (qua `recordOwnerCall`, quy tắc đã có), Đầu
    khách ghi liên hệ bên mua và link đã gửi, Quản trị sàn ghi nhãn riêng và căn chờ khớp (qua `addLabel`,
    `addPendingUnit`).
  - Sàn được tìm theo tên; có hai sàn cùng tên thì từ chối. Chạy lại: mỗi loại đếm «thêm mới / đã có».
- `DU_LIEU_THU_EMAIL` (tuỳ chọn): địa chỉ này thành Quản trị sàn của sàn mẫu; người đã có giữ tên của mình. Lệnh chỉ in
  dạng che (`c***@example.test`), không ghi địa chỉ vào kho, sổ hay nhật ký.
- `db/scripts/nap-du-lieu-thu.ts` và `make du-lieu-thu`: `KHO=1` chạy khô, in số đếm từng loại, không nối cơ sở dữ liệu
  nào; `DB=<cơ sở dữ liệu>` cho Postgres của dãy; `MIGRATE_DATABASE_URL` cùng `DATABASE_URL` cho bản thử. Thiếu cả ba thì
  in cách dùng, thoát khác 0.
- **Chỉ bản thử.** Bản thử và bản thật dùng cùng tên biến, nên lệnh ở chế độ chuỗi nối đòi thêm `DU_LIEU_THU_DU_AN`: mã dự
  án Supabase của bản thử (không bí mật — phần giữa `https://` và `.supabase.co` của biến `SUPABASE_URL` ở môi trường GitHub
  `staging`). Chuỗi nối nào không thuộc dự án ấy (người dùng `<vai>.<mã>` của pooler, hay máy chủ `db.<mã>.supabase.co`)
  thì lệnh từ chối trước khi nối. Nạp nhầm bản thật thì gỡ là xoá dữ liệu, việc máy không được làm, nên chốt đứng trước
  mọi kết nối.
- **Ai chạy lần nạp bản thử.** Chủ kho, trong terminal của mình, như `make tin-rao-doc-lai`: hai chuỗi nối mang mật khẩu, và
  máy không giữ, gõ hay in bí mật (AGENTS.md). Phiên phát hành chỉ đưa câu lệnh và mã dự án; không có bước nào của máy cầm
  chuỗi nối.
- Trang `docs/van-hanh/du-lieu-thu.md`: cách nạp, cách đăng nhập từng vai, mười lăm mục tính năng (vai nào, màn nào, thử
  gì, thấy gì), bảng «Khi đỏ».

Ba lối đã loại:

- **Lệnh mới ghi thẳng SQL bằng kết nối chủ bảng** (như `nap-mau-dev.ts` cho máy dev): nhanh hơn, nhưng bỏ qua luật theo
  dòng và các quy tắc ghi đã có; lời giao đòi «ghi qua withCompany» và SP-1 đòi mọi truy vấn bảng của sàn đi qua một cửa.
- **Mở rộng `nap-mau-dev.ts`**: lệnh ấy từ chối chạy lần hai và gom bốn vai vào một người — trái hai đòi hỏi «chạy lại
  không nhân bản» và «từng vai riêng».
- **Lối đăng nhập riêng cho bản thử** (mã cố định, chọn vai): cấm bởi lời giao và bởi Hỏi-5. Chủ kho chọn (14/12): một
  e-mail của mình làm Quản trị sàn mẫu, các vai khác tự mời qua «Thành viên» bằng địa chỉ «+».

## Dữ liệu ra

| Loại | Số | Nguồn |
|---|---|---|
| thành viên | 11 | 4 người thử (`thu-*@example.test`) + 7 người giữ hàng của bộ mẫu |
| hàng | 90 | `listingLoadStatements`: Đang bán 24, năm trạng thái còn lại 8/7/7/7/7, cộng 30 tin trước đó |
| liên hệ | 50 | `buildSampleContacts`: bên bán và bên mua |
| chủ nhà của căn | 60 | nối liên hệ bên bán với căn |
| cuộc gọi chủ nhà | 6 | đủ sáu kết quả (Hạ giá, Giữ giá, Đã cọc, Không nghe máy, Sàn mình bán, Chủ bán nơi khác) |
| link đã gửi | 14 | `buildSampleShareLinks`: đã mở và chưa mở |
| nhãn riêng | 3 | «Diện tích thông thuỷ», «Số phòng ngủ», «Lần gọi chủ gần nhất» |
| căn chờ khớp | 3 | hai mã ngắn và một mã dài |

Tên người là `[Tên] …`, số điện thoại `0900 000 0xx`, e-mail `@example.test`. Ảnh không nạp: ảnh trên bản thử nằm ở kho
riêng của Supabase, chủ kho tải ảnh qua app (mục 3 của trang hướng dẫn).

## Ba phần mới của trang

Trang hướng dẫn mô tả ba phần mới. 14b căn cứ trả giá (#306) và 18a khoá người và bàn giao (#315) đã gộp, nên trang
nói theo màn thật của chúng. 18b sửa, gỡ, xoá dữ liệu còn chờ PR #316, và mục của nó ghi rõ số PR ấy. Dữ liệu nạp không cần gì riêng cho ba phần ấy: chúng chạy
trên tin rao, liên hệ và thành viên đã có. Trang khách bị bỏ (quyết định 0078), «Chép cho khách» thay nó.

## Người được mời thấy gì

Đo 14/12 trên Postgres của dãy: sau khi nạp, mời một người mới vào từng vai rồi đếm qua `withCompany`.

| Vai mới | Tin rao | Liên hệ | Chủ nhà của căn | Cuộc gọi | Link | Nhãn | Căn chờ |
|---|---|---|---|---|---|---|---|
| Đầu chủ | 90 | 50 | 0 | 6 | 0 | 3 | 3 |
| Đầu khách | 90 | 50 | 0 | 6 | 0 | 3 | 3 |
| Trưởng nhóm | 90 | 50 | 60 | 6 | 14 | 3 | 3 |
| Quản trị sàn | 90 | 0 | 0 | 6 | 0 | 3 | 3 |

Trang hướng dẫn hứa đúng các số ấy: Trưởng nhóm xem link cả sàn và số chủ nhà, Đầu khách mới mời thấy «Đã gửi» rỗng, Đầu
chủ mới mời thấy «Hôm nay» rỗng. Quản trị sàn đọc 0 liên hệ: trang nay nói rõ điều ấy ở mục 10.

## Chiều đỏ đã chạy

Mỗi lần phá chạy trên bản tạm của tệp, rồi trả lại từ HEAD (4bec11dc); không lần nào để lại thay đổi.

| Phép | Phá | Thông điệp đỏ |
|---|---|---|
| E1 | chạy khô nối cơ sở dữ liệu trước khi in | «nap-du-lieu-thu: connect ECONNREFUSED 127.0.0.1:1», exit ≠ 0 |
| E1 | `maskEmail` trả trọn địa chỉ | «DO kho: the address is not masked» |
| E2 | tìm sàn bằng cách luôn tạo mới | «people: expected 11 to be +0» |
| E3 | ghi tin rao bằng kết nối chủ bảng, giữ đúng người tạo | «the table owner wrote a company table: expected [ 'listings', 'listing_units', …(178) ] to deeply equal []» |
| E4 | bỏ «SoldElsewhere» khỏi danh sách kết quả cuộc gọi | «expected 5 to be 6» |
| E5 | số điện thoại mẫu đổi đầu 0900 thành 0911 | «expected '0911000001' to match /^09000000\d\d$/» |
| E6 | không nạp link | «TeamLead reads share_link: expected +0 to be 14» |
| E7 | địa chỉ chủ kho nhận thêm vai Trưởng nhóm | «expected [ { …(3) } ] to deeply equal [ { …(3) } ]» |
| E8 | `sampleKeepers` bỏ một người giữ hàng | ba ca đỏ, ràng buộc «listings_keeper_named» |
| E8 | `sampleKeepers` đảo thứ tự | vẫn xanh — bài nạp mẫu dev không đo thứ tự |
| E9 | bỏ phép kiểm khuôn tên cơ sở dữ liệu | «connect ECONNREFUSED 127.0.0.1:1» rồi «DO cach-dung: a bad database name» |
| E10 | `assertStaging` không kiểm gì | «DO chi-ban-thu: another project was not refused» |
| E11 | trang của vòng 4, dòng 73 còn «Khi 18a gộp» | «DO huong-dan: the guide still waits for a merged row: …Khi 18a gộp…» |

Đối chứng dương: nhóm `kho` và `cach-dung` chạy cùng lệnh đúng khuôn ở cổng 1 và đòi thấy ECONNREFUSED, nên phép «không nối»
không xanh vì lệnh câm. Chốt chỉ-bản-thử có đối chứng dương ở mức hàm (hai chuỗi cùng dự án thì đi tiếp); ở mức lệnh, chuỗi
cùng dự án sẽ tra tên miền thật của Supabase, nên lượt chấm không chạy nó.

## Đặc tả UX

Không chạm giao diện (sổ `descope` «bỏ đặc-tả-UX»).
