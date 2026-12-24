---
schema_version: 1
feature: Quản trị sàn nối Zalo của sàn bằng quét mã, thấy kết nối còn sống hay đã mất, và ngắt được
slug: noi-zalo-cua-san
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, db]
screens: [company-zalo]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-22
design_doc: _acceptance/noi-zalo-cua-san/design.md
---

# Acceptance Contract: noi-zalo-cua-san

## Context

Hàng ZL-1 của lộ trình (đợt `zalo-1`, mã KN1–KN3). Chủ kho 08/12: «Số Zalo của sàn», «Dựng chạy thử nghiệm với môi trường
hiện nay, khi đi vào quy mô trên nhiều sàn thì hạ tầng máy chủ hoàn toàn ở Việt Nam.» Hàng dựng kết nối và chỗ xem kết nối;
mọi hàng Zalo sau đứng trên nó. Luật sản phẩm chạm: SP-1 (hai bảng mới của sàn), SP-3 (Hỏi-4). Thiết kế:
`_acceptance/noi-zalo-cua-san/design.md`.

«Zalo giả» dưới đây là bản thay cho thư viện trong bài kiểm: nó phát đúng các sự kiện mà thư viện phát. Zalo thật chỉ có ở AC-11.

## Đổi sau khi duyệt

Hai chỗ thêm ngày 22/12/2026, sau lời duyệt Cổng Phạm vi. Chủ kho duyệt cả hai cùng kế hoạch viết mã,
22/12/2026: «Kế hoạch: duyệt».

1. **Luật «mỗi số một chủ, một nơi giữ».** Mỗi số Zalo có đúng một chủ, tin tới số ấy chỉ về chủ ấy, và chỉ dịch vụ này giữ kết
   nối của nó. Căn cứ: chủ kho trả lời «Gom về một nơi». Ở hàng này luật giữ bằng AC-4 (không bao giờ hai kết nối cùng mở), AC-7
   (tin chỉ về sàn của kênh) và sổ tay vận hành (số thử không được đang nối ở nơi khác). Máy chưa chặn được một số đang nối ở
   ngoài dịch vụ này, hay hai sàn cùng quét một số.
2. **Ca «hẹn nối lại mà không chạy»** ở AC-4 và E4: một lần nối lại bị treo thì lần sau vẫn tự chạy.

## Criteria

- **AC-1 — Nối bằng quét mã.** (cross-layer) Given Quản trị sàn A của sàn S chưa nối Zalo, dịch vụ đang chạy với Zalo giả ·
  When A bấm «Nối Zalo», mã hiện ra, Zalo giả báo đã quét rồi báo đăng nhập xong · Then mã hiện trong 10 giây; hộp đổi sang
  «Đã quét bằng [Tên]», rồi tự đóng; trạng thái thành «Đã nối» trong 5 giây sau khi đăng nhập xong, kèm tên trên Zalo, tên A và giờ nối;
  ảnh mã không còn trong cơ sở dữ liệu. Hết phiên rồi quét lại bằng một số khác thì nối được và tên trên Zalo đổi theo.
- **AC-2 — Lần quét không thành.** (cross-layer) Given hộp mã đang mở · When mã hết hạn; người từ chối trên điện thoại; A đóng
  hộp; dịch vụ không chạy; Quản trị sàn thứ hai cũng bấm «Nối Zalo» · Then lần lượt: «Mã đã hết hạn.» với «Lấy mã mới» ra mã
  khác mã cũ; lời báo bị từ chối với cùng nút; 10 giây sau khi không còn ai mở hộp thì lần lấy mã bị huỷ, đăng nhập bằng mã ấy
  không nối được; từ giây 20 đến 25 hộp nói dịch vụ chưa chạy kèm «Thử lại»; hai người thấy cùng một mã, một người đóng thì người
  kia vẫn nối được. Sau mỗi ca, kể cả khi dịch vụ chết giữa chừng: trạng thái và tệp chìa phiên của kênh không đổi, không dòng nào
  còn ảnh mã.
