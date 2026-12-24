# Review findings: bang-hang-du-cot (round 1)

## Trong hợp đồng

- **Sàn không đặt được chữ riêng cho ba cột mới, trái AC-1** — `src/modules/company-config/layer-types.ts:12` · medium · AC: AC-1
  AC-1 ghi «Tên cột lấy từ bảng nhãn, theo chữ riêng của sàn như cột Diện tích». src/app/(app)/inventory/attribute-headers.ts đọc overrides của PropertySubType, UnitFloorLocation, DirectionFaces. Nhưng LABELABLE_CONCEPTS (danh sách đóng, chú thích là «the headers of the inventory's standard columns») không có ba khái niệm này. store.ts:172 kiểm khái niệm theo đúng danh sách ấy, và trang cài đặt lớp riêng (settings/company-layer/page.tsx:48) chỉ bày các khái niệm trong danh sách. Hệ quả: không sàn nào lưu được chữ riêng cho Loại hình, Tầng, Hướng, nên nhánh overrides của attributeHeaders không bao giờ có giá trị thật, còn cột Diện tích thì có. Ca ten-cot-theo-san và khoa-tang-chu-cua-san vẫn xanh vì truyền thẳng attributeHeaders({ UnitFloorLocation: ... }), không đi qua cửa ghi nhãn. Hướng sửa: thêm ba khái niệm vào LABELABLE_CONCEPTS và đo qua cửa ghi thật, hoặc xin chủ kho đổi câu AC-1.
- **Áp khối dán làm ô thông tin căn đang lưu dở quay về giá trị cũ, dù máy chủ đã lưu giá trị mới** — `src/modules/listings/ui/use-listing-cell-edit.tsx:712` · medium · AC: AC-5
  Lỗi do diff này đưa vào. `applyPaste` nay vẽ lại cả năm ô thông tin căn của dòng bằng `attributesOf(rowId, changes)`. Hàm này chỉ dựa vào `currentOf` (bản đã lưu gần nhất) cộng các thay đổi của khối dán, và bỏ qua `comingOf`, nơi giữ các lần sửa trên ô chưa được trả lời. Trước diff, mỗi ô dán chỉ patch đúng `[field]` của nó.  Kịch bản: sửa Hướng của căn N từ «Đông» sang «Bắc» khi mạng chậm. Trong lúc lần lưu ấy còn trên đường, dán «3» vào Phòng ngủ cùng dòng rồi bấm Áp. Ô Hướng nhảy về «Đông». Sau đó cả hai lần ghi đều thành công, nhưng không nhánh nào patch lại ô Hướng, vì outcome "saved" không vẽ lại ô.  Đã chạy lại bằng một bài jsdom tạm trên lưới thật, với cửa ghi có kiểm phiên bản: màn hiện «Đông», cửa ghi giữ «Bắc», không có báo lỗi nào. Màn hiện sai cho tới khi tải lại. Hướng sửa: `attributesOf` phải cộng cả các thay đổi trong `comingOf.current.get(rowId)`, như `cellsNow` của `saveAttribute` đang làm.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Trường riêng của sàn vẫn được đặt trùng tên ba cột chuẩn mới**
  Người dùng thấy gì: Quản trị sàn vẫn tạo được trường riêng tên «Tầng», «Hướng» hay «Loại hình», khiến Bảng hàng có hai cột cùng tiêu đề và người dùng khó biết đang lọc hay dán vào cột nào.
  Căn cứ: Chỉ xảy ra khi quản trị sàn tự đặt trùng tên, không mất hay lộ dữ liệu, đổi tên trường là hết; việc soát tên trùng cho mọi cột chuẩn có thể làm sau.
  file: `src/modules/company-config/company-layer-http.ts`
  severity: medium
  Đề xuất: known-limits

- **E7 đo hộp xem trước khi dán nhưng paths không có phần lưới dùng chung**
  Người dùng thấy gì: Nếu sau này sửa hộp xem trước khi dán, phép kiểm việc dán ba cột có thể không được chạy lại và lỗi dán có thể lọt tới người dùng.
  Căn cứ: Người dùng chưa gặp lỗi nào hôm nay; đây là lỗ hổng của việc kiểm thử và bổ sung sau rất rẻ.
  file: `_acceptance/bang-hang-du-cot/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Loại hình lưu lỗi kéo Tầng đang chờ lỗi theo: cột xác nhận gần nhất vẫn hiện «vừa xong» dù không gì được lưu**
  Người dùng thấy gì: Khi hai lần sửa liền nhau đều lưu lỗi, căn vẫn hiện là vừa được xác nhận dù không có gì được lưu, cho tới khi tải lại trang.
  Căn cứ: Cần hai lần sửa liên tiếp đúng lúc lưu lỗi, dữ liệu đã lưu không sai và tải lại là hết, nhưng người xem có thể tin nhầm căn vừa được xác nhận.
  file: `src/modules/listings/ui/use-listing-cell-edit.tsx`
  severity: medium
  Đề xuất: known-limits

- **Sửa giá hai lần liền, lần đầu lỗi và lần sau lưu được: ô hiện giá cũ, máy chủ giữ giá mới**
  Người dùng thấy gì: Sửa giá hai lần liền khi mạng trục trặc thì màn có thể hiện giá cũ trong khi hệ thống đã lưu giá mới, và Hoàn tác có thể đưa về một giá chưa từng được lưu.
  Căn cứ: Hậu quả nặng vì liên quan giá và người dùng không được báo màn đang sai, dù chỉ xảy ra khi lần lưu đầu lỗi; đáng làm thành một việc riêng cho mọi ô sửa nhanh.
  file: `src/modules/listings/ui/use-listing-cell-edit.tsx`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 3 (assert 'chuỗi có mặt' thay cho quan hệ bằng nhau): hồ sơ căn đọc Hướng bằng toContainText("Đông") trong khi giá trị cũ là «Đông Nam»**
  Người dùng thấy gì: Phép kiểm tự động không phát hiện được nếu hồ sơ căn vẫn hiện Hướng cũ sau khi sửa, nên lỗi ấy có thể lọt tới người dùng mà không ai biết.
  Căn cứ: Chưa thấy người dùng gặp lỗi nào; đây là lỗ hổng kiểm thử, siết lại sau rất rẻ.
  file: `tests/e2e-db/bang-hang-du-cot.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): 'doi-chu-giu-loc' hứa mọi chỗ hiện chữ mới nhưng chỉ đo ô và dải lọc**
  Người dùng thấy gì: Sau khi đổi tên một loại hình, danh sách lọc, nhóm và bản chép chưa được kiểm tự động, nên nếu chúng còn hiện tên cũ thì không ai phát hiện trước.
  Căn cứ: Chưa có bằng chứng người dùng thấy sai, sàn cũng chưa có màn đổi tên loại hình; bổ sung phép kiểm sau rất rẻ.
  file: `tests/bang-hang-du-cot.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): góc nhìn của 'doi-chu-giu-loc' được gõ sẵn mã chuẩn rồi assert là «mang mã»**
  Người dùng thấy gì: Một phép kiểm nhỏ không tự chứng minh được góc nhìn lưu đúng, nhưng việc này đã được một phép kiểm khác đo trên đường thật.
  Căn cứ: Người dùng không chịu hậu quả nào vì đã có phép kiểm khác phủ, sửa thêm không đem lại gì đáng kể.
  file: `tests/bang-hang-du-cot.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion âm một mình, không ghim thông điệp): bản phá của 'sap-tang' và 'loc-dung-gia-tri' không chứng minh phép đo đỏ được**
  Người dùng thấy gì: Phép kiểm lọc Hướng và sắp Tầng chưa chứng minh được là sẽ báo đỏ khi hỏng, nên một lỗi về sau ở hai việc này có thể lọt qua.
  Căn cứ: Người dùng chưa gặp lỗi nào hôm nay; đây là lỗ hổng kiểm thử và siết sau rất rẻ.
  file: `tests/bang-hang-du-cot.test.tsx`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
