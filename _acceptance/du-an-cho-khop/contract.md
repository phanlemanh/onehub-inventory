---
schema_version: 1
feature: Đầu chủ chọn dự án của căn, hoặc gõ tên dự án mà danh mục chưa có, và về sau khớp một lần là mọi căn của dự án ấy vào đúng chỗ
slug: du-an-cho-khop
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, ui]
screens: [inventory, company-layer]
status: draft
design_doc: docs/superpowers/specs/2026-12-19-du-an-cho-khop-design.md
approved_by:
approved_at:
---

# Acceptance Contract: du-an-cho-khop

## Context

Hàng DT-5 của `docs/plan/lo-trinh.json`, mốc «Ra mắt» 21/12; Cổng Đáng đã quyết «build» (`opportunity.md`). Issue #327 mục 2,
chủ kho nêu 15/12: không nhập được dự án, cũng không sửa được dự án. Căn mà danh mục chưa có thì luôn hiện «Dự án —», kể cả khi
Trưởng nhóm đã gán dự án cho nó ở Cài đặt. Đọc ngày 19/12: danh mục của bản chính thức có 0 dự án, của bản thử có 3.

«Căn chờ khớp» là căn sàn đã thêm mà danh mục chưa có. «Dự án chờ khớp» (`PendingSubdivision`, DT-4 đã khai) là dự án sàn đã
gõ mà danh mục chưa có. Dự án thuộc về căn, không thuộc về lần chào: đổi dự án của một căn là đổi cho mọi lần chào của căn ấy.

Source input: hàng DT-5 · issue #327 mục 2 · DA1–DA4 của `docs/plan/pham-vi-dung-thu-1512.md` · `opportunity.md`.

## Criteria

- AC-1 (cross-layer): Given danh mục có dự án và sàn có dự án chờ khớp, When Đầu chủ gõ vào ô «Dự án» của một căn chờ khớp — đủ
  dấu, không dấu, sai dấu, chữ hoa thường lẫn lộn hay chỉ một phần tên — rồi chọn và lưu, Then dự án cần tìm có trong gợi ý, mỗi
  dòng nói rõ «Trong danh mục» hay «Dự án chờ khớp», và tải lại thì căn mang đúng dự án đã chọn.
- AC-2: Given chữ vừa gõ không trùng dự án nào, When có dự án gần giống, Then ô hỏi «Có phải dự án này?» với các dự án ấy và dòng
  cuối cho dùng chữ vừa gõ; When không có dự án gần giống, Then ô nói danh mục chưa có dự án ấy và cho dùng chữ vừa gõ; trước khi
  bấm lưu thì không gì được ghi, và bỏ bản nháp thì không để lại dự án chờ khớp nào.
- AC-3 (cross-layer): Given một người của sàn đã dùng một tên dự án mới, When người khác của sàn gõ tên ấy khác dấu, khác hoa
  thường hay thừa khoảng trắng, Then dự án đã có hiện ra để chọn và lưu xong vẫn chỉ một dự án chờ khớp; hai người lưu cùng lúc
  cùng một tên mới thì cũng chỉ một; tên trùng một dự án của danh mục thì căn mang dự án của danh mục, không sinh dự án chờ khớp.
- AC-4: Given căn chờ khớp mang dự án của danh mục hoặc dự án chờ khớp, When mở Bảng hàng, cây Dự án, bộ lọc Dự án, hồ sơ căn và bản
  chép và trang gửi khách, Then mọi chỗ ấy hiện cùng một tên dự án (bản gửi khách theo Hỏi-6); cây và bộ lọc theo dự án ấy ra đúng và đủ các căn của nó; hồ sơ ghi thêm
  «Dự án chờ khớp» dưới tên khi danh mục chưa có, còn bản chép và trang gửi khách không có chữ «chờ khớp».
