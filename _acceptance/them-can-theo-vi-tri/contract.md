---
schema_version: 1
feature: Đầu chủ thêm một căn bằng cách tìm hoặc chỉ vị trí của nó — dự án, toà hay dãy, căn — trong một ô tìm, và thấy rõ căn ấy đã có trong danh mục hay đang chờ khớp
slug: them-can-theo-vi-tri
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [api, ui]
screens: [inventory]
status: verified
design_doc: _acceptance/them-can-theo-vi-tri/design.md
approved_by: Phan Le Manh
approved_at: 2026-12-22
---

# Acceptance Contract: them-can-theo-vi-tri

## Context

Hàng DT-6 của `docs/plan/lo-trinh.json`; Cổng Đáng đã quyết «build» (`opportunity.md`). Issue #327 mục 1, chủ kho nêu 15/12:
«Mã căn» và «Căn» gây nhầm, vì người dùng hiểu «mã căn» là thứ máy tự cấp.

Đọc mã ngày 22/12 trên `d2639df8a`, ba chỗ hở:

- Ô tìm chỉ nhận mã đúng, hoặc mã lệch một phím. Gõ tên dự án hay tên toà không ra gì.
- Mã thấp tầng như `LK01-05` có ở nhiều dự án nên bộ tra mã trả «cần dự án»; ô tìm lại nói danh mục chưa có căn ấy.
- «Tạo căn tay» hỏi mã trước, rồi mới tới dự án, toà và số căn; dự án bỏ trống được.

«Chỗ thêm căn» trong hợp đồng này là ba chỗ dùng chung một ô: bản nháp «Căn mới», dòng thêm cuối Bảng hàng, hộp «Gắn sang căn khác».
«Căn chờ khớp» là căn sàn đã thêm mà danh mục chưa có.

Source input: hàng DT-6 · issue #327 mục 1 · TC1–TC7 · `opportunity.md` · DT-5 (OOS-2 của nó giao ô tìm chung cho hàng này).

## Criteria

- AC-1 (cross-layer): Given danh mục có nhiều dự án và toà, When Đầu chủ gõ vào ô «Căn» một phần tên dự án, phân khu, toà hay số căn, có
  dấu hoặc không, một hay nhiều từ theo thứ tự bất kỳ, Then danh sách chia nhóm: dự án khớp chữ, toà hay dãy khớp chữ, rồi các căn mà
  mọi từ đều có mặt; mỗi căn một dòng đủ «dự án · toà · căn» và loại hình, xếp theo dự án, toà, số căn; không dòng nào được chọn sẵn;
  hơn 8 căn thì danh sách nói còn nữa và gõ thêm để thu hẹp; chọn một dự án hay toà thì mở lối chỉ vị trí với ô ấy điền sẵn.
- AC-2 (cross-layer): Given một mã đầy đủ, When gõ mã ấy, Then căn tìm được, thứ tự nguồn mã và việc tự chọn khi đúng một căn giữ y như
  hàng `them-can`; Enter ở dòng thêm của Bảng hàng vẫn thêm ngay căn ấy. Mã thấp tầng không kèm dự án thì liệt mọi căn danh mục và căn
  chờ khớp mang mã ấy kèm tên dự án, kể cả khi chỉ có một, không tự chọn và không nói danh mục chưa có. Có căn mang đúng mã thì chỉ hiện
  các căn ấy; không có thì hiện kết quả theo chữ của AC-1, và mã lệch một phím đứng cuối dưới «Có phải căn này?».
- AC-3: Given một căn vừa được chọn hoặc chỉ ra, When nhìn bản nháp, Then ngay dưới các ô của phần Căn có một dòng vị trí «dự án › toà hay
  dãy › căn» kèm đúng một nhãn: «Trong danh mục» hoặc «Căn chờ khớp»; phần nào chưa biết thì hiện «—», không bỏ lặng lẽ.
- AC-4 (cross-layer): Given Đầu chủ không nhớ mã, When chọn lối chỉ vị trí rồi lần lượt chọn dự án, toà hay dãy, căn, Then mỗi bước chỉ
  liệt thứ thuộc bước trước, gồm cả toà và căn của căn chờ khớp trong sàn; chọn tới một căn có thật thì kết quả giống hệt chọn căn ấy
  bằng mã; ba ô vẫn đổi được, và đổi là chọn căn khác: đổi dự án thì toà và căn trống lại, đổi toà thì căn trống lại, không giữ căn cũ.
