---
schema_version: 1
feature: Đầu chủ bấm «Thêm căn» — nút chính duy nhất ở đầu Bảng hàng — để tạo một căn trong ngăn hồ sơ ở dạng bản nháp, và sửa một căn bằng một «Sửa» cho cả hồ sơ ngay trong ngăn; mọi ô nhập trong ngăn và trong hộp xếp theo một bộ luật trường, nên tạo mới, sửa và đọc cùng một khuôn; «Nạp tệp» rời đầu Bảng hàng và dải biểu tượng, thành một phần của Tuỳ chỉnh của sàn ngay trên «Mẫu nhập»
slug: khuon-tao-moi-va-luat-truong
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inventory, company-layer, nhap-tep]
status: machine-cleared
approved_by: Manh Phan
approved_at: 2026-12-04T11:07:14Z
design_doc: _acceptance/khuon-tao-moi-va-luat-truong/design.md
---

# Acceptance Contract: khuon-tao-moi-va-luat-truong

## Context

Hàng lộ trình VP10-4. Chủ kho chốt ngày 29/11 tạo căn mới trong ngăn hồ sơ ở dạng bản nháp và mười luật trường; ngày 04/12
chọn một «Sửa» cho cả hồ sơ ngay trong ngăn (lật Hỏi-10 của hàng 3h), «Thêm căn» là nút chính duy nhất ở đầu Bảng hàng và
«Nạp tệp» về Tuỳ chỉnh của sàn. Hàng này dựng khuôn: trạng thái bản nháp và trạng thái sửa của hồ sơ căn, luật trường, chỗ
của hai nút. Nội dung bản nháp và cửa thêm căn là của hàng 12, đứng ngay sau. Người dùng: Đầu chủ và Trưởng nhóm, máy tính
và điện thoại.

