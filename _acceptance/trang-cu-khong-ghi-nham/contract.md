---
schema_version: 1
feature: Lời ghi từ một trang mở trước khi phiên đổi bị máy chủ từ chối, không ghi vào sàn hay tên người khác
slug: trang-cu-khong-ghi-nham
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, ui]
screens: []
status: signed-off
design_doc: _acceptance/trang-cu-khong-ghi-nham/design.md
approved_by: phanlemanh@gmail.com
approved_at: 2026-12-30T13:56:57Z
---

# Acceptance Contract: trang-cu-khong-ghi-nham

KÍN: không đẩy lên GitHub khi chưa có lời chủ kho. Duyệt ngày 30/12 lúc 20:56 (Cổng 1 và Cổng 1.5), xem `decisions.jsonl`.

## Context

Máy chủ lấy sàn và người từ phiên lúc xử lý (`identity/action-door.ts`). Mọi trang của một trình duyệt dùng chung phiên ấy, nên trang mở trước khi phiên đổi sẽ ghi vào phiên mới. So khung đo ngày 30/12 trên mã `main` `8e9aad7ff` và mã bản đang chạy `a668d8b89`.

Trên bản dựng thật (lượt 4, 29 ca, khổ 1440), khi sang sàn khác và khi người sàn khác đăng nhập:

- «Thêm khách», gõ SAU khi phiên đổi: tên và số điện thoại ghi sang sàn khác (201), màn vẫn mang tên sàn cũ và báo «Đã thêm …». Nặng nhất. Có ở cả hai bản.
- «Thêm căn», gõ SAU khi phiên đổi: ghi sang sàn khác (201). Có ở cả hai bản.
- Hai việc trên, gõ dở TRƯỚC khi phiên đổi: `a668d8b89` ghi nhầm. `main` mất chữ, không gửi gì, không báo lý do; chỉ phát tin đổi phiên mà phiên không đổi cũng mất chữ.
- Ngắt Zalo (chỉ `main` có): ngắt Zalo của sàn mới, báo «Đã ngắt Zalo của sàn.» dưới tên sàn cũ.

Chỉ đo bằng `next dev`, trên `main`: người khác cùng sàn đăng nhập thì đổi giá, sửa ô, thêm căn đều ghi được và lịch sử mang tên người mới; sửa theo mã căn khi đã sang sàn khác thì máy chủ trả 404, không ghi.

Vì sao `main` mất chữ (đọc mã, khớp số đo): khung `ZaloPeople` (`messaging/ui/person/people.tsx`, hàng ZL-4) bọc Hôm nay, Bảng hàng và Liên hệ, và dựng lại cả màn khi nhận tin đổi phiên. Các màn cài đặt không có khung ấy, nên chữ gõ dở ở đó còn nguyên và có thể ghi nhầm; chưa đo.

Hộp thư đã chặn bằng đầu `x-tab-owner` (hàng ZL-2); hàng này đưa cùng phép so ra các cửa ghi còn lại. Hạng T3 vì chạm `src/modules/identity/**`.

«Dấu chủ trang» là `x-tab-owner`: mã người và mã sàn lúc khung được vẽ. «Cửa ghi» là mọi hàm POST, PUT, PATCH, DELETE dưới `src/app/api/v1`.

Nguồn: thẻ phạm vi, phản biện và bốn lượt đo của So khung, để ngoài kho.

Trang tự hỏi lại: gặp 401 cho một lời ghi có mang dấu, trang hỏi `GET /api/v1/auth/session`. Phiên đang ở một sàn thì hiện hộp báo; hết phiên, phiên không còn ở sàn nào, hay không hỏi được, thì màn nói như trước hàng này. Máy chủ đã không ghi gì ở cả ba trường hợp (dòng sổ 3).

## Criteria

