---
schema_version: 1
feature: Nạp tệp — bước Ghép cột nói rõ cột nào bị chặn, vì sao, và cách đi tiếp
slug: ghep-cot-noi-ro-ly-do-chan
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [nhap-tep]
status: signed-off
design_doc: docs/superpowers/specs/2026-12-13-ghep-cot-noi-ro-ly-do-chan-design.md
approved_by: Manh Phan
approved_at: 2026-12-13
---

# Acceptance Contract: ghep-cot-noi-ro-ly-do-chan

## Context

Ở bước Ghép cột của màn Nạp tệp, một cột người nạp muốn giữ làm trường riêng có thể bị máy chủ từ chối: tên đã có chỗ khác
dùng, hay sàn đã đủ 20 trường riêng. Màn vẫn ghi «Giữ nguyên», vẫn nói «Không còn câu nào», rồi nút Áp bị chặn mà không nói cột
nào, vì sao. Tệp có từ ba cột trùng tên cũng kẹt như vậy. Hàng này làm màn nói ra và cho lối đi tiếp, đồng thời đưa các chữ
«trường riêng», «chủ nhà» viết tay của bước này về bảng nhãn.

Source input: lượt chấm của `nap-tep-ghep-cot-theo-chuan` (lỗi AC-4, Ngoài-2, Ngoài-3 trong `review-findings.md`); chủ kho chọn
mở một hàng nối gom cả ba, giao qua giám sát đợt macbook ngày 13/12/2026.

## Criteria

- AC-1: Given tệp có cột «Giá chào» và cột «Giá gốc», máy lấy giá từ «Giá chào», When người nạp chọn «Giá gốc» cho dòng Giá chào, Then cột «Giá chào» vào nhóm «giữ làm trường riêng», hàng của nó ghi «lưu tên «Giá chào (tệp)»», không thêm câu nào, và sau khi Áp sàn có trường riêng tên «Giá chào (tệp)» mang đúng chữ của từng dòng. (cross-layer) (Theo Hỏi-1, lối B; chọn lối A thì cột ấy thành một dòng «Chặn» với nút «Giữ với tên «Giá chào (tệp)»», bấm xong mới vào nhóm.)
- AC-2: Given tệp có ba, bốn hay năm cột cùng tên «Lưu ý» khác giá trị, When người nạp bấm «Giữ làm trường riêng» ở mỗi dòng còn hỏi, mỗi dòng một lần, Then không dòng nào hỏi lại, câu hỏi không chuyển sang cột khác, mỗi cột giữ một tên riêng («Lưu ý», «Lưu ý (tệp)», «Lưu ý (tệp 2)»…), và sau khi Áp giá trị của cột nào nằm trong trường của cột ấy. (cross-layer)
- AC-3: Given một cột bị máy chủ từ chối làm trường riêng, hay hai cột cùng vào một trường riêng sàn đang dùng, When bước Ghép cột hiện, Then cột ấy không nằm trong nhóm «giữ làm trường riêng» và không mang dấu «Giữ nguyên»; nó có một dòng riêng trong bảng với tên cột, ba ví dụ, dấu «Chặn» và câu nói đúng lý do của nó: tên nào đã có chỗ khác dùng, sàn đã đủ 20 trường riêng (tính cả cột mới của tệp này), hay hai cột cùng vào một trường; «Còn N câu» tính cả dòng ấy.
- AC-4: Given một dòng «Chặn» như AC-3, When người nạp bấm nút của dòng, Then dòng ấy hết chặn: «Giữ với tên «…»» giữ cột với tên còn trống, «Bỏ cột» bỏ cột; sàn đã đủ 20 trường riêng thì dòng chỉ có «Bỏ cột», kể cả khi lý do là hai cột cùng một trường; không nút nào của dòng dẫn tới một lần chặn nữa; không còn chỗ chặn nào thì nút Áp dùng được. (cross-layer) (Theo Hỏi-3: chọn lối kia thì dòng có thêm nút «Giữ chữ gốc».)
- AC-5: Given còn cột bị chặn như AC-3, When người nạp tới bước Xem trước và bấm Áp, Then không gì được ghi, câu báo gọi tên từng cột bị chặn và bảo về bước Ghép cột; chỗ chặn khác (ví dụ mã quá dài) vẫn nhận câu cũ. (cross-layer)
- AC-6: Given một cột giữ làm trường riêng với tên khác tên cột trong tệp (máy thêm «(tệp)», hay tên cột dài hơn 40 ký tự bị cắt), When người nạp mở nhóm «giữ làm trường riêng», Then hàng của cột ghi tên sẽ lưu; tên giống tên cột thì không ghi thêm gì.
- AC-7: Given các câu của màn Nạp tệp, When bảng nhãn đổi chữ của khái niệm «Trường riêng» hay «Chủ nhà của căn», Then mọi câu của màn đổi theo: không câu nào trong mã của màn (`src/modules/imports/ui` và `src/app/(app)/nhap-tep`) viết tay «trường riêng» hay «chủ nhà», kể cả chữ thường, và có bài kiểm đỏ khi ai viết tay lại. (Theo Hỏi-2: dòng gập của cột chủ nhà đọc «N cột hồ sơ chủ nhà của căn».)
- AC-8: Given các tệp thử có đáp án và các tệp của hàng trước, When nạp mà không có cột nào bị từ chối, Then máy ghép cột, đếm câu và ghi dữ liệu y như trước hàng này; trường riêng thứ 21 và tên trùng do lời gọi tự gửi vẫn bị máy chủ từ chối; ở 1024 và 1440 không chữ tràn khỏi ô và trang không cuộn ngang, kể cả khi dòng gập dài nhất. (cross-layer)

