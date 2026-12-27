---
schema_version: 1
feature: Lần bấm mở ra câu hỏi không bao giờ tự trả lời nó, ở giá lệch nhiều và ở «Đã bán»
slug: cham-hai-lan-khong-doi-gia
risk_tier: T2
surfaces: [ui]
screens: []
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-26
design_doc: _acceptance/cham-hai-lan-khong-doi-gia/design.md
owner: phanlemanh@gmail.com
---

# Acceptance Contract: cham-hai-lan-khong-doi-gia

> Đo trên `main` `1c612e7fe` ngày 2026-12-26. Mã chỉ viết khi NQ-B, `go-chu-khong-chon-nham` và NQ-C đã vào `main`, vì cùng tệp; lúc ấy đo lại
> trên nền mới. Chỗ nào khác bảng dưới mà đổi nghĩa một tiêu chí thì trình lại, không tự sửa hợp đồng.

## Context

Giá lệch quá 20% thì máy hỏi lại trước khi lưu; chủ kho đã duyệt lời ấy ở `sua-nhanh-tren-dien-thoai` AC-2 và ở hồ sơ ghi cuộc
gọi. Hôm nay lời ấy vỡ khi người dùng bấm «Lưu» hai lần: câu hỏi hiện ra với nút xác nhận nằm đúng dưới ngón tay.

Đo lại ngày 2026-12-27 trên `8f4bb30b2` (`main` có NQ-B và `go-chu-khong-chon-nham`, thêm NQ-C), dữ liệu mẫu, trình duyệt thật, chuột giả lập:

| Chỗ | Cách bấm | Ghi mà chưa ai đọc câu hỏi |
| --- | --- | --- |
| Bảng «Đổi giá», 360 và 414 | chạm hai lần, cách 0,08 · 0,2 · 0,4 giây | 6/6 |
| Bảng «Đổi giá», 360 và 414 | chạm hai lần, cách 0,7 · 1 giây | 4/4 |
| Bảng «Kết quả cuộc gọi», mọi khổ | bấm hai lần cách 0,2 giây, hay Enter hai lần liền | 0/12, nhờ lớp chặn 0,6 giây của NQ-C |
| Bảng «Kết quả cuộc gọi», mọi khổ | bấm hai lần, cách 0,7 · 1 giây | 12/12 |
| Bảng «Kết quả cuộc gọi», mọi khổ | Enter lần hai sau 0,7 · 1 giây | 12/12 |
| Chọn «Đã bán», bốn khổ | Enter hai lần, cách 0,08 · 0,2 giây, hay giữ phím | **12/12: căn thành «Đã bán», không hoàn tác được** |
| Chọn «Đã bán», bốn khổ | Enter lần hai sau 0,7 · 1 giây | 8/8 |
| Chọn «Đã bán», bốn khổ | bấm chuột hai lần, cách 0,08 · 0,2 · 0,7 · 1 giây | 0/16 |
| «Ngừng hẳn» · «Đổi giá» bằng Enter · ô giá của lưới · chế độ gọi | bấm hay phím hai lần | 0 |

So với lần đo 2026-12-26 trên `1c612e7fe`: NQ-C đã chặn lần bấm thứ hai trong 0,6 giây ở bảng gọi; quá mốc ấy thì vẫn ghi. Không tiêu chí nào đổi nghĩa.

Hộp của «Đã bán», «Đã cho thuê» và «Ngừng hẳn» đóng lại mà tiêu điểm không về ô hay khối vừa mở, ở cả bốn khổ: danh sách nấc đã đóng trước khi hộp mở. Lỗi có
từ trước hàng này, cùng một hộp; AC-7 đòi tiêu điểm về đúng chỗ nên sửa ở đây, cho cả ba.

Ở bảng «Đổi giá», sau khi ghi còn «Hoàn tác». Ở bảng «Kết quả cuộc gọi» thì không: bảng đóng, chỉ còn một dòng báo.

«Đã bán» nặng nhất: hộp hỏi điền sẵn giá chốt bằng giá chào và ngày bán là hôm nay, con trỏ đứng trong ô giá chốt, nên Enter lần hai gửi luôn.
Hộp ấy tự viết «Đã bán là nấc cuối: không hoàn tác được», mà người dùng chưa kịp đọc.

Một lời hứa cho cả ba chỗ: **lần bấm hay phím mở ra câu hỏi không bao giờ là lần trả lời nó, kể cả khi phím được giữ lâu và máy tự lặp.**