- AC-1: Given một người thuộc hai sàn A và B, phiên đang ở B, When gọi từng cửa ghi trong phạm vi với dấu của A và nội dung hợp lệ, Then máy chủ trả 401, và không dòng nào của A hay B được thêm, sửa, xoá, kể cả nhật ký.
- AC-2: Given hai người cùng một sàn, phiên đang là của người thứ hai, When gọi từng cửa ấy với dấu của người thứ nhất và mã bản ghi có thật, Then kết quả như AC-1; không dòng nào mang tên người thứ hai.
- AC-3: Given dấu khớp phiên, hoặc lời gọi không mang dấu, When gọi các cửa ấy, Then kết quả đúng như trước hàng này. Given dấu rỗng hoặc sai khuôn, Then bị từ chối như AC-1.
- AC-4: Given một cửa ghi mới được thêm vào `src/app/api/v1`, When nó không có trong bảng cửa bị kiểm hay danh sách miễn có lý do, Then bộ kiểm đỏ và gọi tên tệp. Danh sách miễn ban đầu chỉ có: ba tuyến đăng nhập, dịch vụ Zalo, số đo tốc độ, và Hộp thư (có phép so riêng).
- AC-5: Given một màn đã đăng nhập, When nó gửi một lời ghi tới `/api/v1`, kể cả tải ảnh, Then lời ấy mang dấu của khung đang vẽ. Lời gọi ra địa chỉ khác không bao giờ mang dấu.
- AC-6: Given hai trang cùng trình duyệt, trang thứ hai đã sang sàn khác hoặc đã có người sàn khác đăng nhập, When ở trang cũ gõ rồi lưu «Thêm khách» (có tên và số điện thoại), gõ rồi lưu «Thêm căn», hay ngắt Zalo của sàn, Then hiện đúng hộp ở thẻ phạm vi, không kèm câu báo nào khác, kể cả «Đã thêm …» và «Đã ngắt …»; cả hai sàn không có khách, số điện thoại hay căn mới, Zalo của cả hai sàn vẫn nối; «Tải lại trang» đưa về màn của phiên hiện tại. Given chữ đã gõ dở TRƯỚC khi phiên đổi và tin đổi phiên tới được, Then không sàn nào có dòng mới, dù chữ còn hay mất. Đo ở bốn khổ, bằng chuột và bàn phím. (cross-layer)
- AC-7: Given tin đổi phiên giữa các trang bị chặn hẳn, When làm lại AC-6 với chữ gõ TRƯỚC và với chữ gõ SAU khi phiên đổi, Then cả hai ca đều gửi một lời ghi, bị từ chối, và kết quả như vế đầu của AC-6. (cross-layer)
- AC-8: Given một hộp nhập đang mở và đã gõ ở trang cũ, tin đổi phiên bị chặn, When lời ghi của nó bị từ chối, Then hộp báo nằm trên cùng và giữ tiêu điểm; Esc hay bấm ra ngoài không đóng được nó, cũng không gửi thêm lời ghi nào.
- AC-9: Given Hộp thư ở trang cũ, When gọi cửa của nó với dấu khác phiên, Then vẫn 409 `another-owner` như trước. Given nối, xin mã mới hay ngắt Zalo của sàn, Then theo AC-1 và AC-2.
- AC-10: Given một lời ghi bị từ chối, When đọc câu trả lời và nhật ký máy chủ, Then không có tên, số điện thoại, tên sàn hay giá trị của dấu.
- AC-11: Given trang cũ của một người, và người khác cùng sàn vừa đăng nhập ở trang bên, When ở trang cũ mở rồi đổi giá ở ô lưới, sửa một ô ở hồ sơ căn hay thêm khách, Then như vế đầu của AC-6; giá, ô ấy và lịch sử căn giữ nguyên, không dòng nào mang tên người mới. (cross-layer)
- AC-12: (thêm lúc 21:24 ngày 30/12, sau lời duyệt đầu; chủ kho duyệt riêng lúc 22:05:07 cùng ngày, xem `decisions.jsonl`) Given một người của hai sàn đứng ở một màn cài đặt, When đổi sàn ngay trên trang ấy, Then màn được dựng lại cùng lúc với dấu: thấy dữ liệu của sàn mới, chữ gõ dở cho sàn trước không còn và không ghi vào sàn nào. (cross-layer)

