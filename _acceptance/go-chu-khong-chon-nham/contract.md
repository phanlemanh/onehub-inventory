---
schema_version: 1
feature: Gõ chữ vào một ô chọn trên bảng không tự ghi giá trị nào; người dùng chọn bằng chuột, bằng Enter khi chưa gõ gì, hoặc bằng phím ở dòng mình vừa đi tới
slug: go-chu-khong-chon-nham
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inventory, company-layer]
design_doc: docs/superpowers/specs/2026-12-26-go-chu-khong-chon-nham-design.md
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-26
---

# Acceptance Contract: go-chu-khong-chon-nham

## Context

Ở `main` hôm nay, mở ô Trạng thái của một căn «Đang bán» rồi gõ «Tam ngung» thì căn bị ghi «Đang giao dịch» ngay ở dấu cách. Ô điều kiện phí,
loại hình, hướng, trường riêng kiểu chọn, ô «cách viết khác» trong Cấu hình, và ngăn đổi trạng thái ở điện thoại khi có bàn phím rời cùng một cách
dựng, cùng lỗi. Số đo ở design doc.

«Danh sách»: danh sách mà bấm một dòng là ghi ngay. Có sáu loại: trạng thái, điều kiện phí, chọn một (loại hình, hướng, trường riêng), có hay không,
cách viết khác trong Cấu hình, và ngăn đổi trạng thái ở điện thoại. «Chữ»: chữ tới danh sách bằng bất cứ lối nào — một phím ra ký tự, kể cả số,
dấu câu, chữ bộ gõ đang ghép hay phím ra nhiều ký tự một lúc; và chữ không qua phím, như dán. Phím tắt kèm Cmd, Ctrl hay Alt tự nó không phải
chữ: chép thì không tính, dán thì tính vì có chữ tới. Dưới đây «gõ» gồm cả dán. Mỗi lần mở danh sách là bắt đầu lại từ đầu.

Luật đã duyệt: «khi khung sửa đang mở thì phím cách gõ một dấu cách vào ô» (`chuan-hoa-he-design`, AC-5).

Source input: giám sát đợt studio, 26/12/2026: «gõ chữ, kể cả có dấu cách, không bao giờ ghi gì. Chỉ Enter, bấm chuột, hoặc dấu cách khi người dùng
đã tự đi tới dòng bằng mũi tên và chưa gõ chữ nào, mới chọn.»

## Criteria

- AC-1: Given một danh sách thuộc sáu loại đang mở, dù mở bằng Enter, F2, bấm đúp hay gõ thẳng lên ô, When gõ hay dán một cụm có dấu cách như «Tam ngung ban», Then không giá trị nào được ghi, chỗ ấy giữ giá trị cũ, danh sách không đóng, không mở lại, vẫn đứng ở dòng cũ, không hộp hỏi hay hồ sơ nào mở, trang và bảng không cuộn. Ngăn ở điện thoại chỉ có một lối mở, bấm nút trạng thái của hồ sơ; mở rồi gõ thì cũng vậy.
- AC-2: Given đã gõ hay dán ít nhất một chữ, kể cả chữ đã mở ô, và từ đó chưa bấm mũi tên hay Tab, When bấm Enter, Then không giá trị nào được ghi.
- AC-3: Given danh sách vừa mở và chưa gõ gì, When bấm Enter, Then dòng đầu, dòng đang đứng, được chọn như hôm nay; When bấm phím cách, hay còn giữ phím Enter từ lúc mở, Then không giá trị nào được ghi.
- AC-4: Given danh sách đang mở, When bấm mũi tên xuống hay lên, Then bàn phím đi từng dòng, dừng ở dòng đầu và dòng cuối, trang không cuộn, chuột nằm yên hay lăn trên danh sách không kéo bàn phím đi đâu; Tab đi như hôm nay. When rồi bấm Enter, Then đúng dòng đang đứng được chọn, giống hệt khi bấm chuột vào nó, dù trước đó đã gõ chữ. Bấm mũi tên lên ở dòng đầu cũng tính là đã đi: Enter lấy dòng đầu. Phím cách chỉ chọn dòng đã đi tới khi từ lúc mở chưa gõ chữ nào; đã gõ một chữ thì phím cách không chọn gì cho tới khi đóng danh sách (Hỏi-1).
- AC-5: Given danh sách đang mở, dù đã gõ chữ hay chưa, When bấm chuột vào một dòng, Then dòng ấy được chọn như hôm nay; When bấm Esc, Then danh sách đóng và không ghi gì.
- AC-6: Given danh sách của một ô đang mở, When bấm ra ngoài, kể cả vào ô của dòng khác, Then danh sách đóng và không ghi gì; một danh sách chỉ ghi cho đúng dòng đã mở nó. Hôm nay riêng «cách viết khác» không đóng: danh sách nhảy sang nằm trên ô vừa bấm, và lần chọn kế ghi vào dòng cũ mà không nói gì.
- AC-7: Given ô giá, ô chữ, ô số, và bảng không mở ô nào, When gõ phím cách, Enter, mũi tên hay Tab, Then mọi thứ như trước hàng này: các bài đã có về sửa trên ô và sửa nhanh ở điện thoại xanh, hàng này không sửa một chữ nào của chúng.

## Vai × Màn

Hàng này không đổi vai nào vào màn nào hay sửa được ô nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — sửa các ô chọn theo quyền sửa tin hôm nay | được — như Đầu chủ | được — như Đầu chủ | được — chỉ xem, ô không mở sửa |
| company-layer | được — sửa cách viết khác ngay trên ô | được — chỉ xem, ô không mở sửa | được — như Đầu chủ | được — như Đầu chủ |

## Coverage

