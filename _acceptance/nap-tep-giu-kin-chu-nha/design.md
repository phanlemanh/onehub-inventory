# Thiết kế — nap-tep-giu-kin-chu-nha

## 1. Lỗi

`isOwnerFolded` (`src/modules/imports/targets.ts`) bỏ dấu tiêu đề, đổi mọi ký tự lạ thành khoảng trắng, rồi tìm từng cụm như một dãy chữ trọn.
«Tên chủnhà» thành `ten chunha`, không chứa ` chu nha `. «Tên ch<U+00AD>ủ nhà» thành `ten ch u nha`. Cột đi tiếp tới luật «cột lạ tự thành trường
riêng» và được ghi vào `listings.custom_fields`.

`isPersonHeader` (`redact.ts`), luật quyết định cột nào không gửi giá trị cho Claude, sót cùng kiểu: «Tênkhách», «Sốtàikhoản».

## 2. Phép mới

Làm sạch tiêu đề trước: đưa về NFKC, bỏ ký tự vô hình (nhóm Unicode «bỏ qua được», định dạng, điều khiển — trừ tab và xuống dòng), mã `_xHHHH_`
của Excel đổi lại thành ký tự nó thay, chữ «Ð» của bảng mã khác thành «Đ», bỏ dấu. Dấu câu thành khoảng trắng; **một dãy số là một vách ngăn**
mà không cụm nào được bắc qua. Rồi trúng một trong năm điều là giữ:

1. phép cũ trên tiêu đề nguyên văn, không đổi một chữ, rồi phép cũ trên tiêu đề đã làm sạch;
2. năm cụm không lẫn được với chữ khác, ở bất kỳ đâu, khoảng trắng trong cụm có hay không đều được: điện thoại, chủ sở hữu, phone, mobile, zalo;
3. mười cụm ngắn — chủ nhà, tên chủ, số chủ, đt chủ, chủ căn, số đt, đt cn, sđt, liên hệ, liên lạc — khoảng trắng trong cụm tuỳ ý, và **phần chữ dính ở hai đầu phải
   tách được thành âm tiết tiếng Việt trọn vẹn** hay chữ tắt quen (sđt, đt, stk; cn ở cuối). Phần dính bên phải phải bắt đầu bằng phụ âm. Riêng «liên hệ», «liên lạc» để tự do bên trái («Emailliên hệ»);
4. cả tiêu đề viết liền là tên, họtên, họvàtên; cụm viết rời từng chữ («S.Đ.T», «C h ủ n h à»); «tel» viết không dấu, đứng riêng, sau «số» hay trước «chủ» («Giá thực tếL1» thì không);
5. tiêu đề hai tầng («Nhóm · Cột», do `headersAt` ghép): **cả** tầng trên là một trong chủ, chủ hộ, chủ đất, chủ cũ, chủ mới, chủ/đại diện, chính chủ, của chủ, bên chủ, có hay không có
   «thông tin», «TT», «thông tin của», «thông tin về» đứng trước (có thể dính), và cột là tên, họ, họ tên, số, đt, di động, số máy hay «Tên & ĐT». Khớp trọn
   nên «Chủ đầu tư», «Thông tin chủ đầu tư» không dính. Có thêm chữ, như «Chủ đất (cũ)», thì không nhận: nêu ở mục Notes của hợp đồng.

Điều 3 là chỗ chính. «Sốđiện thoại», «Têncủachủ nhà» được giữ vì «số», «tên của» là âm tiết trọn. «Chủ nhận», «Chủ nhật», «HSDT», «Tên chung cư» được
thả vì «n», «t», «hs», «ng» không phải. «Liền hẻm» được thả vì «m» thừa ra sau «liên hệ». «Số chưa bán» được thả vì «a» là nguyên âm nối tiếp chữ «chu». «Lô số 1 · DT» được thả vì số 1 ngăn giữa «số» và «DT».

**Phép tách âm tiết phải chạy trong thời gian tỉ lệ với độ dài tiêu đề.** Viết nó thành một biểu thức chính quy lặp lồng nhau thì một tiêu đề dính 119 ký tự
giữ máy 95 giây (phiên soát đo), mà cửa nhận tới 200 ký tự và 500 cột, và phép chạy cả ở máy chủ lẫn trên màn. Bản đúng đi từng chữ một, đánh dấu
chỗ nào phần đầu đã tách trọn được; mỗi mẩu dài nhất 9 chữ. Mỗi chữ viết liền chỉ được tách một lần từ mỗi phía, rồi mọi cụm dùng chung kết quả ấy: tách
lại cho từng chỗ gặp cụm thì một ô dài 8.000 chữ mất 1,3 giây. Trên 62.634 chuỗi, hai cách cho cùng kết quả.