## Coverage

Trục: phiên đổi thế nào (sang sàn khác · người sàn khác · người cùng sàn) × cửa (tạo mới · theo mã bản ghi · việc của cả sàn) × dấu (khớp · khác · vắng · sai khuôn) × lúc bấm (đã có tin · chưa có tin · đang có hộp mở).
Thước đủ: 64 tệp tuyến có cửa ghi, trong đó 40 thuộc phạm vi, 19 của Hộp thư, 5 miễn; AC-4 giữ con số này khi kho lớn thêm. Đếm trên `main` gộp ZL-8a, chưa có ZL-8; ZL-8 vào sau thêm 2 tuyến của Hộp thư. Phải đếm lại khi mở hàng.

## Vai × Màn

Không đổi quyền hay đường vào của vai nào, không màn mới.

## Out of scope

- Che màn cũ và bỏ câu báo tới muộn: hàng bản đủ.
- Lời đọc (GET) từ trang cũ.
- Buộc mọi lời ghi phải mang dấu: xét lại khi không còn trang nào mở từ bản trước.
- Đăng xuất mà chưa ai đăng nhập lại: máy chủ đã trả 401, màn nói như hôm nay.

## Known limits

- Trang mở từ bản trước không mang dấu, chưa được bảo vệ tới khi tải lại.
- Trang cũ chuyển mục có thể vẽ dữ liệu sàn mới dưới khung cũ. Lời ghi từ đó vẫn bị từ chối: phiền một lần, không ghi nhầm. Suy từ tài liệu Next.js, chưa đo.
- Chữ gõ dở ở Hôm nay, Bảng hàng và Liên hệ mất khi tin đổi phiên tới, không báo lý do. Không phải lớp bảo vệ: tin bị chặn thì chữ còn và lời ghi vẫn đi. Hàng này không đổi việc ấy.
- Nạp một tệp Excel nhiều dòng, hay tải nhiều ảnh, thì trang gửi từng lô. Bị chặn giữa chừng thì các lô trước ĐÃ ghi vào sàn cũ, dù hộp nói «Việc vừa bấm chưa được làm». Nên xem lại sàn cũ trước khi làm lại; chưa đo làm lại có sinh dòng trùng không.
- Trang có lời ghi tự chạy thì hộp có thể hiện khi không ai vừa bấm: hộp mã nối Zalo đang mở, hay ô lọc số ở Liên hệ.
- Tự đổi sàn trên trang thì chữ gõ dở ở màn cài đặt mất mà không hỏi trước (AC-12), như Hôm nay, Bảng hàng và Liên hệ. Hồ sơ đang sửa vẫn hỏi như cũ.
- CI chưa chạy bài hai trang trên bản dựng thật (`make e2e-ban-dung`); chỉ chạy tay và ở lượt chấm. CI vẫn chạy bài gọi thật các cửa ghi, bài khung và bài canh tuyến.
- Khung không đọc được phiên trong chốc lát thì gửi dấu «nobody». Theo mã, việc ấy xảy ra khi một trong ba lần hỏi cơ sở dữ liệu của khung (phiên, danh sách sàn, vai) bị lỗi đúng lúc vẽ trang, ví dụ mất kết nối; máy chủ ghi một dòng «không đọc được phiên». Tần suất chưa đo. Khi ấy lời ghi bị từ chối, dù phiên có thể vẫn còn. Màn nói câu lưu lỗi sẵn có của nó: có màn nói «phiên đăng nhập đã hết», có màn chỉ nói «Chưa lưu được» và mời bấm lại. Bấm lại vẫn bị từ chối cho tới khi tải lại trang. Hộp báo không hiện vì chưa chắc ai đổi phiên. Chữ đã gõ: bấm lưu rồi bị từ chối thì còn; tải lại trang thì mất; trang tự vẽ lại đúng lúc không đọc được phiên thì cũng mất (đo ở bốn khổ, màn Khách và Biểu phí).
- Nút «Tải lại trang» của hộp báo cũng làm mất chữ gõ dở, và hộp nói trước điều ấy. Ở ca không đọc được phiên thì không có hộp, nên không câu nào báo trước rằng tải lại sẽ mất chữ.
- Dấu do trình duyệt gửi. Nó chống nhầm, không thay phép kiểm quyền.

