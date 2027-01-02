# Review findings: nap-tep-ten-cot-kieu-la (round 2)

## Trong hợp đồng

- **PLAIN_SHAPE chép lại luật ngày/khoảng năm của short-numbers.ts mà bỏ bước kiểm ngày, tháng, nên số tài khoản 6 chữ số sau dấu lạ vẫn rời máy** — `src/modules/imports/odd-forms.ts:180` · medium · AC: AC-1
  AGENTS.md: «Every business rule should live in exactly one place». Đầu tệp cũng viết «Nothing of either is written down a second time here». Nhưng PLAIN_SHAPE (dòng 180-181) là bản viết tay thứ hai của isDateOrYears (short-numbers.ts, chưa export) và đã lệch: nó nhận mọi [0-9]{1,2} làm ngày hoặc tháng, không đòi 1-31 và 1-12. Ở maskedAccount (dòng 204-209), khớp PLAIN_SHAPE thì `continue`, tức bỏ che.  Đã chạy headerToSend ở HEAD: - «STKー45-2034» ra nguyên «STKー45-2034»; «STKー45/2034» cũng đi nguyên. - «STK\u200b (45-2034)» đi nguyên. - Cùng số với gạch thường, «STK-45-2034» ra «STK-[STK]»; «STK 45-2034» ra «STK [STK]».  45 không phải tháng, nên đây không thể là «tháng/năm». AC-1 hứa che số tài khoản có chữ làm gạch hay khoảng trắng vô hình, với mọi cách chia nhóm. Nhóm A tới F ở «Còn hở» chỉ khai ngoặc, gạch dài, dấu bằng, gạch chéo gõ thường, không khai dạng «ー» này. E1 thử số thường sau dấu lạ chỉ với «120034» và một ca «12-00-34», nên không bắt được. Hướng sửa: dùng chung phép kiểm ngày và năm của short-numbers.ts, và kiểm tháng 1-12 cho dạng tháng/năm.
- **PLAIN_SHAPE và CURRENCY_NEXT là bản chép thiếu của luật ngày và danh sách đơn vị tiền, nên ngày và giá thường trong tên cột bị che oan** — `src/modules/imports/odd-forms.ts:182` · medium · AC: AC-2
  CURRENCY_NEXT viết tay «đ|k|tr|tỷ|ty|vnd|usd». Danh sách gốc MONEY ở short-numbers.ts là «tỷ|ty|triệu|trieu|tr|k|đồng|vnđ|đ|d|usd|vnd». Bản chép thiếu «đồng», «vnđ», «triệu», «trieu», «d». PLAIN_SHAPE cũng thiếu dạng năm đứng trước (YEAR_FIRST, tức 2026-10-09) mà isDateOrYears nhận. Trái quy ước «Every business rule should live in exactly one place» và trái chính câu đầu tệp.  Đã chạy headerToSend, so bản trước hàng này (tắt odd-forms) với HEAD: - «TKー125.000đ» giữ nguyên, nhưng «TKー125.000đồng» thành «TKー[STK]đồng», «TKー125.000 vnđ» thành «TKー[STK] vnđ», «TKー125.000 triệu» thành «TKー[STK] triệu». - «Tài khoản\u200b (125.000 đồng)» thành «Tài khoản ([STK] đồng)», dù bản gõ thường «Tài khoản (125.000 đồng)» được luật đã ký để nguyên. - «TKー09/10/2026» giữ nguyên, nhưng «TKー2026-10-09» thành «TKー[STK]»; «Tài khoản\u200b (2026-10-09)» thành «Tài khoản ([STK])».  AC-2 hứa tên cột có ngày, giá đi giống hệt trước, trừ các dạng ở «Che thừa». «Che thừa» chỉ khai ngày có ký tự vô hình ở giữa ngày, không khai các dạng trên. E2 chỉ có ca «đ» và «12/2025», nên xanh. Hướng sửa: export và dùng chung MONEY cùng isDateOrYears.
