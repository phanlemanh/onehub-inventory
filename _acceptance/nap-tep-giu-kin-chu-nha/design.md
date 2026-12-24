# Thiết kế — nap-tep-giu-kin-chu-nha

## 1. Lỗi

`isOwnerFolded` (`src/modules/imports/targets.ts`) bỏ dấu tiêu đề, đổi mọi ký tự lạ thành khoảng trắng, rồi tìm từng cụm như một dãy chữ trọn.
«Tên chủnhà» thành `ten chunha`, không chứa ` chu nha `. «Tên ch<U+00AD>ủ nhà» thành `ten ch u nha`. Cột đi tiếp tới luật «cột lạ tự thành trường
riêng» và được ghi vào `listings.custom_fields`.

`isPersonHeader` (`redact.ts`), luật quyết định cột nào không gửi giá trị cho Claude, sót cùng kiểu: «Tênkhách», «Sốtàikhoản».

## 2. Phép mới

Một hàm làm sạch dùng chung, rồi bốn phép; trúng một là giữ:

1. phép cũ trên tiêu đề nguyên văn, không đổi một chữ;
2. phép cũ trên tiêu đề đã làm sạch: đưa về dạng NFKC, bỏ ký tự vô hình (nhóm Unicode «bỏ qua được», định dạng, điều khiển — trừ tab và xuống
   dòng), `_x000D_` thành khoảng trắng, chữ «Ð» của bảng mã khác thành «Đ»;
3. từng cụm có sẵn, cho khoảng trắng tuỳ ý giữa mọi chữ cái, hai đầu phải là hết chữ; số không tính là chữ. «SĐT1», «S.Đ.T», «Sốchủ»;
4. trong một chữ viết liền có một trong tám cụm dài: `chunha`, `dienthoai`, `chusohuu`, `lienhe`, `lienlac`, `sdt`, `phone`, `zalo`.
   Và cả tiêu đề viết liền là «ten», «hoten», «hovaten».

Không lấy khoảng trắng ra khỏi cả tiêu đề: làm vậy thì «Chủ nhận» chứa `chunha` và bị bỏ oan.

`isPersonHeader` giữ phép cũ, cộng cùng hàm làm sạch và cụm dài trong một chữ viết liền.

## 3. Số đo của bản thử (tệp nháp ngoài git, trên main `9c899d126`)

| | Phép cũ | Phép mới |
|---|---|---|
| 19 cách viết hỏng của phiên soát | 3 | 19 |
| 32 cách tôi viết thêm | 8 | 29 (sót «TênCN», «Đthoại», một chữ Kirin) |
| 1.700 lượt chèn ký tự vô hình | sót 750 | sót 0 |
| 1.317 tiêu đề của bộ soát | giữ 38 | giữ 39, thêm «ContactPhones», không mất cái nào |

12 cách thêm của AC-1, phép cũ đều sót: «S.Đ.T», «S Đ T», «SĐT1», «Chủ nhà1», «Tel1», «Zalo2», «Sốchủ», «Chủcăn», «Họvàtên», «DTchủ», «SĐTCN»,
«SốPhone».

## 4. Đường đi của cột sau khi được nhận ra

Không có đường mới. Cột tự bị bỏ; màn đếm nó ở dòng gập «cột hồ sơ chủ nhà». Mẫu nhập cũ còn nhớ cột là trường riêng thì đi nhánh đã có: một
dòng chờ người, một nút bỏ cột. Máy chủ từ chối lời gửi ép bằng cùng một hàm (`sendsOwnerColumn` gọi `isOwnerHeader`).

## 5. Tệp chạm

`src/modules/imports/targets.ts`, `mark.ts`, `redact.ts`; bài `tests/nap-tep-giu-kin-chu-nha.test.ts`, `tests/nap-tep-giu-kin-chu-nha-man.test.tsx`,
`tests/db/nap-tep-giu-kin-chu-nha.db.test.ts`; tập tiêu đề và bản chép phép cũ ở `tests/fixtures/giu-kin-chu-nha/`; một mục nhật ký wiki.
