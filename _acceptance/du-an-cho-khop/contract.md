---
schema_version: 1
feature: Đầu chủ chọn dự án của căn từ những dự án đã có, chưa có thì sàn tạo mới, và sàn không sinh hai cách viết của một dự án
slug: du-an-cho-khop
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, ui]
screens: [inventory, company-layer]
status: signed-off
design_doc: docs/superpowers/specs/2026-12-19-du-an-cho-khop-design.md
approved_by: Manh Phan
approved_at: 2026-12-19
---

# Acceptance Contract: du-an-cho-khop

## Context

Hàng DT-5 của `docs/plan/lo-trinh.json`, mốc «Ra mắt» 21/12; Cổng Đáng đã quyết «build» (`opportunity.md`). Issue #327 mục 2,
chủ kho nêu 15/12: không nhập được dự án, cũng không sửa được dự án. Căn mà danh mục chưa có thì luôn hiện «Dự án —», kể cả khi
Trưởng nhóm đã gán dự án cho nó ở Cài đặt. Đọc ngày 19/12: danh mục của bản chính thức có 0 dự án, của bản thử có 3.

Lời chủ kho ở Cổng Phạm vi 19/12: kiểu chọn liên hệ, chọn trước khi tạo mới, chưa có thì cho phép sàn tạo, chừa một lối cho danh
mục dự án của VNRE. Bản này thay bản trình trước (khớp dự án ở Cài đặt, gỡ tên).

«Căn chờ khớp» là căn sàn đã thêm mà danh mục chưa có. «Dự án sàn tự tạo» là `PendingSubdivision` (DT-4 đã khai): một mục riêng
của sàn mà nhiều căn cùng trỏ tới. Dự án thuộc về căn, không thuộc về lần chào: đổi dự án của một căn là đổi cho mọi lần chào của nó.

Source input: hàng DT-5 · issue #327 mục 2 · DA1–DA4 của `docs/plan/pham-vi-dung-thu-1512.md` · `opportunity.md` · lời chủ kho
19/12 ở `decisions.jsonl`.

## Criteria

- AC-1 (cross-layer): Given danh mục có dự án và sàn có dự án tự tạo, When Đầu chủ bấm vào ô «Dự án» của một căn chờ khớp rồi gõ —
  đủ dấu, không dấu, sai dấu, chữ hoa thường lẫn lộn hay chỉ một phần tên — chọn một dòng và lưu, Then ô dùng đúng khối gợi ý của ô Mã căn (cùng hình dòng, cùng phím), dự án cần tìm có trong gợi ý, dự án của danh mục đứng trước, mỗi dòng nói rõ «Trong danh mục» hay «Sàn tự tạo», và tải lại thì căn mang đúng dự án đã chọn.
  Mã đã là một căn chờ khớp của sàn thì ô hiện sẵn dự án của căn ấy và chỉ để đọc; căn ấy chưa có dự án thì nhận dự án vừa chọn;
  gửi một dự án khác, kể cả do hai người thêm cùng mã cùng lúc, thì bị từ chối với câu nói căn đang ở dự án nào.
- AC-2 (cross-layer): Given chữ vừa gõ không trùng dự án nào, When có dự án gần giống, Then ô hỏi «Có phải dự án này?» với các dự án
  ấy và dòng cuối cho tạo tên vừa gõ; When không có dự án gần giống, Then ô nói chưa có dự án ấy và cho tạo; dòng tạo luôn đứng
  cuối và không hiện khi chữ gõ trùng hẳn một dự án; trước khi bấm lưu thì không gì được ghi, bỏ bản nháp hay lưu hỏng thì không
  để lại dự án nào.
