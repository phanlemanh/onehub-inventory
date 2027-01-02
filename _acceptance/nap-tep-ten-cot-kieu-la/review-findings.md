# Review findings: nap-tep-ten-cot-kieu-la (round 1)

## Trong hợp đồng

- **Luật nhận «từ chỉ tài khoản» và hai ngưỡng bị chép lại, đã lệch với redact.ts nên số tài khoản 6 chữ số vẫn rời máy** — `src/modules/imports/odd-forms.ts:26` · medium · AC: AC-1
  AGENTS.md: «Every business rule should live in exactly one place». Tệp mới tự viết ACCOUNT_LABEL, SHORTEST_ACCOUNT = 6 và SHORTEST_MASKED = 7. Trong khi đó redact.ts:81 đã có ACCOUNT_LABEL và LABELLED_ACCOUNT_DIGITS (chưa export), còn short-numbers.ts:10 đã export LONG_DIGITS = 7. Hai bản ACCOUNT_LABEL đã lệch: redact.ts so trên fold(before) nên bỏ qua dấu, bản mới so đúng chữ «tài khoản» hoặc «tai khoan». Đã chạy headerToSend ở HEAD: «Tài khỏan 120034» ra «Tài khỏan [STK]», «Tài khoản 12ー00ー34» ra «Tài khoản [STK]», nhưng «Tài khỏan 12ー00ー34», «Tài khỏan 一二三四五六» và «Taì khoản 12ー00ー34» đi nguyên. Cách đặt dấu khác là lỗi gõ thường gặp và luật gốc đã đỡ được. Dạng này không khai ở «Còn hở» của hợp đồng. Nên dùng chung một luật nhãn và một bộ ngưỡng, ví dụ export từ redact.ts và short-numbers.ts; OOS-2 cấm đổi redact.ts nên cách export cần được nêu rõ.
- **Số tài khoản 6 chữ số có nhãn, gõ bằng chữ O lạ, vẫn đi nguyên và không được khai ở «Còn hở»** — `src/modules/imports/odd-forms.ts:69` · medium · AC: AC-1
  Nhánh SHORTEST_ACCOUNT cho dãy 6 chữ số sau «STK» qua bước đổi dạng, nhưng plainFigure chỉ đổi О Nga hay Hy Lạp thành O Latin, không thành 0. Sau đó DIGIT_RUN của redact.ts không đọc O là 0, còn maskHeaderNumbers chỉ che từ 7 chữ số, nên không luật nào che. Đã chạy ở HEAD: «STK 120034», «STK 12ー00ー34» và «STK 一二三四五六» đều ra «STK [STK]», nhưng «STK 12ОО34», «STK 1234О6» và «STK О12345» đi nguyên. AC-1 hứa che số tài khoản viết bằng chữ O của bảng chữ Nga, Hy Lạp, Armenia; luật ai-send-allow-list ở ontology cũng nói «an account ... in it is masked». Mục 4 của «Còn hở» chỉ khai số 6 chữ số có tên ngân hàng chen giữa, số không có nhãn và số dưới 6 chữ số. E1 và E4 không có ca nào cho dạng này. Chữ O Latin («STK 12OO34») đã lọt từ trước hàng này. Theo luật L2 của wiki/decisions/0056, lộ dữ liệu cá nhân ngoài hợp đồng phải sửa trong vòng hoặc để chủ kho quyết, không tự ghi thành giới hạn đã biết.
- **FIGURE bỏ sót chữ «i» Latin thường: cả số điện thoại trộn O Nga với «i» đi nguyên** — `src/modules/imports/odd-forms.ts:13` · medium · AC: AC-1
  FIGURE liệt kê «OoIl» cùng các chữ giống O/I của bảng chữ khác, nhưng thiếu «i» Latin thường. Luật che nó chuẩn bị đầu vào cho (short-numbers.ts, LETTERS_FOR_1 = "IiＩｉlｌ") lại đọc «i» là 1. Vì vậy NUMBER_RUN bị cắt tại «i»; mỗi mảnh dưới 7 chữ số, plainNumber trả về nguyên và chữ О Nga không được đổi.  Đã chạy headerToSend thật: - «О9ОО i2О ООО» (О Nga) đi ra nguyên «О9ОО i2О ООО»; cùng số với O Latin «O9OO i2O OOO» ra «[STK]». - «О38 i25 ОО12» đi nguyên; bản O Latin «O38 i25 OO12» ra «[STK]». - «Liên hệ О9ОО i23 ООО» đi nguyên.  Trái AC-1 (chữ O, I lạ, «riêng hay trộn nhau», mọi cách chia nhóm) và không có trong «Còn hở». Bộ 140 kiểu chỉ thử «l» và «I» Latin nên không bắt được. Hướng sửa: thêm «i» vào FIGURE để tập chữ khớp với short-numbers.ts.
