# Review findings: nap-tep-giu-kin-chu-nha (round 4)

## Trong hợp đồng

- **«chủ đề nghị», «chủ đề xuất» có dấu bị đọc thành «chủ đề», nên cột chủ nhà cạnh từ thường vẫn vào sàn** — `src/modules/imports/targets.ts:221` · medium · AC: AC-1
  NOT_A_PERSON nhận `chủ ?(?:…|đề|…)` rồi chỉ đòi JOINS_ON, tức sau «đề» không còn chữ cái. Vì vậy «chủ đề nghị» (chủ nhà đề nghị) khớp như «chủ đề» và namesNobody trả true. Nhánh không dấu ở dòng 218 đã loại đúng trường hợp này bằng `de(?! ?(?:nghi|xuat|lai))`, nhánh có dấu thì không.  Đã chạy isOwnerHeader tại HEAD: - Trả false (cột vào sàn): «Hotel chủ đề nghị», «Officetel giá chủ đề xuất», «Chủ đề nghị Hotel», «USDT chủ đề nghị», «Officetel · Chủ đề nghị», «HSĐT chủ đề nghị». - Trả true (bị bỏ): «Hotel chu de nghi», «Hotel chudenghi», «Hotel chủđềnghị», «Hotel chủ đồng ý», «Hotel chủ».  Như vậy viết đúng dấu và đủ khoảng trắng thì lọt, còn viết không dấu hay viết dính thì bị bỏ. Hợp đồng ghi từ thường bị bỏ khi tên cột có chữ chỉ chủ ở bất cứ đâu, và «chủ đề» chỉ được miễn khi trọn từ. gioi-han.md không kê trường hợp này.  Với năm mẫu đầu (đã thử ba mẫu «Hotel chủ đề nghị», «Officetel giá chủ đề xuất», «Chủ đề nghị Hotel»), isPersonHeader cũng trả false, nên giá trị trong ô còn được gửi cho Claude (AC-8). Bài đo không bắt vì danh sách PERSONS ở tests/nap-tep-giu-kin-chu-nha-dinh.test.ts chỉ có «chudenghi».  Hướng sửa: thêm cùng điều kiện loại trừ cho «đề» có dấu (nghị, xuất, lại) và thêm ca có dấu.
- **Phép loại «ghi chú» khớp cả đuôi của «nghi», nên «de nghi chu», «nghi vendor» cạnh từ thường không bị coi là của chủ** — `src/modules/imports/targets.ts:431` · medium · AC: AC-1
  OWNER_WORD (dòng 431) và PERSON_BEFORE (dòng 410) mở đầu bằng `(?<!ghi ?)` để tha «Ghi chu». Lookbehind này không đòi ranh giới từ trước «ghi», nên «nghi» cũng khớp. Nó còn áp cho mọi chữ chỉ người, không riêng «chu».  Đã chạy isOwnerHeader tại HEAD: - Trả false: «Hotel de nghi chu», «Hotel de nghi owner», «Officetel nghi vendor», «Hotel ghi seller», «Ong Nghi chu Hotel», «De nghi khach Hotel», «De nghi nguoi ban Hotel». - Đối chứng «Hotel đề nghị chủ» trả true.  Đã quét toàn bộ âm tiết của tests/fixtures/giu-kin-chu-nha/am-tiet.ts theo mẫu «Stella <âm tiết> <chữ chỉ chủ>» với chủ, chu, owner, seller, vendor, landlord, lessor. Đúng hai âm tiết làm lọt là «ghi» và «nghi».  Hợp đồng ghi từ thường bị bỏ khi có chủ, owner, landlord, lessor, seller, vendor ở bất cứ đâu; chỉ «ghi chú» được miễn. gioi-han.md không kê trường hợp này. Với các mẫu có chữ chỉ chủ ở trên, isPersonHeader cũng trả false, nên giá trị trong ô được gửi cho Claude. Các mẫu có «khach», «nguoi ban» thì isPersonHeader vẫn trả true.  Hướng sửa: dùng `(?<!(?<!\p{L})ghi ?)` và chỉ áp cho «chu/chú», không áp cho cả nhóm.
