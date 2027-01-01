# Review findings: nap-tep-cot-la-cho-bam-giu (round 3, commit 54a7c35d1)

## Trong hợp đồng

- **Cột số tính bằng công thức Excel bị đổi thành trường chữ, vì losesDigits coi số lẻ 16-17 chữ số là mất chữ số** — `src/modules/imports/held-columns.ts:106` · medium · AC: AC-2
  LOST_AS_NUMBER có nhánh `^\D*(?:\d\D?){16,}`. Nhánh này đếm cả chữ số sau dấu thập phân. Ô công thức Excel được đọc thành số float, rồi cellText (read-file.ts) ghi ra bằng String(value), nên phép chia thường cho chuỗi 16-17 chữ số: '33.333333333333336', '35.666666666666664', '0.30000000000000004'. Các số này không mất gì khi đọc thành số: readNumber('33.333333333333336') trả lại đúng 33.333333333333336.  withoutPeople (mark.ts) gọi losesDigits theo kiểu `some`, nên chỉ một ô như vậy là cả cột bị đổi từ number sang text.  Đã chạy matchColumns trên HEAD với 14 dòng: - Cột «Mặt tiền» có giá trị (100+7i)/3: proposed.kind = 'text', sign = 'cells'. - Cùng cột ấy làm tròn 2 số lẻ: kind = 'number', không có sign. - Cột «Hoa hồng phụ» chỉ có một ô 0.30000000000000004: cũng thành 'text', sign = 'cells'.  Theo mã ở f1d5212d5, guessColumn cho cột này kiểu number và không có bước đổi sang text.  Hậu quả: bấm «Giữ» thì trường riêng được tạo vĩnh viễn với kiểu chữ (kiểu của trường không sửa được sau đó), giá trị lưu là chuỗi chứ không phải số. Máy chủ chạy lại withoutPeople trên lựa chọn gửi lên, nên gửi kind number cũng bị đổi lại thành text. Màn còn hỏi riêng cột này với câu «Trong ô có tên người, số máy hoặc email». Điều này trái AC-2 («đúng kiểu… như trước hàng này, trừ khi kiểu cũ làm mất chữ»), vì ở đây kiểu số không làm mất chữ nào. Nên so giá trị đọc ra với chữ gốc, hoặc chỉ đếm chữ số của số nguyên.
- **Tệp trên 200 cột luôn hỏng ở đợt ghi cuối, vì mẫu nhập nay luôn được lưu mà bảng chỉ nhận tối đa 200 cột** — `src/modules/imports/store.ts:1516` · medium · AC: AC-2
  Trước thay đổi, learnAtEnd chỉ lưu mẫu khi `marked.columns.every((col) => col.target)`. Tệp rất rộng thường có cột vượt trần 20 trường (field-overflow, target null), nên bước lưu mẫu được bỏ qua và lần nạp vẫn xong. Nay điều kiện ấy đã bỏ: cột không có target được ghi là {skip, auto}, còn cột vượt trần thì người nạp buộc phải bỏ (có target skip). Vì vậy saveTemplate được gọi cho mọi tệp.  Bảng company_import_templates có ràng buộc `cardinality(signature) between 1 and 200` (migration 010, không migration nào sau đó nới). Trong khi đó cửa API nhận tới 500 cột, và import_runs.signature cũng cho 500. saveTemplate không kiểm số cột. Với tệp 201-500 cột, INSERT vi phạm CHECK (mã 23514). Hàm refusal() trong company-config/store.ts chỉ đổi 23505, 23503 và vài thông báo riêng thành kết quả, còn lại `throw err`.  Hậu quả: xem trước và mở lần nạp đều qua, các đợt đầu đã ghi tin, nhưng đợt cuối trả server-error và cuộn lại. «Thử lại» lần nào cũng lỗi như vậy. Lần nạp kẹt ở trạng thái open, mất các dòng của đợt cuối và toàn bộ giá trị của các trường riêng mới (chúng chỉ được ghi ở đợt cuối). Kết luận này từ đọc mã và migration, chưa chạy trên Postgres. Nên bỏ qua việc lưu mẫu khi headers.length > 200, hoặc để saveTemplate trả về từ chối thay vì ném lỗi.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hành vi của ImportTemplate đổi nhưng ontology và trang wiki của nó không được cập nhật**
  Người dùng thấy gì: Tài liệu mô tả mẫu nhập đã nhớ chưa nói rằng cột chưa trả lời sẽ được hỏi lại và mẫu cũ có thể bị mẫu mới thay. Người đọc tài liệu có thể hiểu sai điều sản phẩm làm.
  Căn cứ: Người dùng không thấy gì khác và không mất hay lộ dữ liệu; đây là tài liệu lệch, bổ sung sau rẻ.
  file: `src/modules/company-config/layer-types.ts`
  severity: medium
  Đề xuất: known-limits