- AC-5 (cross-layer): Given một căn chờ khớp chưa có dự án hay mang sai dự án, When Đầu chủ hoặc Trưởng nhóm bấm «Sửa» trong hồ sơ, đổi
  dự án rồi «Lưu», Then căn mang dự án mới ở mọi lần chào của nó, và một lần lưu hỏng thì không gì được ghi, chữ đã gõ còn nguyên;
  căn đã có trong danh mục, Đầu khách, và Quản trị sàn ở Bảng hàng chỉ đọc; gọi thẳng cửa mà không có quyền thì bị từ chối.
- AC-6 (cross-layer): Given một dự án chờ khớp có nhiều căn và danh mục đã có dự án ấy, When một người có quyền khớp nó một lần, Then
  mọi căn của nó mang dự án của danh mục, căn nào danh mục nhận ra bên trong dự án thì vào đúng căn ấy, màn nói bao nhiêu căn đã
  chuyển và bao nhiêu căn đã nhận ra; căn chưa nhận ra thì tự khớp ở các lần nạp danh mục sau; khớp
  lần hai bị từ chối; hỏng giữa chừng thì không căn nào chuyển; dự án 1.500 căn
  khớp gọn trong một lần bấm, số câu hỏi cơ sở dữ liệu không tăng theo số căn; người khác thêm hay gán căn vào chính dự án ấy
  đúng lúc đang khớp thì căn ấy cũng mang dự án của danh mục, không căn nào bị bỏ lại; Đầu khách gọi thẳng cửa khớp hay cửa gán
  thì bị từ chối và không dòng nào đổi; danh mục không đổi dòng nào.
- AC-7: Given chữ sàn đã gõ cho một dự án, trước và sau khi khớp, When phép nhận ra tên dự án nhận lại chữ ấy ở cách viết hoa
  thường, dấu hay khoảng trắng khác, Then trước khi khớp nó trả đúng dự án chờ khớp ấy, sau khi khớp nó trả đúng dự án của danh mục;
  ô Dự án và hộp «Gán dự án» dùng đúng phép ấy, và không có phép thứ hai trong mã.
- AC-8: Given hai sàn, When một sàn có dự án chờ khớp, Then sàn kia không đọc được, không thấy trong gợi ý, không gán được căn vào,
  không khớp và không gỡ được, kể cả khi gửi thẳng mã của nó; hai sàn gõ cùng một tên thì mỗi sàn có dự án riêng; bộ kiểm cách ly
  xanh và có ca cho bảng mới.
- AC-9 (cross-layer): Given một tên dự án sàn đã gõ, When người có quyền gỡ nó, Then tên chưa khớp gỡ được khi không căn nào mang
  nó, còn căn mang nó thì bị từ chối kèm số căn; tên đã khớp luôn gỡ được, các căn giữ dự án của danh mục và gán lại được dự án khác
  nếu chưa nhận ra trong danh mục; tên đã gỡ không còn được nhận ra, gõ lại thì là dự án mới; lưu một căn vào tên vừa bị gỡ thì bị
  từ chối với câu nói rõ, không gì được ghi; Đầu khách gỡ thì bị từ chối.
- AC-10: Given các đường đã có, When hàng này xong, Then thêm căn bằng mã mà để trống Dự án vẫn lưu được; hộp «Gán dự án» ở «Căn chờ
  khớp» chọn được cả dự án chờ khớp cho nhiều căn một lần; nạp tệp, dán từ Sheet và khớp căn chạy như trước, bài cũ chỉ đổi
  ở các dòng của bảng «Bài cũ đổi» trong Notes; màn mới và ô mới dùng được bằng bàn phím, không lỗi nặng của axe và không cuộn ngang ở 360, 414, 1024 và 1440, nền sáng
  và tối; không nhãn nào viết cứng trong `src/`.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — chọn, gõ và sửa dự án của căn chờ khớp (AC-1…5) | được — thấy dự án, không sửa (AC-4, AC-5) | được — như Đầu chủ (AC-1…5) | được — thấy dự án, không sửa ở đây (AC-4, AC-5) |