## Criteria

- AC-7: Given ô trạng thái của lưới ở 1024, 1440 hay bảng trạng thái ở 360, 414, When chọn «Đã bán» bằng Enter rồi gõ Enter lần nữa sau 0,08 hay
  0,2 giây, Then hộp đóng, căn giữ trạng thái cũ, tiêu điểm về đúng ô hay khối vừa mở; Enter lần thứ ba chỉ mở lại danh sách, không chọn gì; giữ phím
  Enter một giây cũng không đổi trạng thái nào. Hộp hỏi vừa mở thì tiêu điểm ở «Thôi»; giá chốt, ngày bán và chữ trong hộp giữ như hôm nay; bấm
  «Đổi trạng thái», hay Enter khi con trỏ đã được đưa vào ô giá chốt, thì ghi đúng một lần.
- AC-1: Given bảng «Đổi giá» ở 360 hay 414 với giá lệch quá 20%, When chạm «Lưu» rồi chạm lại đúng chỗ ấy sau 0,1, 0,2 hay
  0,4 giây, Then không giá nào được ghi, câu hỏi còn mở và giá đã gõ còn nguyên.
- AC-2: Given bảng «Kết quả cuộc gọi» với «Hạ giá» lệch quá 20%, mở từ Hôm nay ở 360, 414, 1024, 1440 hay từ hồ sơ căn ở 360,
  414, When bấm «Lưu» hai lần như AC-1, Then như AC-1.
- AC-3: Given một trong hai bảng ấy, When gõ Enter hai lần ở «Lưu», hay ở ô giá của bảng «Đổi giá», hay giữ phím
  Enter một giây, Then không giá nào được ghi và giá đã gõ còn nguyên. Câu hỏi vừa mở thì tiêu điểm ở «Thôi», không ở nút xác nhận.
- AC-4: Given câu hỏi đang mở, Then hai nút của nó đứng ở mép trái, không phần nào nằm trên bề ngang của nút «Lưu» vừa bấm; nên
  câu hỏi dài hai dòng hay bàn phím đẩy bảng lên xuống cũng không đưa nút nào vào dưới ngón tay. Bàn phím đóng lại giữa hai lần chạm
  làm lần chạm hai rơi ra ngoài bảng, thì cũng không ghi gì và không mất giá đã gõ.
- AC-5: Given câu hỏi đang mở, When bấm nút xác nhận một lần, Then giá mới được ghi đúng một lần; When bấm «Thôi», Then
  không ghi, và đi đúng lối hôm nay: bảng «Đổi giá» về lại ô giá với giá đã gõ, bảng gọi hỏi «Bỏ thay đổi?». Câu hỏi và chữ trên nút giữ như hôm nay.
- AC-6: Given giá lệch không quá 20%, hay một kết quả cuộc gọi không phải «Hạ giá», When bấm «Lưu», Then lưu ngay như hôm nay.
  Mã có thêm một chỗ hỏi lại giá mà chưa kê vào bài đo của hàng này thì bài đỏ, nêu tên tệp.

## Vai × Màn

Hợp đồng không khai màn sản phẩm (`screens: []`): không ai có thêm hay mất một màn, một nút hay một quyền. Vai nào đổi được giá, trạng thái hay ghi
được cuộc gọi hôm nay thì vẫn đổi được như vậy.

## Coverage

Kê tay: chỗ hỏi lại giá × cách bấm × khổ.

- Chỗ hỏi lại (mọi tệp gọi `priceAsksAgain`): «Đổi giá» → AC-1, AC-3; «Kết quả cuộc gọi» → AC-2, AC-3; ô giá của lưới và chế độ gọi →
  đã đo ở 1024 và 1440, không dính, OOS-1; hai màn thử trong `proto` → OOS-2.
- Cách bấm: chạm hay bấm hai lần → AC-1, AC-2; Enter hai lần, giữ phím Enter → AC-3, AC-7; một lần → AC-5, AC-6.
- Điều làm nút xê dịch: câu hỏi hai dòng, bàn phím ảo đang mở, bàn phím đóng lại giữa hai lần chạm → AC-4.
- Khổ: 360, 414 → AC-1, AC-2, AC-7; 1024, 1440 → AC-2, AC-7.
- Hộp biểu mẫu khác (12 tệp dùng `FormDialog`), soát bằng đọc mã: chỉ hộp đổi trạng thái vừa mở được bằng Enter vừa điền sẵn đủ để gửi mà
  tiêu điểm không ở «Thôi» → AC-7. «Xoá liên hệ» đã đặt tiêu điểm ở «Thôi»; các hộp còn lại đòi gõ hay chọn trước, hoặc không có ô điền sẵn.