- **personal-cell.ts đưa vào src năm hàm và một hằng không nơi nào gọi, lời đầu tệp nói sai điều sản phẩm làm**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người làm sau có thể tưởng số máy đã được che trước khi ghi, trong khi chưa.
  Căn cứ: Không đổi hành vi sản phẩm; phần này chép sẵn cho hàng che số máy kế tiếp và sẽ được dọn hoặc dùng ở đó.
  file: `src/modules/imports/personal-cell.ts`
  severity: low
  Đề xuất: known-limits

- **mark.ts và column-mapping.tsx vượt trần 800 dòng do thay đổi này; matchColumns dài 229 dòng**
  Người dùng thấy gì: Người dùng không gặp gì. Phần mã này dài hơn quy ước nên người sửa sau đọc khó hơn.
  Căn cứ: Chỉ là chuyện gọn mã, không ảnh hưởng dữ liệu; tách lúc này có rủi ro làm đổi hành vi đã đo.
  file: `src/modules/imports/mark.ts`
  severity: low
  Đề xuất: wont-fix

- **paths của E16 và E20 thiếu tệp mà bài đo thật sự phụ thuộc, nên sửa luật vẫn có thể mang bằng chứng cũ sang**
  Người dùng thấy gì: Người dùng chưa gặp gì. Sau này nếu luật cho cột chờ bị sửa, vài phép kiểm có thể không được chạy lại và kết quả cũ vẫn được tính.
  Căn cứ: Rủi ro nằm ở lần sửa sau chứ không ở bản này, không mất hay lộ dữ liệu, và bổ sung rẻ.
  file: `_acceptance/nap-tep-cot-la-cho-bam-giu/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, lệnh chỉ chạy điểm-case): E8 khai 1.100 tổ hợp nhưng lệnh của nó không chạy tổ hợp nào**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào từ việc này. Nhưng việc nạp lại tệp không bị hỏi lại mới được thử vài ca trên máy chủ thật, không phải 1.100 tổ hợp như hồ sơ ghi.
  Căn cứ: Không phải lỗi sản phẩm đã thấy và phần quét rộng vẫn chạy ở phép kiểm khác, nhưng người ký cần biết hồ sơ đang nói quá mức đã đo.
  file: `_acceptance/nap-tep-cot-la-cho-bam-giu/evals.yaml`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc, không round-trip): ma trận nạp lại dùng `learned` chép tay thay cho phần ghi thật**
  Người dùng thấy gì: Phép thử nạp lại hàng loạt dùng bản chép của phần ghi nhớ, không dùng phần thật. Nếu phần thật nhớ sai, người nạp có thể bị hỏi lại mà phép thử này không phát hiện.
  Căn cứ: Chưa thấy lỗi thật, không lộ dữ liệu, người nạp trả lời lại được; siết phép thử có thể làm sau.
  file: `tests/nap-tep-cot-la.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert chuỗi có mặt trong khi lời hứa là quan hệ): ô ghi vào tin chỉ được so theo tập đã sắp xếp, không theo căn**
  Người dùng thấy gì: Phép thử chỉ kiểm rằng đủ giá trị đã vào, chưa kiểm giá trị nào vào căn nào. Nếu giá trị bị ghi nhầm căn, phép thử này không phát hiện.
  Căn cứ: Chưa thấy ô nào bị ghi nhầm căn, nhưng hậu quả nếu có sẽ khó tự nhận ra, nên cần ghi lại để siết ở lần sau.
  file: `tests/db/nap-tep-cot-la.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm một mình): cột đã bỏ «không để lại ô nào» trong import_runs không có đối chứng dương**
  Người dùng thấy gì: Phép thử trên máy chủ về việc cột đã bỏ không để lại dữ liệu có thể vẫn đạt dù không thực sự kiểm được gì. Chưa thấy dữ liệu nào bị giữ lại.
  Căn cứ: Việc này liên quan dữ liệu người trong bản ghi lần nạp, nhưng mới là phép thử yếu chứ chưa có bằng chứng rò; siết sau rẻ.
  file: `tests/db/nap-tep-cot-la.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm một mình): `toBeHidden` trên điện thoại xanh vì chữ vốn không có trong trang**
  Người dùng thấy gì: Một phép thử trên khổ điện thoại đạt mà không thực sự kiểm được chữ của tệp có bị ẩn hay không. Người dùng chưa gặp lỗi nào.
  Căn cứ: Hậu quả rất nhẹ, chỉ liên quan cách bày màn hình, không mất hay lộ dữ liệu.
  file: `tests/e2e-db/nap-tep-cot-la.spec.ts`
  severity: low
  Đề xuất: wont-fix

⚠ Cụm ngoài vùng phủ: 2/11 lỗi rơi vào file không bộ đo nào phủ (_acceptance/nap-tep-cot-la-cho-bam-giu/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