- **Chữ dùng làm gạch đứng giữa nhãn «STK» và số làm số tài khoản 6 chữ số đi nguyên** — `src/modules/imports/odd-forms.ts:27` · medium · AC: AC-1
  ACCOUNT_LABEL kết thúc bằng [^\p{L}\p{N}]*$, nên không nhận các chữ làm dấu của SIGN_LETTER (ー, ˉ, ㅡ... thuộc \p{L}) nằm giữa nhãn và số. NUMBER_RUN bắt đầu ở hình số đầu tiên, nên dấu đứng trước đó cũng không được đổi thành «-». Do vậy cả điều kiện nhãn ở đây lẫn ACCOUNT_LABEL của redact.ts đều trượt.  Đã chạy headerToSend thật: - «STKー123456», «STK ー 123456», «TKー123456», «STKˉ123456» đều đi nguyên. - Viết bằng gạch thường, «STK-123456» ra «STK-[STK]» và «STK - 123456» ra «STK - [STK]».  AC-1 nêu đích danh «chữ dùng làm gạch hay chấm», và dạng này không có trong «Còn hở». Cùng chữ ー đặt giữa các chữ số («STK: 1234ー56») thì được che, nên đây là lỗ ở chỗ nối nhãn với số.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **paths của E1 và E3 thiếu suggest.ts và unicode-numerals.ts, hai tệp mà phép đo thật sự chạy qua**
  Người dùng thấy gì: Hôm nay người dùng không thấy gì khác. Về sau, nếu phần gửi tên cột đổi, kết quả kiểm tra cũ có thể vẫn được coi là còn đúng và để lọt số liên hệ mà không ai hay.
  Căn cứ: Bản đang ship không lộ thêm dữ liệu vì chỗ thiếu này; nó chỉ làm yếu việc phát hiện lỗi về sau và bổ sung sau thì rẻ.
  file: `_acceptance/nap-tep-ten-cot-kieu-la/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Nhánh from === "*" trong pha.config.ts là mã chết chép từ hồ sơ khác**
  Người dùng thấy gì: Người dùng không gặp gì: đây chỉ là một đoạn thừa trong công cụ kiểm tra, không bao giờ chạy.
  Căn cứ: Không ảnh hưởng sản phẩm, dữ liệu hay kết quả chấm, nên sửa riêng không đáng công.
  file: `_acceptance/nap-tep-ten-cot-kieu-la/rang/pha.config.ts`
  severity: low
  Đề xuất: wont-fix

- **paths của E1 và E3 thiếu suggest.ts và unicode-numerals.ts, nên bằng chứng cũ có thể được dùng lại sau khi mã được đo đã đổi**
  Người dùng thấy gì: Hôm nay người dùng không thấy gì khác. Nếu sau này cách gửi tên cột hoặc cách đọc chữ số đổi, kiểm tra cũ có thể không chạy lại và số liên hệ lọt đi mà không bị phát hiện.
  Căn cứ: Không lộ dữ liệu ở bản này; rủi ro chỉ đến khi có thay đổi sau và bổ sung khai báo thì rẻ.
  file: `_acceptance/nap-tep-ten-cot-kieu-la/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình 5 (tuyên quét LỚP, chỉ có điểm-case): chữ O/I Armenia, iota Hy Lạp và palochka Nga không có ca nào**
  Người dùng thấy gì: Hôm nay người dùng không bị ảnh hưởng bởi chỗ này. Nhưng nếu sau này việc che các chữ Armenia, Hy Lạp hay Nga ít gặp bị hỏng, không bài kiểm tra nào báo và số liên hệ viết kiểu đó sẽ rời máy.
  Căn cứ: Đây là lỗ ở lưới kiểm tra chứ chưa phải lộ dữ liệu, thêm ca sau rẻ; người ký nên biết lời hứa về các chữ này chưa được bài kiểm tra canh.
  file: `tests/nap-tep-ten-cot-kieu-la.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (số assert không bằng số phần tử): ma trận trộn khai 86.016 tên nhưng chỉ đòi hơn 40.000**
  Người dùng thấy gì: Người dùng không gặp gì hôm nay. Về sau bài kiểm tra có thể mất gần một nửa số trường hợp mà vẫn báo đạt, và con số đã khai rộng hơn thứ thật sự được thử.
  Căn cứ: Không ảnh hưởng hành vi hay dữ liệu ở bản này, chỉ làm con số bằng chứng kém chắc, và siết lại sau rất rẻ.
  file: `tests/nap-tep-ten-cot-kieu-la.test.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/9 lỗi rơi vào file không bộ đo nào phủ (_acceptance/nap-tep-ten-cot-kieu-la/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
