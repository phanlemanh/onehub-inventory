# DT-6 · danh sách mở sau vòng 3

Người ghi: phiên chấm, 24/12/2026. Vòng 3 chấm ở `11b40e7c41706090ca30942564bc33fbb5e12f31`: PASS, không mục nào trong hợp đồng.
Vòng 1 và 2: `danh-sach-mo-vong-1-2.md`. Tệp `review-findings.md` do bộ chấm sinh nên giữ nguyên; tệp này nói thêm tình trạng thật.

## Đứng đầu thẻ: câu của E7 đã đổi

Kỳ vọng của E7 với Đầu khách đổi từ «không có hai lối» thành «có hai lối» («Báo sai thông tin», «Gắn sang căn khác»).

- Vì sao đổi: AC-6 nói «cho người có quyền», và `ontology/actions.yaml` (`updateListing`) cho Đầu khách sửa lần chào của sàn. Câu cũ trái bảng quyền.
- Chiều ngược nay đo bằng Quản trị sàn: vai này chỉ có «Báo sai thông tin».
- Người chấm vòng 3 không nêu mục nào về câu mới. Phiên chấm đọc lại và thấy câu mới khớp AC-6. Người ký quyết vì đây là quyền theo vai, và câu đã duyệt ở Cổng Phạm vi bị đổi.

## Mục mới của vòng 3, đều ngoài hợp đồng

| Mục | Mức | Nội dung | Phiên chấm kiểm lại |
| --- | --- | --- | --- |
| t1 | medium | Quyết định `0095` còn ghi luật cũ: mã gốc hay mã riêng ở dự án khác «bị từ chối», và «ra một căn thì vào căn ấy, bất kể mã đã gõ» | Đúng: đọc trang và mã thấy lệch cả hai chỗ. Mã khớp AC-5; trang sai. Nên sửa trang trước khi gộp |
| t2 | low | `pendingIdOf` chép lại phép tra mà `livePending` đã có | Không kiểm riêng; là việc dọn mã |
| t3 | medium | Dấu vân tay của chứng phá chỉ băm `src/modules/listings/**`, bỏ sót `src/modules/catalog/place-read.ts` | Lỗ của phép đo. Bỏ bộ lọc dự án ở đúng tệp ấy thì E15 đỏ 3 ca và E6 đỏ 1 ca, nên lỗi sản phẩm vẫn bị bắt. 23 chứng phá của vòng này làm trên đúng mã đã chấm |
| t4 | medium | Bảng 24 ô của E4 tự viết trạng thái tìm; 20 ô không có thật | Lỗ của phép đo. Cho mọi mã đúng hiện «Thử lại» thì E4 vẫn xanh, nhưng E8 đỏ 2 ca và `draft-search.test.tsx` đỏ 1 ca |

Hai phép thử ở t3 và t4 chạy trong cây phụ, không đổi mã đã chấm.

## Tám mục của vòng 2 mà bộ chấm chép lại

Bộ chấm chép nguyên câu của vòng 2, kèm nhãn «tệp đã đổi», và không chấm lại chúng. Tình trạng ở `11b40e7c4`, do phiên chấm đọc mã và bài đo:

| Mục vòng 2 | Tình trạng |
| --- | --- |
| t2 · luật «một vị trí là một căn» chưa khai trong `ontology/` | **Còn mở, lên thẻ.** Hợp đồng ghi không đụng ontology, AGENTS.md lại đòi khai |
| t5 · ghi được lần chào thứ hai | Đã sửa: `standingAt` từ chối; E16 có bài, có hai ca phá đỏ đúng câu |
| t6 · E9, câu hỏi «toà của dự án A» không thể đỏ | Đã sửa: cả 7 câu hỏi đều có đối chứng đỏ |
| t7 · chứng phá thuộc bản mã cũ | Đã sửa phần lớn; phần còn thiếu là t3 ở bảng trên |
| t8 · E8 thiếu câu lỗi | Đã sửa: 71 lượt vẽ, mọi câu phải hiện trừ năm câu được ghi tên |
| t9 · E7 không đo Đầu khách | Đã sửa, kèm đổi câu ở đầu trang |
| t10 · E10 bỏ sót ba tệp bài cũ | Đã sửa: cả ba nằm trong `bai-cu.txt`, được chạy và đếm |
| t11 · «đủ 40 ảnh» thoả bằng ảnh đã commit | Còn mở, đề xuất không sửa. Vòng 3 người chấm màn tự chụp mới đủ 40 ảnh ở đúng mã |

Hai mục t1/t3 và t4 trong hợp đồng của vòng 2 đã sửa; vòng 3 không nêu lại.

## Dữ liệu, quyền, dữ liệu cá nhân (0056 L2)

Không mục nào nêu mất dữ liệu, sai quyền hay lộ dữ liệu cá nhân đang xảy ra. Mục gần nhất là câu của E7 ở đầu trang.

## Dáng lỗi lặp (0056 L3)

- «Tuyên quét lớp, chỉ có điểm»: có ở cả ba vòng (vòng 3 là t3).
- «Dữ liệu viết tay đúng khuôn bên đọc»: vòng 1 t9, vòng 3 t4, cùng ở E4.

Theo L3 thì phải quét cả lớp. Đây là vòng cuối trước trần nên phiên chấm không sửa; người ký quyết làm thành hàng riêng hay nhận là giới hạn.

## Đính chính ca phá `E10-bot-bai`

Lượt chạy đầu của 23 ca phá (ở `a25d0e3fd`) ra 22 ca đỏ đúng câu, riêng `E10-bot-bai` ghi «NOT PROVEN». Nguyên nhân là cây phụ của phiên chấm thiếu
tệp sinh `design/screens.yaml`, thứ mà `tests/vong-doi-thao-tac.test.ts` đọc. Phiên chấm chạy `make derived` trong cây phụ, chạy đối chứng không phá
(thoát 0, 415 ca của 26 tệp), rồi chạy lại riêng ca ấy: đỏ đúng câu. Không đổi mã, bài đo hay ca phá nào. Chứng trong `pha/` là của lượt chạy lại.

## Ảnh

- `E12-step1..40.png`: người chấm màn chụp mới trong vòng 3. 33 ảnh khác bản trước; so điểm ảnh thì chỗ khác là các dải chữ, phiên chấm mở 6 ảnh khổ 360
  nền sáng và chỉ thấy tên dự án mẫu có hậu tố sinh theo giờ, cùng chỗ xuống dòng theo nó.
- `vi-tri-*.png`: giữ như đã commit trước vòng 2.
- Hai điều người chấm màn ghi, không coi là lỗi: ở 360 px ô Dự án cắt tên dài; câu «đã có tin đang mở» và hai nút không nằm liền nhau như phác `c-6`.

## Chuyện của hồ sơ

- `contract.md` còn `status: implemented`. Phiên chấm không đổi hợp đồng.
- E3 hứa một bản chụp từ main mà không thấy trong hồ sơ (vòng 1, t8).
- E13 và E14 xanh cả trên mã cũ: chúng canh hồi quy, không chứng minh tính năng.