## Out of scope

- OOS-1 — Ô giá của lưới và chế độ gọi: đo ở 1024 và 1440 không ghi giá lần nào, nên không sửa. Ở 360 và 414 không có hai lối này: sửa giá mở bảng
  «Đổi giá», gọi mở bảng «Kết quả cuộc gọi».
- OOS-2 — Hai màn thử trong `src/app/(app)/proto/`: không phải màn người dùng mở.
- OOS-3 — «Hoàn tác» sau khi ghi giá từ bảng «Kết quả cuộc gọi»: việc mới, chờ Hỏi-1.
- OOS-4 — Đo bằng ngón tay trên máy thật: bài đo dùng chuột giả lập. Chữ phóng to 200% chưa đo.
- OOS-5 — Chặn bấm bằng hẹn giờ: người chậm tay vẫn dính, và bài kiểm phụ thuộc đồng hồ.

## Notes

- Hỏi-1 — Có thêm «Hoàn tác» sau khi ghi giá từ bảng «Kết quả cuộc gọi» không. Khuyên: có, ở một hàng riêng sau hàng này. Lối khác: giữ như hôm nay, muốn
  sửa thì mở căn và đổi lại giá.
- Cái giá của AC-7 cho người dùng phím: ở hộp «Đổi sang Đã bán» con trỏ không còn đứng sẵn trong ô giá chốt; muốn sửa giá thì bấm Shift+Tab để lùi về ô, hay
  chạm vào ô.
- «Đã cho thuê» đi cùng đoạn mã với «Đã bán» nhưng chỉ đo bằng bài đơn vị: dữ liệu mẫu không có căn cho thuê nào.
- Mã viết trên đầu nhánh của NQ-C, trước khi hàng ấy vào `main`; thứ tự gộp giữ nguyên, hàng này vào sau NQ-C.
- Dựa vào NQ-B: câu «Bỏ thay đổi?» khi chạm ra ngoài bảng «Đổi giá» là của hàng ấy. NQ-B chưa vào `main` thì vế cuối của AC-4 chưa đứng được.
- Ràng buộc từ bài đã ký, không được sửa bài: `tests/ap-0312/nut-gui.test.tsx` tìm hai nút của bảng gọi bằng `C.busy : C.confirmPrice` và
  `C.busy : C.save}` trong `call-result.tsx`, mỗi nút chỉ khoá khi đang gửi; `ngan-goi-hoi-truoc-khi-bo` AC-6 cũng hứa điều ấy.
- Phép phá ngày 27/12, trước vòng chấm: E2 lượt đầu thoát 1 vì một ca ở khổ 360 hết 30 giây trước khi tới câu cần đỏ, lúc máy phụ nặng tải; chạy lại đúng một
  lần thì thoát 0, ca ấy đỏ đúng câu. E1 và E3 thoát 0 ngay lượt đầu.
- `make check` ngày 27/12, trước vòng chấm: lượt đầu đỏ một ca, `tests/sua-trang.test.ts`, vì bài chụp ảnh của hàng này không đi qua hàm chung `chupAnh`;
  sửa bài đo hai dòng, lượt trọn sau đó thoát 0, 18.794 ca. Sản phẩm không đổi.