- **cleanHeader chuẩn hoá NFKC trước khi bỏ ký tự vô hình và không ghép lại dấu, nên chữ dạng NFD có ký tự vô hình trước dấu vẫn lọt** — `src/modules/imports/targets.ts:176` · low · AC: AC-2
  cleanHeader gọi normalize("NFKC") rồi mới xoá ký tự UNSEEN. Khi tiêu đề ở dạng NFD (dấu tách rời) và một ký tự vô hình nằm giữa chữ cái với dấu, bước NFKC không ghép được. Sau khi xoá ký tự ấy, chuỗi vẫn còn dấu rời, và các biểu thức viết bằng chữ ghép sẵn (MASTER, PEOPLE) không khớp.  Đã chạy tại HEAD, chèn U+200B và U+00AD vào mọi vị trí của chuỗi NFD. isOwnerHeader trả false ở: - «Chủ nhân»: vị trí 3. - «Hotel khách»: vị trí 9. - «Hotel người bán»: vị trí 9, 11, 12, 17. - «Hotel đại diện»: vị trí 8, 14, 15.  Cùng phép chèn trên dạng NFC thì không vị trí nào lọt. AC-2 hứa chèn vào bất kỳ chỗ nào cũng vẫn bị bỏ. Tiêu đề kiểu này hiếm gặp trong tệp thật nên để mức thấp.  Hướng sửa: gọi normalize("NFC") thêm một lần sau khi xoá UNSEEN.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Ontology và wiki khai «HSĐT» bị bỏ khi tên cột có chữ chỉ chủ ở bất cứ đâu, nhưng mã vẫn cho «HSĐT của chủ», «Căn của chủ HSĐT», «HSĐT owner» vào sàn**
  Người dùng thấy gì: Tài liệu mô tả luật nói cột «HSĐT» kèm chữ chỉ chủ luôn bị bỏ, nhưng thực tế những cột như «HSĐT của chủ» vẫn vào sàn. Người đọc tài liệu có thể tin thông tin chủ nhà đã được chặn trong khi chưa.
  Căn cứ: Hợp đồng không hứa bỏ các cột này, nhưng lời mô tả sai có thể làm người ta chủ quan về dữ liệu chủ nhà; nên ghi rõ hạn chế và sửa lời mô tả, việc này rẻ.
  file: `ontology/entities/ImportRun.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, thiếu ma trận viết trước): ca «39 chữ chỉ người … không dấu» lấy chính luật đang đo làm đáp án, chữ nào luật cho lọt thì ca lặng lẽ bỏ qua**
  Người dùng thấy gì: Nếu sau này ai đó làm hỏng việc chặn cột về người viết không dấu, bài kiểm tra vẫn báo đạt. Hiện một cột như «Hotel ba Lan» (viết không dấu) vẫn vào sàn.
  Căn cứ: Hành vi chính hiện vẫn đúng, chỉ hở ở khâu kiểm tra và một cách viết không dấu hiếm; ghi lại hạn chế là đủ cho đợt này.
  file: `tests/nap-tep-giu-kin-chu-nha-dinh.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): danh sách đóng «không tính là người» của hợp đồng chỉ được đo một phần, gỡ gần nửa danh sách bài vẫn xanh**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này một thay đổi làm các cột có địa danh như «Bà Rịa» bị bỏ oan, bài kiểm tra sẽ không phát hiện.
  Căn cứ: Không mất hay lộ dữ liệu lúc này, chỉ là rủi ro về sau, và bổ sung phép thử lúc nào cũng rẻ.
  file: `tests/nap-tep-giu-kin-chu-nha.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): phép so «no word more and no word less» bỏ sót danh sách đóng thứ ba (Hometel, Shoptel, Villatel, Studiotel, Boatel), thêm tên lạ vào bài vẫn xanh**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này ai đó nới thêm tên vào danh sách từ được phép, một cột số điện thoại có thể vào sàn mà bài kiểm tra không báo.
  Căn cứ: Chưa có dữ liệu nào lộ, rủi ro chỉ xảy ra khi có người sửa luật sau này, và bổ sung phép thử rẻ.
  file: `tests/nap-tep-giu-kin-chu-nha-dai.test.ts`
  severity: low
  Đề xuất: known-limits

- **Luật owner-column-never-imported trong ontology và wiki chỉ nêu một ngoại lệ, còn mã vòng này thêm danh sách từ thường «tel»/«phone»/USDT mà không cập nhật (r3 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì khác trên màn hình. Tài liệu mô tả luật giữ kín cột chủ nhà chưa kể hết các từ thường vẫn được nhập, nên người đọc tài liệu có thể tưởng luật chặt hơn thực tế.
  Căn cứ: Không làm lộ thêm dữ liệu vì hành vi đã nằm trong danh sách được duyệt của hợp đồng, chỉ tài liệu nói thiếu, và bổ sung sau thì rẻ.
  file: `ontology/entities/ImportRun.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): danh sách đóng các chữ chỉ người đứng cạnh từ thường chỉ được đo một phần, gỡ hơn nửa danh sách bài vẫn xanh (r3 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay người dùng không bị ảnh hưởng: các cột chủ nhà hay người liên hệ loại này vẫn bị bỏ đúng. Nhưng nếu lần sửa sau làm rơi vài chữ chỉ người, bài kiểm tự động sẽ không báo, và cột ấy có thể lọt vào cho cả sàn đọc.
  Căn cứ: Hiện chưa lộ dữ liệu nào, chỉ là lưới kiểm còn thưa cho các lần sửa sau, nên ghi thành hạn chế đã biết để người ký cân nhắc.
  file: `tests/nap-tep-giu-kin-chu-nha.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): danh sách đóng từ thường có «tel» chỉ được đo một chiều, thêm từ ngoài danh sách vào luật bài vẫn xanh (r3 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay người dùng không bị ảnh hưởng. Nếu sau này ai đó cho thêm một từ lạ vào danh sách được giữ, bài kiểm sẽ không báo, và một cột số điện thoại mang tên ấy có thể lọt vào sàn.
  Căn cứ: Chưa lộ dữ liệu nào và chỉ xảy ra khi có người sửa luật về sau, nên đủ để ghi thành hạn chế đã biết.
  file: `tests/nap-tep-giu-kin-chu-nha.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): `phoneToo` = [] dùng bộ lọc không nhận cách viết không dấu, nên mù với 2 trong 5 kiểu gõ mà chính ca ấy sinh ra (r3 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay các cột số điện thoại viết không dấu vẫn bị bỏ đúng. Nhưng nếu lần sửa sau lỡ mở cho chúng vào, bài kiểm tự động có thể không phát hiện.
  Căn cứ: Không có dữ liệu nào đang lộ và điểm yếu chỉ nằm ở khả năng phát hiện lỗi về sau, nên ghi nhận là hạn chế đã biết.
  file: `tests/nap-tep-giu-kin-chu-nha.test.ts`
  severity: low
  Đề xuất: known-limits

- **Phép mới đọc cả tiêu đề đã bỏ dấu ở lượt đọc lại lần nhập cũ, nên cột thường viết đúng dấu («DT chuẩn») bị coi là cột chủ nhà và giá trị bị bỏ im lặng (r2)**
  Người dùng thấy gì: Khi chạy lượt đọc lại các lần nhập cũ, vài cột thường như «DT chuẩn» hay «Hướng liền hẻm» có thể bị coi là cột chủ nhà. Diện tích hoặc hướng không vào tin, không có báo lỗi, và chạy lại cũng không lấy được.
  Căn cứ: Không lộ dữ liệu, nhưng là mất giá trị âm thầm do bản sửa này gây ra và người dùng không tự gỡ được, nên đáng một việc riêng, làm trước khi chạy lượt đọc lại.
  file: `src/modules/imports/mark.ts`
  severity: medium
  Đề xuất: new-contract

- **Luật ontology mới khai «tên cột không vào dữ liệu của sàn», nhưng mã vẫn ghi tên cột chủ nhà vào import_runs.signature và mẫu nhập (r2 · tệp đã đổi)**
  Người dùng thấy gì: Tên cột chủ nhà vẫn được lưu lại trong lịch sử lần nạp và mẫu nhập của sàn, dù tài liệu quy tắc nói là không. Nếu ai đó đặt tên người hay số điện thoại ngay trong tên cột thì chữ ấy còn nằm lại.
  Căn cứ: Giá trị trong ô không vào sàn; chỉ trường hợp tên cột tự chứa thông tin cá nhân mới còn dấu vết, nên ghi hạn chế và nhớ chỉnh lời cam kết cho đúng.
  file: `ontology/entities/ImportRun.yaml`
  severity: medium
  Đề xuất: known-limits

- **Ontology và wiki khai tuyệt đối «tên đọc được hai nghĩa là của chủ nhà», trái với danh sách ngoại lệ chủ kho đã duyệt và mã đang cho qua (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Tài liệu quy tắc nói tên cột hai nghĩa luôn bị bỏ, trong khi một danh sách ngoại lệ đã duyệt vẫn cho vào sàn.
  Căn cứ: Không đổi hành vi và không lộ thêm dữ liệu; sửa sau bằng một câu rất rẻ, rủi ro chỉ là người sau hiểu nhầm quy tắc.
  file: `ontology/entities/ImportRun.yaml`
  severity: low
  Đề xuất: known-limits

- **holdsTel bắt «tel» nằm giữa một từ thường: cột «Stella · Giá bán», «Hometel», «Hotels», «Satellite» viết đúng bị tự bỏ như cột chủ nhà (r2 · tệp đã đổi)**
  Người dùng thấy gì: Cột thường có chữ «tel» bên trong, như «Stella · Giá bán» hay «Hotels», bị tự bỏ như cột chủ nhà: tin được tạo mà thiếu giá, không có câu hỏi nào. Có tệp còn không nạp được nếu không tự đổi tên cột.
  Căn cứ: Không lộ dữ liệu nhưng hậu quả nặng: mất giá âm thầm hoặc kẹt cả tệp với tên dự án hợp lệ, người dùng khó tự nhận ra, nên cần một việc riêng làm sớm.
  file: `src/modules/imports/targets.ts`
  severity: high
  Đề xuất: new-contract

- **«Giá USDT», «USDT/m2» viết đúng bị coi là số điện thoại và tự bỏ cột giá (r2 · tệp đã đổi)**
  Người dùng thấy gì: Cột giá ghi theo USDT bị tự bỏ như số điện thoại chủ nhà: tin vào sàn mà không có giá, không có câu hỏi nào và người dùng không ghép lại được trên màn.
  Căn cứ: Không lộ dữ liệu nhưng mất cột giá âm thầm và chỉ gỡ được bằng cách đổi tên cột trong tệp; có thể gộp chung việc riêng với các tên thường bị bỏ oan khác.
  file: `src/modules/imports/targets.ts`
  severity: medium
  Đề xuất: new-contract

- **Luật ontology mới nói tên cột chủ nhà không vào dữ liệu của sàn, nhưng import_runs và mẫu nhập vẫn lưu tên cột ấy (r2 · tệp đã đổi)**
  Người dùng thấy gì: Tên của cột chủ nhà vẫn nằm trong bản ghi lần nạp và mẫu nhập. Nếu tên cột có kèm tên người hay số điện thoại thì sàn vẫn đang lưu chúng.
  Căn cứ: Chỉ ảnh hưởng khi tên cột tự chứa thông tin cá nhân, còn giá trị trong ô vẫn được giữ kín; ghi hạn chế và chỉnh lời cam kết, gộp với mục cùng nội dung.
  file: `ontology/entities/ImportRun.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): danh sách đóng của cụm không dấu chỉ được quét sau «Ten», không quét sau «So» và «DT» (r2 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này ai sửa phép nhận cột, số điện thoại chủ nhà có thể lọt qua ở vài tên cột mà bài kiểm không báo.
  Căn cứ: Chưa lộ dữ liệu nào và phép nhận đang đúng; đây là chỗ bài kiểm canh chưa kín, bổ sung sau tốn ít.
  file: `tests/nap-tep-giu-kin-chu-nha.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): E9 khai cột người khác «lẫn ký tự vô hình» không gửi giá trị, nhưng chỉ thử 2 ký tự ở 2 chỗ (r2 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này ai sửa phần này, giá trị của cột khách hàng có tên lẫn ký tự vô hình có thể bị gửi cho Claude mà bài kiểm không phát hiện.
  Căn cứ: Chưa thấy lộ dữ liệu; chỉ là bài kiểm thử ít trường hợp, bổ sung sau rẻ.
  file: `tests/nap-tep-giu-kin-chu-nha.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
