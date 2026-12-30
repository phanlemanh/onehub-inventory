---
schema_version: 1
feature: Ghi cuộc gọi mà mất câu trả lời thì bấm «Lưu» lại vẫn chỉ có một cuộc trong Lịch sử
slug: mot-lan-luu-mot-dong
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api]
screens: []
status: signed-off
design_doc: _acceptance/mot-lan-luu-mot-dong/design.md
approved_by: Manh Phan
approved_at: 2026-12-29
---

# Acceptance Contract: mot-lan-luu-mot-dong

## Context

Hàng riêng mở từ mục Ngoài-1 của `don-mot-khoi-mot-kieu`, chủ kho ký ngày 27/12/2026: làm trước khi phát hành.

Khi mạng hay máy chủ trục trặc đúng lúc lưu, cuộc gọi có thể đã ghi xong mà màn không biết. Người dùng bấm lại thì Lịch sử có
thể có hai cuộc cho một lần gọi, và nếu có giá sàn thì hai giá sàn. Cuộc gọi đã ghi không sửa, không xoá được. Hàng trước chỉ
nhắc người dùng xem Lịch sử trước khi ghi lại; hàng này làm cho bấm lại là an toàn.

Lát này chỉ có cuộc gọi. Ảnh căn và lần nạp tệp làm ở lát sau.

Hạng T3: có migration và đổi mô hình dữ liệu (`db/**`, `ontology/**`).

**Bốn chỗ ghi cuộc gọi**, dùng ở mọi tiêu chí dưới: trạng thái Gọi của hồ sơ căn; ngăn kết quả mở từ hồ sơ căn; ngăn kết quả mở
từ khối nhắc cọc và tạm ngừng ở Hôm nay; ngăn kết quả mở từ danh sách «Gọi chỉnh giá» ở Hôm nay, vì lối này nay
cũng ghi cuộc gọi của căn (quyết định 0110). Hai lối ở Hôm nay chung một nút: từ 768 mở trạng thái Gọi trong hồ sơ căn, dưới 768 mở
ngăn kết quả.

**Cùng nội dung** nghĩa là cùng căn và cùng mọi phần được gửi đi: kết quả, giá, giá chốt, ngày chốt, giá sàn, chi tiết, ghi chú.

## Criteria

- AC-1: Given một cuộc gọi với bất kỳ kết quả nào đã được ghi mà màn không nhận được câu trả lời, ở một trong bốn chỗ, When câu báo
  còn trên màn và bấm «Lưu» lại với cùng nội dung trong 10 phút, Then Lịch sử có đúng một cuộc, có giá sàn thì đúng một giá sàn,
  căn đổi đúng một lần, và màn báo đã lưu như lần lưu thường. (cross-layer)
- AC-2 (Hỏi-1, theo lối khuyên): Given một cuộc gọi chưa có câu trả lời, kể cả đang gửi, When rời màn rồi mở lại, hoặc để quá 10
  phút, rồi lưu cùng nội dung, Then nếu cuộc trước đã được ghi thì màn hỏi, có nói giờ của cuộc ấy; chưa được ghi thì ghi luôn, một
  cuộc. Không khi nào ghi cuộc thứ hai mà không hỏi, và không khi nào báo đã lưu cho một cuộc chưa ghi.
- AC-3: Given hai cuộc gọi thật khác nhau tới một căn, cuộc đầu đã báo lưu và trang chưa tải lại, When lưu cuộc thứ hai, kể cả cùng
  nội dung và ngay sau đó, Then có hai cuộc và không câu hỏi nào hiện.
- AC-4: Given một cuộc gọi mất câu trả lời, When đổi kết quả, giá hay ghi chú rồi bấm «Lưu», Then màn bảo xem «Lịch sử» trước, một
  lần; bấm nữa thì ghi đúng nội dung mới, không hỏi thêm. Đổi rồi trả về như cũ thì theo AC-1. When trang đã đọc lại và kết quả cũ
  không còn chọn được vì căn đã đổi, Then màn nói chưa rõ cuộc trước đã lưu chưa và bảo xem «Lịch sử», thay cho câu «không có gì để
  lưu» hay một lựa chọn biến mất không lời.
- AC-5: Given hai lần gửi của cùng một lần bấm tới máy chủ cùng lúc, Then có một cuộc, một giá sàn, và cả hai được trả lời là đã lưu,
  với cùng trạng thái của căn.
- AC-6: Given một lần bấm đã được ghi, When người khác, sàn khác, căn khác hay nội dung khác dùng lại mã của lần bấm ấy, Then không
  đọc được cuộc cũ, không ghi đè nó, và phải qua đủ phép kiểm như một cuộc mới; người đã mất quyền ghi trên căn thì bị từ chối, kể
  cả khi gửi lại đúng lần bấm của mình (SP-1).