- AC-5 (cross-layer): Given vị trí mà danh mục chưa có căn, When gõ toà hay số căn mới ở lối chỉ vị trí rồi lưu, Then một căn chờ khớp
  được ghi cùng lần chào trong một giao dịch, mang đúng dự án, toà và số căn; thiếu dự án hay số căn thì chưa lưu và có câu lỗi ngay ô
  thiếu. Đúng vị trí ấy đã có căn trong danh mục hay căn chờ khớp (so không kể hoa thường, dấu, khoảng trắng, chữ «Toà» hay «Dãy» đứng
  đầu và số 0 đứng đầu) thì dùng căn đó, không sinh căn mới; ra từ hai căn trở lên thì không ghi và bảo chọn trong danh sách. Mã đang
  thuộc một căn chờ khớp của dự án khác thì không ghi, và nói căn ấy đang ở dự án nào. Lưu không thành thì không để lại căn hay dự án nào.
- AC-6: Given căn trong danh mục hoặc căn chờ đã khớp, When xem dòng vị trí ở bản nháp hay sửa hồ sơ, Then dòng ấy là chữ đọc, kèm một câu
  nói vì sao không sửa vị trí của căn ở đây; hồ sơ có lối «Gắn sang căn khác» và «Báo sai thông tin» cho người có quyền, người không có
  quyền thì không thấy lối ấy.
- AC-7 (cross-layer): Given căn đã có tin đang mở, When chọn căn ấy, hoặc gõ vị trí mà lúc lưu máy nhận ra là căn ấy, Then màn nói tên đầu
  chủ đang giữ, hoặc nói chưa ai giữ, kèm «Mở hồ sơ»; người giữ là người khác thì bản nháp có «Hỏi đầu chủ» mở bảng chia sẻ của máy với
  tin soạn sẵn, máy không tự gửi; không lần chào nào được ghi, luật này thắng AC-5.
- AC-8: Given ba chỗ thêm căn, When đọc mọi nhãn, chữ mờ, câu lỗi và tên cho trình đọc màn hình, Then không chỗ nào còn chữ «mã căn» hay
  «Mã căn»; ô tìm tên là «Căn», và chữ mờ nói gõ được mã, dự án hay toà.
- AC-9 (cross-layer): Given bốn vai và hai sàn, When mở Bảng hàng và gọi thẳng cửa tìm, cửa thêm, Then bốn vai đều tìm được căn của sàn
  mình, chỉ Đầu chủ và Trưởng nhóm có lối thêm căn và được cửa thêm nhận, Trưởng nhóm chọn được người giữ; sàn này không thấy căn chờ
  khớp, dự án tự tạo, mã riêng hay tên người giữ của sàn kia; chưa đăng nhập bị từ chối; chữ rỗng, quá dài hay dự án không có thật được
  trả lời rõ, không lỗi máy chủ; câu trả lời của cửa tìm không mang số chủ nhà hay giá đáy.
- AC-10: Given các đường đã có, When hàng này xong, Then thêm bằng mã, dán nhiều dòng, nạp tệp, gắn sang căn khác và lấy lại lần chào
  trước chạy như cũ, bài cũ chỉ đổi ở bảng «Bài cũ đổi»; ô tìm và lối chỉ vị trí dùng trọn bằng bàn phím; tìm hỏng thì có «Thử lại» và chữ
  đã gõ còn nguyên; câu trả lời tới muộn của chữ cũ không đè chữ mới, không tự chọn căn; không lỗi nặng của axe, không cuộn ngang ở 360,
  414, 1024 và 1440, nền sáng và tối.

### Chỗ nào có gì

