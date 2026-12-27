# Bài đã ký phải đổi: câu cũ, câu mới, vì sao

Hàng này đưa Hôm nay về khung hồ sơ chung, nên các bài đã ký tả ngăn cũ phải đổi theo. Luật đã giữ khi đổi:

- không xoá ca nào; mỗi ca giữ mọi vế không tả ngăn cũ;
- vế mới chặt bằng hoặc hơn vế cũ. Vế cũ kiểm «máy chủ nhận đúng thay đổi giá hay trạng thái»; vế mới kiểm **hai** điều: máy chủ nhận
  đúng một cuộc gọi, đúng kết quả, đúng giá, đúng căn và phiên bản; và cuộc gọi ấy làm căn đổi **y như** thay đổi cũ đã làm. Điều thứ hai
  tính bằng chính hàm áp thay đổi của máy chủ (`tests/support/one-call.ts`), không chỉ so chữ;
- hồ sơ đã ký không bị sửa một chữ nào.

Giám sát đồng ý danh sách này ngày 28/12/2026, với các điều kiện ở trên. Hai dòng cuối trang còn chờ trả lời.

## `tests/hom-nay-ngan.test.tsx` (hàng 14)

| Ca | Câu cũ | Câu mới | Vì sao |
| --- | --- | --- | --- |
| `khong-nghe-may` | Phím K đóng ngăn ngay, không ghi gì, báo «Chưa ghi gì — <căn> vẫn ở danh sách để gọi lại.» | Phím K **chọn** kết quả; trước khi bấm «Lưu» thì chưa ghi và ngăn chưa đóng; bấm «Lưu» thì ghi đúng một cuộc «Không nghe máy», căn không đổi gì, ngăn đóng, báo «Đã lưu cuộc gọi của <căn>.» | Mọi cuộc gọi vào lịch sử của căn (AC-2); chọn rồi mới lưu, như trong hồ sơ |
| `giu-gia-ghi-xac-nhan` | Máy chủ nhận «chủ xác nhận» | Máy chủ nhận một cuộc «Giữ giá»; căn đổi y như «chủ xác nhận» | AC-2 |
| `ba-loi-dat-coc` | Ba lối ra ba thay đổi trạng thái; thiếu giá chốt thì không ra gì | Ba lối ra ba cuộc gọi, mỗi cuộc làm căn đổi y như thay đổi trạng thái cũ; thiếu giá chốt thì không ra gì. **Thêm**: chưa chọn lối nào thì cũng không ra gì | AC-2 |
| `san-minh-ban-doi-gia-chot` | Trạng thái «Đã bán» kèm giá chốt 2,9 tỷ và một ngày đúng dạng | Một cuộc «Sàn mình bán» kèm giá chốt 2,9 tỷ và **đúng ngày hôm nay**; căn đổi y như cũ | AC-2; chặt hơn ở ngày |
| `gia-hieu-la` | Máy chủ nhận giá mới 2 tỷ | Máy chủ nhận một cuộc «Hạ giá» 2 tỷ; căn đổi y như cũ. Phần đọc lại giá và hỏi khi lệch quá 20 % giữ nguyên | AC-2 |

## `tests/ngan-goi-hoi-truoc-khi-bo.test.tsx` (hàng NQ-A)

| Ca | Câu cũ | Câu mới | Vì sao |
| --- | --- | --- | --- |
| Ba ca «đang lưu mà rời đi, kết quả vẫn báo» («Thôi», Esc, bấm ra ngoài) | Một lần lưu; báo «Đã ghi giá mới của <căn>.» | Một cuộc «Hạ giá» 2,8 tỷ, căn đổi y như cũ; báo «Đã lưu cuộc gọi của <căn>.» | AC-2; câu báo của hồ sơ căn thay câu riêng của ngăn |
| Hai ca «Không nghe máy, đã gõ chữ» (bấm nút, phím K) | Chọn «Không nghe máy» khi đã gõ thì hỏi ngay; «Bỏ thay đổi» thì đóng, không ghi | Chọn thì **chưa hỏi, chữ còn nguyên**; bấm «Thôi» thì vẫn hỏi; «Ở lại» thì chữ «2 tỷ 8» còn trong ô khi quay lại «Hạ giá»; «Lưu» thì ghi đúng một cuộc «Không nghe máy» | Chọn không còn là rời đi nên không có gì để hỏi; lối rời thật thì vẫn hỏi (AC-4) |
| Hai ca «Không nghe máy, chưa gõ gì» | Đóng ngay | «Thôi» thì rời ngay, không ghi gì; «Lưu» thì ghi đúng một cuộc | AC-2, AC-4 |
| Ca «lệch hơn 20 %» | Máy chủ nhận giá mới 2 tỷ | Một cuộc «Hạ giá» 2 tỷ, căn đổi y như cũ | AC-2 |

Phần còn lại của bài này, 18 ô «rời đi có hỏi hay không», phím dưới hộp hỏi, bảy câu «còn thiếu gì» và ngày của Liên hệ, không đổi một chữ.

## Ba bài về mốc 800 của hàng 14a và DT-2