## Vai × Màn

Không đổi vai nào vào màn nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — xử dòng chặn | chặn — không có mục Nạp tệp | được — xử dòng chặn | chặn — không có mục Nạp tệp |

## Coverage

Trục quét bằng tay (xem dòng `descope` «bỏ coverage-scan»); mỗi ô có một ca có số trong ma trận E1 hay E2.

- Trục lối dẫn tới trường riêng: đổi cột ở một dòng · «Không phải» · «Giữ làm trường riêng» · lời gọi tự gửi tên [thước CE: ba chỗ gọi `asCustom` trong `column-mapping.tsx` và nhánh `newField` của `matchColumns`] → AC-1, AC-2, AC-3.
- Trục lý do từ chối: tên trùng trường chuẩn · trùng nhãn của sàn · trùng trường đang dùng · trùng cột khác của tệp · tên trống · tên quá dài · đủ 20 trường · đủ 20 vì cột mới của chính tệp (19 + 2) · vừa trùng tên vừa đủ 20 · hai cột một trường đang dùng × đủ 20 [thước CE: kiểu `FieldProblem` của `company-config/rules.ts`; kiểu và lựa chọn sai không tới được từ màn; tên trống và tên quá dài chỉ tới từ một lời gọi tự gửi, vì màn tự đặt «Cột N» và tự cắt 40 chữ, nên chúng có ca ở E1, không có câu riêng ở AC-3] → AC-3, AC-4.
- Trục số cột trùng tên: 2 · 3 · 4 · 5, và hai tên dài trùng 40 ký tự đầu → AC-2, AC-6.
- Trục nơi thấy: bảng · nhóm gập · số câu · nút Áp · dữ liệu sau khi Áp → AC-1, AC-3, AC-5.
- Trục tương thích: mọi tệp thử có đáp án, mọi bài cũ của màn và của máy chủ → AC-8.

## Out of scope

- Nới trần 20 trường riêng. Giữ chữ gốc cho cột người vừa đổi khi sàn đã đủ trường là lối kia của Hỏi-3.
- Cho người nạp tự gõ tên trường riêng ở bước này: đổi tên làm ở Cài đặt sàn như hôm nay.
- Số trên nút «Tiếp (N)»: vẫn là số câu của cả hai bước do máy chủ trả.
- Ngoài-1, Ngoài-4, Ngoài-5 của hàng trước (hạn chế đã chọn để lại).
- Đưa chữ «chủ nhà» viết tay ở các màn khác (Hồ sơ căn, Liên hệ) về bảng nhãn.