| Chỗ | Tìm theo chữ | Chỉ vị trí | Dòng vị trí | Tạo căn chờ khớp | Căn có tin đang mở |
| --- | --- | --- | --- | --- | --- |
| Bản nháp «Căn mới» | có | có | có | có | tên người giữ, «Mở hồ sơ», «Hỏi đầu chủ» |
| Dòng thêm cuối Bảng hàng | có | mở bản nháp, ô đã biết điền sẵn | không, vị trí nằm ở dòng gợi ý | mở bản nháp | tên người giữ, «Mở hồ sơ» |
| Hộp «Gắn sang căn khác» | có, không có nhóm dự án và toà | không | có | không, như hôm nay | tên người giữ, không gắn được |

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — tìm, chỉ vị trí, thêm căn cho mình (AC-1…8) | chặn — không có lối thêm căn (AC-9) | được — như Đầu chủ, chọn người giữ (AC-1…8) | chặn — không có lối thêm căn (AC-9) |

## Đường đo

- Thước: một ô tìm nhận mã, tên dự án, tên toà; gợi ý chia nhóm; gõ mơ hồ thì liệt kê · số từ: E1, E2, E17 · bảo đảm bởi: AC-1, AC-2
- Thước: dòng vị trí kèm nhãn · số từ: E4 · bảo đảm bởi: AC-3
- Thước: tạo căn tay theo dự án, toà hay dãy, số căn · số từ: E5, E6, E15, E18 · bảo đảm bởi: AC-4, AC-5
- Thước: màn không còn chữ «Mã căn» · số từ: E8 · bảo đảm bởi: AC-8 · đạt ở ba chỗ thêm căn, chưa đạt trọn: cột «Mã căn» của màn Nạp tệp và
  một nhãn ở phần Hình ảnh còn chữ cũ (OOS-6)
- Thước: vị trí đã khớp thì khoá và nói lý do · số từ: E7 · bảo đảm bởi: AC-6
- Thước: căn có tin của người khác nói rõ ai giữ · số từ: E7, E16 · bảo đảm bởi: AC-7
- Thước: dán nhiều dòng hỏi một lần cho cả mẻ · chưa đạt nếu chủ kho nhận Hỏi-3, tức hạ ngưỡng tối thiểu một vế · xem OOS-1
- Thước: thêm bằng mã như hôm nay vẫn chạy · số từ: E3, E10, E17 · bảo đảm bởi: AC-2, AC-10

## Coverage

Quét hình thái trên bốn trục của issue #327, đối chiếu với mã hôm nay.

