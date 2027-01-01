# Review findings: chep-1-o-gui-khach (round 1)

## Trong hợp đồng

- **Một số điện thoại vẫn ra chữ gửi khách (chi tiết được giữ lại)** — `src/modules/sharing/contact-check.ts` · medium · AC: AC-1, AC-8
  Đã chữa trước vòng hai. Phiên làm việc đã rút gọn mục này sau khi máy viết xong; chi tiết giữ ở sổ riêng tới khi bản chữa lên bản thật. Dấu băm sha256 của bản đủ tệp này: 987af02c1f0f11028930aa0be460dbd6d86529b0abe1197459050a356cc54161.
- **Ngưỡng thật là 6 chữ số khi đứng sau «TK/STK/acc», trái với luật ontology và AC-7 ghi 9 chữ số** — `src/modules/sharing/contact-check.ts:5` · low · AC: AC-6
  `MARKS` gồm `REDACT_MARKS.account`, mà `redactText` gắn dấu này cả cho dãy từ 6 chữ số khi trước nó là stk/tk/tài khoản/account/acc (LABELLED_ACCOUNT_DIGITS = 6 trong src/modules/imports/redact.ts). Ontology `no-contact-in-customer-text` (ontology/entities/Unit.yaml:175), quyết định 0117 và hợp đồng đều chỉ nói «từ 9 chữ số»; Notes của hợp đồng còn khẳng định AC-7 đúng với tên có dưới 9 chữ số đứng liền. Đã chạy thử: buildingName «Toà TK 24-26-28» và «TK 123456» đều bị bỏ cả ô (heldBack = [building]). Nguồn sự thật về nghiệp vụ vì vậy không khớp hành vi của mã. Cần ghi ngưỡng 6 chữ số sau nhãn tài khoản vào ontology, 0117 và hợp đồng, hoặc không tính trường hợp ấy.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hàm cục bộ `publicUnit` che tên hàm công khai và ghi Map như tác dụng phụ**
    Người dùng thấy gì: Người dùng hiện không thấy gì khác. Rủi ro là lần sửa sau có thể vô tình làm mất câu báo ô bị bỏ.
    Căn cứ: Hôm nay không lộ hay mất dữ liệu, chỉ là chỗ dễ sai cho người sửa sau và dọn lại thì rẻ.
    file: `src/modules/sharing/customer-copy.ts`
    severity: low
    Đề xuất: known-limits

- **Trạng thái mới «có ô bị bỏ» chưa khai trong sổ màn inventory và inbox**
    Người dùng thấy gì: Người gửi vẫn thấy câu báo bình thường. Chỉ tài liệu thiết kế của hai màn chưa ghi trạng thái này.
    Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, và bổ sung tài liệu sau rất rẻ.
    file: `design/screens/inventory.yaml`
    severity: low
    Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): phép đo AC-5 của trang và của chữ gửi không bắt được con số diện tích bị lọt**
    Người dùng thấy gì: Người dùng hiện không bị ảnh hưởng. Nếu sau này con số quá lớn ở diện tích hay phòng ngủ lọt vào dữ liệu của phần gửi khách, một trong các bài kiểm sẽ không báo.
    Căn cứ: Hôm nay chưa lộ gì và vẫn còn bài kiểm khác giữ luật chặn, nhưng đây là chỗ hở trong phép đo về số lọt ra khách và siết lại thì rẻ.
    file: `tests/chep-1-bao-nguoi-gui.test.tsx`
    severity: medium
    Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): ca «Chép tất cả» vẫn xanh khi chữ chép không có căn nào**
    Người dùng thấy gì: Người dùng hiện không bị ảnh hưởng. Nếu sau này «Chép tất cả» chép ra chữ thiếu hết các căn, ca kiểm này sẽ không phát hiện.
    Căn cứ: Không lộ dữ liệu, người gửi dễ thấy ngay khi dán chữ, và thêm câu kiểm sau rất rẻ.
    file: `tests/chep-1-bao-nguoi-gui.test.tsx`
    severity: low
    Đề xuất: known-limits

- **Hình dạng 4 (âm-tính-một-mình): ca «giá trị lấy từ danh mục cũng bị xét» xanh cả khi danh mục không hề được đọc**
    Người dùng thấy gì: Người dùng hiện không bị ảnh hưởng. Phép kiểm cho số lấy từ danh mục chưa chứng minh được rằng danh mục thật sự được đọc và xét.
    Căn cứ: Chưa thấy lộ hay mất dữ liệu, chỉ là phép đo yếu và bổ sung sau rất rẻ.
    file: `tests/chep-1-chan-o.test.ts`
    severity: medium
    Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): E1 hứa bốn ô × bốn đường vào, bài trên Postgres chỉ có 8 ô rời**
    Người dùng thấy gì: Người dùng hiện không bị ảnh hưởng. Một số cách nhập, nhất là diện tích và phòng ngủ khi nạp tệp, chưa được kiểm từ đầu đến cuối.
    Căn cứ: Chưa thấy số nào lọt và việc chặn nằm ở chỗ dựng chữ chung, nhưng lời hứa quét đủ chưa được đo hết; người ký nên biết khi nhận.
    file: `tests/db/chep-1.db.test.ts`
    severity: medium
    Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