- AC-3 (cross-layer): Given một người của sàn đã tạo một dự án, When người khác của sàn gõ tên ấy khác dấu, khác hoa thường hay
  thừa khoảng trắng, Then dự án đã có hiện ra để chọn và lưu xong vẫn chỉ một dự án; hai người cùng tạo một tên cùng lúc thì cũng
  chỉ một; tên trùng một dự án của danh mục thì căn mang dự án của danh mục, không sinh dự án nào; dự án không còn căn nào mang
  thì rời danh sách chọn, gõ lại đúng tên ấy thì dùng lại nó; danh mục có hai dự án trùng tên thì ô đưa ra cả hai, mỗi dòng một
  chữ phân biệt, và máy không tự chọn thay người.
- AC-4: Given căn chờ khớp mang dự án của danh mục hoặc dự án sàn tự tạo, When mở Bảng hàng, cây Dự án, bộ lọc Dự án, hồ sơ căn,
  «Căn chờ khớp» ở Cài đặt, bản chép và trang gửi khách, Then mọi chỗ ấy hiện cùng một tên dự án (bản gửi khách theo Hỏi-4); cây
  và bộ lọc theo dự án ấy ra đúng và đủ các căn của nó, kể cả căn không có tên toà; hồ sơ ghi thêm «Sàn tự tạo» dưới tên, còn bản
  chép và trang gửi khách không có chữ ấy.
- AC-5 (cross-layer): Given một căn chờ khớp chưa có dự án hay mang sai dự án, When Đầu chủ hoặc Trưởng nhóm bấm «Sửa» trong hồ
  sơ, đổi dự án rồi «Lưu», Then căn mang đúng một dự án là dự án mới, ở mọi lần chào của nó, đổi từ danh mục sang sàn tự tạo hay
  ngược lại đều vậy, và một lần lưu hỏng thì không gì được ghi, chữ đã gõ còn nguyên; căn đã có trong danh mục, Đầu khách, và Quản
  trị sàn ở Bảng hàng chỉ đọc; gọi thẳng cửa mà không có quyền thì bị từ chối.
- AC-6 (cross-layer): Given nhiều căn chờ khớp đang tích ở Cài đặt, When một người có quyền bấm «Gán dự án», Then hộp dùng đúng ô
  Dự án ấy, chọn được dự án của danh mục hay dự án sàn tự tạo, hoặc tạo mới, câu «Máy khớp ngay…» của hộp chỉ hiện khi đang chọn dự án của danh mục, và sau khi lưu mọi căn đã tích mang dự án ấy, kể cả
  khi số căn nhiều hơn một lượt gửi; chọn dự án của danh mục ở bất cứ ô nào thì máy tìm mã căn trong dự án ấy như hộp gán hôm nay,
  có đúng một căn thì dùng căn ấy, và ở Thêm căn hay hồ sơ mà căn ấy đang có lần chào mở thì từ chối, không gì được ghi; căn mang
  dự án sàn tự tạo thì không đường khớp nào đụng tới, kể cả khi mã của nó có ở một dự án khác của danh mục; Đầu khách gọi thẳng
  cửa thì bị từ chối và không dòng nào đổi.
- AC-7 (cross-layer): Given danh mục dùng chung vừa có thêm một dự án — từ tệp hôm nay, từ VNRE về sau — When người của sàn gõ tên
  ấy, Then nó có trong gợi ý với «Trong danh mục» mà ô Dự án không đổi gì; sàn đã tự tạo dự án trùng tên thì ô chỉ đưa ra dự án của
  danh mục; các căn đang mang dự án tự tạo không tự đổi và gán lại được theo lô (AC-6); trong mã chỉ một cửa tìm dự án, mọi ô
  Dự án đều gọi nó; mục dự án sàn tự tạo đã có chỗ để nối với một dự án của danh mục, để trống ở hàng này.
- AC-8: Given hai sàn, When một sàn có dự án tự tạo, Then sàn kia không đọc được, không thấy trong gợi ý, không gán được căn vào, kể cả
  khi gửi thẳng mã của nó; hai sàn tạo cùng một tên thì mỗi sàn có dự án riêng; bộ kiểm cách ly xanh và có ca cho bảng mới; danh
  mục dùng chung không đổi dòng nào.