- Trục danh mục biết căn tới đâu: có đủ căn · có dự án và toà, chưa có căn · có dự án, chưa có toà · chưa có dự án [thước CE: mục «Quét
  trường hợp», chiều A của issue #327] → AC-1, AC-4, AC-5
- Trục loại hình: căn hộ · thấp tầng trong dự án · đất nền · nhà lẻ ngoài dự án [thước CE: chiều B của issue #327] → AC-1, AC-2 cho hai loại
  đầu; hai loại sau ở OOS-3
- Trục cách chỉ ra căn: gõ đúng mã · gõ sai một phím · gõ mơ hồ · đi theo từng bước · dán nhiều dòng [thước CE: chiều C của issue #327] →
  AC-2, AC-10, AC-1, AC-4; dán nhiều dòng ở OOS-1
- Trục lịch sử căn trong sàn: chưa từng · tin mở của mình · tin mở của người khác · tin mở chưa ai giữ · từng rút · từng bán [thước CE:
  chiều D của issue #327, thêm «chưa ai giữ» từ hàng 18d] → AC-7, AC-10
- Trục chỗ dùng: bản nháp · dòng thêm · hộp gắn sang căn khác [thước CE: mọi nơi gọi `UnitCodeField` hay `useUnitSearch`] → AC-1, AC-2, AC-8
- Cắt ngang mọi ô: bốn vai, hai sàn, bàn phím, bốn khổ, mất mạng → AC-9, AC-10

## Out of scope

- OOS-1 — Hỏi một lần «thuộc dự án nào» cho cả mẻ khi dán nhiều dòng: hàng riêng sau NT-D, theo Hỏi-3. Dán vẫn chạy như hôm nay.
- OOS-2 — Tìm bằng địa chỉ, số nhà hay số thửa: mục chờ DTH1.
- OOS-3 — Đất nền, nhà lẻ ngoài dự án: mục chờ DTH2 và DTH3.
- OOS-4 — Cùng một mã ở hai dự án khi cả hai căn đều đang chờ khớp: hôm nay một sàn chỉ giữ một căn chờ cho mỗi mã. Người dùng thấy câu
  nói căn ấy đang ở dự án nào (AC-5). Đổi luật này cần sửa cơ sở dữ liệu.
- OOS-5 — Nối dự án sàn tự tạo với danh mục (DT-11); sửa dự án hay toà của căn trong danh mục; chọn phân khu như một bước riêng.
- OOS-6 — Ô tìm ở thanh trên và ô lọc Căn của Bảng hàng (BH-2), cột «Mã căn» của tệp nạp, và nhãn trong phần Hình ảnh.
- OOS-7 — Mã căn không theo khuôn dãy-số (DT-9).

## Notes

- Hạng T2: không đụng `db/`, `ontology/`, `architecture/modules.yaml`. Tìm theo chữ và theo bước là tham số mới của cửa sẵn có
  `GET /api/v1/catalog/units` (quyền `readCatalog`). Nhãn dùng lại khái niệm đã có. Đụng một trong ba chỗ ấy thì lên T3.
- Luật sản phẩm: SP-1 — mọi truy vấn trong `withCompany` (AC-9). SP-3 — «Hỏi đầu chủ» chỉ mở bảng chia sẻ, người bấm gửi (AC-7). SP-4 không chạm.
- Mốc: ô cơ hội ghi hạn 21/12/2026; hôm nay 22/12 hàng mới tới Cổng Phạm vi, nên hạn ấy đã qua. Duyệt thẻ này là làm tiếp sau hạn.
- Đổi lời ba hồ sơ đã ký. `them-can` và `them-can-tren-luoi`: nhãn «Mã căn» thành «Căn», «Tạo căn tay» thành lối chỉ vị trí. `du-an-cho-khop`
  AC-9, theo Hỏi-2: «thêm căn bằng mã mà để trống Dự án vẫn lưu được» chỉ còn đúng ở dán nhiều dòng và nạp tệp; ở bản nháp thì phải có
  dự án. Luật này nằm ở màn; cửa thêm vẫn nhận căn không dự án vì đường dán dùng chính cửa ấy.

### Nếu chọn khác khuyến nghị

| Câu | Chọn | Hợp đồng đổi gì |
| --- | --- | --- |
| Hỏi-1 | lối A | AC-4 và trạng thái «ba ô» viết lại cho danh sách từng bước; E5, E11, E12, E18 đổi theo; tạo căn mới cần thêm một ô gõ số căn |
| Hỏi-1 | lối B | phá hai ngưỡng tối thiểu «một ô tìm» và «thêm bằng mã như hôm nay»: bỏ AC-1, AC-2, vế ô tìm của AC-8, cùng E1, E2, E3, E17 |
| Hỏi-2 | để trống được | AC-5 bỏ vế thiếu dự án; E18 đổi ca ấy thành lưu được, dòng vị trí hiện «—»; AC-9 của `du-an-cho-khop` giữ nguyên |
| Hỏi-3 | làm luôn | thêm một tiêu chí và một phép đo cho mẻ dán, bỏ OOS-1, vùng mở thêm `src/modules/imports/**`, chờ dãy A trả bộ nạp tệp |

### Bài cũ đổi

| Tệp | Được đổi gì |
| --- | --- |
| tests/e2e-db/them-can.spec.ts, tests/e2e-db/them-can-ban-nhap.ts | tên ô «Mã căn» thành «Căn»; tạo căn tay đi qua ba ô theo thứ tự mới |
| tests/e2e-db/them-can-tren-luoi.spec.ts, tests/them-can-tren-luoi.test.ts | tên ô và câu lỗi có chữ «mã căn» |
| tests/e2e-db/du-an-cho-khop.spec.ts, tests/du-an-cho-khop-o.test.tsx, tests/du-an-cho-khop-man.test.tsx | ô Dự án của bản nháp đứng trước toà và số căn; ca «để trống Dự án» của bản nháp theo Hỏi-2 |
| src/modules/listings/ui/record-parts/draft-*.test.ts(x), src/modules/listings/unit-search.test.ts | chữ và luật của khe `draft-unit`; ca về mã giữ nguyên |
| tests/them-can-kiem.test.ts | một dòng: câu nhắc khi lưu lúc ô «Căn» trống, «Gõ mã căn.» thành «Gõ hoặc chọn căn.» (chủ kho «Cho đổi», 22/12) |
| tests/vong-doi-thao-tac.test.ts | thêm căn chờ khớp (`PendingUnit`) vào danh sách những thứ màn Bảng hàng hiển thị (chủ kho «Cho đổi», 22/12) |
| tests/e2e-db/bo-truong-theo-loai-hinh.spec.ts, tests/e2e-db/dat-va-duong-thap-tang.spec.ts | chỉ bước chọn căn thấp tầng trong bản nháp: gõ đúng mã căn rồi bấm dòng gợi ý, thay cho gõ mã căn bên cạnh; các phần kiểm giữ nguyên (chủ kho «Cho đổi», 23/12) |
- Ngoài-1 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Người dùng không thấy gì khác, nhưng tài liệu luật thêm căn còn mô tả cách làm cũ. Người sửa sau có thể làm theo đó và đưa lỗi cũ trở lại. — `src/modules/listings/add-listing.ts`
- Ngoài-2 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Hôm nay người dùng không gặp gì. Nếu sau này đổi cách so mã căn mà sót một chỗ, hai người cùng thêm một căn có thể nhận kết quả không nhất quán. — `src/modules/listings/add-listing.ts`
- Ngoài-3 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Người dùng không gặp gì ngay. Nhưng nếu phần đọc dự án và toà bị đổi sau này, bằng chứng kiểm thử cũ vẫn được coi là còn hiệu lực và có thể không ai phát hiện danh sách toà hiện nhầm dự án. — `_acceptance/them-can-theo-vi-tri/rang/pha-do.py`
- Ngoài-4 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Người dùng không gặp gì ngay. Nhưng một lỗi về sau, như mỗi lần gõ đúng mã lại hiện «Thử lại», có thể lọt qua bài kiểm này. — `tests/them-can-theo-vi-tri.test.tsx`
- Ngoài-5 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Người dùng không thấy gì khác trên màn. Luật «một vị trí là một căn» chạy đúng như thiết kế nhưng chưa được ghi vào bộ định nghĩa nghiệp vụ chung, nên người làm sau có thể không biết tới. — `src/modules/listings/add-listing.ts`
- Ngoài-6 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Sàn đang có một căn chờ chưa rõ dự án và một căn chờ khác ở đúng vị trí cùng số, thì có thể ghi thêm một lần chào mà không được báo căn kia đã có người giữ. — `src/modules/listings/add-listing.ts`
- Ngoài-7 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Chưa thấy lộ dữ liệu giữa hai sàn, nhưng nếu sau này tên toà của sàn này lọt sang sàn kia ở một kiểu hỏi thì bài kiểm không phát hiện. — `tests/db/them-can-theo-vi-tri.db.test.ts`
- Ngoài-8 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Người dùng không gặp gì. Bằng chứng rằng các bài kiểm thật sự bắt được lỗi đã cũ so với bản hiện tại, nên một bài kiểm mất tác dụng có thể không bị phát hiện. — `_acceptance/them-can-theo-vi-tri/rang/pha-do.py`
- Ngoài-9 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Chưa thấy câu nào còn chữ «mã căn», nhưng vài câu báo lỗi ít gặp chưa được kiểm, nên chữ cũ có thể quay lại ở đó mà không ai biết. — `tests/them-can-theo-vi-tri-man.test.tsx`
- Ngoài-10 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Chưa thấy Đầu khách nhìn được lối «Gắn sang căn khác», nhưng việc đó chưa được kiểm, nên nếu lối ấy hiện nhầm thì bài kiểm không báo. — `tests/e2e-db/them-can-theo-vi-tri.spec.ts`
- Ngoài-11 (máy định tuyến 2026-12-23, đề xuất S4 known-limits): Người dùng không gặp gì trực tiếp. Ba bài kiểm cũ đã sửa không được hồ sơ nghiệm thu này đối chiếu hay chạy lại, nên đường chọn căn thấp tầng có thể hỏng mà bước ấy vẫn báo đạt. — `_acceptance/them-can-theo-vi-tri/rang/bai-cu.txt`