Source input: hàng VP10-4 của `docs/plan/lo-trinh.json` (sau PR #178), ba trang phân tích 04/12, bản rà khuôn và luật trường
29/11, `design/patterns/ho-so-can.md`.

## Criteria

- AC-1: Given Bảng hàng ở 360, 414, 1024, 1440, sáng và tối, xem bằng Đầu chủ, Trưởng nhóm, Quản trị sàn, Đầu khách, ở trang
  thử `/proto/ho-so-can` (khe lưu của bản nháp có phần đứng thay), When đọc đầu màn, Then Đầu chủ và Trưởng nhóm thấy đúng
  một nút chính «Thêm căn» ở góc phải đầu màn, cùng chữ ở bốn khổ, và ở 360 đầu màn cao một hàng; Quản trị sàn, Đầu khách
  không thấy nút; đầu màn không còn «Nạp tệp». Trên bản thật khi khe lưu chưa ai điền (Hỏi-2, theo khuyên): đầu màn giữ
  đúng một nút «Nạp tệp» như nay, với vai nạp được; khi khe lưu có người điền, cùng một điều kiện thay nó bằng «Thêm
  căn» — không lúc nào đầu màn có cả hai, cũng không lúc nào trống với Đầu chủ và Trưởng nhóm.
- AC-2: Given dải biểu tượng, trình đơn điện thoại và cột thứ hai của Tuỳ chỉnh của sàn, xem bằng bốn vai, When đọc các mục,
  Then không còn mục «Nạp tệp» ở dải biểu tượng hay trình đơn điện thoại; cột thứ hai của Tuỳ chỉnh của sàn có «Nạp tệp»
  ngay trên «Mẫu nhập» với Đầu chủ và Trưởng nhóm, không có với Quản trị sàn và Đầu khách; mục trỏ `/nhap-tep`; mở
  `/nhap-tep` thì Tuỳ chỉnh của sàn và «Nạp tệp» cùng sáng, vai không nạp được vẫn bị từ chối như nay; Bảng hàng trống vẫn
  mời nạp tệp.
- AC-3: Given «Thêm căn» được bấm ở trang thử, When ngăn mở ở 360, 414, 1024, 1440, Then đầu ngăn ghi «Căn mới» kèm nhãn
  «Bản nháp» và chỉ có nút Đóng; tóm tắt đúng dáng hồ sơ đọc (trạng thái trái, giá phải); phần Căn, Lần chào đang mở, Các
  lần chào hiện dòng có ô từ bốn khe nháp `draft-unit`, `draft-offer`, `record-reuse`, `draft-save` (mỗi khe một tệp dưới
  `record-parts/`, hàng điền 12); các phần khác không để dấu; đáy đúng một nút chính; điện thoại phủ toàn màn, thanh dưới ẩn;
  tệp họ `ho-so-can.md` khai trạng thái bản nháp và bốn khe, và một phần nháp dựng thẳng trong tệp khung thì bước chấm khuôn
  đỏ. (cross-layer)
- AC-4: Given bản nháp đang mở, When bấm Đóng hay Esc, Then chưa gõ gì thì ngăn đóng ngay, tiêu điểm về «Thêm căn»; đã gõ
  thì hộp «Bỏ bản nháp này?» với «Bỏ bản nháp» và «Ở lại» — «Ở lại» giữ nguyên chữ đã gõ và tiêu điểm về ô vừa gõ, «Bỏ bản
  nháp» đóng ngăn.
- AC-5: Given hồ sơ một căn mở bằng vai được sửa, When bấm nút viền «Sửa» duy nhất ở đầu thân, Then giá chào, năm thuộc tính
  căn và bốn chi tiết lần chào thành ô ngay trong ngăn, nhãn giữ cột như dạng đọc; Toà, Dự án, Loại căn vẫn là chữ đọc; đáy
  ngăn là «Thôi» và «Lưu»; hồ sơ không còn nút «Sửa» ở đầu phần Căn hay Lần chào và không còn hộp sửa giữa màn nào; vai không
  được sửa không thấy «Sửa»; căn khoá (Đã bán, Ngừng hẳn) thấy một dòng lý do thay nút; «Còn thiếu: <dòng>» vào trạng thái sửa
  với tiêu điểm ở ô ấy.
- AC-6: Given trạng thái sửa với giá, một thuộc tính và một chi tiết đã đổi, When bấm «Lưu», Then một lần ghi duy nhất tới
  máy chủ mang cả ba phần, áp trong một giao dịch: hồ sơ, dòng của Bảng hàng và mức đủ thông tin hiện giá trị mới, và tải lại
  trang vẫn thấy chúng; «Hoàn tác» trong toast lùi cả ba phần bằng một lần ghi; một phần sai luật (giá không hiểu, thuộc tính
  ngoài luật) thì không phần nào được ghi, lỗi hiện dưới đúng ô, chữ đã gõ giữ nguyên; mất mạng thì một dòng lỗi ngay trên
  nút đáy, ngăn vẫn ở trạng thái sửa, chữ đã gõ giữ nguyên; người khác đã lưu căn ấy trước (phiên bản cũ) thì không phần
  nào được ghi và ngăn báo xung đột theo luật sẵn có của cửa lưu; lần ghi đi qua `withCompany`, căn của sàn khác không
  tìm thấy. (cross-layer)
- AC-7: Given trạng thái sửa, When rời bằng Đóng, Esc, Trước, Sau, mở căn khác hay «Thôi», Then còn ô đã đổi thì hộp «Bỏ thay
  đổi?» với «Bỏ thay đổi» và «Ở lại» — «Ở lại» giữ mọi chữ đã gõ; không đổi gì thì rời ngay, không hỏi.
- AC-8: Given `design/behaviors.md`, When đọc mục «Trường», Then có mười luật T1–T10 (nhãn theo khung, bề rộng, chiều cao,
  trường chỉ đọc, ô có gợi ý, thứ tự, không bắt buộc, lỗi, khổ 360, số theo vi-VN), mỗi luật trỏ một ca đo; và trên màn đã
  vẽ — bản nháp ở trang thử và trạng thái sửa ở bản thật — ở 360, 414, 1024, 1440, mỗi luật có ca đo đọc số trên màn, đỏ khi
  phá luật trên bản sao.
- AC-9: Given kho chưa có khối ô có gợi ý, When nhập khối chủ kho chọn ở Cổng Phạm vi (Hỏi-1), Then đúng một khối vào
  `src/components/reui/` bằng CLI, có dòng sổ nhập khối trong `design/intake/`, ô mã căn ở bản nháp của trang thử dùng nó, và
  khi mở gợi ý thì danh sách là lớp nổi bám ô, nhóm «Có phải căn này?» có tiêu đề nhóm (T5).
- AC-10: Given hồ sơ căn ở dạng đọc, When chạy lại các bài cũ của hồ sơ căn (khuôn, thứ tự phần, khe rỗng, nút, điện thoại) ở
  bốn khổ, Then mọi bài cũ còn xanh, trừ các bài về hai hộp «Sửa» theo phần đã được thay bằng bài của AC-5 và AC-6 có tên
  trong sổ quyết định.

## Coverage

Trục quét (morphological-scan, preset entity-feature, làm trong bước thiết kế):

| Trục | Giá trị | AC |
|---|---|---|
| Lối vào | nút đầu Bảng hàng · «Sửa» đầu thân · «Còn thiếu» · mục cột thứ hai · lời mời khi trống | AC-1, AC-5, AC-2 |
| Trạng thái ngăn | đọc · bản nháp · đang sửa · khoá · không quyền | AC-3, AC-5, AC-10 |
| Rời | Đóng · Esc · Trước/Sau · căn khác · «Thôi» × đã gõ / chưa gõ | AC-4, AC-7 |
| Lưu | thành công · một ô sai · mất mạng · xung đột phiên bản · sàn khác · hoàn tác | AC-6 |
| Vai | Đầu chủ · Trưởng nhóm · Quản trị sàn · Đầu khách | AC-1, AC-2, AC-5 |
| Khổ | 360 · 414 · 1024 · 1440, sáng và tối | AC-1, AC-3, AC-8 |
| Luật trường | T1–T10 | AC-8, AC-9 |

Trục «Lưu» còn hai giá trị: xung đột phiên bản và căn của sàn khác — cả hai thuộc AC-6, đo ở bài cơ sở dữ liệu của E6.
Later/Never → Out of scope.

## Out of scope

- Nội dung bốn khe nháp và cửa thêm căn trên máy chủ (hàng 12); thêm trên lưới (12b); «Thêm căn khác».
- Đổi trạng thái trong hồ sơ (hàng 3d); bấm ô, tô dòng và chuyển động ngăn (VP11-2); một chỗ cài đặt (IA-1).
- Bản điện thoại một cuộn, nút chính dính đáy của luồng nhiều bước «Nạp tệp» (vùng `src/modules/imports/ui/**` của 11a, 11b).
- Sửa trường riêng của sàn trong hồ sơ.

## Vai × Màn

Đầu chủ, Trưởng nhóm: thấy «Thêm căn», «Sửa», mục «Nạp tệp». Quản trị sàn: không «Thêm căn», không «Sửa» (bảng quyền
`updateListing` không có vai này), không mục «Nạp tệp». Đầu khách: «Sửa» theo bảng quyền, không «Thêm căn», không «Nạp tệp».
Bảng dưới chép đúng đoạn trên theo từng màn (chép lại sau Cổng Phạm vi cho bộ kiểm vai × màn đọc được, không đổi nghĩa).

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — «Thêm căn» (bản thật: «Nạp tệp» tới khi hàng 12 điền khe lưu), «Sửa» | được — «Sửa» theo bảng quyền, không «Thêm căn» | được — «Thêm căn» (bản thật: «Nạp tệp» tới khi hàng 12 điền khe lưu), «Sửa» | được — chỉ xem, không «Thêm căn», không «Sửa» |
| company-layer | được — có mục «Nạp tệp» trên «Mẫu nhập» | được — không có mục «Nạp tệp» | được — có mục «Nạp tệp» trên «Mẫu nhập» | được — không có mục «Nạp tệp» |
| nhap-tep | được — vào được | chặn — như nay | được — vào được | chặn — như nay |

## Đường đo

Ngưỡng của ô cơ hội là điều kiện xong của hàng; mỗi vế đo bằng AC-1…AC-10, không có số đo người dùng riêng.

## Notes

- Vùng tệp thêm so với hàng: `src/modules/listings/save-door.ts`, `src/modules/listings/listings-http.ts`,
  `src/components/templates/nav-items.ts`, `src/components/templates/app-shell/second-column.tsx`, `ontology/labels.yaml`.
- Ngoài-1 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): Sau khi báo xung đột, người dùng vẫn có thể bấm phím tắt Ctrl/Cmd+Enter để lưu lần nữa, và nút «Lưu» hiện lại. Lần lưu này ghi các ô họ đã sửa đè lên giá trị người khác vừa lưu. — `src/modules/listings/ui/listing-record-edit.tsx`
- Ngoài-2 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): Hiện không có phép kiểm nào báo đỏ nếu một lần lưu vô tình gửi cả những ô người dùng không đụng tới. Người dùng chưa gặp lỗi gì, nhưng nếu sau này cơ chế ấy hỏng thì có thể không ai biết ngay. — `tests/sua-ca-ho-so.test.tsx`
- Ngoài-3 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): Hai bộ tiện ích mở rộng cho phiên làm việc của AI sẽ tự lấy bản mới nhất, nên hành vi của AI có thể đổi mà kho không đổi gì. Người dùng cuối của sản phẩm không thấy gì. — `.claude/settings.json`
- Ngoài-4 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): Một bài kiểm tra tự động về nút Đóng trên thanh bên ở khổ máy tính bảng có thể vẫn xanh dù màn hình đó hỏng hẳn. Người dùng không gặp lỗi trực tiếp, chỉ là lưới an toàn ở chỗ này yếu hơn vẻ ngoài. — `tests/e2e/thanh-duoi.spec.ts`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-04:
  - Ngoài-1: Sau khi báo xung đột, phím tắt Ctrl/Cmd+Enter vẫn lưu được và làm «Lưu» hiện lại, nên có thể ghi đè giá trị người khác vừa lưu.
  - Ngoài-2: Chưa có phép kiểm nào đỏ nếu một lần lưu gửi cả những ô người dùng không đụng tới.
  - Ngoài-3: Hai bộ tiện ích của phiên AI không ghim phiên bản, nên hành vi phiên có thể đổi mà kho không đổi.
  - Ngoài-4: Bài kiểm nút Đóng ở khổ máy tính bảng chỉ kiểm thứ phải vắng, nên có thể xanh dù màn hỏng.
