# Review findings: nap-tep-giu-kin-chu-nha (round 3)

## Trong hợp đồng

- **Cửa sổ NEAR = 60 ký tự làm cột chủ nhà dưới ô gộp dài vẫn vào sàn, trái với hợp đồng («ở bất cứ đâu») và chú thích «however far off»** — `src/modules/imports/targets.ts:394` · medium · AC: AC-1
  contract.md dòng 100-103 hứa: từ thường («Stella», «Hotel», «USDT»…) bị bỏ khi tên cột có chữ chỉ chủ «ở bất cứ đâu». Dòng 106-107 hứa: cột đứng một mình bị bỏ thì dưới tên dự án cũng bị bỏ. Chú thích của isBesidePerson cũng ghi «however far off».  Mã chỉ nhìn 60 ký tự quanh từ ấy. withoutOrdinary và holdsTel cắt before/after bằng NEAR rồi mới gọi namesOwner. isOwnerUnderName cắt phần trên « · » bằng `at - NEAR`.  Đã chạy isOwnerHeader tại HEAD: - «Stella Mega City · Căn của chủ» (30 ký tự): true. - «Stella Mega City Cần Thơ, khu đô thị mới phía Nam, giai đoạn 2 mở rộng · Căn của chủ» (84 ký tự): false. - Cùng ô gộp dài ấy với « · Chủ» (76 ký tự): false. - «Bảng hàng dự án Stella Mega City Cần Thơ cập nhật ngày 24/12/2026 tháng này, giai đoạn 2 mở rộng · Tên 1» (104 ký tự): false, trong khi «Stella · Tên 1» là true.  Luật vòng 2 (luat-vong-2.ts) trả true cho cả ba tên dài, nên đây là chỗ hở do thay đổi của vòng này mở ra so với vòng 2. Phép cũ ở main cũng cho vào. Hậu quả: giá trị cột chủ nhà có thể thành trường riêng mà cả sàn đọc được.  gioi-han.md không nêu giới hạn 60 ký tự. Các ca E4 chỉ dùng tên dự án ngắn nên không thấy. Ca so với luật vòng 2 cũng chỉ ghép chữ sát nhau.  Hướng sửa: xét chữ chỉ chủ một lần trên cả tiêu đề (tuyến tính), chỉ giữ cửa sổ cho phép «đứng sát», và tìm tên thường trên cả phần ô gộp. Thêm ca có ô gộp dài hơn 60 ký tự.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật owner-column-never-imported trong ontology và wiki chỉ nêu một ngoại lệ, còn mã vòng này thêm danh sách từ thường «tel»/«phone»/USDT mà không cập nhật**
  Người dùng thấy gì: Người dùng không thấy gì khác trên màn hình. Tài liệu mô tả luật giữ kín cột chủ nhà chưa kể hết các từ thường vẫn được nhập, nên người đọc tài liệu có thể tưởng luật chặt hơn thực tế.
  Căn cứ: Không làm lộ thêm dữ liệu vì hành vi đã nằm trong danh sách được duyệt của hợp đồng, chỉ tài liệu nói thiếu, và bổ sung sau thì rẻ.
  file: `ontology/entities/ImportRun.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): danh sách đóng các chữ chỉ người đứng cạnh từ thường chỉ được đo một phần, gỡ hơn nửa danh sách bài vẫn xanh**
  Người dùng thấy gì: Hôm nay người dùng không bị ảnh hưởng: các cột chủ nhà hay người liên hệ loại này vẫn bị bỏ đúng. Nhưng nếu lần sửa sau làm rơi vài chữ chỉ người, bài kiểm tự động sẽ không báo, và cột ấy có thể lọt vào cho cả sàn đọc.
  Căn cứ: Hiện chưa lộ dữ liệu nào, chỉ là lưới kiểm còn thưa cho các lần sửa sau, nên ghi thành hạn chế đã biết để người ký cân nhắc.
  file: `tests/nap-tep-giu-kin-chu-nha.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): danh sách đóng từ thường có «tel» chỉ được đo một chiều, thêm từ ngoài danh sách vào luật bài vẫn xanh**
  Người dùng thấy gì: Hôm nay người dùng không bị ảnh hưởng. Nếu sau này ai đó cho thêm một từ lạ vào danh sách được giữ, bài kiểm sẽ không báo, và một cột số điện thoại mang tên ấy có thể lọt vào sàn.
  Căn cứ: Chưa lộ dữ liệu nào và chỉ xảy ra khi có người sửa luật về sau, nên đủ để ghi thành hạn chế đã biết.
  file: `tests/nap-tep-giu-kin-chu-nha.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): `phoneToo` = [] dùng bộ lọc không nhận cách viết không dấu, nên mù với 2 trong 5 kiểu gõ mà chính ca ấy sinh ra**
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

## Chi tiết kỹ thuật của các mục mới ngoài hợp đồng

### ontology/entities/ImportRun.yaml:216 (nguồn: conventions)

Mô tả luật viết: tên đọc được hai nghĩa là của chủ nhà, và «the exception is a closed list of ordinary phrases typed without marks and with their spaces», tức chỉ có nhóm «Ten chuong trinh», «So chua ban», «Ghi chu nhap lieu». wiki/entities/import-run.md (dòng luật cùng tên) viết y như vậy: «Ngoại lệ là một danh sách đóng các cụm quen viết không dấu, đủ khoảng trắng».

Vòng này src/modules/imports/targets.ts thêm một nhóm ngoại lệ thứ hai: ORDINARY_TEL, TWO_WAYS và ORDINARY_WORD. Các từ này cũng đọc được hai nghĩa mà vẫn vào sàn. gioi-han.md tự ghi «Officetel» trùng chữ với «Office tel» và «USDT» trùng chữ với «U SDT». Đã chạy tại HEAD: isOwnerHeader("USDT"), ("OFFICETEL"), ("Hometel") đều false.

Điều kiện đóng lại ngoại lệ, khi từ ấy đứng cùng chữ chỉ chủ hay sát chữ chỉ người, cũng không có trong ontology.

AGENTS.md đòi luật trong mã phải có trong ontology/ ở cùng thay đổi, và ontology là nguồn đúng của khái niệm nghiệp vụ. Vòng 2 đã có một finding cùng dạng về đúng câu này (mục 3 của review-findings.md vòng 2); lần sửa chỉ thêm nhóm cụm không dấu nên câu lại lệch với mã.

Hướng sửa: thêm nhóm thứ hai và điều kiện của nó vào mô tả luật và dòng wiki.

### tests/nap-tep-giu-kin-chu-nha.test.ts:505 (nguồn: measurement)

Ca E4 «each word of the written list goes in on its own … and never beside a word for a person» (dòng 480) tuyên cả lớp. Hợp đồng, mục «Tên trùng chữ», kê danh sách đóng: chủ, owner, landlord, lessor, seller, vendor; khách, khách hàng/mua/thuê/cọc, buyer, client, customer, guest, tenant, contact, LH, Mr, Mrs, Ms, anh, chị, ông, bà, vợ, đại diện; «người»/«bên» kèm bán, mua, nhà, thuê, cho thuê, sở hữu, đại diện, đứng tên; «bên A», «bên B».

Mảng `people` (dòng 505-520) chỉ có 14 mục: bốn cách viết «chủ», hai cách viết «khách», owner, Tenant, anh, chị, seller, người bán, BÊN BÁN, bên A. Số hơn 20.000 cách là do nhân với số từ «tel», không phải do phủ đủ chữ chỉ người. Vài ca trong cach-viet.json như «HOMETEL LH», «HOMETEL bà Lan» không canh được danh sách, vì «HOMETEL» đứng một mình đã bị bỏ.

Đã thử trên bản sao ngoài kho, sửa src/modules/imports/targets.ts trong cùng một lượt: gỡ landlord, lessor, vendor khỏi OWNER; gỡ buyer, client, customer, guest, contact, lh, mr/mrs/ms, ông, bà, vợ, đại diện khỏi PERSON; gỡ mua, nhà, thuê, sở hữu, đại diện, đứng tên và «bên B». Tệp bài vẫn xanh 39/39 (gỡ riêng từng nhóm cũng 39/39). Chỉ chạy tệp bài này, chưa chạy các bộ khác. Các chữ bị gỡ chính là thứ giữ cho «Stella buyer», «Hotel bà Lan», «Hotel lessor», «Hotel bên B» bị bỏ.

Mã ở HEAD đang đúng với các mẫu vừa nêu; chỗ hở là ở phép đo. Bài cần một danh sách viết sẵn đủ mọi chữ của hợp đồng, mỗi chữ ít nhất một ca cạnh một từ tự nó được vào.

### tests/nap-tep-giu-kin-chu-nha.test.ts:482 (nguồn: measurement)

Hợp đồng gọi đây là «danh sách đóng», evals.yaml E4 nói tệp mẫu «kê đủ từng từ» và tên nào luật mới cho vào thì phải chứa trọn một từ của danh sách ấy. Dòng 482-485 chỉ kiểm mọi từ của ten-thuong.json được vào (tệp mẫu nằm trong luật). `toEqual([195, 29])` đếm chính tệp mẫu, không đếm danh sách `ORDINARY_TEL` trong mã.

Chiều ngược lại (dòng 609-636) dựng `joined` từ chính các từ của tệp mẫu, cộng chữ ngẫu nhiên và các tập có sẵn, nên không sinh ra một từ lạ mà luật lỡ cho vào.

Đã thử trên bản sao ngoài kho: thêm «montela», «pentelic», «viettelpost» vào ORDINARY_TEL của targets.ts thì tệp bài vẫn xanh 39/39, dù gioi-han.md ghi «Montela» và «Pentelic» đang bị bỏ. Một số từ khác thì có ca bắt: lượt thêm «montela», «mitel», «telin», «pentelic» đỏ ở ca âm tiết của E1. Mã ở HEAD chưa sai; thiếu phép so hai tập bằng nhau, thừa hay thiếu một từ đều đỏ, như ca danh sách đóng của cụm không dấu ở E1 (dòng 344-347).

### tests/nap-tep-giu-kin-chu-nha.test.ts:638 (nguồn: measurement)

Dòng 637-643 tuyên «Beside a phone or a word for the owner nothing was opened», rồi lọc `opened` bằng `/chủ|khách|(?<!\p{L})(?:sđt|tel|phone|zalo)(?!\p{L})/iu` và đòi rỗng. `joined` (dòng 615-621) đi qua TYPINGS, trong đó hai kiểu bỏ dấu biến «SĐT», «chủ», «Chủ nhà», «khách» thành «SDT», «chu», «Chu nha», «khach». Biểu thức không khớp dạng nào trong số đó, và không có đối chứng dương nào cho thấy bộ lọc bắt được một mẫu xấu.

Bằng chứng tập có mẫu mà bộ lọc không thấy: chạy trên HEAD, phần `joined` của `opened` có «stella · khach», «STELLA · KHACH», «hotelier · khach»… Biểu thức loại trừ ở dòng 641 cũng chỉ ghi «khách» có dấu, nên các mẫu này qua được chỉ vì bộ lọc không nhận ra chữ. Bản thân các mẫu ấy là ngoại lệ đã duyệt, không phải lỗ lọt.

Đã thử trên bản sao ngoài kho: cho isOwnerHeader trả false với «Stella SDT», «Estella-SDT», «Satellite SDT», «Sofitel SDT» thì tệp bài vẫn xanh 39/39. Mã ở HEAD đang giữ đúng «Stella SDT», «SDT Stella», «Hotel SDT». Bộ lọc cần xét trên chữ đã bỏ dấu và kèm một mẫu dương để chứng minh nó bắt được.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
