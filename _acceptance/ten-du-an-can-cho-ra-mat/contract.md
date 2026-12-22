---
schema_version: 1
feature: Căn mà danh mục chưa có nhưng đã được gán dự án thì hiện tên dự án ấy ở Bảng hàng, hồ sơ, cây Dự án, bộ lọc và bản chép cho khách
slug: ten-du-an-can-cho-ra-mat
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api]
screens: []
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-20
design_doc: _acceptance/ten-du-an-can-cho-ra-mat/design.md
---

# Acceptance Contract: ten-du-an-can-cho-ra-mat

## Context

Hàng DT-5a của `docs/plan/lo-trinh.json`, việc nhỏ phải xong trước ngày ra mắt 21/12. Chủ kho chọn ra mắt không chờ DT-5
(`du-an-cho-khop`), dựa trên lời trên thẻ của DT-5 rằng gán dự án ở Cài đặt là đủ dùng. Đọc mã ngày 19/12 thì chưa đủ, vì hai lẽ:

1. Căn mà danh mục chưa có, dù đã gán dự án ở Cài đặt, vẫn hiện «Dự án —» ở Bảng hàng: `src/modules/listings/inventory-read.ts` chỉ
   lấy tên dự án từ căn danh mục đã khớp.
2. Danh mục của bản chính thức có 0 dự án, nên hộp «Gán dự án» chưa có gì để chọn.

«Căn chờ khớp» là căn sàn đã thêm mà danh mục chưa có. Hàng này làm phần dự án của danh mục trong AC-4 của DT-5, bằng đúng lời đã
duyệt ở đó, gồm cả căn không có tên toà trên cây; dự án sàn tự tạo vẫn của DT-5.

Source input: lời giao G-1912-96 và G-1912-99 của giám sát đợt · AC-4 của `_acceptance/du-an-cho-khop/contract.md` (nhánh
`feat/dt5-du-an-cho-khop`, duyệt 19/12) · AC-2 của `can-cho-khop-muon-du-an`.

## Criteria

- AC-1 (cross-layer): Given căn chờ khớp mang dự án của danh mục, When mở Bảng hàng, cây Dự án, bộ lọc Dự án, hồ sơ căn và «Căn chờ
  khớp» ở Cài đặt, Then mọi chỗ ấy hiện cùng một tên dự án; chọn dự án ấy trên cây, hay lọc
  theo trọn tên ấy, ra đúng và đủ các căn của nó, kể cả căn không có tên toà. Cả bốn vai đều thấy tên ấy.
- AC-2: Given cùng căn ấy được phép gửi khách, When chép cho khách, Then bản chép có tên dự án ấy, đúng chỗ và đúng chữ như bản chép
  của một căn danh mục cùng dự án; căn chưa gán dự án thì bản chép không có dòng chữ dự án nào.
- AC-3: Given căn chờ khớp chưa gán dự án, căn chờ đã khớp, và căn của danh mục, When mở Bảng hàng, Then như hôm nay: căn chưa gán
  hiện «Dự án —»; căn đã khớp lấy dự án của căn danh mục, kể cả khi lúc chờ nó mang một dự án khác; mã căn, toà, phân khu và các
  thuộc tính của cả ba không đổi; cây giữ nguyên các phân khu đang có, dù một căn chờ mới hơn mang cùng dự án và cùng tên toà; các
  bài đo cũ của phần đọc này không sửa dòng nào. Căn vừa được gán thì rời đầu bảng về chỗ của dự án ấy, theo thứ tự dự án của hôm nay.
- AC-4: Given hai sàn có căn chờ cùng mã, When chỉ một sàn gán dự án, Then sàn kia vẫn hiện «Dự án —» và không đọc được căn của sàn
  này; 5.000 căn chờ của một sàn, căn nào cũng đã gán dự án, vẫn đọc dưới 1,5 giây như trần của Bảng hàng hôm nay.