- **AC-3 — Tin tới được ghi nhận, không giữ nội dung.** (cross-layer) Given kênh «Đã nối» · When Zalo giả đưa một tin của một
  người có nội dung là chuỗi đánh dấu · Then trong 60 giây «Tin gần nhất tới số này» đổi sang giờ của tin; chuỗi đánh dấu, tên
  và mã người gửi không có ở lời gọi về sản phẩm, cơ sở dữ liệu, tệp hay nhật ký nào; tin của nhóm không đổi giờ ấy.
- **AC-4 — Tự nối lại.** (cross-layer) Given kênh «Đã nối» · When dịch vụ bị dừng đột ngột 3 phút rồi chạy lại; dừng 5 giây
  rồi chạy lại; mạng Zalo rớt rồi có lại; một bản dịch vụ thứ hai chạy cùng lúc; bản đang giữ mất đường tới sản phẩm; một lần nối lại bị treo, không trả lời · Then trong
  150 giây sau khi dừng, màn ghi «Mất kết nối» kèm giờ mất đứng yên; chạy lại thì thành «Đã nối» trong 60 giây mà không có lần
  lấy mã nào; rớt mạng cũng vậy và chìa phiên còn nguyên; lần nối lại bị treo thì bị bỏ, lần sau tự chạy, và «Đã nối» vẫn trong 60 giây; không lúc nào có hai kết nối Zalo cùng mở, và bản mất đường tới sản
  phẩm tự đóng kết nối trong 75 giây.
- **AC-5 — Hết phiên thì Quản trị sàn thấy ngay.** (cross-layer) Given kênh «Đã nối», bốn người bốn vai đang mở Bảng hàng ·
  When Zalo giả từ chối chìa phiên; đá phiên; báo số vừa mở ở nơi khác · Then mỗi ca: trạng thái thành «Hết phiên» kèm lý do
  bằng lời thường, dịch vụ thôi thử lại; trong 90 giây Quản trị sàn thấy lời báo ở chỗ chọn tại Hỏi-3 mà không tải lại trang,
  bấm vào tới được chỗ quét lại; ba vai kia không thấy gì; quét lại xong thì lời báo mất. Dịch vụ khởi động lại khi «Hết phiên»
  không tự nối. «Mất kết nối» quá 10 phút cũng có lời báo, dưới 10 phút thì không.
- **AC-6 — Ngắt.** (cross-layer) Given kênh «Đã nối» · When A bấm «Ngắt» và chọn «Giữ kết nối»; rồi «Ngắt»; và một lần «Ngắt»
  khi dịch vụ đang dừng · Then lần đầu không đổi gì; lần sau kết nối đóng và tệp chìa phiên bị xoá trong 10 giây, trạng thái
  «Đã ngắt» kèm tên A và giờ; dịch vụ chạy lại không tự nối; lần cuối trạng thái đổi ngay, và khi chạy lại dịch vụ xoá chìa
  phiên trước khi mở kết nối nào, cả khi A đã bấm «Nối Zalo» trước lúc ấy. Báo cáo «đã nối» tới sau khi ngắt không đổi trạng
  thái; ngắt lúc đang quét lại thì lần lấy mã bị huỷ. Tên trên Zalo không còn trong bảng.
- **AC-7 — Chỉ Quản trị sàn, và chỉ sàn của mình.** (cross-layer) Given bốn vai của sàn S, và Quản trị sàn của sàn khác ·
  When từng người mở màn, gọi từng cửa `/api/v1/messaging/*`, và đọc hai bảng dưới vai API · Then chỉ Quản trị sàn của S thấy
  mục, mở được màn, nối và ngắt được kênh của S; ba vai kia không thấy mục, gõ địa chỉ thì «Không đủ quyền», cửa trả 403, đọc ra 0
  dòng; Quản trị sàn khác chỉ thấy kênh của mình. Cửa của dịch vụ trả 401 khi thiếu hay sai khoá, và luôn từ chối khi
  sản phẩm chưa đặt khoá hay khoá quá ngắn, và báo cáo cho kênh của S
  không đổi được dòng của sàn khác dù ghi mã sàn khác trong thân.