| company-layer | được — gán, khớp, gỡ dự án chờ khớp (AC-6, AC-9, AC-10) | được — chỉ xem danh sách (AC-6, AC-9) | được — như Đầu chủ (AC-6, AC-9, AC-10) | được — như Đầu chủ (AC-6, AC-9, AC-10) |

## Đường đo

- Thước: gõ sai dấu vẫn ra dự án · số từ: E1, E2 · bảo đảm bởi: AC-1
- Thước: chưa có thì dùng chữ vừa gõ sau câu hỏi · số từ: E4 · bảo đảm bởi: AC-2
- Thước: không sinh cách viết thứ hai · số từ: E5 · bảo đảm bởi: AC-3
- Thước: Bảng hàng và hồ sơ hiện dự án của căn chờ · số từ: E6 · bảo đảm bởi: AC-4
- Thước: khớp một lần, mọi căn chuyển theo · số từ: E9, E10 · bảo đảm bởi: AC-6
- Thước: chữ của sàn được nhận ra về sau · số từ: E11 · bảo đảm bởi: AC-7
- Thước: khớp nhầm thì chữa được · số từ: E13 · bảo đảm bởi: AC-9
- Thước: sàn khác không thấy, bộ kiểm cách ly xanh · số từ: E12 · bảo đảm bởi: AC-8

## Coverage

Quét hình thái trên bốn trục; phần cắt ở Out of scope.

- Trục căn biết dự án tới đâu: không có · dự án của danh mục · dự án chờ khớp · dự án chờ đã khớp · căn đã khớp [thước CE: hai liên
  kết dự án của `ontology/entities/PendingUnit.yaml` sau hàng này] → AC-4, AC-5, AC-6, AC-10.
- Trục chữ gõ so với tên đã có: trùng · khác dấu hay hoa thường · một phần · gần giống · không giống gì · trống [thước CE: issue #327
  mục 2] [NGÀNH: RESO để tên dự án (SubdivisionName) là chữ tự do; Salesforce Duplicate Management báo bản ghi gần trùng mà vẫn cho
  lưu] → AC-1, AC-2, AC-3, AC-7.
- Trục vòng đời dự án chờ khớp: tạo · xem · gán · khớp · gỡ [thước CE: `lifecycle` của `ontology/entities/PendingSubdivision.yaml`]
  → AC-3, AC-5, AC-6, AC-9, AC-10. Đổi tên và hoàn tác một lần khớp: để sau.
- Trục đường vào: Thêm căn · hồ sơ căn · gán hàng loạt · nạp tệp [thước CE: mọi đường ghi vào căn chờ khớp hôm nay] → AC-1, AC-5,
  AC-10; nạp tệp theo Hỏi-2.
- Cắt ngang mọi ô: bốn vai, hai sàn, hai người cùng lúc, hỏng giữa chừng → AC-3, AC-5, AC-6, AC-8.

## Out of scope

- OOS-1 — Đọc dự án từ tệp khi nạp (theo cột, theo trang, theo tên tệp): hàng NT-D, theo Hỏi-2.
- OOS-2 — Ô tìm chung «Căn», thứ tự dự án → toà → căn khi thêm tay: hàng DT-6.
- OOS-3 — Nút hoàn tác một lần khớp dự án (theo Hỏi-5), và đổi tên dự án chờ khớp. Khớp nhầm thì gỡ tên ấy rồi gán lại dự án cho
  các căn ở «Căn chờ khớp» (AC-9); căn đã nhận ra trong danh mục thì không đổi lại được ở hàng này.
- OOS-4 — Thêm dự án vào danh mục dùng chung, và phân khu chờ khớp.
- OOS-5 — Cùng một mã căn ở hai dự án chờ khớp của một sàn: hôm nay một mã là một căn chờ, hàng này giữ nguyên luật ấy.
- OOS-6 — Chữ «Theo danh mục» ở ô Hướng và Loại hình của căn mà danh mục chưa có. Đã có từ trước hàng này, không sửa ở đây.