- **Email có dấu chấm kiểu ･ (U+FF65), ㆍ (U+318D), ⋅ hoặc ∙ trước đuôi .com vẫn đi nguyên, và không được khai ở «Còn hở»** — `src/modules/imports/odd-forms.ts:58` · medium · AC: AC-1
  Biểu thức DOT chỉ liệt kê `[.。｡․﹒]` và `[·•・‧]`. Nó thiếu ･ (bản nửa khổ của ・ đã có trong danh sách), thiếu ㆍ (chính tệp này coi là dấu chấm ở EACH_DOT_LETTER, dòng 32, nhưng chỉ cho số), và thiếu ⋅ U+22C5, ∙ U+2219. Vì vậy ODD_MAIL không khớp. Luật EMAIL của redact.ts cũng không khớp vì cần dấu chấm ASCII.  Đã chạy headerToSend của HEAD (gói bằng esbuild): - «mau@example･com» ra «mau@example･com» - «mau @ example･com» ra nguyên - «mau@exampleㆍcom» và «mau (at) gmailㆍcom» ra nguyên - «mau@example⋅com» và «mau@example∙com» ra nguyên  Cùng địa chỉ với ・ U+30FB, · hay • thì ra «[email]». Thử ngẫu nhiên 300.000 tên có email: 17.244 tên còn lọt. 16 cặp dấu @ và dấu chấm được in ra, tức toàn bộ các nhóm lọt, đều dùng ･.  Trái AC-1 («chữ dùng làm gạch hay chấm», email, «riêng hay trộn nhau»). Mục 3 của «Còn hở» chỉ khai dấu chấm lạ khi đuôi KHÔNG thuộc chín đuôi quen dùng; ở đây đuôi là com. Nhóm D cũng không nêu dạng này. Theo L2 của ADR 0056, lộ dữ liệu cá nhân chưa khai thì phải sửa hoặc để chủ kho quyết.  Mức độ thực tế: dạng gõ hiếm, và đã lọt từ trước hàng này, không phải lỗi mới sinh. Hướng sửa: thêm các dấu này vào DOT.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **paths của E2 thiếu read-file.ts, tệp chứa readTable mà phép đo gọi để lấy mọi tên cột**
  Người dùng thấy gì: Người dùng không thấy gì khác. Rủi ro là sau này phần đọc tệp thay đổi mà kết quả kiểm cũ vẫn được coi là còn đúng.
  Căn cứ: Không lộ dữ liệu và không đổi hành vi hôm nay; chỉ ảnh hưởng độ tin của bằng chứng kiểm về sau, sửa rẻ khi có dịp.
  file: `_acceptance/nap-tep-ten-cot-kieu-la/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Email có ngoặc quanh tên hoặc quanh tên miền, kèm dấu cách quanh @, vẫn đi nguyên và chưa khai**
  Người dùng thấy gì: Nếu tên cột ghi email có ngoặc quanh tên hoặc quanh tên miền và có dấu cách quanh @, địa chỉ ấy vẫn được gửi nguyên cho Claude khi hỏi nghĩa của cột.
  Căn cứ: Có lộ địa chỉ email, nhưng cách viết này hiếm, đã lọt từ trước và không phải lỗi mới, nên ghi thành hạn chế đã biết để người ký nhìn thấy.
  file: `src/modules/imports/odd-forms.ts`
  severity: low
  Đề xuất: known-limits

- **Hình 5 (tuyên quét LỚP, chỉ có điểm-case): chín đuôi email quen dùng nhưng bài chỉ thử com, vn, io, org**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này việc che một số đuôi email hoặc chữ giống chữ Latin bị hỏng thì bài kiểm không báo, và địa chỉ có thể bị gửi đi mà không ai biết.
  Căn cứ: Hiện không lộ dữ liệu; đây chỉ là lưới an toàn còn thưa cho những lần sửa sau, bổ sung được với chi phí thấp.
  file: `tests/nap-tep-ten-cot-kieu-la.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (tuyên quét LỚP, chỉ có điểm-case): «mọi dấu», «chữ làm dấu» chỉ gồm các chữ chọn tay, 12 chữ làm dấu trong luật không có ca nào**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này việc che số viết với một trong mười hai chữ làm dấu này bị hỏng thì bài kiểm không báo, và số điện thoại có thể bị gửi đi.
  Căn cứ: Hiện không lộ dữ liệu; chỉ là độ phủ của bài kiểm cho những lần sửa sau, bổ sung được với chi phí thấp.
  file: `tests/nap-tep-ten-cot-kieu-la.test.ts`
  severity: medium
  Đề xuất: known-limits