- **AC-8 — Chìa phiên không lộ.** (cross-layer) Given một chìa phiên giả chứa chuỗi đánh dấu, đi qua trọn vòng nối, chạy lại,
  hết phiên, ngắt, kể cả các nhánh lỗi · When tìm chuỗi ấy, hai khoá, ảnh mã và tên trên Zalo của người giữ số trong bản đổ cơ sở dữ liệu, mọi lời gọi về sản
  phẩm, mọi dòng nhật ký, mọi tệp dịch vụ ghi · Then không thấy ở đâu dạng đọc được,
  trừ ảnh mã và tên trên Zalo ở đúng cột của kênh và ở lời gọi mang chúng; tệp chìa phiên có quyền 600; mở bằng khoá
  sai, sai mã sàn hay tệp bị sửa một byte đều bị từ chối; thiếu `ZALO_SESSION_KEY` thì dịch vụ không khởi động.
- **AC-9 — Không dòng mã nào gửi tin.** Given `services/zalo/**` và `src/**` · When quét mọi chỗ chạm thư viện Zalo · Then chỉ
  tệp nối nhập thư viện, và chỉ gọi các lệnh trong danh sách cho phép (lấy mã, đăng nhập lại, nghe, đóng); một lời gọi ngoài
  danh sách, một cách gọi bằng tên ghép chuỗi, một tệp khác nhập thư viện, hay một lời gọi mạng thẳng tới tên miền Zalo đều làm bài đỏ.
- **AC-10 — Bốn khổ, trạng thái, sáng tối, mô hình.** Given màn trên dữ liệu mẫu · When mở ở 360, 414, 1024, 1440, sáng và tối ·
  Then mỗi trạng thái của bảng trạng thái hiện đúng câu viết trước, không cuộn ngang, không vi phạm axe; dáng theo lối chọn
  ở Hỏi-2; dùng được trọn bằng bàn phím; `chung-minh-man.md` qua lưới. `MessagingChannel`, ba thao tác mới, mô-đun `messaging`,
  sổ màn và trang quyết định khai đủ, `make ontology` xanh.
- **AC-11 — Zalo thật.** (cross-layer) Given một số Zalo thử của chủ kho, dịch vụ và sản phẩm chạy tại máy từ bản đang chấm · When chủ kho quét
  mã; nhắn một tin tới số ấy; máy dừng rồi chạy lại dịch vụ; chủ kho đăng xuất phiên ấy trên điện thoại · Then lần lượt: «Đã
  nối»; giờ tin gần nhất đổi trong 60 giây; tự nối lại không quét mã; «Hết phiên» và lời báo hiện ra. Ba điều đầu và lời báo đọc từ
  chữ trên màn, không chỉ từ dịch vụ. Nhật ký thử chỉ có tên bước, giờ, nguồn, commit.

## Coverage

Quét bằng morphological-scan (preset entity-feature cho kênh, test-matrix cho sự kiện và quyền).

- Trục vòng đời: chưa nối | đang nối | đã nối | mất kết nối | hết phiên | đã ngắt → AC-1 | AC-1, AC-2 | AC-1, AC-3 | AC-4 | AC-5 |
  AC-6.
- Trục sự kiện của mã: tạo | quét | đăng nhập xong | hết hạn | từ chối | bỏ | không có dịch vụ | hai người → AC-1 ×3 | AC-2 ×5.
- Trục lý do đóng: người ngắt | rớt mạng | dịch vụ chết | bị đá | mở nơi khác | chìa bị từ chối | hai bản dịch vụ → AC-6 | AC-4 |
  AC-4 | AC-5 | AC-5 | AC-5 | AC-4.