- Trục danh sách: trạng thái · điều kiện phí · chọn một · có hay không · cách viết khác · ngăn trạng thái ở điện thoại [thước CE: mọi danh sách nút ghi ngay khi bấm ở `src/`, đọc hết ở `1c612e7fe`: bốn chỗ dựng trong ô, một ngăn] → AC-1 tới AC-6.
- Trục lối mở: Enter · F2 · bấm đúp · gõ thẳng lên ô [thước CE: `design/behaviors.md`, mục «Sửa dữ liệu»] → AC-1. Trình duyệt thật đo đủ bốn lối ở trạng thái và hướng, hai lối (Enter, gõ thẳng) ở phí và cách viết khác; các loại còn lại đo bằng bài đơn vị.
- Trục phím: chữ · chữ tới không qua phím, như dán · dấu cách · Enter · Enter còn giữ · mũi tên · Tab · Esc · Backspace · phím tắt · chuột bấm, rê, lăn trong danh sách và bấm ngoài danh sách [thước CE: các phím `design/behaviors.md` gọi tên, cộng phím của danh sách theo ARIA] → AC-1 tới AC-6.
- Trục thứ tự: chưa gõ · đã gõ · đã đi · đã đi rồi gõ · đã gõ rồi đi [thước CE: ba điều hàm phím nhớ] → AC-2, AC-3, AC-4.
- Trục khổ: 360 · 1024 · 1440 [thước CE: từ 768 ô mở sửa, dưới 768 là ngăn điện thoại] → AC-1, AC-4.

## Out of scope

- Gõ để tìm trong danh sách.
- Ô chọn dùng chung ở các hộp thoại và hồ sơ: cũng chọn nhầm khi gõ, nhưng phải bấm Lưu mới ghi. Hàng riêng, soạn sau.
- Sửa lại các giá trị đã bị ghi nhầm trước hàng này. Nặng nhất là «cách viết khác»: nó đổi cách đọc mọi tệp nạp sau, nên ai từng gõ ở đó nên xem lại danh sách.
- Hộp «Đổi sang Đã bán»: chọn «Đã bán» bằng Enter rồi bấm thêm một Enter là gửi luôn với giá và ngày điền sẵn. Có sẵn từ trước, thuộc hàng `cham-hai-lan-khong-doi-gia`: phím mở câu hỏi không được là phím trả lời nó.
- Nói vì sao chưa có gì được chọn khi người dùng gõ chữ vào danh sách: kho chưa có câu nào cho cảnh này, thêm câu là thêm chữ mới cần duyệt. Màn đứng yên, danh sách vẫn mở với đủ các dòng.

## Notes

- Nền là nhánh chính `1c612e7fe`. Lúc duyệt, nền còn là nhánh NQ-B `4477a819d`; NQ-B lùi lại nên giám sát chuyển hàng này lên trước. Không tiêu chí nào dựa vào NQ-B. NQ-B, NQ-C, Thuế phí và thẻ loại hình vào sau sẽ vướng ở dòng khai nhập của hai tệp.
- Danh sách không có ô chữ, nên trình duyệt chỉ báo cho trang khi gõ phím hoặc khi dán. Chữ đọc chính tả hay kéo thả mà trình duyệt không báo thì trang không biết để chặn; bài đơn vị có đo sẵn các lối ấy, phòng khi trình duyệt báo.
- Mọi số đo dùng phím không dấu và mã phím mô phỏng của bộ gõ; chưa ai thử tay trên máy có bộ gõ tiếng Việt. Danh sách không phải ô chữ nên chữ có dấu tới máy như từng phím rời, nhưng điều này mới suy ra, chưa đo.
- Mã và bài kiểm đã viết thử để chắc là làm được; chưa có commit nào trước khi thẻ này được duyệt.
- Ngoài-3 (máy định tuyến 2026-12-26, đề xuất S4 known-limits): Hôm nay người dùng không gặp gì. Nhưng nếu sau này bấm Enter lấy nhầm dòng hoặc lưu hai lần ở vài loại danh sách, bài kiểm có thể không phát hiện. — `tests/go-chu-khong-chon-nham.test.tsx`
- Ngoài-4 (máy định tuyến 2026-12-26, đề xuất S4 known-limits): Hôm nay người dùng không gặp gì. Nhưng nếu sau này đi mũi tên rồi chọn mà không lưu gì ở phí, ô chọn một hay ô có hay không, bài kiểm này có thể vẫn báo đạt. — `tests/go-chu-khong-chon-nham.test.tsx`
- Ngoài-5 (máy định tuyến 2026-12-26, đề xuất S4 known-limits): Hôm nay người dùng không gặp gì. Việc bấm Esc để đóng ngăn trạng thái ở điện thoại có bàn phím rời chưa được đo đủ, nên nếu sau này hỏng có thể không ai biết. — `tests/go-chu-khong-chon-nham.test.tsx`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-26:
  - Ngoài-3: bài kiểm có thể không phát hiện nếu sau này Enter lấy nhầm dòng hoặc lưu hai lần ở vài loại danh sách.
  - Ngoài-4: bài kiểm mũi tên có thể vẫn đạt nếu sau này chọn mà không lưu gì ở phí, ô chọn một hay ô có hay không.
  - Ngoài-5: Esc ở ngăn trạng thái trên điện thoại có bàn phím rời chưa được đo đủ.
- Ngoài-2, chủ kho tách thành hàng riêng ngày 2026-12-26: ở «cách viết khác», bấm ra ngoài trước khi lưu xong mà lần lưu ấy hỏng thì người dùng không được báo. Mã của hàng `canh-mot-khoi-mot-kieu` (PR 438) đã có câu báo ấy; kiểm lại khi hàng đó vào `main`, còn lỗi mới mở hàng.
