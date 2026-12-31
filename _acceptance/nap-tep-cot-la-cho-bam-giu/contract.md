---
schema_version: 1
feature: Cột máy không nhận ra thì chờ người nạp bấm giữ, không tự thành trường riêng của sàn
slug: nap-tep-cot-la-cho-bam-giu
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, ui]
screens: [nhap-tep]
status: implemented
design_doc: _acceptance/nap-tep-cot-la-cho-bam-giu/design.md
approved_by: phanlemanh@gmail.com
approved_at: 2026-12-31T10:10:43Z
---

# Acceptance Contract: nap-tep-cot-la-cho-bam-giu

KÍN: không đẩy lên GitHub khi chưa có lời chủ kho.

## Context

Hôm nay cột nào không ghép được vào trường chuẩn thì tự thành trường riêng của sàn, cả bốn vai đọc được, và người nạp không bấm gì. «Người bán», «Email chủ», «CCCD chủ», «Chủ Trung» đều vào như vậy. Ngày 25/12 chủ kho đặt điều kiện: chưa sàn nào nạp tệp thật trên bản chính thức cho tới khi hàng này lên.

**Câu hứa:** không trường riêng mới nào được tạo khi chưa có người bấm; cột trùng tên trường sàn đã có thì vào trường ấy.

Từ dùng ở dưới:

- «Cột chờ»: cột không vào trường chuẩn nào, chưa có người bấm giữ hay bỏ. Gồm cả cột vượt trần 20 trường, cột thứ ba cùng tên trong tệp, cột vừa bị lấy khỏi một trường chuẩn, và cột bị trả lời «Không phải».
- «Trông như của người»: tên cột nói về người, hoặc trong ô có họ tên, số máy, email hay dãy từ 9 chữ số. Phép đoán này chỉ xếp nhóm trên màn; đoán sai không làm cột nào tự vào.

## Criteria