- AC-5 (cross-layer): Given một tệp chỉ có tên dự án trong `db/danh-muc/`, When nạp danh mục bằng đúng đường của lần phát hành, Then
  dự án có trong hộp «Gán dự án» của mọi sàn mà không thêm căn nào; nạp lại thì không đổi gì, kể cả khi tên trong tệp đã sửa.
- AC-6: Given danh sách tên dự án chủ kho gửi, When chạy phép đọc thử trên `db/danh-muc/`, Then có ít nhất một dự án và tên khớp từng
  chữ với danh sách ấy; mỗi tệp tên (tệp có `rows` trống) chỉ có `project.slug`, `project.name` và `rows: []`; tên không trống, không
  thừa khoảng trắng; không hai tệp nào trùng mã hay trùng tên (không kể hoa thường, dấu); không tệp nào là tệp mẫu; mã dự án là tên
  viết không dấu nối bằng gạch, trừ dự án trùng tên với bộ mẫu thì dùng mã của bộ mẫu. Tệp sai thì bị gọi đúng tên tệp và chỗ sai.
  Thêm tệp sau này không phải sửa tiêu chí.

- AC-7: Given căn chờ có dự án mà không có tên toà, When mở cây Dự án, Then căn ấy được đếm và mở được ở mục của dự án; dự án mà mọi
  căn đều không có tên toà vẫn có mục trên cây, bấm vào ra đúng và đủ các căn của nó; căn có tên toà đứng trên cây như hôm nay, không
  có mục toà nào trống tên.

## Vai × Màn

Không màn nào được vẽ lại: hàng chỉ đổi dữ liệu Bảng hàng và cây Dự án đọc, nên viết thành câu thay cho bảng. Bảng hàng: cả bốn vai
(Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn) mở được như hôm nay và đều thấy tên dự án (AC-1). «Căn chờ khớp» ở Cài đặt: Đầu chủ,
Trưởng nhóm và Quản trị sàn gán dự án như hôm nay (AC-5); Đầu khách chỉ xem danh sách. Không quyền nào đổi.

## Coverage

Không quét hình thái (dòng `descope` trong sổ). Kê tay:

| Trục | Giá trị | AC |
| --- | --- | --- |
| Căn biết dự án tới đâu | chờ, chưa gán · chờ, đã gán · đã khớp · căn danh mục | AC-3 · AC-1 · AC-3 · AC-3 |
| Căn chờ có tên toà hay không | có · không · cả dự án đều không | AC-1 · AC-1, AC-7 · AC-7 |
| Chỗ đọc tên | Bảng hàng · cây · lọc · hồ sơ · Cài đặt · bản chép | AC-1 · AC-2 |
| Người đọc | bốn vai · sàn khác | AC-1 · AC-4 |
| Tệp tên | đúng · thừa khoá · trùng · tệp mẫu · sai mã · nạp lại · chưa có tệp nào (đỏ) | AC-5, AC-6 |

## Out of scope

- OOS-1 — Ô chọn dự án khi thêm hay sửa căn, và dự án sàn tự tạo: DT-5.
- OOS-2 — Sửa hay gỡ tên và mã của dự án đã nạp vào danh mục: nạp lại không đổi được, nên cả hai phải đúng ngay từ tệp đầu tiên.
- OOS-3 — Căn chờ chưa gán dự án vẫn chưa có chỗ trên cây Dự án. Sàn nạp tệp xong mà chưa gán dự án nào thì cây còn trống.
- OOS-4 — Nhận tên dự án từ tệp hàng lúc nạp: NT-D.
- OOS-5 — Căn nào đã ở dự án nào: người của sàn gán ở Cài đặt, máy không đoán.

## Notes

- Nhánh theo câu trả lời Hỏi-1: chủ kho chọn «mã trước, tên sau» thì AC-6 bỏ vế «có ít nhất một dự án», E7 nhận 0, và thêm một OOS: hộp
  «Gán dự án» của bản chính thức còn trống tới khi có tên.
