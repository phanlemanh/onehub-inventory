---
schema_version: 1
feature: Hai quản trị cùng đổi vai của một người thì người lưu sau không lặng lẽ trả lại vai mà người trước vừa bỏ
slug: doi-vai-khong-de-len-nhau
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api]
screens: [members]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-25
---

# Acceptance Contract: doi-vai-khong-de-len-nhau

## Context

Hộp «Đổi vai» gửi cả bộ vai mà nó thấy lúc mở, và máy chủ ghi đè bộ vai đang có. Hai quản trị cùng mở hộp của một người
thì người lưu sau trả lại vai mà người trước vừa bỏ, không ai được báo. Với một người vừa bị thu quyền, đó là quyền quay
lại mà cả hai không được báo; chỉ Nhật ký quản trị ghi lại.

Đã dựng lại trên Postgres thật ngày 2026-12-25, ở nhánh chính `2493d1062`: quản trị P bỏ vai Trưởng nhóm, quản trị Q lưu từ hộp
mở trước đó, và Trưởng nhóm quay lại; cả hai lần lưu đều báo thành công. Hai lần lưu tới cùng lúc cũng vậy. Ca đối chứng, Q mở
hộp sau khi P lưu, thì đúng.

Hàng này chỉ chữa chỗ đè nhau ấy. Ai được đổi vai, vai nào có quyền gì và luật giữ quản trị cuối cùng đều như hôm nay.

Cách làm, giám sát chốt ngày 2026-12-25: luật ở mã, trong đúng giao dịch đang có; không migration, không hàm cơ sở dữ
liệu mới. Yêu cầu đổi vai mang thêm bộ vai mà người bấm đã thấy. Máy chủ giữ khoá thành viên của sàn, đọc bộ vai hiện
tại, khác thì từ chối và gửi lại bộ vai hiện tại. Cửa sửa căn đã làm theo cách này.

Luật chạm:
- SP-1: không đổi. Mọi câu đọc và ghi vẫn qua một cửa theo sàn của phiên.

Source input: `doi-san-pham-vi-nhap.md`, phần «Đổi vai», trong ghi chép của giám sát.

## Criteria

- AC-1: Given [Tên R] có vai Đầu chủ và Trưởng nhóm, quản trị Q đã mở hộp đổi vai của [Tên R], When quản trị P bỏ vai
  Trưởng nhóm rồi Q thêm Đầu khách và bấm «Lưu», Then [Tên R] chỉ còn vai Đầu chủ, và nhật ký quản trị không có dòng nào
  cho lần bấm của Q. (cross-layer)
- AC-2: Given lần bấm bị từ chối ở AC-1, When Q nhìn hộp, Then hộp vẫn mở, nói vai của người này vừa được người khác đổi,
  không nói về quản trị cuối cùng, và các ô chọn hiện đúng bộ vai mới; Q chọn lại rồi bấm «Lưu» thì lưu được, không phải
  tải lại trang. Bị từ chối rồi bấm «Lưu» ngay, khi các ô chọn còn bằng đúng bộ vai mới, thì hộp vẫn mở và câu báo còn đó;
  không yêu cầu nào được gửi và màn không nói «Đã đổi vai». Đóng hộp mà không lưu thì dòng của người ấy và hộp mở lại cũng hiện bộ vai mới. Bộ vai đã thấy là bộ vai lúc hộp
  hiện ra, không phải lúc bấm «Lưu». Đóng hộp hay rời màn trước khi có câu trả lời mà lần đổi vai bị từ chối, thì người bấm vẫn được báo:
  ở dải báo đầu màn khi còn ở màn Thành viên; ở thông báo nhỏ khi đã rời màn, hay khi dải đang giữ lời nhắc «Chưa lưu được» hoặc lời từ chối của
  người khác. Lời «Mất kết nối mạng» và lời nhắc đứng của trang thì nhường chỗ. Lời
  nhắc «Chưa lưu được» của việc khác không bị thay, không bị gỡ, nút «Thử lại» của nó vẫn chạy; dải báo của lần đổi vai không đứng lại ở màn
  khác. «Mở khoá» bị từ chối thì báo theo cùng luật này.
- AC-3: Given hai yêu cầu đổi vai cùng một người, cùng mang bộ vai cũ và muốn hai bộ vai khác nhau, When hai yêu cầu tới cùng lúc, Then đúng một yêu cầu
  được nhận, yêu cầu kia bị từ chối vì vai đã đổi, và bộ vai cuối là của yêu cầu được nhận. (cross-layer)