`isPersonHeader` giữ phép cũ, cộng: phép cũ trên tiêu đề đã làm sạch; mọi cột phép trên giữ; và một chữ viết liền chứa một trong: khach, nguoi, email,
stk, sotk, taikhoan, contact, zalo, sdt, phone, dienthoai, lienhe, lienlac, chunha; hay chữ «tên» đứng đầu, cuối, hoặc giữa các âm tiết trọn («Tênsale»,
«Xoátên»; «Tenant» thì không); hay «mail» đứng đầu, «name» đứng cuối. Mọi tiêu đề của bộ soát mà hôm nay không gửi giá trị thì viết dính mọi cách cũng
không gửi. Giữ thêm ở đây chỉ làm Claude thấy ít ví dụ hơn; trong 1.317 tiêu đề có đúng một: «LotEndUnit».

Một bản nháp trước chỉ tìm cụm dài trong chữ viết liền. Phản biện chỉ ra nó sót khi thiếu đúng một khoảng trắng («Sốđiện thoại»), vì nó vá theo danh
sách cách viết, không vá cả lớp. Phiên soát chỉ ra nó bỏ oan 44 trên 84 tên cột có toà hay số, vì coi chữ số như khoảng trắng.

## 3. Số đo

Số đếm đo trên bản thử trước khi viết mã; bài `tests/nap-tep-giu-kin-chu-nha.test.ts` chốt lại từng số trên mã thật. Riêng dòng thời gian là số của mã thật,
đo trên Mac Studio.

| | Phép cũ | Phép mới |
|---|---|---|
| 19 cách viết hỏng của phiên soát | giữ 3 | giữ 19 |
| 12 cách viết lạ khác, liệt kê dưới bảng | giữ 0 | giữ 12 |
| 11 cách thiếu một khoảng trắng của phản biện | giữ 0 | giữ 11 |
| 54 tiêu đề, mọi cách bỏ khoảng trắng: 3.392 lượt | — | sót 64, đều là «Giá bán kỳ vọng của chủ nhàT12/2026» |
| 1.700 lượt chèn ký tự vô hình | sót 750 (15 ký tự, mỗi ký tự 50; U+034F và U+FE0F không sót) | sót 0 |
| 1.317 tiêu đề của bộ soát | giữ 38 | giữ 39, thêm «ContactPhones», không mất cái nào |
| 84 tên cột thường có toà, lô hay số («S1 · DT», «Lô số 1 · DT», «Giá thực tế L1») của phiên soát | bỏ oan 0 | bỏ oan 0 |
| tiêu đề thường, mọi cách viết dính: 16.690 lượt | — | giữ thêm 2: «ContactPhones», «SDT» (từ «S DT») |
| 151 tên cột thường khác của phiên soát, và 244 cách viết dính | giữ 17, phần lớn là oan | thêm «Automobile», «Tên 1», «Tên 2»; viết dính thêm «SDT sàn» |
| 16 tầng trên thường («Ghi chú · Tên», «Chủ quyền · Số»…) | bỏ oan 0 | bỏ oan 0 |
| tiêu đề dính 200 ký tự, 100 kiểu; tệp 500 cột × 200 ký tự; một ô đầy 32.767 ký tự | — | chậm nhất 0,11 ms; 9,8 ms; 11,1 ms |

12 cách viết lạ: «S.Đ.T», «S Đ T», «SĐT1», «Chủ nhà1», «Tel1», «Zalo2», «Sốchủ», «Chủcăn», «Họvàtên», «DTchủ», «SĐTCN», «SốPhone».

Số của Hỏi-1: phiên soát thử nhận cột bằng giá trị trong ô trên 28 kiểu cột không phải số điện thoại; 2 kiểu bị nhận nhầm (số hợp đồng 10 chữ số đầu
09, mã số thuế đầu 03). Bản in: `ba.txt`, thư mục ghi chú chung của đợt.

## 4. Đường đi của cột sau khi được nhận ra

Trên màn Nạp tệp không có đường mới. Cột tự bị bỏ; màn đếm nó ở dòng gập «cột hồ sơ chủ nhà». Mẫu nhập cũ còn nhớ cột là trường riêng thì đi nhánh
đã có: một dòng chờ người, một nút bỏ cột. Máy chủ từ chối lời gửi ép bằng cùng một hàm (`sendsOwnerColumn` gọi `isOwnerHeader`).

Dán cả dòng vào bảng thì cần sửa. `pasteTable` ghim mỗi cột của bảng vào đúng trường của nó. Sàn đã lỡ có trường «SĐTchủnhà» thì phép mới chặn cột ấy,
và hộp dán không có nút bỏ cột, nên mọi dòng dán đều bị chặn. Sửa: cột mà `isOwnerHeader` nhận thì ghim «bỏ»; hộp dán đã có chỗ nêu cột bị bỏ.

## 5. Tệp chạm

`src/modules/imports/targets.ts`, `mark.ts`, `redact.ts`, `ui/paste-add-plan.ts`; bài `tests/nap-tep-giu-kin-chu-nha.test.ts`,
`tests/nap-tep-giu-kin-chu-nha-man.test.tsx`, `tests/db/nap-tep-giu-kin-chu-nha.db.test.ts`; tập tiêu đề và bản chép phép cũ ở
`tests/fixtures/giu-kin-chu-nha/`; lệnh đo ở `rang/chay.sh`; một mục nhật ký wiki.