- **paths của E1 và E3 thiếu suggest.ts và unicode-numerals.ts, hai tệp mà phép đo thật sự chạy qua (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay người dùng không thấy gì khác. Về sau, nếu phần gửi tên cột đổi, kết quả kiểm tra cũ có thể vẫn được coi là còn đúng và để lọt số liên hệ mà không ai hay.
  Căn cứ: Bản đang ship không lộ thêm dữ liệu vì chỗ thiếu này; nó chỉ làm yếu việc phát hiện lỗi về sau và bổ sung sau thì rẻ.
  file: `_acceptance/nap-tep-ten-cot-kieu-la/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Nhánh from === "*" trong pha.config.ts là mã chết chép từ hồ sơ khác (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì: đây chỉ là một đoạn thừa trong công cụ kiểm tra, không bao giờ chạy.
  Căn cứ: Không ảnh hưởng sản phẩm, dữ liệu hay kết quả chấm, nên sửa riêng không đáng công.
  file: `_acceptance/nap-tep-ten-cot-kieu-la/rang/pha.config.ts`
  severity: low
  Đề xuất: wont-fix

- **paths của E1 và E3 thiếu suggest.ts và unicode-numerals.ts, nên bằng chứng cũ có thể được dùng lại sau khi mã được đo đã đổi (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay người dùng không thấy gì khác. Nếu sau này cách gửi tên cột hoặc cách đọc chữ số đổi, kiểm tra cũ có thể không chạy lại và số liên hệ lọt đi mà không bị phát hiện.
  Căn cứ: Không lộ dữ liệu ở bản này; rủi ro chỉ đến khi có thay đổi sau và bổ sung khai báo thì rẻ.
  file: `_acceptance/nap-tep-ten-cot-kieu-la/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình 5 (tuyên quét LỚP, chỉ có điểm-case): chữ O/I Armenia, iota Hy Lạp và palochka Nga không có ca nào (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay người dùng không bị ảnh hưởng bởi chỗ này. Nhưng nếu sau này việc che các chữ Armenia, Hy Lạp hay Nga ít gặp bị hỏng, không bài kiểm tra nào báo và số liên hệ viết kiểu đó sẽ rời máy.
  Căn cứ: Đây là lỗ ở lưới kiểm tra chứ chưa phải lộ dữ liệu, thêm ca sau rẻ; người ký nên biết lời hứa về các chữ này chưa được bài kiểm tra canh.
  file: `tests/nap-tep-ten-cot-kieu-la.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (số assert không bằng số phần tử): ma trận trộn khai 86.016 tên nhưng chỉ đòi hơn 40.000 (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì hôm nay. Về sau bài kiểm tra có thể mất gần một nửa số trường hợp mà vẫn báo đạt, và con số đã khai rộng hơn thứ thật sự được thử.
  Căn cứ: Không ảnh hưởng hành vi hay dữ liệu ở bản này, chỉ làm con số bằng chứng kém chắc, và siết lại sau rất rẻ.
  file: `tests/nap-tep-ten-cot-kieu-la.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
