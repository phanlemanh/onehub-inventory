---
type: decision
title: Dự án danh mục chưa có là một mục riêng của sàn, căn chờ khớp trỏ tới mục ấy
links:
  [
    wiki/decisions/0068-listings-depends-on-company-config.md,
    wiki/entities/pending-subdivision.md,
    wiki/entities/pending-unit.md,
    db/migrations/061_du_an_cho_khop.sql,
    ontology/entities/PendingSubdivision.yaml,
  ]
sources:
  [
    "_acceptance/du-an-cho-khop/contract.md",
    "docs/superpowers/specs/2026-12-19-du-an-cho-khop-design.md",
    "user, 2026-12-19 (Cổng Phạm vi của hàng DT-5 «duyệt»), 2026-12-20 (Cổng kế hoạch «Duyệt kế hoạch»)",
  ]
---

# 0091 Dự án danh mục chưa có là một mục riêng của sàn, căn chờ khớp trỏ tới mục ấy

## Status

Accepted, 2026-12-20. Chủ kho duyệt Cổng Phạm vi của hàng DT-5 (`du-an-cho-khop`) ngày 19/12 và kế hoạch thi công ngày
20/12.

## Context

Căn chờ khớp hôm nay chỉ mang được dự án đã có trong danh mục dùng chung. Danh mục ngày ra mắt chưa đủ dự án, nên nhiều
căn không nói được nó thuộc dự án nào. Chủ kho muốn ô Dự án làm việc như ô chọn liên hệ: chọn trong danh sách có sẵn
trước, chưa có thì sàn tự tạo, và chừa lối cho danh mục dự án của VNRE về sau.

## Decision

- Dự án sàn tự tạo là một dòng của bảng riêng, có `company_id` và luật theo dòng ép buộc. Căn chờ khớp trỏ tới dòng ấy bằng
  khoá ngoại ghép cả sàn, nên cơ sở dữ liệu tự chặn liên kết chéo sàn.
- Một căn mang tối đa một dự án: của danh mục, hoặc sàn tự tạo. Ràng buộc nằm trong cơ sở dữ liệu.
- Một sàn có một mục cho mỗi tên đã bỏ dấu, gộp khoảng trắng và viết thường. Chỉ mục duy nhất giữ điều ấy khi hai người
  tạo cùng lúc. Tên trùng một dự án của danh mục thì dùng dự án của danh mục, không tạo mục mới.
- Không phép khớp nào đụng tới căn đang mang dự án sàn tự tạo. Mã căn có thể trùng ở nhiều dự án, nên khớp theo mã khi
  chưa biết dự án là khớp nhầm, và căn đã khớp thì không trỏ lại được.
- Nối VNRE bằng cách nạp dự án của họ vào danh mục dùng chung, không gọi VNRE mỗi lần người dùng gõ. Ô Dự án đọc danh mục
  như cũ nên không phải đổi. Việc ấy là hàng DT-11.

## Consequences

- Nối một mục của sàn với dự án của danh mục thì mọi căn của mục ấy chuyển theo một lần. Cột nối có sẵn và còn trống: vai
  API không có quyền sửa bảng, nên DT-11 phải thêm quyền ấy bằng migration của nó.
- Mục không còn căn nào mang thì không hiện ở gợi ý nữa, nhưng dòng vẫn còn; gõ lại đúng tên thì dùng lại mục cũ.
- Đường đọc Bảng hàng có thêm một nguồn tên dự án; thứ tự nguồn nằm ở một chỗ.
- Quay về bản phát hành trước hàng này thì sàn đã có căn mang dự án tự tạo sẽ khớp hỏng: bản cũ ghi đè khoá danh mục lên
  căn ấy và ràng buộc «một dự án» từ chối cả lượt. Dữ liệu không sai, chỉ không khớp và không gán được cho tới khi lên lại
  bản mới. Sàn chưa tạo dự án nào thì không bị gì.
- Nạp tệp vẫn tìm mã ở danh mục trước. Mã của một căn thuộc dự án sàn tự tạo mà danh mục cũng có, ở một dự án khác, thì nạp
  lại tệp sẽ chỉ vào căn danh mục. Hàng này giữ nguyên đường nạp (AC-9); đọc dự án từ tệp là việc của NT-D.
- Vai API chỉ thêm được ba cột của bảng mới: sàn, tên, khoá tên (migration `063_du_an_cho_hoi_quyen_mot_lan.sql`, cũng cho
  hai luật quyền của bảng hỏi một lần mỗi câu như 062). Cột nối sang danh mục chờ quyền riêng của DT-11.
- Để lại cho DT-11, khi danh mục nhận dự án từ VNRE: mỗi lần gõ, phép tìm dự án đọc mọi tên dự án của danh mục và của sàn
  rồi lọc trong ứng dụng (`src/modules/company-config/projects.ts`). Vài trăm tên thì nhẹ, nhiều nghìn tên thì phải
  lọc ở cơ sở dữ liệu. Module `listings` còn đọc thẳng tên dự án ở bảng của hai module khác
  (`src/modules/listings/add-listing.ts`, `unit-search.ts`); DT-11 đổi sang cửa của module giữ bảng.
- Cửa nào ghi dự án cho căn cũng hỏi `assignPendingUnitProject`: hộp gán, hồ sơ căn, và thêm căn khi căn mang dự án.
- Bảng quyền (`ontology/actions.yaml`) chỉ khai cửa gán là cửa của quyền này. Thêm căn và sửa hồ sơ đòi **cả** quyền của
  chính chúng **và** quyền gán, còn bảng đọc mỗi cửa là «có một trong các quyền khai nó là qua»; khai hai cửa ấy ở đây thì
  bảng nói Quản trị sàn thêm và sửa được căn. Mô tả của quyền và một dòng chú thích nói điều ấy; hai bài của
  `tests/db/du-an-cho-khop.db.test.ts` đo hai cửa ấy hỏi cả hai quyền.

## Alternatives

- Giữ tên dự án là một ô chữ trên từng căn, như trang tính: mỗi cách viết thành một dự án, và không có gì để nối với danh
  mục về sau. Bỏ.
- Ghi dự án sàn tạo vào danh mục dùng chung: sàn khác sẽ thấy chữ của sàn này (SP-1). Bỏ.
- Gọi VNRE mỗi lần gõ: họ chưa có cửa tìm dự án, có hạn mức lượt gọi theo ngày, và ô sẽ hỏng khi họ hỏng. Bỏ.
