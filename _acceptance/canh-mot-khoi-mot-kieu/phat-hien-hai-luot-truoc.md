# Phát hiện của hai lượt chấm trước (NQ-B)

Đọc trên `4477a819dede741de9898bd1f06b3c45cae5c3f1`, sha vào vòng chấm. Mục nào vòng 3 nêu lại thì ghi thêm số mục mới.

Người gộp: dãy U (phiên chạy lượt chấm), không phải máy chấm. Lượt chấm cuối chạy lại từ đầu (`--no-carry`) nên máy không mang các phát hiện này sang; bảng này giữ chúng để chủ kho thấy đủ. Phần máy sinh trong `review-findings.md` để nguyên.

19 dòng là 16 điều khác nhau: 12 trùng 1, 15 trùng 4, 19 trùng 11. 5 đã sửa, 11 còn.

Trong 11 mục còn, 7 mục được vòng 3 nêu lại (2, 3, 4, 9, 10, 11, 16) và chỉ đếm một lần ở `review-findings.md`. Bốn mục còn lại vòng 3 không nêu lại:
**7, 8, 13, 18**. Vậy tổng số điều còn mở là 12 mục của vòng 3 cộng bốn mục này, là 16. Số mục của vòng 3 đếm theo thứ tự trong `review-findings.md`.

| # | Lượt | Trong hợp đồng | Mức | Tệp:dòng (trên `a78baeddc`) | Tiêu đề | Trên bản đã chấm | Căn cứ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | không | medium | `src/modules/contacts/ui/contacts-grid.tsx:514` | Lưu trễ bị từ chối vì hết phiên (401) lại báo là lỗi máy chủ ở Liên hệ và phần Chủ nhà | **đã sửa** | `573713f41`: rời Liên hệ hay phần Chủ nhà lúc đang lưu mà hết phiên thì báo hết phiên |
| 2 | 1 | không | low | `src/modules/listings/ui/record-parts/draft-submit.ts:194` | toldLater của bản nháp căn suy ra loại lỗi bằng cách so chuỗi tiếng Việt đã dựng | còn, trùng mục 2 của vòng 3 | vẫn so câu tiếng Việt đã dựng |
| 3 | 1 | không | low | `design/behaviors.md:11` | behaviors.md ghi «riêng Bảng hàng» nhưng cùng diff đã cho ô Liên hệ và ô Tuỳ chỉnh sàn chạy cùng luật | còn, trùng mục 3 của vòng 3 | `behaviors.md` không đổi từ lượt trước |
| 4 | 1 | không | low | `tests/mot-khoi-mot-kieu/reader.ts:1` | Tệp mới reader.ts dài 1575 dòng, vượt trần 800 dòng | còn, trùng mục 4 của vòng 3 | nay 1.661 dòng |
| 5 | 1 | không | low | `docs/plan/lo-trinh.json:4097` | Vùng khai của hàng NQ-B thiếu 13 tệp src mà diff đã sửa | **đã sửa** | `efe9d8f22`: không còn tệp `src` nào ngoài vùng khai |
| 6 | 1 | không | medium | `tests/mot-khoi-mot-kieu/page.test.tsx:183` | Hình dạng 3/4 (assert «có mặt» thay cho quan hệ, không đối chứng): ca «Ghi cuộc gọi on a narrow page opens its own sheet» xanh dù ngăn cuộc gọi không mở | **đã sửa** | `cd578157c`: ca mở đúng ngăn gọi, đóng, rồi lưu thật |
| 7 | 1 | không | medium | `tests/mot-khoi-mot-kieu/locked.test.ts:100` | Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): bộ quét nút khoá khai 6 loại thẻ, bỏ `button`, AlertDialogAction, AlertDialogCancel hay InputGroupButton thì bài vẫn xanh | còn | tệp bài không đổi |
| 8 | 1 | không | medium | `tests/mot-khoi-mot-kieu/typed.test.ts:252` | Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): «câu hỏi của hồ sơ đặt trong một ngăn hay hộp khác» khai 11 thẻ, chỉ thử Sheet | còn | chưa có ca cho hộp khác Sheet |
| 9 | 1 | không | low | `tests/mot-khoi-mot-kieu/dates.test.ts:84` | Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): bốn thư viện ngày được khai, chỉ `date-fns` có ca đỏ | còn, trùng mục 11 của vòng 3 | tệp bài không đổi |
| 10 | 1 | không | low | `tests/mot-khoi-mot-kieu/frame.test.tsx:248` | Hình dạng 4 (assert âm tính một mình): hàng `leaveOpenRecord` của ca «goes at once» chỉ đòi 0 hộp hỏi, không đòi việc đã chạy | còn, trùng mục 12 của vòng 3 | tệp bài không đổi |
| 11 | 1 | không | low | `tests/mot-khoi-mot-kieu/typed.test.ts:64` | Hình dạng 3 (assert «chuỗi có mặt»): dòng miễn «chữ được giữ» chỉ được kiểm bằng việc tên ca xuất hiện đâu đó trong tệp | còn, trùng mục 10 của vòng 3 | vẫn chỉ đòi tên ca nằm trong chữ của tệp |
| 12 | 2 | không | medium | `src/modules/contacts/ui/owner-part.tsx:545` | A late answer for an expired session is reported as a server fault on Contacts and in the owner part | trùng 1 | cùng một lần sửa, `573713f41` |
| 13 | 2 | không | medium | `src/modules/listings/ui/listing-record-edit.tsx:530` | Late-answer toasts still use sentences written for a form that is open | còn | thông báo vẫn dùng câu của form đang mở |
| 14 | 2 | không | low | `src/modules/contacts/ui/contacts-grid.tsx:667` | Fields silently swallow typing while saving instead of being read-only | **đã sửa** | `cd578157c`: ô khoá bằng `readOnly` khi đang lưu |
| 15 | 2 | không | low | `tests/mot-khoi-mot-kieu/reader.ts:1` | New 1,575-line test helper is about twice the 800-line file limit | trùng 4 |  |
| 16 | 2 | không | high | `_acceptance/canh-mot-khoi-mot-kieu/rang/old-tests.mjs:55` | Hình dạng 3 (đo tổng số thay vì QUAN HỆ): E12 so số đếm expect, nên bỏ đúng câu «0 lần ghi» của bài cũ mà vẫn xanh | còn, trùng mục 9 của vòng 3 | E12 vẫn so tổng số câu khẳng định; vòng 3 xếp mức vừa |
| 17 | 2 | AC-5 | medium | `tests/mot-khoi-mot-kieu/reader.ts:1149` | Hình dạng 5 (tuyên quét LỚP nhưng chỉ có danh sách viết tay): hàm mở hồ sơ mới trong record-panel.tsx không hỏi thì phép quét «mở đè» vẫn xanh | **đã sửa** | `a3800424e`: bộ kiểm đọc cả tệp khung hồ sơ |
| 18 | 2 | không | low | `tests/mot-khoi-mot-kieu/declared.ts:412` | Hình dạng 5 (tuyên quét LỚP nhưng danh sách thẻ viết tay không có kiểm toàn phần): ô gõ có sẵn trong bộ khối bị bỏ sót | còn | danh sách ô gõ vẫn thiếu `CascaderInput` |
| 19 | 2 | không | low | `tests/mot-khoi-mot-kieu/typed.test.ts:67` | Hình dạng 3 (assert «chuỗi có mặt»): bằng chứng của dòng miễn chỉ cần tên ca nằm đâu đó trong chữ của tệp | trùng 11 |  |