- AC-4: Given một yêu cầu không mang bộ vai đã thấy, hoặc mang bộ vai sai dạng, When máy chủ nhận, Then từ chối và không
  dòng nào đổi. (cross-layer)
- AC-5: Given bộ vai đã thấy trùng bộ vai đang có, dù viết khác thứ tự, When lưu, Then lưu được như hôm nay. Bộ vai đang có
  đã đúng bằng bộ vai muốn lưu thì trả thành công và không ghi thêm, dù bộ vai đã thấy đã cũ: người bấm lại vì mạng mất câu trả
  lời không bị báo «người khác vừa đổi». Lưu xong mở lại hộp ngay thì hộp hiện bộ vai vừa lưu.
- AC-6: Given các luật cũ, When bỏ vai của quản trị cuối cùng, đổi vai người của sàn khác hoặc người đã gỡ, hay người không
  phải Quản trị sàn gọi, Then vẫn bị từ chối với đúng câu và đúng mã như hôm nay, không dòng nào đổi. Bộ vai đã thấy vừa cũ, vừa
  làm mất quản trị cuối cùng, thì báo vai đã đổi trước. (cross-layer)
- AC-7: Given toàn bộ mã sản phẩm, When quét, Then hàm đổi vai của cơ sở dữ liệu có đúng một chỗ gọi, là chỗ đã có luật
  so bộ vai, và chỗ ấy cũng chỉ một cửa gọi tới, lấy bộ vai đã thấy từ yêu cầu của người bấm; thêm hay mất một chỗ gọi ở bậc nào
  thì bài đỏ.

## Coverage

Kê tay: người bấm đã thấy gì × lúc nào bấm × ai bấm.

- Bộ vai đã thấy: đúng → AC-5; cũ → AC-1; thiếu hoặc sai dạng → AC-4.
- Thời điểm: sau khi người kia lưu xong → AC-1; cùng lúc → AC-3; bấm lại sau khi bị từ chối, có chọn lại hay không → AC-2; bấm lại vì mất
  câu trả lời, hay mở lại hộp ngay sau khi lưu → AC-5.
- Người bấm và người bị đổi: hai quản trị cùng sàn → AC-1; quản trị cuối cùng, người sàn khác, người đã gỡ, vai không có
  quyền → AC-6.
- Đường tới luật: màn, API → AC-1, AC-4; chỗ gọi khác trong mã → AC-7.

## Vai × Màn

| Màn     | Đầu chủ               | Đầu khách             | Trưởng nhóm                                       | Quản trị sàn             |
| ------- | --------------------- | --------------------- | ------------------------------------------------- | ------------------------ |
| members | chặn — Không đủ quyền | chặn — Không đủ quyền | chặn — Không đủ quyền (trừ khi kiêm Quản trị sàn) | được — Đổi vai như hôm nay |

## Out of scope

- OOS-1 — Thẻ mở từ trước lúc phát hành: mã cũ trong thẻ không gửi bộ vai đã thấy nên bị từ chối và hiện câu lỗi chung «Chưa lưu
  được…», vì câu ấy nằm trong mã cũ. Câu ấy bảo thử lại sau ít phút, nhưng thử lại không được; phải tải lại trang. Không gì bị
  ghi.
- OOS-2 — Đổi sang sàn khác ở thẻ kia rồi bấm ở thẻ này: thuộc hàng đổi sàn. Hàng này chỉ chặn được khi hai sàn có bộ vai
  khác nhau; hai bộ vai giống nhau thì không bắt được.
- OOS-3 — Nói ai vừa đổi vai: câu báo chỉ nói «người khác»; tên người có ở Nhật ký quản trị.
- OOS-4 — Người gọi thẳng hàm cơ sở dữ liệu, không qua mã sản phẩm: luật mới không có ở đó. AC-7 giữ cho mã sản phẩm không có chỗ
  gọi như vậy.
- OOS-5 — Khoá, mở khoá, gỡ, mời thành viên: không đổi, trừ chỗ hiện lời từ chối của «Mở khoá» và hai câu báo của nó (AC-2). Hộp thư Zalo cũng có thể
  đè lời nhắc «Chưa lưu được»; sửa ở hàng riêng. Còn một khe rất hẹp: người đã gỡ được mời lại đúng giữa lúc so và lúc ghi thì
  vai mới mời có thể bị đè, vì cửa mời không giữ khoá thành viên. Chữa phải sửa hàm cơ sở dữ liệu.
