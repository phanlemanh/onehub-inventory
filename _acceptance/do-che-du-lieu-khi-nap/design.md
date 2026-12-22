# Thiết kế: bài đo tốc độ nạp tệp chốt rằng luật che có chạy

Hàng Ngoài-6 của 18d (chủ kho chọn «mở hợp đồng mới» ở Cổng Bằng chứng 21/12). Dãy U, đợt studio.

## Vấn đề

`tests/nhap-tep-gia-tri-nhom-toc-do.test.ts` (NT-C2, S4-r5) có ca «the redaction rule runs once per spelling a question
looks up, not once per cell». Ca chỉ so số lần gọi luật che ở tệp 500 dòng với tệp 2000 dòng: `expect(large).toBe(small)`.
Nếu bước đọc tệp (`markTable`, `src/modules/imports/table.ts`) thôi gọi luật che hẳn, cả hai số là 0 và ca vẫn xanh.
Đó là hình dạng «âm tính một mình» trong sổ lớp lỗi: một bài đo tốc độ đứng canh một luật về dữ liệu cá nhân mà không
có lúc nào đỏ khi luật biến mất.

Trong bước đọc tệp, luật che không viết dấu che lên màn của người nạp: nó QUYẾT ô nào có thể mang số điện thoại hay
tên người. Ô ấy giữ câu hỏi riêng, không vào nhóm và không có nút trả lời chung (`table.ts`, chú thích «A cell that may
hold a phone number or a name keeps its own question, out of every group (AC-1)»). Vậy chứng cứ rằng luật che có chạy,
nhìn từ ngoài, là: ô mang số điện thoại không bị gộp.

## Cách làm (chỉ trong tệp bài kiểm)

1. Ca đếm hiện có giữ nguyên lời ghim cũ và thêm một chốt: số lần gọi ở tệp nhỏ phải lớn hơn 0, lời ghim
   «redaction never ran». Hai chốt viết thành một hàm thuần `redactionCostFault(small, large)` trả lời ghim của lỗi
   đầu tiên, hay không gì khi đạt; ca gọi hàm ấy.
2. Ca dương mới: cùng bộ dựng tệp (`rowsOf`, `layerWith`), chèn một ô loại căn `0900 000 012` vào tệp 500 dòng và tệp
   2000 dòng. Ở cả hai cỡ: ô ấy có câu hỏi riêng của nó, không `spellings`, không `options` (không vào nhóm), và số lần
   gọi luật che bằng nhau và lớn hơn 0. Hàm thuần `phoneFault(table)` trả lời ghim «personal cell grouped» hay
   «personal cell not asked».
3. Chiều đỏ ngay trong tệp: bản giả của `@/modules/imports/redact` (đã có để đếm) thêm một công tắc `calls.off`. Bật
   công tắc thì bản giả trả nguyên chữ và không đếm — y như bước đọc không gọi luật che. Hai ca tự kiểm bật công tắc,
   chạy đúng hai hàm trên cùng bộ dựng tệp, và đòi nhận đúng lời ghim: «redaction never ran» và «personal cell
   grouped». Hai ca ấy cũng chốt hai lời ghim còn lại trên cùng bộ dựng: `redactionCostFault(n, 4n)` báo «redaction
   runs on every cell of the file» (n là số đếm thật của tệp nhỏ), và `phoneFault` trên bảng thật đã bỏ câu hỏi của ô
   số điện thoại báo «personal cell not asked». Công tắc tắt lại trong `finally`.
4. Tệp còn sáu ca, tên ghim trong bộ đo của hồ sơ; bộ đo đỏ khi số ca đạt khác sáu hay một tên vắng.

Không sửa `src/`: luật che (`redact.ts`) và bước đọc (`table.ts`) giữ nguyên. Vùng của hàng chỉ gồm tệp bài kiểm và hồ
sơ.

Bộ đo vùng (E5) lấy gốc so bằng `git merge-base HEAD origin/main`; trước đó nó đòi mọi cha của commit gộp trên nhánh
là tổ tiên của `origin/main`, không thì đỏ với lời riêng «origin/main cũ hơn nhánh».

## Lối đã bỏ

- Phá luật che trong một bản chép tạm của kho rồi chạy lại ca (như ca phá thử của 18a, 18d): làm được mà không đổi tệp
  nào ngoài vùng, nên đây là một lựa chọn, không phải lối chết. Không chọn vì chiều đỏ trên mã thật của AC-1 đã có sẵn
  (bước đọc thôi gọi luật che thì số đếm là 0, đúng điều công tắc dựng lại), còn công tắc chỉ cần chứng hai hàm kiểm
  đọc đúng lời ghim — rẻ hơn một bản chép cây và một lượt chạy thứ hai.
- Ghim đúng số lần gọi (ví dụ đúng 1): số ấy đổi mỗi khi bộ dựng tệp thêm một cách viết mà câu hỏi tra tới, nên bài đo
  sẽ đỏ vì lý do không phải dữ liệu cá nhân. «Lớn hơn 0» cộng «bằng nhau ở hai cỡ» cộng ca dương đủ cho lời hứa.
- Đòi dấu che `[SĐT]` trên câu hỏi: bước đọc cố ý giữ chữ gốc cho người nạp (đó là tệp của chính họ); dấu che chỉ áp
  khi dữ liệu rời máy (`send-rule.ts`, bài kiểm rò rỉ riêng). Đòi dấu che ở đây là đo sai lời hứa.

## Đặc tả UX

Không có: hàng không chạm màn nào (sổ quyết định, dòng «bỏ đặc-tả-UX»).