- AC-7: Given lần gửi đầu bị từ chối, hỏng nửa chừng hay không tới máy chủ, When bấm «Lưu» lại, Then lưu được khi chỗ sai đã hết và
  có đúng một cuộc; lần hỏng không để lại cuộc, giá sàn hay thay đổi nào của căn. Nếu căn vừa bị người khác đổi thì màn nói đúng
  điều ấy, vì lúc này đã chắc cuộc trước chưa được ghi.
- AC-8 (Hỏi-1, theo lối khuyên): Given vừa ghi một cuộc cho một căn, When tải lại trang rồi ghi cùng kết quả và cùng ghi chú trong
  vòng 10 phút, Then màn hỏi trước khi ghi, có nói giờ của cuộc trước. Khi câu hỏi còn hiện: chưa ghi gì, chữ đã gõ còn nguyên. Đồng ý:
  ghi thêm đúng một cuộc. «Thôi»: rời cuộc gọi, không ghi, đúng như «Thôi» hôm nay: đã gõ chữ hay số thì màn hỏi «Bỏ thay đổi?» trước,
  bỏ thì chữ mất, ở lại thì chữ còn; chưa gõ gì thì rời ngay. Quá 10 phút, khác kết quả, khác ghi chú, cuộc trước của người khác hay ghi từ tin nhắn thì không hỏi.
- AC-9 (Hỏi-2, theo lối khuyên): Given cuộc gọi vừa gửi mất câu trả lời và nội dung còn nguyên, Then câu dưới các lựa chọn bảo bấm
  nút lưu lại, gọi đúng tên nút của khối, và nói không bị ghi thành hai cuộc, kể cả khi lần bấm lại rơi vào lúc máy mất mạng. When máy mất mạng từ trước lần gửi đầu
  và không còn lần nào chưa rõ, Then vẫn là câu «Chưa lưu — mất kết nối mạng…» của hôm nay. Câu báo sau khi đã rời cuộc gọi không đổi.
- AC-10: Given một yêu cầu không mang mã lần bấm, từ trang mở trước khi phát hành, Then lưu được và cho kết quả như hôm nay; Given
  trang mới gửi tới máy chủ của bản trước, Then cuộc gọi vẫn lưu được; Given danh sách mọi nơi máy chủ tạo dòng dữ liệu mới, Then mỗi
  nơi khai một trong bốn loại: có mã lần bấm; chống lặp bằng cách khác; lặp là đúng ý; chưa có, để lát sau. Ảnh căn và lần nạp tệp
  khai loại thứ tư. Cuộc gọi ghi từ gợi ý trả lời tin nhắn khai «chống lặp bằng cách khác»: lối ấy không phải gửi mã và không đổi.
  Ảnh lấy từ tin nhắn khai «chống lặp bằng cách khác».

Nếu Hỏi-1 chọn không hỏi: AC-8 bỏ; ở AC-2, thay câu hỏi bằng câu bảo xem «Lịch sử» trước, một lần; cuộc trùng sau khi tải lại trang
ghi thành giới hạn. Nếu Hỏi-2 giữ câu cũ: AC-9 bỏ, các tiêu chí khác không đổi.

## Hành vi đã ký bị đổi

| Hồ sơ đã ký | Hôm nay | Đổi thành | Căn cứ |
| --- | --- | --- | --- |
| `don-mot-khoi-mot-kieu`, dòng sổ `d-20261225T134209Z-22` | mất câu trả lời, kết quả chỉ ghi: bảo xem «Lịch sử» | bảo bấm «Lưu» lại | Hỏi-2, AC-9 |
| cùng dòng ấy | mất câu trả lời, kết quả làm đổi căn: «Chưa lưu… bấm lưu lại» | cùng câu mới ở trên, vì có thể đã lưu | Hỏi-2, AC-9 |
| `don-mot-khoi-mot-kieu`, dòng sổ `d-20261225T204903Z-27` | căn đã ở bản khác thì lần bấm kế tiếp chưa gửi, bảo xem «Lịch sử» | chỉ còn khi nội dung đã đổi hoặc kết quả cũ không còn chọn được | AC-1, AC-2, AC-4 |
| `don-mot-khoi-mot-kieu`, bài «refused, then look first» | gửi lại mà căn đã bị đổi: nói chưa rõ, bảo xem «Lịch sử» | nói căn vừa bị đổi từ chỗ khác | AC-7 |

Bài cũ đang đòi các câu ấy được sửa theo, từng ca kê trong phép đo E7. Bài ở cơ sở dữ liệu đòi giữ cả hai cuộc khi yêu cầu không
mang mã vẫn đúng và không sửa.

## Vai × Màn

Không đổi quyền hay đường vào của vai nào.

## Màn cùng khối