- OOS-6 — Mở hộp, không chọn gì khác rồi bấm «Lưu» khi chưa bị từ chối lần nào: màn vẫn nói «Đã đổi vai» như hôm nay, dù không
  có gì đổi.

## Notes

- Bài dựng lại và kết quả: `de-vai-mot-san.db.test.ts.txt`, `de-vai-mot-san-ket-qua.txt`.
- Bản phác thay cho bản bấm thử, giám sát chọn ngày 2026-12-25: `phac-nguoi-khac-vua-sua/vai-*.png`, ở 360 và 1440, sáng và tối.
- Sau khi có khoá, hỏi lại quyền trước khi so bộ vai: quản trị vừa mất quyền nhận đúng câu không đủ quyền.
- `on-dinh-bai-chap-chon` đã ký đo cả thư mục mã sản phẩm nên có thể phải ghim lại; ba lần ghim gần nhất mất 36, 46 và 48 phút máy.
- Known limits — ghi trước vòng 2, ngày 2026-12-26:
  - Lời từ chối đang ở dải báo mà mạng rớt ngay sau đó thì dải «Mất kết nối mạng» thay nó, và có mạng lại thì nó không trở về. Nguồn là dải báo dùng
    chung, có từ trước; danh sách Thành viên vẫn cho thấy vai đang có.
  - Lần lưu đầu đã vào nhưng mất câu trả lời, người bấm chọn thêm vai khác rồi mới «Thử lại» thì bị báo «vừa được người khác đổi», dù chính họ vừa
    đổi. AC-5 chỉ hứa cho lần gửi y nguyên. Hộp khi ấy hiện đúng vai đang có, nên chọn lại là lưu được.
  - «Mở khoá» bị từ chối vì mất quyền thì trang tải lại thành «không đủ quyền», và lời ở dải báo có thể biến mất cùng lúc.
  - Hai câu từ chối của «Mở khoá» có từ trước không nêu tên người, và một câu bảo «Đóng hộp» dù «Mở khoá» không có hộp.
  - Ghi thêm sau vòng 2, trước chữ ký, 2026-12-26: bấm «Lưu», đóng hộp rồi mở lại ngay trước khi có câu trả lời, mà lần lưu ấy hỏng, thì hộp hiện
    vai cũ với nút «Thử lại»; bấm vào thì màn báo «Đã đổi vai» dù không có gì đổi. Không mất dữ liệu, không sai quyền. Cùng dạng với OOS-6. Sửa sau
    31/12.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-26:
  - Ngoài-1: bị báo vai vừa được người khác đổi, chọn lại đúng bộ vai lúc mở hộp rồi đóng thì lựa chọn mất mà không được hỏi.
  - Ngoài-2: bài đo luật dải báo chưa có đủ ca cho phía «Mở khoá» như cho «Đổi vai».
  - Ngoài-3: vòng 1 thấy câu báo chưa đổi được vai đứng lại ở màn khác; đã sửa trước vòng 2, bản này không còn.
  - Ngoài-4: người được đổi vai vừa bị gỡ khỏi sàn mà hộp đã đóng thì màn báo máy chủ lỗi và khuyên thử lại; dòng của người ấy còn trong danh sách.
  - Ngoài-5: vòng 1 thấy câu báo ấy còn đứng sau khi lưu lại thành công; đã sửa trước vòng 2, bản này không còn.
  - Ngoài-6: cùng việc với Ngoài-1, do vòng 1 ghi.
  - Ngoài-7: vòng 1 thấy câu báo từ chối đè lời nhắc chưa lưu được của việc khác; đã sửa trước vòng 2, bản này không còn.
  - Ngoài-8: vòng 1 thấy một phép phá của E2 không tạo đúng lỗi mà nó mang tên; đã sửa trước vòng 2.
  - Ngoài-9: vòng 1 thấy bài đo thứ tự vai chưa đảo bộ vai đang có; đã sửa trước vòng 2.
- Known limits — hai mục trong hợp đồng, thẻ đã nêu trước chữ ký ngày 2026-12-26, không sửa ở hàng này:
  - AC-2: «Mở khoá» gặp phiên đăng nhập hết hạn (401) thì báo máy chủ lỗi, không báo phiên đã hết hạn.
  - AC-6: đổi vai một người vừa bị gỡ khỏi sàn (404) thì báo máy chủ lỗi, thử lại sau ít phút, và danh sách không đọc lại. Không gì bị ghi.
- Câu đọc sau khi có khoá thấy bản mới nhất chỉ đúng khi máy chủ giữ mức cô lập mặc định; AC-3 đo điều ấy trên Postgres thật.
