# Review findings: vai-dang-nhap-khong-dat-lai (round 3)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

22 mục của ba vòng chấm được soát lại trên cây a51840b0 ngày 29/11: mục trùng gộp vào một nhóm, mục đã sửa ra khỏi phần
người quyết (xem «Đã soát lại» ở dưới). Các mục dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi — người quyết, máy
không sửa trong vòng này.

- **Sổ tay: lỗi cách ly giữa các sàn bị gộp vào lối «đợi rồi xoay mật khẩu» (gồm r3 t1, r3 t5, r2 t2)**
  Người dùng thấy gì: Khi cửa cách ly giữa các sàn từ chối vai nối (vai chủ bảng hay vai vượt luật dòng), bước kiểm sức khoẻ nay đỏ ngay, nhưng hàng sổ tay của nó vẫn nói máy đã chờ khoảng bốn phút và bảo đợi, chạy lại rồi xoay mật khẩu. Lời dặn ấy không sửa được lỗi cách ly và có thể khiến người vận hành đưa bản lại trong lúc cách ly đang hỏng.
  Căn cứ: Chỉ xảy ra khi người vận hành làm theo sổ tay; lệnh vẫn đỏ và tên miền không đổi nên bản lỗi không lên. Sửa là tách một hàng sổ tay riêng cho lời từ chối của cửa cách ly — một việc nhỏ có tiêu chí riêng.
  file: `docs/van-hanh/dua-ban-len.md`
  severity: medium
  Đề xuất: new-contract

- **Phép thử đăng nhập bỏ qua lý do lỗi, nên lượt đỏ không nói vì sao (gồm r1 t7)**
  Người dùng thấy gì: Khi phép thử đăng nhập lỗi vì mạng, hết giờ hay bộ gom trả lỗi khác, máy đọc như «mật khẩu chưa khớp», ghi «đặt mật khẩu» rồi đặt lại; nếu vẫn không vào được thì sau khoảng bốn phút lượt đỏ mà không nói lỗi gốc là gì. Người vận hành không biết là mật khẩu hay đường mạng.
  Căn cứ: Đặt mật khẩu khi lỗi là lựa chọn đã duyệt; chỉ thiếu việc in lý do (đã có hàm che giá trị khoá để in an toàn). Không mất dữ liệu, không lộ khoá; thêm lý do là một việc nhỏ có tiêu chí riêng.
  file: `tools/deploy/len-ban.mjs`
  severity: medium
  Đề xuất: new-contract

- **Bài đo dùng chuỗi lý do gõ tay thay vì chuỗi do trang sức khoẻ sinh ra (gồm r3 t7)**
  Người dùng thấy gì: Người dùng không thấy khác biệt. Lý do duy nhất được đọc lại («vai: không nối được cơ sở dữ liệu») được gõ tay trong bài kiểm; nếu sau này trang sức khoẻ đổi chữ ấy, máy sẽ thôi chờ mà bài kiểm vẫn xanh.
  Căn cứ: Hôm nay chữ khớp với trang sức khoẻ; chỉ là rủi ro lệch về sau, sửa bằng cách rút chữ từ chính mô-đun sức khoẻ — một việc nhỏ.
  file: `tools/deploy/deploy.test.ts`
  severity: medium
  Đề xuất: new-contract

- **Số bài kiểm ghi trong hồ sơ và trang sự cố đã cũ (gồm r3 t2, r3 t6, r1 t4)**
  Người dùng thấy gì: Người dùng không thấy khác biệt. Trang sự cố và kế hoạch đo ghi «13 trên 17 bài đỏ» và «bốn ca lý do khác», trong khi khối bài kiểm nay có 19 bài và sáu ca lý do khác.
  Căn cứ: Chỉ là con số trong tài liệu; đo lại và ghi đúng ở lần sửa kế tiếp, rất rẻ.
  file: `wiki/incidents/2026-11-28-ban-that-tu-choi-vai-dang-nhap-sau-dat-lai-mat-khau.md`
  severity: low
  Đề xuất: known-limits

- **Sổ tay: hàng cach-ly «vai đăng nhập không nối được» còn lý lẽ cũ (gồm r3 t4, r2 t3)**
  Người dùng thấy gì: Một câu giải thích trong sổ tay cho lỗi ở bước kiểm cách ly còn nói «bước vai-dang-nhap vừa đặt mật khẩu nên lỗi này không còn ở lần đầu». Nay bước có thể giữ mật khẩu, hoặc đặt rồi chờ; người đọc có thể hiểu sai nguyên nhân.
  Căn cứ: Lệnh vẫn dừng rõ ràng; chỉ là câu giải thích; sửa cùng lần tách hàng sổ tay ở mục đầu.
  file: `docs/van-hanh/dua-ban-len.md`
  severity: low
  Đề xuất: known-limits

- **Bài đo chưa quét đủ cả lớp (gồm r3 t8, r1 t9, r1 t10, r1 t11)**
  Người dùng thấy gì: Người dùng không thấy khác biệt. Vài phép đo kiểm bằng ca điểm thay vì ma trận đủ (lớp lý do được đọc lại, lời hứa «khoảng bốn phút» giữa mã và sổ tay, vài điều kiện của phép kiểm sổ tay chỉ có một chiều).
  Căn cứ: Mỗi ca điểm có đối chứng và thông điệp ghim; quét đủ lớp là việc siết bài đo, làm ở lần sửa kế tiếp.
  file: `tools/deploy/deploy.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Chú thích của hàm đặt mật khẩu nằm lệch chỗ (gồm r3 t3, r2 t4, r1 t5)**
  Người dùng thấy gì: Người dùng không thấy khác biệt. Chú thích nói mật khẩu không bao giờ lên dòng lệnh nằm trên hàm thử đăng nhập thay vì trên hàm đặt mật khẩu.
  Căn cứ: Hành vi giữ kín mật khẩu vẫn đúng và có bài kiểm; chỉ là vị trí chú thích.
  file: `tools/deploy/len-ban.mjs`
  severity: low
  Đề xuất: wont-fix

- **Ghi nhận: không phạm luật sản phẩm; hạng cao (gồm r1 t1, r1 t6)**
  Người dùng thấy gì: Người dùng không thấy khác biệt. Phép thử đăng nhập không đụng dữ liệu sàn và không nới cách ly; thay đổi chạm vùng được bảo vệ nên người giữ mã gộp.
  Căn cứ: Là ghi nhận, không phải lỗi.
  file: `tools/deploy/len-ban.mjs`
  severity: low
  Đề xuất: wont-fix

## Đã soát lại — không còn là việc người quyết

Đã sửa trên nhánh:

- S4-r2 t1 (trong hợp đồng, AC-4) · bước kiểm sức khoẻ đọc lại cả khi cửa cách ly từ chối vai — nay chỉ đọc lại «vai: không nối được cơ sở dữ liệu»; hai ca «lý do khác» mới (a51840b0)
- S4-r1 t2, t8 · E1 ghi sai số lần thử đăng nhập — nay «3 dòng cộng dồn hai lượt» (bf555f1c)
- S4-r1 t3 · đầu evals.yaml ghi sai tệp E5 và số bản sao hỏng — đã sửa (bf555f1c)
- S4-r1 (bộ soát bằng chứng) · E5 gọi thẳng một dòng lệnh — nay chạy qua `rang/e5.sh` (bf555f1c)

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