- Trục chỗ dữ liệu có thể lộ: cơ sở dữ liệu | lời gọi | nhật ký | tệp | màn | sàn khác → AC-3, AC-8 ×4 | AC-7 ×2.
- Trục vai × lớp: 4 vai × (màn, API, dữ liệu), sàn khác, dịch vụ → AC-7.
- Trục loại tin: người | nhóm → AC-3.
- Trục số quét: số cũ | số khác → AC-1.
- Trục lệch nhau giữa hai phía: báo cáo muộn | mất đường tới sản phẩm | lần nối cũ | hai bản → AC-6 | AC-4 | AC-6 | AC-4.
- Trục khổ × trạng thái × sáng tối → AC-10.
- Trục Zalo: giả | thật → AC-1–AC-6 | AC-11. [CE chưa kiểm chứng: các sự kiện của Zalo giả lấy từ mã nguồn thư viện; AC-11 đối
  chứng bốn sự kiện chính]

## Đường đo

Ngưỡng SỐNG của ô cơ hội (máy đề xuất từ câu «đạt khi» của hàng), mỗi vế một nguồn số:

- Quét xong thì «đã nối», tin tới ghi trong một phút: nhật ký thử của AC-11; máy đo AC-1, AC-3.
- Dừng rồi chạy lại tự nối: nhật ký thử của AC-11; AC-4.
- Phiên bị thu hồi thì «hết phiên» và có lời báo: nhật ký thử của AC-11; AC-5.
- Chỉ Quản trị sàn, cách ly sàn: AC-7. Chìa phiên: AC-8. Không tự gửi: AC-9.
- «Trên bản thử»: hợp đồng này không đo được, vì bản thử chỉ chạy mã đã gộp. Trong một tuần sau khi gộp, chủ kho quét một lần
  trên bản thử (khoảng 3 phút), máy chạy lại đúng bốn bước của AC-11 với bản thử và ghi kết quả vào ô cơ hội. **Chưa có lần ấy
  thì chưa kết luận SỐNG**, dù hàng đã ký.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| company-zalo | chặn — «Không đủ quyền» (AC-7) | chặn — «Không đủ quyền» (AC-7) | chặn — «Không đủ quyền» (AC-7) | được — nối, xem, ngắt (AC-1–AC-6) |

## Out of scope

- Đọc, lưu, gửi tin; hộp thư; nháp không mất khi mất kết nối (vế sau của KN3): ZL-2 và các hàng sau.
- Zalo OA; hơn một số Zalo cho một sàn; nối tài khoản Zalo riêng của từng người.
- Báo hết phiên qua thư điện tử hay điện thoại; báo cho vai khác Quản trị sàn.
- Ghi việc nối và ngắt vào Nhật ký quản trị: màn đã ghi người nối và người ngắt gần nhất.
- Đặt dịch vụ cho bản thật, và chuyển máy chủ về Việt Nam (khi có sàn thứ hai).
- Đăng xuất phiên ở phía Zalo khi ngắt: thư viện không có lệnh ấy; chìa phiên bị xoá ở phía mình, hộp «Ngắt» nói cách gỡ hẳn.
- Chặn quét nhầm số: hộp chỉ hiện tên vừa quét.

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Việc của chủ kho trước Cổng Bằng chứng: sửa SP-3 (Hỏi-4, nên làm cùng lúc duyệt); chuẩn bị một số Zalo thử không phải số của ai; một lần thử thật
  khoảng 10 phút (AC-11).
- Việc của chủ kho khi đặt dịch vụ: tạo hai khoá và đặt vào máy (Hỏi-1).
- Tiêu chí viết theo lối khuyên. Chủ kho chọn khác thì máy sửa trước khi dựng: Hỏi-2 lối B đổi chữ «hộp» ở AC-1, AC-2, E1, E2;
  Hỏi-3 lối B hay C đổi chỗ nhìn ở AC-5, E5; Hỏi-5 lối khác thêm một ca vào AC-5.
