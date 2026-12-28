---
slug: hom-nay-dung-khung-chung
at: 2026-12-27T23:38:06Z
verdict: findings
p0: 12
p1: 15
p2: 0
---

<!-- Người đọc: phiên Soát, một phiên khác với phiên soạn, không dự phần soạn. Đọc hai lượt: 18:04Z (bản nháp trên cây làm việc) và 21:28Z
     (đỉnh 71323a9ab), nhắc lại các chỗ còn sót lúc 19:11Z ngày 27/12/2026; lượt 21:28Z gật nội dung, kèm bốn chỗ phải sửa trước khi đổi
     trạng thái. Lượt 21:28Z chưa đọc: thư mục rang/, ba bài trình duyệt mới, decisions.jsonl, chung-minh-man.md. Lượt ba, 23:02Z (đỉnh
     062778b0d), đọc các tệp ấy: gật nội dung hợp đồng và phần quyền xem, cho đổi trạng thái; chưa gật vào vòng chấm vì bốn chỗ của phép đo
     (bốn dòng P0 từ «Sổ số ca…» tới «AC-8: chưa bài nào…»), kèm bốn chỗ nên làm (hai dòng P1 ngay sau chúng, một dòng của
     decisions.jsonl và chính đoạn này). Lượt bốn, 23:38Z (đỉnh 66e4d3be5): gật ba chỗ của phép đo đã sửa và các câu đã bớt; chưa gật vào
     vòng chấm vì ba dòng P0 cuối bảng và ca cột thứ hai của AC-8, kèm ba chỗ nên làm (ba dòng P1 ngay trước dòng cuối). Dòng cuối do phiên C
     thấy trên ảnh ngày 28/12/2026, người soạn ghi thêm. Khác khuôn của kit ở một điểm:
     Soát đọc cả mã, vì mã đã có lúc ấy; Soát không chạy gì. Soát không ghi hạng: người soạn xếp «phải sửa trước khi đo», «phải sửa trước khi
     đổi trạng thái» và «phải sửa trước vòng chấm» là P0, còn lại là P1. -->

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract | Khung nổi tìm chỗ lùi bằng thanh công cụ của lưới; Hôm nay không có thanh ấy nên danh sách không lùi, và không phép đo nào hỏi | Khung che nút «Ghi cuộc gọi», «Nhắn» ở cuối dòng, trái AC-1 và AC-8 | E7: mép phải của nút cuối mỗi dòng ở bên trái mép khung, đo trong trình duyệt | fixed: chỗ lùi nhận cả hộp của danh sách không phải lưới; AC-1 ghi rõ câu mép nút; E7 đo |
| P0 | contract | Bảng bài phải đổi thiếu hẳn các bài trình duyệt đã ký, trong đó ba chỗ không bảng nào nhắc | Bài đã ký đổi mà không ai đồng ý; hai bài đỏ khi chạy trọn bộ có đăng nhập | bai-cu-phai-doi.md đối với từng tệp đổi trong diff | fixed: bảng đủ 15 ca trình duyệt và các ca có đăng nhập; hai tệp của ZL-5 đổi sau khi ghép ZL-5, ghi sẵn trong bảng |
| P0 | contract | AC-3 nói căn «ở nguyên chỗ» sau cuộc gọi có người nghe, sai khi căn mang dấu của ZL-5 | «Đã nói chuyện» mở lượt hỏi mới nên dấu mất và căn đổi chỗ; phép đo đúng chữ hợp đồng thì đỏ trên mã đúng | E3: ca căn mang dấu «đã trả lời» | fixed: AC-3 ý hai viết lại theo luật xếp có sẵn; thêm ca |
| P0 | contract | Bảng việc cũ nói điện thoại «giữ nguyên» trong khi ngăn đáy của căn Đang bán có thêm ba kết quả | Người duyệt tin điện thoại không đổi | E2A: ngăn đáy đưa đúng các kết quả của hồ sơ, ở ba trạng thái | fixed: dòng 6, dòng 15, AC-7 và bảng câu bị thay nói rõ; thêm ca |
| P0 | contract, evals | AC-9 và E9 nói hai cách về ba vai không có Hôm nay | Hai phép đo không thể cùng xanh, hoặc hồ sơ lộ cho vai không được xem mà vẫn xanh | E9: 0 hồ sơ, 0 giá, 0 tên và số chủ nhà, kể cả khi địa chỉ có mã căn | fixed: AC-9 tách người có và không có Hôm nay; E9 đo ở thứ máy chủ gửi về |
| P1 | contract | AC-3 chưa tả ca có người nghe mà căn vẫn ở danh sách; câu báo chọn theo dòng kế thay vì theo kết quả cuộc gọi | Màn báo «vẫn ở danh sách để gọi lại» dù chủ nhà đã trả lời | E3: câu «để gọi lại» chỉ có khi không ai nghe | fixed: AC-3 ý hai; mã chọn câu theo kết quả. Riêng ca «Cọc bể» Soát nêu thì căn rời cả hai khung, Soát kiểm lại ở lượt 21:28Z và đồng ý |
| P1 | contract | AC-8 thiếu vùng hẹp nhất của Hôm nay và vùng của Bảng hàng khi mở cột thứ hai | Khung mở đè gần hết danh sách ở cửa sổ 768 mà mọi phép đo vẫn xanh | E7 ở vùng 656, 431, 655 | fixed: AC-8 và E7 thêm các vùng ấy, số đo trong trình duyệt |
| P1 | contract | Bảng việc cũ chưa đối với hồ sơ ngan-goi-hoi-truoc-khi-bo: con trỏ về ô thiếu, giá điền sẵn, giá gõ rồi «Không nghe máy», mất mạng, phạm vi của phím, câu báo | Người dùng mất một việc cũ mà không ai nói | Đối từng dòng của bảng với tiêu chí giữ nó | fixed: các dòng 1, 2, 3, 7, 8, 18 và bốn dòng của bảng câu bị thay |
| P1 | contract | Chưa nói cuộc gọi mở ở điện thoại rồi trang tải lại khi cửa sổ đã từ 768 thì ra dáng nào | Ngăn đáy có lớp mờ mở trên máy tính | E5: tải lại ở 1024 | fixed: AC-7 nói mở trong hồ sơ của căn; E5 đo |
| P1 | contract | AC-4 kể «Trước», «Sau» cho cả ô nhắn, và thiếu lối «Thôi» | Phép đo hỏi một nút không có, hoặc bỏ sót một lối mất chữ | E4 | fixed: AC-4 và Coverage |
| P1 | evals | E7 không ghi cửa sổ 768 cho axe và cuộn ngang; E12 thiếu khổ 414 | Một khổ của AC-12 không ai đo mà phép đo vẫn xanh | E7 | fixed: E7 đo sáng tối ở cả năm khổ, có 768 và 414; E12 nói rõ 414 do E7 đo |
| P1 | design | Khuôn họ Trang chủ còn dạy dựng ngăn ở bên phải | Phiên sau dựng lại đúng cái ngăn vừa gỡ | E11 | fixed: design/patterns/trang-chu.md; E11 quét mọi trang luật |
| P1 | design | Sổ màn của Hôm nay thiếu bốn trạng thái mới của khung | Trạng thái mới không ai duyệt, ảnh không ai chụp | Lưới sổ màn; chung-minh-man.md | fixed: design/screens/today.yaml và chung-minh-man.md |
| P1 | evals | Bảng cặp của hồ sơ the-loai-hinh-bang-hang trỏ vào ghi-cuoc-goi.spec.ts theo số dòng, bài này nay đổi | Một hồ sơ đã ký đỏ vì hàng này | Chạy bộ so của hồ sơ ấy | rejected: bộ so ấy đã đỏ sẵn 4 428 dòng về tệp của các hàng khác và chỉ đứng được trên nhánh của chính nó; ghi ở bai-cu-phai-doi.md |
| P0 | evals | Sổ số ca chỉ có bài không trình duyệt; hai nhóm «đăng nhập thật» xanh mà không mở trình duyệt nào | E9 và E13 báo đạt trong khi không ai đo thứ máy chủ gửi về | `chay.sh vua` | fixed: sổ có dòng cho 13 bài trình duyệt; nhóm nào hứa trình duyệt mà không có dòng nào thì `vua` đỏ, bài nào nêu tên hàng này mà đứng ngoài sổ cũng đỏ |
| P0 | evals | Nhóm `goi-that` gọi bộ phá mà bảng phá không có dòng nào cho nó | E2 luôn đỏ dù sản phẩm đúng | `chay.sh goi-that` | fixed: nhóm ấy chỉ chạy bài; chiều đỏ ở nhóm `goi` và ở pha-trinh-duyet.md |
| P0 | evals | evals.yaml hứa chín chiều đỏ mà bảng phá không có | Phép đo được tin là bắt được lỗi trong khi chưa ai thử | rang/pha-bang.mjs | fixed: thêm chín cách phá không trình duyệt, cách nào cũng đỏ đúng câu đã ghim; bốn cách chỉ trình duyệt thấy thì chạy một lần trên bản chép, ghi ở pha-trinh-duyet.md. E9 đổi câu «bỏ điều kiện được xem Bảng hàng» thành «đọc hồ sơ theo địa chỉ cho người không có Hôm nay», vì đó là điều kiện mã thật có |
| P0 | evals | AC-8: chưa bài nào đo Bảng hàng khi mở cột thứ hai cho đủ | Khung che hết danh sách ở cửa sổ 768 mà mọi phép vẫn xanh | E7, cửa sổ 768 và 1024, cột thứ hai mở | fixed: hai ca «the inventory with the second column open», cửa sổ 768 (vùng 431) và 1024 (vùng 655): một khung rộng 320, dòng còn thấy bấm được. Xanh ngày 28/12 trên `a6ee1cda3` |
| P1 | evals | Bài quyền xem chưa có đối chứng dương cho giá | Hàm đếm hỏng cũng ra 0 lần giá | hom-nay-quyen.spec.ts | fixed: ca nào cũng tìm thấy giá và giấy tờ của căn ở thứ Bảng hàng gửi về trước, bằng chính hàm đếm ấy. Bài cũ đọc sai bảng mã của dữ liệu trang nên chữ có dấu không bao giờ khớp; đã chữa |
| P1 | evals | E10 chạy 33 cách phá mà không khai long_running | Bị cắt ở 600 giây, đỏ vì máy | evals.yaml | rejected: đo trên Studio thì cả nhóm mất 75 giây, dưới mức cắt tám lần; nhóm 18 cách phá của các bài cũ (E3B) đã khai 20 phút |
| P0 | evals | Bộ phá bị dừng giữa chừng thì vẫn phá tiếp: lần chạy bài giữ hết luồng nên lời dừng không tới được nó | Người dừng tưởng đã dừng; bản chép cả kho nằm lại trên ổ đĩa, tiến trình chạy tiếp cạnh vòng chấm của hàng khác | rang/pha.mjs, dừng thật hai lần | fixed: lời dừng được ghi lại và xét giữa hai cách phá. Thử ngày 28/12, 06:42: gửi SIGTERM cho riêng nó thì sau 3 giây nó ngừng ở cách phá đầu, mã 1; gửi cho cả nhóm thì ngừng ngay, mã 1. Cả hai lần bản chép mất, không còn tiến trình nào |
| P0 | evals | E9 hứa chính hàm đếm ấy tìm thấy tên và số chủ nhà, mà bài chỉ hỏi giá và giấy tờ | Hàm đếm hỏng ở tên hay số thì «0 lần» vẫn xanh | hom-nay-quyen.spec.ts | fixed: một hàm đếm cho cả bốn thứ; tên chủ nhà phải tìm thấy trong câu trả lời về chủ nhà, số đầy đủ phải tìm thấy sau khi bấm mở số |
| P0 | evals | Bốn cách phá trong trình duyệt còn ghi «chờ chạy» mà `vua` vẫn xanh | Vòng chấm qua với bốn chiều đỏ chưa ai thử | `chay.sh vua` | fixed: `vua` nay đỏ khi còn dòng nào ghi «chờ chạy», và khi thiếu một dòng. Bảng có mười bốn cách phá, đều chạy ngày 28/12 và đỏ đúng câu đã ghi |
| P1 | contract | Hợp đồng chưa nói phần nào không nằm trong lời chủ kho | Chủ kho ký mà tưởng mọi thứ đều do mình đã nói | Mục Context; thẻ Cổng Bằng chứng | fixed: Context kê tám chỗ. Chỗ xem chủ nhà và ảnh từ Hôm nay do Soát đọc ra ngày 28/12; chỗ câu hỏi giá là câu chủ kho đã ký ở hồ sơ khác, thẻ hỏi riêng. Bảy chỗ kia thẻ nêu lại từng chỗ |
| P1 | evals | Các ca «0 lần giá» đếm ngay, không chờ câu trả lời còn đang về | Câu trả lời chậm mang giá mà phép đếm không thấy | hom-nay-quyen.spec.ts | fixed: chờ mọi lời gọi đã gửi đi trả lời xong hay bị bỏ rồi mới đếm |
| P1 | evals | Ảnh chụp lúc ảnh của căn chưa hiện hết | Ảnh đưa chủ kho xem thiếu mất phần ảnh của căn | `chay.sh anh`; xem từng tệp ảnh trước khi đưa vào hồ sơ | fixed: 52 ảnh chụp ngày 28/12 trên `a6ee1cda3`, phiên C xem từng tờ: ảnh căn nạp đủ (ảnh thử, màu xám trơn). `anh.pw.ts` nay chờ mọi ảnh đang thấy nạp xong mới chụp. Chụp lại trên cây đã ghép, xem lại rồi mới đưa |
| P1 | evals | Khung 320: dấu tích và «Alt 2» của nút «Không bao phí» ăn hết lề nút. Phép đo chỉ so chữ với viền ngoài, và chỉ với điều kiện phí của căn mở đầu | Chữ trông như bị cắt ở cửa sổ 768, cả hai màn, mà E7 vẫn xanh | Ảnh `hom-nay-goi-768`; E7, ca «no button is fuller than the room it keeps» | fixed: hai nút điều kiện phí (`FEE_PAIR` ở `call-calc.tsx`) xuống dòng như nhóm kết quả. Phép đo nay so với phần nút dành cho chữ, tính cả dấu tích, và chọn lần lượt từng nút, từng mục. Ngày 28/12, mã cũ: chỉ nút ấy chật, dấu tích lấn 9 px và «Alt 2» 10 px vào lề; ba lối cọc, bán không chật nên giữ nguyên |