- AC-9: Given các đường đã có, When hàng này xong, Then thêm căn bằng mã mà để trống Dự án vẫn lưu được; nạp tệp, dán từ Sheet và khớp
  căn chạy như trước, bài cũ chỉ đổi ở dòng của bảng «Bài cũ đổi» trong Notes; ô mới dùng được bằng bàn phím, không lỗi nặng của
  axe và không cuộn ngang ở 360, 414, 1024 và 1440, nền sáng và tối; không nhãn nào viết cứng trong `src/`.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — chọn, tạo và đổi dự án của căn chờ khớp (AC-1…5) | được — thấy dự án, không sửa (AC-4, AC-5) | được — như Đầu chủ (AC-1…5) | được — thấy dự án, không sửa ở đây (AC-4, AC-5) |
| company-layer | được — gán một dự án cho nhiều căn (AC-6) | được — chỉ xem danh sách (AC-6) | được — như Đầu chủ (AC-6) | được — như Đầu chủ (AC-6) |

## Đường đo

- Thước: gõ sai dấu vẫn ra dự án · số từ: E1, E2 · bảo đảm bởi: AC-1
- Thước: chưa có thì dùng chữ vừa gõ sau câu hỏi · số từ: E3, E4 · bảo đảm bởi: AC-2
- Thước: không sinh cách viết thứ hai · số từ: E5 · bảo đảm bởi: AC-3
- Thước: Bảng hàng và hồ sơ hiện dự án của căn chờ · số từ: E6 · bảo đảm bởi: AC-4
- Thước: khớp một lần, mọi căn chuyển theo · chưa đo ở hàng này: rời sang hàng nối VNRE (Hỏi-3); hàng này bảo đảm phần nền, mỗi dự
  án là một mục và có chỗ nối · số từ: E5, E10 · bảo đảm bởi: AC-3, AC-7
- Thước: chữ của sàn được nhận ra về sau · số từ: E5 · bảo đảm bởi: AC-3
- Thước: sàn khác không thấy, bộ kiểm cách ly xanh · số từ: E11 · bảo đảm bởi: AC-8

## Coverage

Quét hình thái trên bốn trục; phần cắt ở Out of scope.

- Trục căn biết dự án tới đâu: không có · dự án của danh mục · dự án sàn tự tạo · căn đã khớp [thước CE: hai liên kết dự án của
  `ontology/entities/PendingUnit.yaml` sau hàng này] → AC-4, AC-5, AC-6, AC-9.
- Trục chữ gõ so với tên đã có: trùng · khác dấu hay hoa thường · một phần · gần giống · không giống gì · trống [thước CE: issue #327
  mục 2] [NGÀNH: RESO để tên dự án là một trường chữ; Bright MLS phải dọn các cách viết khác nhau của hơn 138.000 tên; Airtable tự
  tạo mục mới khi tên chưa có] → AC-1, AC-2, AC-3.
- Trục vòng đời dự án sàn tự tạo: tạo · xem · gán · rời danh sách chọn · nối với danh mục [thước CE: `lifecycle` của
  `ontology/entities/PendingSubdivision.yaml`] → AC-2, AC-3, AC-4, AC-6. Nối, đổi tên, gỡ: để sau.
- Trục đường vào: Thêm căn · hồ sơ căn · gán hàng loạt · nạp tệp [thước CE: mọi đường ghi vào căn chờ khớp hôm nay] → AC-1, AC-5,
  AC-6; nạp tệp theo Hỏi-2.
- Trục nguồn dự án: danh mục dùng chung · sàn tự tạo · VNRE [thước CE: lời chủ kho 19/12] → AC-1, AC-7; nối VNRE để hàng sau.
- Cắt ngang mọi ô: bốn vai, hai sàn, hai người cùng lúc, hỏng giữa chừng → AC-2, AC-3, AC-5, AC-6, AC-8.