- Không khai màn ở `screens` theo lệ của `ngan-goi-hoi-truoc-khi-bo`: không đổi ai vào màn nào, không màn mới.
- Ngoài-1 (máy định tuyến 2026-12-27, đề xuất S4 known-limits): Ở hộp «Đã bán», nút «Đổi trạng thái» không nhận lần bấm trong khoảnh khắc đầu (0,6 giây) khi chưa sửa gì. Bản hợp đồng đã duyệt lại ghi là không dùng hẹn giờ, nên người ký cần biết điều này đã đổi. — `src/modules/listings/ui/listing-cell-edit.tsx`
- Ngoài-2 (máy định tuyến 2026-12-27, đề xuất S4 known-limits): Người dùng không gặp gì khác: nút xác nhận giá ở bên trái là đúng ý đã duyệt. Rủi ro là sau này ai đó theo luật thiết kế chung đưa nút về bên phải và lỗi bấm hai lần quay lại. — `src/modules/listings/ui/record-parts/call-result.tsx`
- Ngoài-3 (máy định tuyến 2026-12-27, đề xuất S4 known-limits): Chưa có bài kiểm cho các kết quả cuộc gọi ghi từ hồ sơ căn (trừ hạ giá). Nếu một kết quả trong đó bị đòi bấm «Lưu» hai lần hay bị hỏi lại thì sẽ không ai được báo trước. — `tests/cham-hai-lan-khong-doi-gia.test.tsx`
- Ngoài-4 (máy định tuyến 2026-12-27, đề xuất S4 known-limits): Bài kiểm cho kết quả «không nghe máy» vẫn báo đạt kể cả khi phím tắt ấy không còn tác dụng, nên một hỏng hóc như vậy có thể lọt tới người dùng. — `tests/cham-hai-lan-khong-doi-gia.test.tsx`
- Ngoài-5 (máy định tuyến 2026-12-27, đề xuất S4 known-limits): Hôm nay người dùng không thấy gì khác. Nếu sau này khung lưới được sửa, bàn phím có thể không còn quay về đúng ô sau khi đóng hộp «Đã bán» hay «Ngừng hẳn». — `src/modules/listings/ui/listing-cell-edit.tsx`
- Ngoài-6 (máy định tuyến 2026-12-27, đề xuất S4 known-limits): Người dùng hôm nay không gặp gì. Nếu sau này kết quả gọi «đã bán tại sàn» bỗng đòi bấm «Lưu» hai lần hay hỏi lại giá, bài kiểm tự động sẽ không báo. — `tests/cham-hai-lan-khong-doi-gia.test.tsx`
- Ngoài-7 (máy định tuyến 2026-12-27, đề xuất S4 known-limits): Người dùng hôm nay không gặp gì được chỉ ra. Riêng tình huống bàn phím đóng lại giữa hai lần chạm ở bảng ghi cuộc gọi chưa được bài kiểm chứng minh chắc chắn. — `tests/e2e/cham-hai-lan-khong-doi-gia.spec.ts`
- Ngoài-8 (máy định tuyến 2026-12-27, đề xuất S4 known-limits): Người dùng hôm nay không gặp gì được chỉ ra. Bài kiểm chạm hai lần vào «Đã bán» có thể vẫn báo đạt dù lần chạm không hề tới nút. — `tests/e2e/cham-hai-lan-khong-doi-gia.spec.ts`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-27:
  - Bấm lại cùng chỗ sau hơn 0,6 giây, khi nút «Đổi trạng thái» đang nằm dưới ngón tay hay con trỏ, thì căn vẫn chuyển sang «Đã bán» và không hoàn tác được. Bản trên main cũng vậy. Đề nghị dời nút ở một hàng riêng sau 31/12.
  - Ngoài-1: hộp «Đã bán» không nhận lần bấm trong 0,6 giây đầu, nếu người dùng chưa sửa gì trong hộp. Với riêng hộp này, đây là chỗ khác OOS-5 mà chủ kho đã chấp nhận.
  - Ngoài-2: nút xác nhận giá đứng ở mép trái; sổ luật thiết kế chưa ghi ngoại lệ này.
  - Ngoài-3: các kết quả gọi ghi từ hồ sơ căn, trừ hạ giá, chưa có bài kiểm riêng.
  - Ngoài-4: bài kiểm «không nghe máy» chưa chứng minh phím tắt K có tác dụng.
  - Ngoài-5: cách đưa phím về đúng ô trên lưới được viết ở hai chỗ; sửa một chỗ thì phải nhớ chỗ kia.
  - Ngoài-6 và Ngoài-7: bài kiểm đã được bù trước vòng chấm hai.
  - Ngoài-8: bài kiểm đã đòi lần chạm đầu mở hộp; chưa có phép phá riêng cho ca này.
- Bước `repin-lane` trước chữ ký ngày 2026-12-27 không chạy, vì khoá máy chấm thuộc dãy khác. Giám sát cho thay bằng phép chỉ đọc `pr-san-sang.mjs --chi-xet` (mã 0,
  «0 tệp vật đổi so verified_commit b4e3046») cùng `git diff` với bản đã chấm: 0 tệp ngoài `_acceptance/`.
