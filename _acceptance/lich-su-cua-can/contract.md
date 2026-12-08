---
schema_version: 1
feature: "Đầu chủ mở hồ sơ căn và thấy lịch sử của căn: tạo lần chào, đổi giá, đổi trạng thái, đổi thông tin, xác nhận với chủ nhà, mỗi việc kèm vai người làm và lúc làm"
slug: lich-su-cua-can
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, db]
screens: [inventory]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-11-29
design_doc: docs/superpowers/specs/2026-11-29-lich-su-cua-can-design.md
---

# Acceptance Contract: lich-su-cua-can

## Context

Hàng 3c của lộ trình (hạng T3, dựng trên hàng 3 và 10). Kho chưa có chỗ nào ghi việc đã làm trên một lần chào: bảng
`listings` chỉ giữ giá trị hiện tại. Hàng này thêm sổ chỉ thêm `listing_events` (khái niệm `ListingEvent` trong
`ontology/`, migration mới), ghi cùng giao dịch ở hai đường ghi đang có (Nhập Excel tạo lần chào; cửa sửa
`PATCH /api/v1/listings/{id}`), một thao tác «Đã xác nhận với chủ nhà», và mục «Lịch sử» cuối hồ sơ căn.
Mã viết sau khi hàng 3h (PR #137) vào main; năm giá trị riêng của Tin rao do 3h thêm cũng vào lịch sử.

Source input: ô cơ hội `_acceptance/lich-su-cua-can/opportunity.md` (build, Manh Phan, 2026-11-12) · hàng 3c của
`docs/plan/lo-trinh.json` · lời giao của G (`mo-phien-sau-hang-11.md`, mục 3c) · Quỹ hàng `1729b11f` ADR-0008 và hồ sơ căn.

## Criteria

- AC-1: Given cơ sở dữ liệu đã chạy migration mới, When vai ứng dụng của sàn A đọc, thêm, sửa hay xoá việc trong
  `listing_events`, Then đọc và thêm chỉ được việc của sàn A (sàn B: 0 dòng đọc, thêm bị từ chối), thêm chỉ được dưới chính
  mã người đang làm, sửa và xoá bị từ chối ở mọi vai kể cả chủ bảng; xoá một lần chào bằng hoàn tác lần nhập thì việc của
  nó đi theo. Bộ cách ly `make cach-ly` vẫn xanh với ca mới. (cross-layer)
- AC-2: Given Đầu chủ nhập một tệp Excel tạo N lần chào, When lần nhập ghi xong, Then mỗi lần chào có đúng một việc
  «Tạo lần chào» mang vai của người nhập lúc ấy và lúc tạo; hoàn tác lần nhập vẫn gỡ được các lần chào chưa ai sửa (luật
  `version = 1` không đổi). (cross-layer)
- AC-3: Given một lần chào đang mở, When người có quyền đổi giá chào hay điều kiện phí (trên ô, dán, hoàn tác), Then ghi
  một việc «Đổi giá» mang giá cũ → giá mới (và điều kiện phí cũ → mới), cùng giao dịch với lần lưu; lần sửa bị từ chối
  (403, 409, 400), rơi giữa chừng, hay không đổi giá trị nào thì không ghi việc nào. (cross-layer)
- AC-4: Given một lần chào, When người có quyền đổi trạng thái, Then ghi một việc «Đổi trạng thái» mang nấc cũ → nấc mới,
  kèm giá chốt và ngày khi vào «Đã bán», kèm lý do khi vào «Đã rút». (cross-layer)
- AC-5: Given một lần chào đang mở, When người có quyền đổi pháp lý, nội thất, tài chính, tình trạng sử dụng, giá trị trường
  riêng của sàn, một trong năm giá trị riêng của Tin rao (hàng 3h, kể cả «lấy lại theo Danh bạ»), hay căn mà tin
  trỏ tới («Gắn sang căn khác», Gate 1.5 mục d), Then ghi một việc
  «Đổi thông tin» liệt kê từng trường đã đổi: giá trị chọn sẵn, số, ngày, có/không và năm giá trị của 3h ghi cũ → mới (3h
  kèm nguồn cũ → mới; mã căn cũ → mới); chữ tự do (Pháp lý, Tài chính, trường riêng kiểu chữ) chỉ ghi tên trường «đã đổi», không giữ chữ
  . Đủ 12 trường: bốn thông tin, trường riêng, năm giá trị 3h, lấy lại theo Danh bạ, mã căn. (cross-layer)
- AC-6: Given hồ sơ căn của một lần chào đang mở, When vai có ô `updateListing` bấm «Đã xác nhận với chủ nhà», Then ghi
  việc «Xác nhận với chủ nhà», «Xác nhận lúc» của căn thành lúc bấm, thông báo nói đã ghi; vai không có ô không thấy nút và
  máy chủ từ chối (403) khi gửi thẳng. (cross-layer)
- AC-7: Given lần chào có việc, When một người mở hồ sơ căn ở máy tính (từ 768 px), Then mục «Lịch sử» cuối hồ sơ hiện mọi
  việc của căn (mọi lần chào của căn) mới nhất trước, mỗi dòng có việc, chi tiết (giá và nấc «cũ → mới»), vai người
  làm («Bạn» khi là chính người xem), lúc làm, và «Lần chào n» khi căn có hơn một lần chào; không dòng nào có tên người hay
  số điện thoại, kể cả khi Pháp lý đã gõ có «[Tên]» và «0900 000 0xx». (cross-layer)
- AC-8: Given lần chào có hơn ba việc, When mở hồ sơ trên điện thoại (360), Then chỉ hiện ba việc gần nhất kèm «Xem cả N
  việc»; bấm thì hiện đủ và nút thành «Thu gọn»; ba việc trở xuống thì không có nút.
- AC-9: Given hồ sơ căn đang mở, When việc tải lịch sử đang chạy, mất mạng, hay máy chủ trả lỗi, Then vùng Lịch sử hiện
  khung chờ, «Lịch sử cần mạng để tải», hay «Không tải được lịch sử» kèm «Thử lại» (bấm thì tải lại) — phần còn lại của hồ
  sơ vẫn đọc và bấm được; lần chào có trước hàng này hiện thêm «Việc trước ngày … chưa được ghi» .
- AC-10: Given sổ việc của sàn, When đọc qua `GET /api/v1/listings/{id}/events` (việc của căn chứa lần chào ấy) hay qua trang khách, Then cửa đọc đòi ô
  `viewListings` theo ô viewListings và trả 404 như nhau cho lần chào của sàn khác lẫn lần chào không có; trang chia sẻ cho khách
  không mang việc nào (SP-4); dữ liệu việc trả về chỉ có mã vai, không tên, không số điện thoại. (cross-layer)

## Vai × Màn

Theo ô `viewListings` (xem) và `updateListing` (nút xác nhận).

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — xem Lịch sử; nút «Đã xác nhận với chủ nhà» | được — xem Lịch sử; nút xác nhận (có ô `updateListing`) | được — như Đầu chủ | được — xem Lịch sử, không nút xác nhận |

## Đường đo

- Ngưỡng của ô cơ hội là chính câu «bật khi» của hàng. Đường đo: mỗi vế có một AC ở trên — năm việc ghi kèm sàn, vai, lúc
  (AC-2…AC-6), cách ly (AC-1), mới trước và «cũ → mới» (AC-7), ba việc trên điện thoại (AC-8), bốn trạng thái (AC-9), khái
  niệm trong mô hình và migration (AC-1, bài ontology của `make check`). Số sau khi bật: đếm việc theo loại mỗi sàn bằng một
  câu đọc trên `listing_events` — không thêm bảng đếm.

## Coverage

Quét theo preset entity-feature trong lúc thiết kế. Trục: đường ghi (Nhập Excel tạo · hoàn tác lần nhập · PATCH giá · phí ·
trạng thái · thông tin · trường riêng · năm giá trị 3h · lấy lại theo Danh bạ · xác nhận) × kết cục (lưu · từ chối 403 ·
409 · 400 · rơi giữa giao dịch · không đổi gì) × vai (bốn vai) × sàn (cùng · khác) × khổ (360 · 768 · 1024 · 1440) × trạng
thái vùng (đang tải · cần mạng · lỗi · đã tải · có trước sổ). Thước CE: ma trận đường ghi × kết cục là một bảng ca viết
trước trong bài cửa ghi (E3–E5), hằng số ca ghim.

- [GIẢ ĐỊNH] Tối đa 500 việc mỗi lần chào trong một lần đọc; chưa đo trên dữ liệu thật (dán nhiều ô là một việc mỗi ô).
- [GIẢ ĐỊNH] Vai hiện trên dòng là vai đầu tiên của người làm theo thứ tự Đầu chủ, Trưởng nhóm, Đầu khách, Quản trị sàn.

## Out of scope

- Không chuyển Bảng hàng sang gấp từ sự kiện (khuôn Quỹ hàng ADR-0008): `listings` vẫn là nguồn giá trị.
- Không ghi: mở, xem hồ sơ, chép liên kết, «Hỏi đầu chủ», «Báo sai thông tin», góc nhìn đã lưu, lần sửa bị từ chối, lần sửa
  không đổi giá trị, ảnh (hàng 15), liên hệ chủ nhà (hàng 18, 18b), người đứng tin.
- Không giữ chữ tự do cũ → mới trong sổ ; hàng 18b không phải xoá gì trong sổ.
- Không lọc, tìm hay xuất lịch sử; không lịch sử ở cột Bảng hàng.
- Tạo căn tay: hàng 12 gọi cùng đường ghi việc.
- «Gắn sang căn khác» (sửa sau Cổng Phạm vi, 29/11, G-2911-67): phần máy chủ đã có từ hàng 3h (`PATCH` với
  `field "unit"`), nút ở hàng 12. Chủ kho duyệt Gate 1.5 mục (d) «nhận ở hàng này»: hàng này ghi việc «Đổi thông tin» mã
  căn cũ → mới (AC-5); hàng 12 chỉ thêm nút.

## Câu hỏi cho chủ kho

Cần anh quyết:

- Hỏi-1 · Dáng vùng Lịch sử — ba lối trong ảnh, khuyên lối A (`c-timeline-4`).
- Hỏi-2 · Nút «Đã xác nhận với chủ nhà» (AC-6) — khuyên thêm.

Máy đã quyết — anh lật được (G-2911-22):

- Ai mở được hồ sơ căn thì thấy lịch sử: theo bảng Vai × Màn (ô `viewListings`).
- Không dựng lại việc cũ; dòng «Việc trước ngày … chưa được ghi».
- Theo căn, dòng mang «Lần chào n»: đúng chữ việc giao «lịch sử của căn».
- Chữ gõ tự do không vào sổ (hàng 18b). Sổ không sửa được, nên nếu sau này anh muốn giữ chữ cũ → mới thì chỉ áp cho việc
  ghi từ lúc đổi.
- Đổi điều kiện phí hiện là «Đổi giá»: khớp ranh giới với hàng 19b — chỉ hàng này ghi việc đổi giá.

## Notes

- Đường nền chưa đo vì máy bận (G-2911-15); đo trước lượt chấm.
- Bản mẫu ba lối là ảnh tĩnh, chưa bấm được trong sản phẩm, vì vùng hồ sơ căn đang do hàng 3h giữ; bản bấm được có ở
  Cổng Bằng chứng.
- Bài DB: `DB_LANE=c DB_PORT=5572`.
- Cơ sở dữ liệu hàng này chạm (để G đối chiếu với hàng 19b, G-2911-18): migration `022_lich_su_tin_rao.sql` thêm bảng
  `listing_events` (khoá ngoài `listing_id → listings(id) on delete cascade`), hai policy đọc/thêm, trigger
  `listing_events_append_only` TRÊN `listing_events` (từ chối update; delete chỉ khi đến từ xoá dây chuyền). KHÔNG thêm cột,
  trigger hay policy nào trên `listings`. Việc ghi do mã ứng dụng trong cùng giao dịch, không do trigger trên `listings`, nên
  không đụng trigger `price_set_at` của 19b.
- Không nói «tính theo mức Thuế phí nào» trên dòng Đổi giá ở hàng này; khi cần, đọc `feeVersionAt` của hàng 19b, không chép số.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-08:
  - SP-1: tệp phá thử `db/tests/pha-thu/lich-su-khong-ep-rls.sql` cố ý tắt cách ly ép buộc của sổ lịch sử trên bản thử, để bộ kiểm cách ly chứng nó báo đỏ; tệp chỉ được bộ kiểm cách ly gọi.
  - Ngoài-2: sổ kiến trúc chưa ghi rằng module listings giữ khái niệm lịch sử của căn.
  - Ngoài-5: bài kiểm tên loại việc không thấy được một bảng tên việc thứ hai nếu ai đó dựng thêm.
  - Ngoài-6: dòng «Đổi thông tin» chỉ được kiểm phần đầu câu, chưa kiểm từng tên trường.
  - Ngoài-7: phía hiển thị lịch sử chỉ được kiểm bằng dữ liệu viết tay, chưa nối từ chính phần ghi việc.
  - Ngoài-8: căn có hơn 500 việc chưa được kiểm rằng việc bị bỏ khỏi màn là việc cũ nhất.
  - Ngoài-9: ngày trong câu «Việc trước ngày … chưa được ghi» chỉ được kiểm đúng dạng, chưa kiểm đúng là ngày việc đầu tiên của sàn.