## Out of scope

- OOS-1 — Đọc dự án từ tệp khi nạp (theo cột, theo trang, theo tên tệp): hàng NT-D, theo Hỏi-2.
- OOS-2 — Ô tìm chung «Căn», thứ tự dự án → toà → căn khi thêm tay: hàng DT-6.
- OOS-3 — Lấy dự án từ VNRE, và nối dự án sàn tự tạo với dự án của danh mục (theo Hỏi-3): hàng DT-11, chờ VNRE có cửa tìm dự án.
- OOS-4 — Đổi tên, gỡ hay gộp dự án sàn tự tạo; tách hai dự án trùng tên trên cây và bộ lọc, hôm nay hai chỗ ấy gom theo tên.
- OOS-5 — Thêm dự án vào danh mục dùng chung từ màn hình, và phân khu sàn tự tạo.
- OOS-6 — Cùng một mã căn ở hai dự án sàn tự tạo của một sàn: hôm nay một mã là một căn chờ, hàng này giữ nguyên luật ấy.
- OOS-7 — Chữ «Theo danh mục» ở ô Hướng và Loại hình của căn mà danh mục chưa có. Đã có từ trước hàng này, không sửa ở đây.

## Notes

- Bốn câu Hỏi trên thẻ Cổng Phạm vi: ra mắt có chờ hàng này không; nạp tệp; nối dự án với danh mục; khách có thấy tên sàn tạo không.
  Chọn khác lối khuyên ở Hỏi-2 thì thêm một tiêu chí nạp tệp; ở Hỏi-3 thì thêm lại chỗ khớp dự án ở Cài đặt cùng hai tiêu chí; ở
  Hỏi-4 thì AC-4 và E6 đổi đáp án của bản gửi khách thành trống.
- Lộ trình sửa trong PR này: vế «khớp một lần là mọi căn chuyển theo» và tên gọi riêng sang hàng DT-11. Chủ kho không nhận lối khuyên
  ở Hỏi-3 thì chuyển hai vế ấy về lại.
- Luật sản phẩm: SP-1 — bảng mới có `company_id`, ép RLS, mọi truy vấn qua một cửa (AC-8). SP-3 không chạm. SP-4 — tên dự án sàn tạo
  là chữ tự do và nay tới được bản chép và trang gửi khách, như tên toà sàn gõ hôm nay; chủ kho quyết ở Hỏi-4.
- Màn cùng khối (luật «một khối, một kiểu», lời chủ kho 19/12). Khối là ô gõ có gợi ý:

  | Màn | Khối hôm nay | Ở hàng này |
  | --- | --- | --- |
  | Thêm căn, ô Dự án | chưa có ô | thêm, đúng khối gợi ý của ô Mã căn |
  | Hồ sơ căn lúc sửa, ô Dự án | chữ chỉ đọc | đổi theo, cho căn chờ khớp; căn đã có trong danh mục vẫn là chữ đọc |
  | Cài đặt, hộp «Gán dự án» | ô chọn có sẵn danh sách | đổi theo, dùng đúng ô Dự án |
  | Thêm căn, ô Mã căn; dòng thêm ở đầu Bảng hàng; hộp «Gắn sang căn khác» | khối gợi ý này | giữ nguyên, là mẫu của ô Dự án |
  | Hồ sơ căn, phần Chủ nhà | hai ô gõ tay tên và số, không có gợi ý | không đổi: chưa có việc «chọn liên hệ có sẵn». Muốn có thì là một hàng riêng |
  | Bảng hàng, lọc Dự án | cây Dự án, và ô lọc chữ ở đầu cột | không đổi: không phải khối này; hai chỗ ấy lọc căn, không chọn dự án cho căn |

- Mẫu chọn liên hệ: kho chưa có ô nào chọn liên hệ có sẵn. Phần Chủ nhà là hai ô gõ tay; máy chỉ nhận ra liên hệ cũ theo số, sau
  khi lưu. Nên ô Dự án lấy ô Mã căn làm mẫu, là ô «chọn trước, chưa có thì tạo» duy nhất đang có. Hình: `phac/so-voi-o-dang-co.jpg`.
