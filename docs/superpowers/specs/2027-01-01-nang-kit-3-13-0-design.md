# Thiết kế: nâng kit nghiệm thu lên v3.13.0

Hồ sơ: `_acceptance/nang-kit-3-13-0/`. Mẫu gần nhất: `_acceptance/nang-kit-3-12-0/` (PR #486). Nguồn: mục `## 3.13.0` trong `CHANGELOG.md` của
`phanlemanh/delivery-loop`.

## Vì sao

Kit đọc danh sách tệp của kho qua một chỗ chứa 1 MiB (1.048.576 byte). Ở `main` `6fc67dca7` danh sách dài 1.036.587 byte, còn thiếu khoảng 12 nghìn
byte, tức hơn một trăm tệp. Vượt mức ấy thì bước kiểm trước thẻ của `v3.12.0` dừng với mã 3, nên phiên mở lại một hồ sơ đã chấm xong phải dừng
hỏi người. Bản `v3.13.0` cho chỗ chứa 256 MiB. Đã dựng lại trên bản sao của kho: bản cũ dừng, bản mới trả lời đúng.

Chủ kho cho nâng lúc 22:03 ngày 01/01/2027: «nâng Inventory lên 3.13.0 khi có thẻ».

## Đích

Thẻ `v3.13.0` của kit, commit `9db540a4b172284b8b05b51456e52776aa70d3a9`, cây `plugins/` `720dfc53e10f95395793050d4d43d369270c6440`. Thẻ có từ
22:36 ngày 01/01/2027 và trỏ đúng commit ấy. Hồ sơ ghim cả commit lẫn băm cây: thẻ bị dời thì phép đo đỏ và phiên trình lại, không tự nhận.

## Vòng đổi gì trong kho

1. `.claude/settings.json`: `ref` của chợ `delivery-loop` thành `v3.13.0`, và thêm `"ref": "v0.145.0"` cho chợ `design-assembly`. Chỉ đổi sau khi
   chủ kho duyệt phạm vi. Tệp thuộc `t3_paths` nên vòng là T3.
2. `.github/workflows/ci.yml`: `KIT_TAG` của việc `gate`, một dòng. Máy không ghi tệp này; bản vá nằm ở
   `_acceptance/nang-kit-3-13-0/ci-kit-tag.patch`, chủ kho áp (Hỏi-1).
3. Hồ sơ, thiết kế, kế hoạch, một mục sổ wiki. Không khai khoá nào.

Vì sao ghim design-assembly: kho mang bản 0.145.0 nhưng chợ không ghim, nên một lần cập nhật chợ kéo bản mới nhất về máy. Bản trên máy lệch bản trong
kho thì một số lệnh thiết kế từ chối chạy. Ghim chỉ giữ nguyên hiện trạng; nâng lên bản mới là việc riêng, chủ kho quyết.

## Hành vi đổi so với 3.12.0

- **Nghiệm thu:** 14 tệp lệnh của hai gói nghiệm thu và vòng lặp chỉ thêm chỗ chứa. Cổng trước-gộp, bộ kiểm lại bằng chứng và mọi tệp kit dặn kho chép
  cho CI trùng từng byte. Không khoá nào đổi mặc định, không hồ sơ nào phải ghim lại.
- **Số đo:** sổ chạy vượt 1 MiB trước đây bị đếm thiếu, nay đếm đủ. Số lượt bị hạ tầng đốt có thể tăng ở lần đo sau.
- **Đợt điều phối:** thêm ba lệnh `tien-do`, `cho`, `cho-xong`. Hỏi giám sát «tiến độ» thì nhận đủ mọi việc chưa gộp và lý do việc nào đang đứng. Chỉ có
  ở đợt chạy lõi mới.

## Việc trên mỗi máy

Chưa làm bốn bước này thì máy vẫn chạy kit cũ. Làm lúc không lượt chấm nào chạy. Kit trên MacBook Pro chuyển trước khi gộp, theo lời riêng của chủ
kho lúc 3:53 ngày 02/01/2027; Mac Studio làm sau khi gộp (Hỏi-4):

1. Nâng sáu gói kit lên đúng thẻ trên mọi máy, chạy lệnh kiểm bản cài của kit, `ĐẠT` mới đi tiếp. Cách kiểm từng bước nằm ở Notes của hợp đồng.
2. **Dừng** bộ phát lịch của đợt rồi **chạy lại**. Chỉ nối lại đợt thì lõi cũ vẫn chạy.
3. **Mở lại các phiên dãy.** Phiên mở từ trước giữ kit cũ.
4. Mỗi dãy lấy nhánh chính về.

## Đường lùi

Một PR đảo hai chỗ ghim kit về `v3.12.0`, `ci.yml` do chủ kho áp, rồi lặp bốn bước trên. Không có dữ liệu nào phải trả lại. Danh sách tệp đã vượt 1 MiB
thì lùi là nhận lại lỗi này.

## Câu hỏi cho chủ kho

- **Hỏi-1. Anh áp dòng đổi bản kit trong tệp CI trước bước chấm?** Khuyên: có. Khi ấy lượt chấm đo đúng tệp CI sẽ vào nhánh chính. Lối khác: áp sau khi
  chấm; phải sửa hai tiêu chí về CI (AC-3, AC-7) trước khi chấm, rồi thêm một lượt ghim lại.
- **Hỏi-4. Sau khi gộp, máy được nâng kit trên Mac Studio; và trên mỗi máy, ngay sau khi kit máy ấy đổi, dừng rồi chạy lại bộ phát lịch, mở lại các
  phiên dãy?** Khuyên: cho phép. Lối khác: anh tự chọn giờ; tới lúc ấy chúng vẫn chạy kit cũ. Kit trên MacBook Pro đã có lời, không hỏi lại.

## Tiêu chí và phép đo

Tám tiêu chí, chín phép đo; xem `contract.md` và `evals.yaml`. Khác lần trước:

- Không chạy lại cổng của hai kit trên mọi hồ sơ cũ: cổng trùng từng byte, phép so nội dung (AC-5) chứng điều đó.
- Thêm phép đo dựng đúng lỗi được vá (AC-6), trên bản sao, không chạm kho. Cổng trước-gộp cũng chạy trên danh sách dài ấy và nói như cũ.
- Mất mạng hay chưa có thẻ thì phép đo báo «chưa chạy được», không báo trượt. Bản kéo kit bị sửa thì bị bỏ và kéo lại. Hai chỗ này là hạn chế đã ghi của
  lần trước.

## Chấm ở đâu

Trên MacBook Pro, khi phiên điều phối cấp lượt. Ước 65–80 phút máy, phần lớn là bộ bài trình duyệt (lần trước 70 phút, riêng bộ ấy 57).

## Ngoài phạm vi

Nâng design-assembly; khai `feature_loop.eval_blank_env` (thiếu từ trước, không thuộc bản này); sửa `governance/`, kho kit hay gói đợt; ghim lại hồ sơ đã ký.
