---
schema_version: 1
feature: Số điện thoại, số tài khoản và email viết kiểu lạ trong tên cột không rời máy khi hỏi Claude cột này là gì
slug: nap-tep-ten-cot-kieu-la
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api]
screens: []
status: signed-off
approved_by: Phan Le Manh
approved_at: 2027-01-02
---

# Acceptance Contract: nap-tep-ten-cot-kieu-la

## Context

Khi nạp tệp, cột mà máy chưa hiểu được hỏi Claude kèm **tên cột** và vài ô mẫu. Có người ghi số liên hệ ngay trong tên cột. Viết thường thì số đã được
che. Viết kiểu lạ thì chưa. Đo 2027-01-01 trên mã của `6fc67dca7`, số mẫu, 140 kiểu viết, mỗi kiểu ở chín chỗ:

| Chữ rời máy | Kiểu còn đọc được, trước | Sau hàng này |
| --- | --- | --- |
| Tên cột | 34 trên 140 | 2 trên 140 |
| Ô trong tệp | 0 trên 140 | 0 trên 140 |

Ô không hở vì cửa gửi chỉ cho đi ô mà nó nhận ra trọn vẹn. Tên cột đi nguyên chữ sau khi che, nên kiểu nào luật che không đọc được thì lọt.

Luật `ai-send-allow-list` ở `ontology/entities/ImportRun.yaml` đã viết sẵn cho tên cột: «a phone, an account or a mail in it is masked». Hàng này làm mã đúng
với câu ấy, không đổi nghĩa của luật, không đổi điều nào đã ký. Ngày 2026-12-16 chủ kho nhận kiểu viết hiếm gặp là giới hạn «ở bản này»
(`nap-tep-ai-de-xuat`); hàng này chữa giới hạn ấy ở tên cột.

Luật chạm: không luật nào đổi. SP-1 và SP-3 giữ nguyên.

## Criteria

- AC-1: Given tên cột mang số điện thoại, số tài khoản hay email viết kiểu lạ, When máy chủ dựng lời gọi Claude, Then phần ấy đi là dấu che sẵn có. «Kiểu lạ» gồm, riêng
  hay trộn nhau: khoảng trắng vô hình và chữ dùng làm gạch hay chấm («0900ー000ー012»); chữ số của các bảng chữ, kể cả chữ số Hán 〇 tới 九; chữ O, I của bảng chữ Nga, Hy Lạp,
  Armenia và kiểu toán («О9ОО ООО О12»); chữ toàn khổ; dấu cách quanh @, «(at)», «[dot]». Mọi cách chia nhóm, nhiều số trong một tên cũng vậy. Trong 140 kiểu viết ở chín
  chỗ đặt, chỉ hai kiểu đi nguyên.
  Ngoài 140 kiểu, các dạng đã biết còn đi nguyên khai ở «Còn hở».
- AC-2: Given tên cột không mang số liên hệ hay email, When dựng lời gọi, Then chữ gửi đi giống hệt trước hàng này. Gồm mọi tên cột của tệp mẫu trong kho, và tên có ngày,
  giá, khoảng năm, chữ Nga, chữ Hán, số đo kiểu Hàn, trừ các dạng ở «Che thừa».
- AC-3: Given một tên cột hay một ô bất kỳ, When so với trước hàng này, Then mỗi chữ và số gửi đi là đúng chữ và số trước đây đã gửi, cùng thứ tự, không thêm, không đổi dạng:
  chữ gửi đi không bao giờ dễ đọc thành số hơn tên cột gốc, và chữ sau chỗ cắt 60 ký tự không đi theo. Tên cột có chữ không bao giờ đi thành rỗng: che hết thì vẫn còn
  dấu che. Bài đã ký về thứ gửi cho Claude vẫn xanh.
- AC-4: Given các ví dụ ở «Còn hở» và «Che thừa», When dựng lời gọi, Then kết quả đúng như đã khai.
- AC-5: Given tên cột dài 1.000 ký tự, 63 kiểu lặp xấu, When che, Then mỗi tên xong trong một giây, và tên dài gấp đôi không lâu quá sáu lần.

## Còn hở

