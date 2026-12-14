## Trong hợp đồng

- **Hình dạng 5: tuyên quét LỚP «không ghi bảng nào của sàn» nhưng chỉ dò 9 bảng chép tay** — `tests/db/du-lieu-thu.db.test.ts:36` · medium · AC: AC-3
  Ca «never writes a company table on the table owner's connection» (dòng 175-193) và AC-3 hứa cho cả lớp: kết nối chủ bảng không ghi BẤT KỲ bảng nào của sàn, chỉ người, thành viên và danh mục chung. Nhưng phép đo `DOOR_ONLY` (dòng 36-37) là một danh sách chép tay 9 bảng: listings, listing_units, contacts, listing_owners, owner_calls, share_link, share_link_listing, company_labels, company_pending_units. Các migration đang ép luật theo dòng (force row level security) trên khoảng 24 bảng. Danh sách thiếu listing_events, listing_pending_units, listing_photos, owner_floor_prices, contact_phone_reveals, owner_phone_reveals, saved_view, company_catalog_aliases, company_fee_items, admin_events, import_runs, agreements và nhiều bảng khác. Regex còn neo `^\s*` và không nhận tiền tố schema, nên `insert into public.listings …` hay một câu `with … insert into …` cũng lọt. Danh sách không rút từ schema (ví dụ đọc pg_class.relforcerowsecurity trên cơ sở dữ liệu tạm đã áp migration), và số bảng được dò không bằng số bảng của sàn. Hệ quả: nếu loader ghi một bảng công ty ngoài 9 bảng này bằng kết nối chủ bảng, bài vẫn xanh. Đối chứng dương ở dòng 189-192 chỉ cho thấy phép dò thấy được company_members, không chứng minh nó phủ hết lớp.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Trial sent links include non-Active listings, breaking ShareLink rule up-to-30-ready-units**
  Người dùng thấy gì: Trên bản thử, chủ kho sẽ thấy các link đã gửi chứa cả căn đang chờ, thiếu thông tin, tạm giữ hay đã đóng, điều mà app thật không cho gửi. Dữ liệu mẫu trông không giống thứ app có thể tạo ra.
  Căn cứ: Chỉ làm dữ liệu mẫu trên bản thử kém thật, không mất hay lộ dữ liệu của ai; nhưng chủ kho dễ hiểu nhầm cách gửi link, và sửa lúc này còn rẻ.
  file: `tests/db/du-lieu-thu.ts`
  severity: medium
  Đề xuất: new-contract

- **Contacts, owner links and phone handling are rewritten in the loader instead of using the module's own write code**
  Người dùng thấy gì: Hiện người dùng không thấy gì sai. Nếu sau này cách đọc số điện thoại đổi, dữ liệu mẫu có thể lệch khỏi quy tắc thật mà không ai báo.
  Căn cứ: Không gây hại hôm nay và chỉ ảnh hưởng dữ liệu thử; rủi ro là lệch dần về sau, ghi lại để biết là đủ.
  file: `tests/db/du-lieu-thu.ts`
  severity: low
  Đề xuất: known-limits

- **A DB= argument is silently ignored when MIGRATE_DATABASE_URL is already in the shell**
  Người dùng thấy gì: Nếu chủ kho còn đặt sẵn địa chỉ bản thử trong terminal rồi gõ lệnh nạp vào máy cục bộ, lệnh có thể nạp vào bản thử mà không báo gì.
  Căn cứ: Hậu quả giới hạn ở bản thử (đã có chốt chặn bản thật) và chỉ xảy ra khi môi trường còn sót; người dùng tự phát hiện và gỡ được, sửa sau cũng không đắt.
  file: `db/scripts/nap-du-lieu-thu.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4: kiểm e-mail và số điện thoại chỉ là assert âm tính, không có đối chứng dương**
  Người dùng thấy gì: Hiện dữ liệu mẫu vẫn dùng đúng tên, số và địa chỉ giả. Nhưng nếu phép kiểm hỏng thầm lặng, một dữ liệu cá nhân thật lọt vào mẫu có thể không bị phát hiện.
  Căn cứ: Hôm nay chưa có dữ liệu sai nào lọt ra; đây là điểm yếu của lưới kiểm, người dùng không thấy, sửa lúc nào cũng rẻ.
  file: `tests/du-lieu-thu.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