- Migration 064, số giám sát giữ. Phụ thuộc mới `zca-js` nằm riêng ở `services/zalo`.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-23:
  - SP-1: hai cửa riêng của dịch vụ nối Zalo nhìn qua được ranh giới sàn, chỉ đọc và sửa hai bảng kết nối Zalo; một lỗi ở đó có thể chạm trạng thái Zalo của sàn khác.
  - Ngoài-1: Cách thử với Zalo thật có thể bị sửa sau lần chủ kho thử mà kết quả cũ vẫn được báo là đạt. Người dùng sản phẩm không thấy khác gì; người ký có thể tin bằng chứng mới hơn mức thật.
  - Ngoài-2: Nếu sau này các bài kiểm hoặc bản Zalo giả bị nới lỏng, những kết quả đạt cũ vẫn có thể được giữ nguyên mà không chạy lại. Người dùng không thấy gì ngay, nhưng một lỗi về sau có thể lọt qua.
  - Ngoài-3: Một vài quy tắc soát nhật ký thử, gồm cả mốc một phút, chưa từng được chứng minh là bắt được lỗi. Nếu quy tắc ấy hỏng, một lần thử chậm vẫn có thể được báo đạt.
  - Ngoài-4: Các kịch bản dùng để thử với Zalo thật có thể được viết lại sau lần thử mà nhật ký cũ vẫn được chấp nhận. Người ký có thể không biết bằng chứng đã không còn khớp cách thử.
  - Ngoài-5: Nếu lần thử với Zalo thật chạy trên bản đang sửa dở, nhật ký vẫn ghi như thể đã thử đúng bản được lưu. Chưa thấy dấu hiệu lần thử đã ghi bị như vậy.
  - Ngoài-6: Phép soát lần thử thật không nhận ra khi chính cách thử bị đổi về sau, nên bằng chứng cũ vẫn được tính là đạt.
  - Ngoài-8: Trong trường hợp hiếm có hai tin tới trong cùng một phút, lần thử thật có thể ghi là màn đã cập nhật dù màn đứng yên. Khi đó người quản trị sẽ thấy giờ tin gần nhất không đổi mà lần thử không báo.
  - Ngoài-9: Người dùng vẫn thấy đúng chữ đã duyệt trên nút, nhưng cùng một thao tác có hai tên, và đổi tên trong từ điển thì nút không đổi theo.
  - Ngoài-10: Hôm nay màn Zalo hiện đúng chữ, nhưng nếu sau này đổi tên trạng thái của tin rao thì chữ trên màn Zalo cũng đổi theo một cách sai.
  - Ngoài-11: Nếu sản phẩm gặp lỗi hoặc phiên đăng nhập của quản trị đã hết, trang vẫn ghi «Đã nối» như cũ và lời báo hết phiên không hiện, nên quản trị sàn tưởng tin vẫn đang tới.
  - Ngoài-12: Khi sản phẩm lỗi giữa lúc quét, hộp mã có thể đứng mãi ở «Đã quét» hoặc báo nhầm là dịch vụ Zalo chưa chạy, khiến người vận hành đi sửa sai chỗ.
  - Ngoài-13: Người bấm «Đăng nhập» trên điện thoại vào những giây cuối của mã có thể bị báo «Mã đã hết hạn», và điện thoại có thể còn ghi một thiết bị mà sản phẩm không giữ.
  - Ngoài-14: Nếu sản phẩm mất liên lạc đúng lúc vừa quét xong và kéo dài hơn một phút, kết nối mới sẽ thành «Hết phiên» và quản trị phải quét lại.
  - Ngoài-15: Người dùng không thấy gì khác hôm nay; rủi ro là nếu sau này sản phẩm lỡ tính cả tin nhóm thì bài kiểm trọn vòng không phát hiện được.
  - Ngoài-16: Một vài trạng thái ít gặp của màn Zalo chưa được kiểm ở màn hình nhỏ và chế độ tối, nên nếu chữ bị tràn hay khó đọc ở đó thì chưa ai biết.
  - Ngoài-17: Nếu dòng «Tin gần nhất» hiện sai giờ, chẳng hạn lệch múi giờ, bài kiểm trọn vòng sẽ không bắt được.
  - Ngoài-18: Nếu sau này nâng phiên bản thư viện Zalo mà cách nó báo sự kiện thay đổi, bài kiểm vẫn xanh và người dùng có thể gặp lỗi nối hoặc báo sai lý do hết phiên.