- AC-1: Given một cột chờ, kể cả cột vượt trần, When gọi đủ ba cửa xem trước, mở, ghi, Then không trường riêng nào sinh ra, và không ô nào của cột ấy nằm ở tin, danh sách lựa chọn hay `import_runs`. Given một lần nạp mở ở mã cũ mà cột đã ghim có trường mới, When gửi đợt sau, Then máy chủ trả 409 `table-changed`, không trường nào sinh ra, và màn bảo mở lại tệp.
- AC-2: Given một cột chờ, When bấm giữ, Then cột vào đúng trường ghi trên dòng ấy, đúng kiểu, đủ giá trị như trước hàng này. Given cột chờ nhiều hơn chỗ còn lại của trần 20, Then màn nói còn chỗ cho mấy trường và phải bỏ ít nhất mấy cột; nút giữ cả nhóm chưa nhận cho tới khi bỏ đủ, và mỗi cột có nút giữ riêng.
- AC-3: Given một cột trông như của người, When ở bước Ghép cột, Then nó được hỏi riêng, không nằm trong nút giữ cả nhóm, và màn nói cả sàn sẽ đọc được. Cột tên có chữ «DT» mà mọi ô đều là số dưới năm chữ số thì nằm trong nhóm; một ô khác đi là hỏi riêng.
- AC-4: Given còn cột chờ, When gọi cửa mở lần nạp, Then bị từ chối và không lần nạp nào sinh ra. When bấm Áp trên màn, Then màn nêu cột còn chờ, và số chỗ chặn đếm theo cột, không theo ô.
- AC-5: Given một cột mà luật chủ nhà nhận ra, When bấm giữ hay gửi thẳng lựa chọn «giữ», Then máy chủ từ chối như trước.
- AC-6: Given một tệp đã trả lời và Áp xong, When nạp lại tệp ấy, Then cột đã giữ vào đúng trường đã chọn, cột đã bỏ tự bỏ, không hỏi lại; trừ cột có số máy hay email nêu ở AC-10.
- AC-7: Given 87 tệp mẫu có đáp án, When ghép cột, Then mọi cột chuẩn ghép y như trước, và số lần bấm không quá bốn mỗi tệp khi sàn còn đủ chỗ.
- AC-8: Given gợi ý của AI hay dán khối vào lưới, When người dùng bỏ qua gợi ý hay chỉ dán, Then không trường riêng nào sinh ra.
- AC-9: Given một cột có tên mà số tăng đều, When ghép cột, Then nó không tự bỏ. Máy chỉ tự bỏ cột không tên, hoặc tên nói là số thứ tự («STT», «Số TT», «Số thứ tự», «Thứ tự», «No.», «#»).
- AC-10: Given một cột trùng tên trường riêng sàn đã có, When ghép cột, Then nó vào trường ấy, không hỏi, không chiếm thêm chỗ, và bước Ghép cột nói cột nào vào trường nào. Given trong ô có số máy hay email mà tên trường không nói tới loại ấy, Then cột về khối chờ, hỏi riêng, và giữ thì vào đúng trường cũ.
- AC-11: Given một cột có ô mang dữ liệu người, When được giữ, Then nó thành trường chữ và không ô nào nằm trong danh sách lựa chọn. Given một cột đã bỏ, Then `import_runs.columns` không mang lựa chọn hay ví dụ nào của nó.
- AC-12: Given luật `owner-column-never-imported` của ontology và trang wiki, When đọc lời của chúng, Then nói đúng điều sản phẩm làm, và bài đo đọc cả hai chỗ.

## Coverage

Trục: cột thành cột chờ bằng cách nào (máy không biết · vượt trần · trùng tên trong tệp · cột trục không ghép được mã · đổi cột cho trường · «Không phải» · bỏ qua gợi ý AI · trùng trường cũ nhưng có số máy) × trả lời (chưa · giữ · bỏ · hỏi lại) × cửa (xem trước · mở · ghi · mã cũ ghi dở).

Mỗi ca của vòng 4 NT-U chạy với ô là số máy, họ tên, một tên trơ, và giá.

## Vai × Màn

Không đổi quyền hay đường vào của vai nào, không màn mới.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — giữ hay bỏ cột lạ | chặn — không có mục Nạp tệp | được — giữ hay bỏ cột lạ | chặn — không có mục Nạp tệp |

## Out of scope

- Dọn trường riêng đã có từ trước hàng này.
- Trường người dùng tự tạo ở phần cài đặt.
- Nút đưa lại cột bị luật chủ nhà chặn nhầm.
- Tên người nằm trong từ điển của sàn (hàng riêng, Mốc 3).
- Che số máy trong ô của cột được giữ (NT-C4).
- Thư viện trường có sẵn (hàng riêng); hàng này chỉ chừa chỗ.

## Known limits

- Bấm giữ một cột có số máy thì số ấy vẫn vào, cho tới khi NT-C4 lên.
- Sàn đã có trường tên «Chủ», «Ghi chú» hay «Email» từ trước thì tên hay email chủ nhà ở cột trùng tên vẫn tự vào. Tệp mẫu có 3 cột như thế ở 3 trên 87 tệp.
- Cột ghi tên người mà cả tên cột lẫn ô đều không lộ nằm trong nhóm giữ chung.
- Cột máy đang hỏi «có phải trường chuẩn này không» mà người nạp bỏ qua thì chữ gốc vẫn nằm trong bản ghi lần nạp, như trước. Tệp mẫu có 12 cột ở 10 tệp.
- Chương trình khác gọi thẳng máy chủ và gửi sẵn lựa chọn «giữ» thì máy chủ coi là đã bấm.

## Lời hứa cũ được đổi (chủ kho duyệt ở câu 4 và câu 5)

- `nap-tep-ghep-cot-theo-chuan` AC-1, AC-4, AC-7, AC-8, AC-9: trường riêng chỉ sinh ra từ cột được bấm giữ.
- `nap-tep-ai-de-xuat` AC-3, vế Hỏi-4: bỏ qua gợi ý thì cột chờ bấm.
- `nap-tep-loi-excel-moi` AC-5: cột có tên mà số tăng đều thôi tự bỏ, trừ tên nói là số thứ tự.