| Bài và ca | Câu cũ | Câu mới | Vì sao |
| --- | --- | --- | --- |
| `tests/ghi-cuoc-goi-luat.test.ts`, `do-rong-15-o` | 12 ô từ 800 trở lên mở chế độ gọi, có số bề rộng; 3 ô 688, 700, 799 **không** mở | Vẫn 15 ô. 12 ô từ 800 giữ nguyên mọi con số. Ba ô 688, 700, 799 **mở**, khung rộng 320, danh sách còn ít nhất 368, 380, 479. Mỗi ô đo ở bốn cửa sổ 768, 1024, 1280, 1440 | Dưới 800 trước đây mở ngăn thứ hai từ bên phải; 0024 chỉ cho một khung (AC-8) |
| Cùng bài, ca mới | chưa có | Cửa sổ 767 và 360 không mở chế độ gọi, 768 thì mở; không có khung cạnh danh sách thì không mở | Đo hai phía của mốc 768 |
| `tests/ghi-cuoc-goi-man.test.tsx`, `nut-hep-mo-ngan-ket-qua` → `nut-hep-mo-trong-khung` | Vùng 688, 700, 799 mở ngăn kết quả; vùng 800 mở chế độ gọi | Cửa sổ 768 và 1024, vùng 688, 700, 799, 800: chế độ gọi mở trong khung, **không có hộp thứ hai**. Cửa sổ 360 và 767: mở ngăn đáy | AC-8. Tên cũ nói ngăn nên đổi tên; không hồ sơ nào gọi ca này theo tên |
| `tests/ghi-cuoc-goi-moi-trang-thai.test.tsx`, ca chủ nhà rao bán lại | Mở ngăn bằng cách cho vùng rộng 700 | Mở ngăn trên điện thoại (cửa sổ 390); phần kiểm sau đó giữ nguyên | Ngăn đáy nay chỉ có trên điện thoại |

## `tests/bottom-sheet.test.tsx` (hàng 3d, thêm ở hàng 14)

| Ca | Câu cũ | Câu mới | Vì sao |
| --- | --- | --- | --- |
| `ngan-right` | Ngăn đáy nhận «bên phải» và trượt từ phải | Nơi nào còn đòi «bên phải» thì vẫn ra ngăn đáy; tên, Esc và tiêu điểm kiểm như cũ | Gỡ thiết lập mà dòng G-0912-50 thêm; không còn cách mở ngăn phải bằng thành phần này (AC-10) |

## Chỉ bỏ một thiết lập không còn

`tests/don-mot-kieu/call.test.tsx` (2 chỗ), `choice.test.tsx`, `call-memory.test.tsx`, và hàm mở ngăn của `ghi-cuoc-goi-moi-trang-thai.test.tsx`: bỏ
`writes="call"`. Ngăn nay chỉ có một cách ghi là cuộc gọi, nên không còn gì để chọn. Không ca nào đổi.

## Rào `tests/behavior-guard.test.ts`

Thêm luật, không bớt: danh sách nguồn bị cấm từ 13 lên 14, thêm nhóm ca đọc mọi tệp của ứng dụng để tìm ngăn mở từ mép phải ngoài khung hồ
sơ. Trước hàng này nhóm ca ấy đỏ ở 6 chỗ; nay 0 chỗ, không thêm ngoại lệ nào.

## Bài của chính hàng này

| Bài và ca | Câu cũ | Câu mới | Vì sao |
| --- | --- | --- | --- |
| `today-record.test.tsx`, «where the page read %s, its call is recorded in the sheet» → `record-unread.test.tsx`, «where it did not read %s, a call is recorded in the same frame» | Máy tính, trang chưa đọc được hồ sơ: mở ngăn đáy; cuộc gọi vào lịch sử; tiêu điểm về nút của dòng | Máy tính, trang chưa đọc được hồ sơ: **không có ngăn nào**, khung hồ sơ mở ở chế độ gọi với giá và mã căn, một câu và nút «Thử lại»; cuộc gọi vào lịch sử đúng phiên bản; tiêu điểm về nút của dòng | Giám sát chốt ngày 28/12/2026: máy tính không mở ngăn đáy, kể cả làm đường dự phòng (0024, điều 1) |

## Còn chờ giám sát trả lời

| Bài | Muốn đổi | Vì sao |
| --- | --- | --- |
| `tests/mot-khoi-mot-kieu/page.test.tsx`, 22 ca «trên trang hẹp» | Dựng cảnh bằng điện thoại thay vì vùng hẹp dưới 800; đổi chữ «trang hẹp» trong tên ca thành «điện thoại»; không đổi vế kiểm nào | Các ca ấy kiểm **ngăn đáy**, mà ngăn đáy nay chỉ mở trên điện thoại. Thử trên bản sao: 224/224 xanh |
| `tests/hom-nay-kho.ts` (hàm dùng chung `setWidth`) | Thêm một vật thay `ResizeObserver` cho môi trường kiểm không có nó | Khung chung theo dõi bề rộng danh sách; hai bài của ZL-5 dùng hàm này rồi mở khung. Có vật thay thì 46/46 và 135/135 xanh, không phải sửa hai bài ấy |