## Notes: cách đo

- AC-1, AC-2, AC-3, AC-9, AC-10: gọi thẳng cửa trên Postgres thật, theo bảng cửa. Chụp số dòng và băm nội dung mọi bảng có `company_id` trước và sau. Đối chứng cùng cửa, dấu khớp, phải ghi được; nếu không, ca từ chối chẳng chứng minh gì.
- AC-4: đọc cây thư mục; thêm một tuyến giả thì phải đỏ.
- AC-5: bài đơn vị cho lớp gắn dấu và đường tải ảnh.
- AC-6, AC-7, AC-8, AC-11: hai trang trình duyệt có Postgres, đọc cả màn lẫn bảng dữ liệu. Chạy trên bản dựng thật (`next build` rồi `next start`), không phải `next dev`. Ca nào đòi hộp báo (gõ sau khi đổi; mọi ca khi tin bị chặn) phải thấy đúng một lời ghi rời trang và bị từ chối; không có lời ghi nào thì bài ĐỎ. Ca gõ trước mà tin tới được chỉ đòi không dòng mới ở cả hai sàn và không câu báo thành công; chữ mất không làm bài đỏ, và ca này không được tính là bằng chứng máy chủ từ chối. Đối chứng «không đổi phiên» phải ghi được, kể cả ngắt Zalo.
- Bản phá: bỏ phép so ở từng cửa trong ba cửa (`actionDoor`, thành viên, bàn giao), so mỗi mã sàn mà bỏ mã người, bỏ lớp gắn dấu. Mỗi bản phải đỏ đúng câu; bản bỏ phép so ở `actionDoor` và bản bỏ lớp gắn dấu phải làm đỏ cả «Thêm khách», «Thêm căn» lẫn «Ngắt Zalo».
- Known limits — chọn ở Cổng Bằng chứng 2026-12-31:
  - Ngoài-1: bảng kê tệp của các phép đo cửa ghi còn thiếu, nên lần sửa sau có thể dùng lại kết quả cũ.
  - Ngoài-2: luật mới cho mọi cửa ghi chưa có trang quyết định trong wiki (bản nháp giữ số 0115).
  - Ngoài-3: phép so dấu viết ở hai chỗ, hôm nay cho cùng kết quả; đổi một chỗ thì Hộp thư có thể lệch.
  - Ngoài-6: bài hai trang chưa chứng minh nó nghe được câu báo thành công.
  - Ngoài-7: phép tháo lớp chặn trên trình duyệt chưa ghim lý do đỏ.
  - Ngoài-8: bài đọc từ trang cũ chỉ đo «không bị từ chối», chưa đo nội dung.
  - Ngoài-9: bài canh chưa bắt hết các cách một cửa tự nói «hết phiên»; sót thì có ngày hộp báo hiện sai.
  - Ngoài-10: bài đo nhật ký chưa chứng minh nó thu được dòng nào.
  - Ngoài-11: chưa có bài quét cách gửi mới không đi qua đường gắn dấu.
  - Ngoài-12: bộ đếm «tên công ty mới đứng cạnh dữ liệu cũ» chưa từng được thấy tăng.
  - Ngoài-13: phép đúng khuôn màn (E14) chưa chứng minh nó đỏ được.
- Ngoài-5 (đang nạp Excel mà đổi công ty ngay trên trang) mở hợp đồng mới sau phát hành; số đo ở `evidence/do-nap-excel.md`.
- Chữ ký ngày 2026-12-31 không phải lời cho đẩy nhánh lên GitHub: câu ấy hỏi riêng trên thẻ và chưa có lời.
- Làn máy trước chữ ký ngày 2026-12-31 là phép chỉ đọc `pr-san-sang.mjs --chi-xet`, không phải `repin-lane`: lúc ấy khoá máy chấm đang dùng cho hàng khác.