## Notes

- Sáu câu Hỏi trên thẻ Cổng Phạm vi quyết: ra mắt có chờ hàng này không; nạp tệp; chỗ khớp dự án; ai khởi động việc khớp; khớp nhầm; khách
  có thấy tên sàn gõ không. Chọn khác lối
  khuyên ở Hỏi-2 thì thêm một tiêu chí nạp tệp; ở Hỏi-3 thì AC-6 và AC-9 đổi chỗ bấm, và AC-9 rời hàng này, nên khớp
  nhầm không còn đường chữa; ở Hỏi-4 thì AC-6 thêm ca máy tự khớp sau khi nạp danh mục; ở Hỏi-5 thì thêm một tiêu chí hoàn tác; ở
  Hỏi-6 thì AC-4 và E6 đổi đáp án của bản gửi khách thành trống.
- Luật sản phẩm: SP-1 — bảng mới có `company_id`, ép RLS, mọi truy vấn qua một cửa (AC-8). SP-3 không chạm. SP-4 — tên dự án sàn gõ
  là chữ tự do và nay tới được bản chép và trang gửi khách, như tên toà sàn gõ hôm nay; chủ kho quyết ở Hỏi-6.
- Viết mã chỉ sau khi BH-5 vào nhánh chính. Gộp chỉ sau NT-K và DT-7. Tệp trùng với PR đang mở: bảng «Chồng vùng» của bản thiết kế.
- Thay đổi `ontology/`: `PendingSubdivision` có vòng đời thật, `PendingUnit` thêm một liên kết, một quan hệ khớp tới `Subdivision`,
  một quyền khớp dự án (Đầu chủ, Trưởng nhóm, Quản trị sàn), nhãn «Có phải dự án này?».
- Một migration mới; số do giám sát cấp. Sổ quyết định kiến trúc: số do giám sát cấp, nếu cần.
- Đổi một luật đã ký: T4 của `design/behaviors.md` xếp Dự án vào trường chỉ đọc khi sửa. Hàng này mở ô Dự án cho căn chờ khớp (AC-5);
  căn đã khớp vẫn chỉ đọc. Sửa đúng dòng về Dự án ở T4 và ở `design/patterns/ho-so-can.md`, trong PR của hàng.
- Ngày xong: cách tính và số gốc ở mục «Ngày xong» của bản thiết kế.
- Bài cũ đổi (AC-10, E14). Vì Cài đặt có thêm một chỗ (Hỏi-3 lối A) và sản phẩm có thêm cửa ghi; chọn lối B thì chỉ còn dòng
  bảng quyền. Dòng là số dòng trên gốc của hàng (`bc32c803`). Hai bài `tests/vp13-trong.test.tsx` và
  `tests/e2e-db/lop-rieng.spec.ts` liệt kê năm chỗ có lưới theo hồ sơ đã ký của chúng: nếu kiểu của danh sách ấy rộng ra thì chỉ
  sửa khai kiểu, phép so giữ nguyên năm chỗ.

  | Tệp | Dòng cũ | Cũ | Mới |
  | --- | --- | --- | --- |
  | `tests/company-layer-route.test.ts` | 79 và danh sách viết trước của nó | sáu chỗ | bảy chỗ, thêm «Dự án chờ khớp» sau «Căn chờ khớp» |
  | `tests/mot-cho-cai-dat.test.ts` | 216–223 | sáu địa chỉ | bảy địa chỉ, cùng vị trí |
  | `tests/e2e-db/mot-cho-cai-dat.spec.ts` | 175, 327 | danh sách chỗ của Cài đặt | thêm một dòng, cùng vị trí |
  | `tests/db/bang-quyen-api.db.test.ts` | bảng cửa × vai và số ô | các cửa hôm nay | thêm cửa mới × bốn vai |