| Khối | Nơi dùng | Đổi theo? |
| --- | --- | --- |
| Ngăn kết quả cuộc gọi | hồ sơ căn, khối nhắc ở Hôm nay | đổi theo |
| Ngăn kết quả, từ 768 là trạng thái Gọi: lối «Gọi chỉnh giá» | Hôm nay | đổi theo: lối này nay ghi cuộc gọi của căn (quyết định 0110) |
| Trạng thái Gọi | hồ sơ căn, khối nhắc ở Hôm nay từ 768 | đổi theo |
| Câu hỏi giá lệch quá 20% | hai khối trên | giữ; câu hỏi của AC-2 và AC-8 dùng đúng chỗ và kiểu nút của câu này. Trừ một cảnh, theo lời chủ kho sau khi duyệt: xem «Sửa sau duyệt» ở Notes |

Ngăn kết quả chỉ có kết quả, giá mới, giá chốt và ngày chốt. Ghi chú, giá sàn và chi tiết còn thiếu chỉ có ở trạng thái Gọi.

## Coverage

Quét theo ma trận kiểm thử:

- Trục kết quả: mọi kết quả của mọi trạng thái căn, lấy từ luật [SUY-TỪ-REPO: src/modules/listings/owner-call.ts] [thước CE: đếm từ luật lúc chạy, không ghi cứng số]
- Trục chỗ ghi: trạng thái Gọi | ngăn ở hồ sơ | khối nhắc của Hôm nay | «Gọi chỉnh giá» của Hôm nay; hai lối sau là ngăn dưới 768, trạng thái Gọi từ 768 [SUY-TỪ-REPO: src/modules/workspace/ui/today-screen.tsx] [thước CE: tìm mọi nơi mở ngăn kết quả trong src ngày 29/12]
- Trục đường quay lại: còn mở | rời rồi mở lại | trang đọc lại | tải lại trang | đổi nội dung | đổi rồi trả về | quá 10 phút [CE chưa kiểm chứng: suy từ đường đi của người dùng]
- Trục số phận lần gửi đầu: đã ghi | bị từ chối | hỏng nửa chừng | đang chạy | chưa rời máy [SUY-TỪ-REPO: src/modules/listings/ui/http-save-door.ts] [thước CE: đủ các câu trả lời của cửa lưu]

Core: AC-1 tới AC-10. Later: ảnh căn, lần nạp tệp. Never: tự gửi lại khi có mạng, vì người dùng luôn là người bấm.

## Out of scope

- Ảnh căn và lần nạp tệp: lát sau, có migration riêng.
- Gộp hay xoá các cuộc trùng đã có từ trước: không phân biệt được với hai cuộc gọi thật.
- Ghi cùng một cuộc trên hai máy hay hai tab: chỉ hỏi như AC-8, không chặn.
- Tự gửi lại khi có mạng.
- Cuộc gọi ghi từ tin nhắn của chủ nhà (hàng ZL-6): đã chống lặp theo cách riêng.

## Notes

- Mốc 10 phút là ước, chưa có số đo. Đổi được bằng một dòng.
- Sửa sau duyệt, dòng «Câu hỏi giá lệch quá 20%» của bảng «Màn cùng khối»: đã đồng ý giá lệch xa rồi mất mạng, bấm «Lưu» lại cùng nội
  dung mà giá không đổi, thì không hỏi giá lần nữa. Đây là đổi một hành vi đang có: bản trước hàng này có hỏi lại. Ngoài cảnh ấy
  dòng «giữ» còn nguyên: giá của căn đã đổi, máy chủ báo lỗi, hay máy chủ từ chối thì bấm lại vẫn hỏi giá. Hỏi: «Khi lưu lại sau khi mất mạng mà giá không đổi, anh chọn «Không hỏi lại» hay «Vẫn hỏi lại»?» Chủ kho trả lời lúc 06:48:27 ngày 30/12, nguyên văn: «Không hỏi lại» (nguồn: phiên giám sát chuyển).
- Known limits — chọn ở Cổng Bằng chứng 2026-12-30:
  - Ngoài-1: Tài liệu dữ liệu chưa nói cuộc gọi ghi từ tin nhắn chủ nhà không giữ dấu phiên bản của căn.
  - Ngoài-2: Luật khai mọi chỗ tạo dòng mới chưa có trang quyết định để người làm sau tra.
  - Ngoài-3: Một người dùng hai máy có thể ghi đè giá mới của chính mình mà không được báo căn vừa đổi; Lịch sử vẫn giữ cả hai cuộc.
  - Ngoài-4: Phép canh chỗ tạo dòng mới có thể không nhắc khi chỗ lưu mới đi vòng qua phần có sẵn.
  - Ngoài-5: Máy chỉ kiểm bài cũ bị sửa có dòng kê, không kiểm dòng kê tả đúng.