- Thứ tự viết mã (giám sát phân, G-1912-90): có chữ ký và qua lượt duyệt kế hoạch thì làm ngay phần nền — ontology, migration, quyết định, cửa tìm dự án, luật khớp, bài cơ sở dữ liệu, bộ cách ly; phần trong `src/modules/listings/ui/` sau khi BH-5 vào nhánh chính; tệp `company-config` đang có ở #362 và DT-7 thì sau cùng. Gộp chỉ sau #362 và DT-7. Tệp trùng với PR đang mở: bảng «Chồng vùng» của bản thiết kế.
- Thay đổi `ontology/`: `PendingSubdivision` có vòng đời thật ở phần tạo và xem, `PendingUnit` thêm một liên kết và luật khớp bỏ
  qua căn mang dự án sàn tự tạo, `PendingSubdivision` thêm tên đã chuẩn hoá, nhãn «Sàn tự tạo» và «Có phải dự án này?». Không thêm
  quyền mới.
- Một migration mới (061) và một trang quyết định (0091); hai số do giám sát cấp, chưa tạo tệp.
- Đổi một luật đã ký: T4 của `design/behaviors.md` xếp Dự án vào trường chỉ đọc khi sửa. Hàng này mở ô Dự án cho căn chờ khớp (AC-5);
  căn đã khớp vẫn chỉ đọc. Sửa đúng dòng về Dự án ở T4 và ở `design/patterns/ho-so-can.md`, trong PR của hàng.
- Ngày xong: cách tính và số gốc ở mục «Ngày xong» của bản thiết kế.
- Bài cũ đổi (AC-9, E12). Dòng là số dòng trên gốc của hàng (`bc32c803`). Cài đặt không thêm chỗ nào, nên ba bài đếm số chỗ giữ
  nguyên. Hai bài dưới đổi vì hộp gán nay dùng ô Dự án thay ô chọn cũ.

  | Tệp | Dòng cũ | Cũ | Mới |
  | --- | --- | --- | --- |
  | `tests/db/bang-quyen-api.db.test.ts` | bảng cửa × vai và số ô | các cửa hôm nay | thêm cửa mới × bốn vai, nếu hàng thêm cửa |
  | `src/modules/company-config/ui/layer-screen.test.tsx` | 350 (`pickAndChoose`), 388–403 | hộp gán chỉ có dự án của danh mục | dự án danh mục trước, sàn tự tạo sau, dòng tạo ở cuối; cách chọn theo ô mới |
  | `tests/e2e-db/thap-tang.spec.ts` | 245–249 | chọn trong ô chọn | gõ rồi chọn trong ô Dự án; các phép so khác giữ nguyên |

- Known limits — chọn ở Cổng Bằng chứng 2026-12-21:
  - Ngoài-3: Mỗi lần mở Cài đặt, máy vẫn tải danh sách dự án của danh mục mà không màn nào dùng nữa; chỉ mở chậm hơn một chút khi danh mục lớn, dọn ở DT-11.
  - Ngoài-4: Phép kiểm nội bộ «câu đỏ nào cũng có ca phá nói ra nó» đọc bản ghi các lần chạy ca phá đã commit, không chạy lại ca phá; người dùng không bị ảnh hưởng.
  - Ngoài-6: Trùng Ngoài-3: Cài đặt tải danh sách dự án của danh mục mà không dùng.
  - SP-1 (chấp nhận có tên): Tệp phá thử `db/tests/pha-thu/du-an-cho-khong-ep.sql` cố ý tắt cách ly bắt buộc của bảng dự án sàn tự tạo trên cơ sở dữ liệu thử, để chứng bộ kiểm cách ly báo đỏ; bảng thật vẫn bật cách ly bắt buộc.