## Notes

- Không đổi `ontology/`, cơ sở dữ liệu, cửa `/api/v1/imports`. Phản hồi xem trước có thêm hai trường tuỳ chọn cho mỗi cột.
- Câu «N cột hồ sơ chủ nhà» đổi thành «N cột hồ sơ chủ nhà của căn»: bảng nhãn chỉ có nhãn ấy cho khái niệm này; một dòng ghim của
  bài kiểm cũ đổi theo.
- Bản nháp lời sửa đã dựng để chụp ảnh trước cổng, chưa commit; chiều đỏ đo trên mã của main c035631c.
- Ngoài-1 (máy định tuyến 2026-12-13, đề xuất S4 known-limits): Một vài loại dòng chờ người xử lý (dòng hoà, dòng chủ nhà, cột chưa rõ) chưa có bài kiểm riêng bảo đảm số «Còn N câu» khớp số dòng được tô. Nếu sau này có chỗ lệch, người dùng có thể thấy số câu không khớp với các dòng đang chờ. — `tests/ghep-cot-noi-ro-ly-do-chan-man.test.tsx`
- Ngoài-3 (máy định tuyến 2026-12-13, đề xuất S4 known-limits): Chữ «Chặn» trên dòng bị chặn có thể khó đọc hơn mức chuẩn ở chế độ tối mà bài kiểm thử hiện chưa chắc bắt được. Màn vẫn hoạt động và người nạp vẫn xử lý được dòng ấy. — `tests/e2e-db/ghep-cot-noi-ro-ly-do-chan.spec.ts`
- Ngoài-4 (máy định tuyến 2026-12-13, đề xuất S4 known-limits): Cùng một cột có thể được đề xuất tên khác nhau tùy đường đi, trong vài ca hiếm như tên cột rất dài hoặc từ ba cột trùng tên trở lên. — `src/modules/imports/mark.ts`
- Ngoài-5 (máy định tuyến 2026-12-13, đề xuất S4 known-limits): Một bài kiểm được ghi là sẽ đỏ khi hỏng nhưng thực ra không có phép phá nào chứng minh điều đó. Người dùng không thấy gì khác đi. — `_acceptance/ghep-cot-noi-ro-ly-do-chan/evals.yaml`
- Ngoài-6 (máy định tuyến 2026-12-13, đề xuất S4 known-limits): Nhật ký chứng minh bài kiểm từng đỏ trước khi sửa chưa nằm trong bản đã commit, nên vòng chấm trên bản đó không mở được. Sản phẩm không đổi. — `_acceptance/ghep-cot-noi-ro-ly-do-chan/evals.yaml`
- Ngoài-7 (máy định tuyến 2026-12-13, đề xuất S4 known-limits): Thẻ tiêu chí đưa ba điều sản phẩm sẽ làm vào nhóm «Sẽ KHÔNG làm», có thể làm chủ kho hiểu nhầm khi duyệt. — `_acceptance/ghep-cot-noi-ro-ly-do-chan/card-plain.json`
- Ngoài-11 (máy định tuyến 2026-12-13, đề xuất S4 known-limits): Khi tệp có nhiều cột «Lưu ý», bài kiểm chỉ đối chiếu tên của một cột, nên lệch tên ở hai cột còn lại có thể không bị bắt. — `tests/ghep-cot-noi-ro-ly-do-chan-man.test.tsx`
- Ngoài-12 (máy định tuyến 2026-12-13, đề xuất S4 known-limits): Khi hai cột cùng vào một trường đang dùng, bài kiểm chỉ xác nhận một cột bị chặn, nên có thể sót trường hợp cột kia không hiện đúng lý do hay nút. — `tests/ghep-cot-noi-ro-ly-do-chan.test.ts`
- Ngoài-13 (máy định tuyến 2026-12-13, đề xuất S4 known-limits): Bài kiểm kiểm tên trường riêng trong một sàn trống, nên chưa chứng minh được tên máy đặt không trùng nhãn trường chuẩn của sàn thật. — `tests/ghep-cot-noi-ro-ly-do-chan.test.ts`
- Ngoài-1 (máy định tuyến 2026-12-13, đề xuất S4 known-limits): Khi tệp không có cột mã căn mà lại có một cột máy chưa hiểu, màn báo «Còn 1 câu». Người nạp trả lời xong thì hiện thêm một câu hỏi mới nên số câu tăng lên. — `src/modules/imports/ui/column-mapping.tsx`
- Ngoài-2 (máy định tuyến 2026-12-13, đề xuất S4 known-limits): Một bài kiểm về cột hòa giữa hai cách hiểu tự dựng dữ liệu theo khuôn không giống dữ liệu máy thật tạo ra. Nếu màn lỗi ở đúng ca này, bài kiểm có thể không bắt được. — `tests/ghep-cot-noi-ro-ly-do-chan-man.test.tsx`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-14:
  - Ngoài-1: Khi tệp không có cột mã căn mà lại có một cột máy chưa hiểu, màn báo «Còn 1 câu». Người nạp trả lời xong thì hiện thêm một câu hỏi mới nên số câu tăng lên.
  - Ngoài-2: Một bài kiểm về cột hòa giữa hai cách hiểu tự dựng dữ liệu theo khuôn không giống dữ liệu máy thật tạo ra. Nếu màn lỗi ở đúng ca này, bài kiểm có thể không bắt được.
  - Ngoài-3: Một vài loại dòng chờ người xử lý (dòng hoà, dòng chủ nhà, cột chưa rõ) chưa có bài kiểm riêng bảo đảm số «Còn N câu» khớp số dòng được tô. Nếu sau này có chỗ lệch, người dùng có thể thấy số câu không khớp với các dòng đang chờ.
  - Ngoài-5: Chữ «Chặn» trên dòng bị chặn có thể khó đọc hơn mức chuẩn ở chế độ tối mà bài kiểm thử hiện chưa chắc bắt được. Màn vẫn hoạt động và người nạp vẫn xử lý được dòng ấy.
  - Ngoài-6: Cùng một cột có thể được đề xuất tên khác nhau tùy đường đi, trong vài ca hiếm như tên cột rất dài hoặc từ ba cột trùng tên trở lên.
  - Ngoài-7: Một bài kiểm được ghi là sẽ đỏ khi hỏng nhưng thực ra không có phép phá nào chứng minh điều đó. Người dùng không thấy gì khác đi.
  - Ngoài-8: Nhật ký chứng minh bài kiểm từng đỏ trước khi sửa chưa nằm trong bản đã commit, nên vòng chấm trên bản đó không mở được. Sản phẩm không đổi.
  - Ngoài-9: Thẻ tiêu chí đưa ba điều sản phẩm sẽ làm vào nhóm «Sẽ KHÔNG làm», có thể làm chủ kho hiểu nhầm khi duyệt.
  - Ngoài-10: Một bài kiểm cho cột có tiêu đề trống không thật sự kiểm tên «Cột N», nên nếu tên này đổi đi thì bài vẫn xanh.
  - Ngoài-11: Bài kiểm nói đã bấm mọi nút trên dòng bị chặn nhưng thực ra chỉ mô phỏng, nên một nút gửi sai tên vẫn có thể lọt mà bài kiểm không đỏ.
  - Ngoài-12: Bài kiểm ca bấm «Không phải» dùng tên dựng sẵn thay vì tên máy tự đặt, nên chưa chứng minh được cột thật sự được giữ đúng tên.
  - Ngoài-13: Khi tệp có nhiều cột «Lưu ý», bài kiểm chỉ đối chiếu tên của một cột, nên lệch tên ở hai cột còn lại có thể không bị bắt.
  - Ngoài-14: Khi hai cột cùng vào một trường đang dùng, bài kiểm chỉ xác nhận một cột bị chặn, nên có thể sót trường hợp cột kia không hiện đúng lý do hay nút.
  - Ngoài-15: Bài kiểm kiểm tên trường riêng trong một sàn trống, nên chưa chứng minh được tên máy đặt không trùng nhãn trường chuẩn của sàn thật.