1. Chữ thường chen giữa các chữ số: «0900x000x012», «0900年000年012».
2. Viết bằng chữ hay sai dấu: «không chín không không», «mau a còng example chấm com», «mau at example.com», «mau@example,com».
3. Email có dấu cách quanh @, hay có dấu cách hoặc dấu chấm lạ trước đuôi, mà đuôi không thuộc chín đuôi quen dùng (com, vn, net, org, info, edu, gov, io, biz): «mau @ example.dev», «mau@example .dev», «mau@example。dev».
4. Số 6 chữ số có tên ngân hàng chen sau từ chỉ tài khoản: «STK VCB 123456». Số từ 6 chữ số trở xuống không có từ ấy, số tài khoản dưới 6 chữ số («STK 12345»), và số mất số 0 đầu dưới 7 chữ số: theo luật đã ký.
5. Chữ số Hán viết kiểu kế toán («壹贰叁»), chữ Nhật chen giữa.

Sáu nhóm A tới F dưới đây thêm sau vòng chấm một, theo lời chủ kho lúc 16:03:16 ngày 2/1/2027 (sổ dòng 22): ngoài phần một, chuyển sang «Che số, phần hai» (OOS-4). Ô trong tệp
không có dạng nào trong sáu nhóm.

- A. Số tài khoản đúng 6 chữ số gõ thường, có ngoặc, gạch dài, dấu bằng hay gạch chéo trước số: «STK (120034)», «STK – 120034», «STK = 120034», «STK/120034».
- B. Số tài khoản đúng 6 chữ số, từ chỉ tài khoản viết kiểu khác hoặc có chữ chen giữa: «S.T.K 120034», «Tài-khoản 120034», «Tài khoản là 120034»,
  «Tài khoản ngân hàng 120034». Nhóm A và B do luật đã ký từ trước; từ 7 chữ số thì được che.
- C. Số tài khoản 6 chữ số có chữ O Latin, O kiểu toán hay toàn khổ, kèm gạch ở giữa hoặc ngay sau số: «STK 12OO-34», «STK 12𝐎𝐎34 – lô».
- D. Email dính liền chữ hay số đứng sau, có ký tự vô hình quanh @, hoặc hơn 20 dấu cách quanh @: «mau @ gmail.comkhách», «mau @ gmail.com0900000012» (số được
  che, email thì không), «mau@example.com/0900 ООО 012» (email được che, còn 6 chữ số).
- E. Số điện thoại hay số tài khoản dài có chữ O, I, kể cả kiểu toán, dính liền chữ kế bên: «O.938.O.IOkhách», «3825 – 𝐎𝐎 – 𝐈𝐈khách».
- F. Số dùng ký hiệu khác thay số 0: «º9ºº ººº º12», «Ø9ØØ ØØØ Ø12».

## Che thừa

- Mã căn gõ bằng chữ O của bảng chữ khác: «ОО-ОО-ОО-1208». Gõ bằng chữ O Latin thì hôm nay đã bị che như vậy.
- Chữ O Nga hay chữ số Hán đứng ngay trước ngày, khoảng năm hoặc số lớn: «О 09/10/2026», «一 2025-2026», «Tầng 一 120000». Mã căn có gạch kiểu Nhật: «S1.01ー0905».
- Dấu @ hay «(at)» trước một tên trang: «Giá @ Mau.com», «Tin đăng (at) example.com»; dấu @ rồi chấm trong ngoặc: «Giá @ căn (.) hai».
- Chữ Nga hay chữ Hán đứng ngay cạnh ngày, năm hoặc mã căn: «Báo cáo II/2026 Общая», «Kho O1-1205 Общая».
- Sau từ chỉ tài khoản: mã có chữ O đứng cạnh số («TK 1205 O2»), và ngày có ký tự vô hình ở giữa.

**Phần thêm so với lời chủ kho đã nhận:** mọi cách chia nhóm (như 3-4-3) và chữ số Hán. Cái giá đã đo: 0 trên 654 tên cột của tệp mẫu đổi; 3 trên 145.569 chuỗi trong kho
đổi, cả ba là email mẫu.

## Coverage

Kê tay: viết thế nào × ở đâu × là gì.

- Viết thế nào: 140 kiểu gồm chữ số lạ, ký tự vô hình, dấu cách, gạch và chấm, chữ giống số, đầu số, email, số dính tên; trộn chữ số 0 × dấu × cách chia nhóm → AC-1.
- Ở đâu: chín chỗ trong tên cột → AC-1; ô trong tệp → AC-3.
- Là gì: số và email → AC-1; không phải số liên hệ → AC-2; kiểu chưa chữa → AC-4.
- Cái giá: che thừa → AC-2, AC-4; chữ lộ thêm → AC-3; chậm → AC-5.

