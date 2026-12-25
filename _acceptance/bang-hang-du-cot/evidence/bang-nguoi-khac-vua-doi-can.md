# Người khác vừa đổi căn trong lúc mình đang sửa (AC-10)

Luật, một chỗ duy nhất: bấm trước khi thấy bản của người khác thì không ghi đè; bấm sau khi đã thấy thì gửi. Ô sửa, hộp xem trước
khi dán và hộp hỏi khi đổi trạng thái tính từ lúc MỞ, vì chữ trong đó là chữ của lúc ấy.

- T Tầng, H Hướng, N Nội thất, G Giá. «Lần n» là lần gửi mà bản của người khác tới.
- «Máy chủ báo»: người khác đổi trước lần gửi ấy, máy chủ trả xung đột. «Trang đọc lại»: lần gửi ấy lưu được, người khác đổi ngay sau,
  và trang đọc bản của họ trước khi câu trả lời về.
- Ở mọi dòng, màn cuối cùng hiện đúng bản máy chủ giữ, tức bản của người khác.

| Ý định | Bản người khác tới | Vị trí | Gửi | Không gửi | Màn nói |
| --- | --- | --- | --- | --- | --- |
| Sửa ba ô liền T, H, N | máy chủ báo | 1 · 2 · 3 | T · TH · THN | H, N · N · không có | chưa lưu: T, H, N · H, N · N |
| | trang đọc lại | 1 · 2 · 3 | T · TH · THN | H, N · N · không có | chưa lưu: H, N · N · không có |
| Dán khối T, H, N | máy chủ báo | 1 · 2 · 3 | T · TH · THN | H, N · N · không có | chưa ô nào · 1 ô đã đổi · 2 ô đã đổi |
| | trang đọc lại | 1 · 2 · 3 | T · TH · THN | H, N · N · không có | 1 ô · 2 ô · 3 ô đã đổi |
| Hoàn tác T, đứng giữa sửa H và sửa N | máy chủ báo | H · T · N | H · HT · HTN | T, N · N · không có | chưa được: H, T, N · T, N · N |
| | trang đọc lại | H · T · N | H · HT · HTN | T, N · N · không có | chưa được: T, N · N · không có |
| Hoàn tác khối, lần lượt N, H, T | máy chủ báo | N · H · T | N · NH · NHT | H, T · T · không có | chưa hoàn tác: T, H, N · T, H · T |
| | trang đọc lại | N · H · T | N · NH · NHT | H, T · T · không có | chưa hoàn tác: T, H · T · không có |
| Sửa Giá xen giữa khối T, H | máy chủ báo | T · G · H | T · TG · TGH | G, H · H · không có | mỗi lần sửa một lời báo |
| | trang đọc lại | T · G · H | T · TG · TGH | G, H · H · không có | mỗi lần sửa một lời báo |
| Ô Tầng, Giá đang mở, không gõ gì, bấm ra ngoài | cả hai | trước khi đóng ô | không | không có gì để gửi | không báo lỗi, ô đóng |
| Ô Tầng, Giá đã gõ; ô Hướng chọn từ danh sách đang mở | cả hai | trước khi bấm | không | ô ấy | chưa lưu |
| Khối dán, bấm Áp khi hộp xem trước mở từ trước | cả hai | trước khi bấm | không | T, H, N | chưa ô nào |
| Trạng thái, trả lời trong hộp hỏi mở từ trước | cả hai | trước khi bấm | không | trạng thái | chưa lưu |
| Hồ sơ «sẵn sàng», sau một lần sửa ô | cả hai | 1 | lần sửa ô | «sẵn sàng» | hồ sơ nhận «xung đột» |

Ca cho phép, để luật không chặn quá tay:

- Hoàn tác, «Thử lại» và «sẵn sàng» bấm SAU khi đã thấy bản của người khác: gửi. «Thử lại» gửi đúng các ô lời báo đã kể.
- Chiều ngược lại: «Thử lại» của một ô hay của khối, bấm khi bản của người khác chưa hiện trên màn: không gửi ô nào.
- Không ai khác đổi, trang chỉ đọc sớm chính lần lưu của mình, ở từng lần gửi của năm ý định đầu bảng, và
  trong lúc ô sửa, hộp xem trước hay hộp hỏi đang mở: gửi đủ, không lời báo lỗi nào.
- Lần lưu của chính mình lỗi khi ô ấy đang mở lại: Enter, hay gõ lại đúng chữ cũ, thì gửi lại; chỉ bấm ra ngoài thì không.
- Ô sửa đi thẳng từ căn này sang căn khác: bắt đầu lại từ giá trị và phiên bản của căn sau. Trên mã cũ, chữ đang gõ dở ở ô Giá của
  căn trước theo sang ô Giá của căn sau.
- Cuộc gọi «chỉ ghi lại» không đổi phiên bản của căn: các lần sửa đứng sau một xung đột vẫn kết thúc.

Trên mã trước khi sửa, 33 trong 74 ca đỏ: `s4-r3-nguoi-khac-truoc-khi-sua.txt`. Phá từng phần của luật: `s4-r3-nguoi-khac-pha-thu.txt`.
Bài: `tests/bang-hang-du-cot-nguoi-khac.test.tsx`.

## Màn cùng khối

`runDoorBatch` (`src/components/candidate/use-change.tsx`) thêm một trường tuỳ chọn, báo lúc người dùng bấm «Hoàn tác» hay «Thử lại». Trong mã
sản phẩm chỉ khối dán của Bảng hàng gọi hàm này. Không khai trường ấy thì mọi thứ như cũ: ca `khac-cua-chung`, và các bài cũ của
`door-batch.test.tsx`.