- Danh sách tên chủ kho gửi chép nguyên văn vào `ten-du-an.txt` của hồ sơ này; E7 so tệp với nó.
- Gõ một phần tên vào ô lọc vẫn ra mọi dự án có chữ ấy, như hôm nay; AC-1 nói về trọn tên và về chọn trên cây.
- Trang mở cho khách chưa có trong bản này; thứ duy nhất gửi ra ngoài là bản chép, nên AC-2 chỉ nói bản chép. AC-4 của DT-5 nói thêm
  «trang gửi khách»: khi trang ấy có, nó đọc cùng một trường với bản chép.
- Hạng T3 vì hàng thêm tệp vào `db/**`. Riêng phần mã thì T2, nhưng tách làm hai hồ sơ là thêm một lượt ký của chủ kho, mà phần mã
  không có tên dự án thì không dùng được ở bản chính thức.
- Cây Dự án chỉ đổi phép dựng cây trong `src/modules/listings/ui/geo-tree.ts`, không đổi hình của cây; nên không kê `screens` và không có
  bản chứng minh màn. Ảnh cũ và mới ở `evidence/` là phần người duyệt soi.
- Luật sản phẩm: SP-1 — đọc danh mục dùng chung bằng mã dự án, căn vẫn đi qua một cửa của sàn (AC-4). SP-4 — tên dự án nay tới bản
  chép, qua luật lọc đang có (AC-2); đó là tên của danh mục, không phải chữ sàn tự gõ. SP-3 không chạm.
- Thêm sau khi duyệt (giám sát đợt cho phép ngày 20/12, chủ kho xem ở Cổng Bằng chứng): `db/migrations/062` viết lại đúng một luật đọc
  của căn chờ khớp để hỏi quyền một lần cho cả câu. Ai đọc được gì không đổi (E10); không đổi bảng, cột hay dữ liệu. Trước khi
  sửa, 5.000 căn chờ đọc mất 1.878 ms trên máy GitHub, quá trần 1,5 giây của AC-4; chậm có từ trước hàng này. Bộ cách ly ghim nguyên
  văn từng luật nên dòng ghim của đúng luật ấy đổi theo (`db/tests/cach-ly.sql`).
- `ontology/` không đổi: `PendingUnit` đã khai liên kết tới dự án từ NT-G.
- Thêm sau khi duyệt (chủ kho xem ở Cổng Bằng chứng): cột Dự án của Bảng hàng có độ dài đọc 18 chữ, hơn cột chữ khác 2 chữ, để ba tên
  hiện trọn. Cột «Về tay» vẫn nằm trong khung ở 1440 như AC-7 của `bang-hang-ma-can-tron` hứa (E11, E12). Bản ký lúc 12:26 ngày 20/12
  dùng 20 chữ và đẩy «Về tay» ra ngoài khung trên GitHub, nên không gộp. Với bộ cột ít hơn mặc
  định, lưới có tên dự án dài hơn 16 chữ chuyển sang dòng dày sớm hơn tối đa 2 chữ bề rộng.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-20:
  - Ngoài-1: cột Dự án trên Bảng hàng rộng hơn luật chung của các lưới và sổ thiết kế chưa ghi ngoại lệ này; ở «Căn chờ khớp» trong
    Cài đặt, tên dự án vẫn bị cắt, và trên điện thoại ba dự án trông giống nhau cho tới khi vuốt ngang bảng.
  - Ngoài-2: sổ lỗi lọt của thiết kế thiếu dấu đóng ở dòng ngày 20/12, nên không máy nào canh lỗi ấy qua sổ.
  - Ngoài-3: phép kiểm khuôn lưới (E9) xanh dù lượt này không có tệp lưới nào được xét; một lệch khuôn sau này có thể lọt qua.