## Vai × Màn

Không áp: hàng này chỉ đổi thứ máy chủ gửi cho Claude khi hỏi nghĩa của cột. Không màn nào đổi, không ai thấy chữ mới, không vai nào vào được hay mất màn nào.

## Out of scope

- OOS-1: Phần nhắc người nạp tệp khi một ô có số liên hệ, và tin của chủ nhà gửi cho Claude. Hai chỗ ấy là phần hai, một hàng riêng.
- OOS-2: Không đổi `redact.ts`. Các chỗ khác dùng luật che chung giữ nguyên kết quả, nên phần ngoài phạm vi của hồ sơ «Chép ở ô gửi khách» vẫn đúng.
- OOS-3: Không đổi lời nhắc gửi Claude, không thêm dấu che mới, không gọi API thật để đo.
- OOS-4: Sáu nhóm A tới F ở «Còn hở». Chúng là việc của «Che số, phần hai».

## Notes

- Tệp sản phẩm: `src/modules/imports/odd-forms.ts` (mới) và `headerToSend` của `src/modules/imports/send-rule.ts`. Không migration, không màn, không đổi API, không đổi ontology.
- Cách làm: trong một dãy số, chữ O, I lạ thành O, I Latin, chữ số Hán thành chữ số, chữ làm dấu thành dấu; rồi chạy luật che đang có, và chỉ lấy kết quả ấy khi nó che
  nhiều hơn. Luật đã ký `nap-tep-che-so-ngan` đọc O, I Latin thay số ở mọi cách chia nhóm, nên hàng này không có danh sách đầu số hay cách chia nhóm riêng.
- Đo rộng thêm 2027-01-01, không đưa vào phép chấm: 145.569 chuỗi trong kho đem làm tên cột thì 3 chuỗi đổi, cả ba là email mẫu có dấu cách quanh @.
- Hồ sơ đã ký khai `send-rule.ts` trong `paths`: `nap-tep-che-so-ngan`, `nap-tep-ai-siet-bai-canh`. Chạy `cu-khi-ghep.py` trước khi gộp.
- Lời phạm vi của chủ kho: 2027-01-01 22:05:12, phiên giám sát, «Đồng ý cả năm dòng theo khuyến nghị»; dòng 4 là hàng này.
- Known limits — chọn ở Cổng Bằng chứng 2027-01-02:
  - Trong-1: Số tài khoản sáu chữ số có gạch kiểu Nhật hay ký tự vô hình sau từ chỉ tài khoản, mà số trông như tháng và năm, vẫn gửi cho Claude: «STKー45-2034»; có từ trước hàng này (AC-1).
  - Trong-2: Email có dấu chấm là ･, ㆍ, ⋅ hoặc ∙ vẫn gửi cho Claude: «mau@example･com»; có từ trước hàng này (AC-1).
  - Trong-3: Giá và ngày đứng sau gạch kiểu Nhật hay ký tự vô hình, sau «TK» hay «Tài khoản», bị che nhầm: «TKー125.000đồng», «TKー2026-10-09»; lỗi mới của hàng này, tên cột gõ thường không đổi (AC-2).
  - Ngoài-1: phần đọc tệp đổi sau này mà kết quả kiểm cũ vẫn được coi là còn đúng.
  - Ngoài-2: email có ngoặc quanh tên hoặc tên miền, kèm dấu cách quanh @, như «Email (mau) @ example.com», vẫn gửi cho Claude; có từ trước hàng này.
  - Ngoài-3: bài kiểm chỉ thử bốn trên chín đuôi email quen dùng; hỏng ở năm đuôi kia thì không bài nào báo. Hôm nay cả chín đuôi đều được che.
  - Ngoài-4: mười hai chữ dùng làm dấu không có bài kiểm; hôm nay cả mười hai đều được che.
  - Ngoài-5: khai báo của hai phép kiểm từng thiếu hai tệp; nếu còn thiếu thì kết quả cũ có thể bị dùng lại.
  - Ngoài-7: như Ngoài-5: kết quả kiểm cũ có thể bị dùng lại khi cách đọc chữ số đổi.
  - Ngoài-8: chữ O, I của Armenia, iota Hy Lạp và palochka Nga chưa có bài kiểm canh.
  - Ngoài-9: con số tên đã khai ở phép trộn từng rộng hơn số bài thật sự đòi.
  - Trong-1 tới Trong-3 và Ngoài-2 là việc của «Che số, phần hai».
