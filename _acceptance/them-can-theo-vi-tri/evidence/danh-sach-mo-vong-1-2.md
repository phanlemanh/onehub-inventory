# DT-6 · danh sách mở dựng lại từ vòng 1 và vòng 2

Người ghi: phiên chấm, 23/12/2026. Vòng 1 chấm ở `5f0881a99` (REJECT), vòng 2 ở `b6a270ef4` (PENDING-JUDGMENT).

Vòng 2 chạy với `--no-carry`, nên `review-findings.md` của vòng 2 chỉ có mục của chính nó. Tệp này gộp cả hai vòng để
không mục nào rơi. Bản gốc vòng 1: `git show 1b6ec4549:_acceptance/them-can-theo-vi-tri/review-findings.md`.

Cột «Tình trạng» của vòng 1 do phiên chấm đối chiếu mã và bài đo ở `b6a270ef4`; vòng 2 không nêu lại đúng các mục ấy.

## Vòng 1

| Mục | Mức    | Trong hợp đồng | Nội dung                                                      | Tình trạng ở `b6a270ef4`                                                                               |
| --- | ------ | -------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| t1  | medium | không          | Căn danh mục không có toà (DT-9) không được thấy khi tra      | Đã sửa ở `112a7ea59`: `standingAt`, `unit-place-read.ts`                                               |
| t2  | medium | AC-5           | Tra bằng mã không kiểm vị trí                                 | Đã sửa ở `112a7ea59` và `58627209b`: `add-listing.ts`                                                  |
| t3  | high   | AC-5           | Gõ mã khi ba ô vị trí còn trống thì bỏ qua bước tra vị trí    | Đã sửa ở `112a7ea59`: `draft-submit.ts`                                                                |
| t4  | medium | AC-10          | Bấm «Thử lại» ở dòng thêm thì danh sách đóng                  | Đã sửa ở `112a7ea59`: `add-row.tsx`, có bài mới                                                        |
| t5  | high   | không          | E7 kiểm «không có lối» khi menu chưa mở                       | Đã sửa: `moreOf` mở menu, có đối chứng đỏ. Vai còn thiếu: t9 vòng 2                                    |
| t6  | high   | không          | E9, ca mã riêng của sàn không thể đỏ                          | Đã sửa đúng ca ấy: `expectNoUnit`. Cùng dáng còn ở t6 vòng 2                                           |
| t7  | high   | không          | E8 không kiểm trạng thái đã đạt                               | Đã sửa: mỗi trạng thái đòi thấy câu của nó. Trạng thái còn thiếu: t8 vòng 2                            |
| t8  | medium | không          | E3 thiếu ca nhiều căn và ca căn có tin mở; không có bản chụp từ main | Hai ca đã thêm. Không thấy bản chụp từ main mà E3 hứa: **lên thẻ**                               |
| t9  | low    | không          | E4, hai ô «căn mới» dùng dữ liệu viết tay                     | Đã sửa: đi qua ba ô của bản nháp                                                                       |

## Vòng 2 · trong hợp đồng, chưa sửa

t1 và t3 là cùng một lỗi, do hai người soát nêu riêng.

| Mục    | Mức    | Tiêu chí | Nội dung                                                                                   | Chỗ                    | Tình trạng |
| ------ | ------ | -------- | ------------------------------------------------------------------------------------------ | ---------------------- | ---------- |
| t1, t3 | medium | AC-10    | Hộp «Gắn sang căn khác» báo «Chưa tìm được» mãi khi mã gõ là của một căn chờ khớp          | `draft-suggest.ts:100` | **Mở**, trả về sửa |
| t4     | medium | AC-5     | Căn mới bị từ chối «danh mục đã có căn này» khi dự án khác có căn trùng mã toà và số       | `add-listing.ts:137`   | **Mở**, trả về sửa |

## Vòng 2 · ngoài hợp đồng

| Mục | Mức    | Nội dung                                                                        | Tình trạng                                                                                       |
| --- | ------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| t2  | low    | Luật «một vị trí là một căn» chưa khai trong `ontology/`                        | **Lên thẻ**: hợp đồng ghi không đụng ontology, AGENTS.md lại đòi khai                            |
| t5  | low    | `add-listing.ts:297`: ghi được lần chào thứ hai khi vị trí thuộc căn chờ khác   | **Lên thẻ**: bộ chấm xếp ngoài hợp đồng, nhưng chính mục ấy nói «trái AC-7»                      |
| t6  | medium | E9: câu hỏi «toà của dự án A» không thể đỏ khi sàn B nhận được toà              | **Mở**. Lỗ của phép đo; đọc mã thấy bảng có `force row level security`, chưa đo riêng            |
| t7  | medium | `pha-do.py --xet` đọc 17 chứng phá đã commit từ bản mã cũ                       | **Mở**. Lượt thử trước vòng 2 chạy thật 10 ca (E6, E18, T1–T6, hai ca E10), đều đỏ đúng câu      |
| t8  | medium | E8: 29 trạng thái thiếu nhiều câu lỗi ô Căn thật sự hiện                        | **Mở**                                                                                           |
| t9  | medium | E7 hứa kiểm Đầu khách, bài chỉ đo Quản trị sàn                                  | **Mở**. Lỗ của phép đo; đọc mã thấy lối ấy đòi quyền `updateListing`, chưa mở màn bằng vai này   |
| t10 | medium | E10 không so cũng không chạy riêng ba tệp bài cũ đã sửa                         | **Mở**. Ba tệp: `bo-truong-theo-loai-hinh.spec.ts`, `dat-va-duong-thap-tang.spec.ts`, `vong-doi-thao-tac.test.ts` |
| t11 | low    | Kiểm «đủ 40 ảnh» thoả bằng ảnh đã commit                                        | **Lên thẻ**: bộ chấm đề xuất không sửa                                                           |

## Dữ liệu, quyền, dữ liệu cá nhân (0056 L2)

Không mục nào của vòng 2 nêu mất dữ liệu, sai quyền hay lộ dữ liệu cá nhân đang xảy ra. Ba mục ở gần loại này là t5, t6, t9.

## Dáng lỗi lặp (0056 L3)

- «Âm tính một mình»: vòng 1 t5, t6, t7; vòng 2 t6.
- «Tuyên quét lớp, chỉ có điểm»: vòng 1 t8; vòng 2 t8, t9, t10.

Cả hai dáng gặp ở hai vòng, nên phải quét cả lớp trước vòng 3.
