# Bài đã ký phải đổi: câu cũ, câu mới, vì sao

Hàng này đưa Hôm nay về khung hồ sơ chung, nên các bài đã ký tả ngăn cũ phải đổi theo. Luật đã giữ khi đổi:

- không xoá ca nào; mỗi ca giữ mọi vế không tả ngăn cũ;
- vế mới chặt bằng hoặc hơn vế cũ, trừ đúng một ca, đổi theo lời chủ kho (mục «Một ca đảo hẳn một vế»). Vế cũ kiểm «máy chủ nhận đúng thay đổi giá hay trạng thái»; vế mới kiểm **hai** điều: máy chủ nhận
  đúng một cuộc gọi, đúng kết quả, đúng giá, đúng căn và phiên bản; và cuộc gọi ấy làm căn đổi **y như** thay đổi cũ đã làm. Điều thứ hai
  tính bằng chính hàm áp thay đổi của máy chủ (`tests/support/one-call.ts`), không chỉ so chữ;
- hồ sơ đã ký không bị sửa một chữ nào.

Giám sát đồng ý danh sách này ngày 28/12/2026, với các điều kiện ở trên. Đợt sau (sáu bài mở Hôm nay ở cửa sổ rộng, các bài trình duyệt, hai
bảng viết sẵn) giám sát đồng ý cùng ngày, thêm ba điều: ca nào dời sang điện thoại phải có ca màn rộng tương đương ở khung chung; mỗi ca đã
đổi phải bị phá một lần và đỏ đúng câu (`rang/chay.sh bai-cu`); nút lưu ở máy tính đo từ 28, bằng nút ấy ở Bảng hàng.

## `tests/hom-nay-ngan.test.tsx` (hàng 14)

| Ca | Câu cũ | Câu mới | Vì sao |
| --- | --- | --- | --- |
| `khong-nghe-may` | Phím K đóng ngăn ngay, không ghi gì, báo «Chưa ghi gì — <căn> vẫn ở danh sách để gọi lại.» | Phím K **chọn** kết quả; trước khi bấm «Lưu» thì chưa ghi và ngăn chưa đóng; bấm «Lưu» thì ghi đúng một cuộc «Không nghe máy», căn không đổi gì, ngăn đóng, báo «Đã lưu cuộc gọi của <căn>.» (bài này đo riêng ngăn; câu thứ hai «Căn vẫn ở danh sách để gọi lại.» do màn Hôm nay thêm, đo ở `today-record.test.tsx`) | Mọi cuộc gọi vào lịch sử của căn (AC-2); chọn rồi mới lưu, như trong hồ sơ |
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

## Một ca đảo hẳn một vế, theo lời chủ kho

| Ca | Câu cũ | Câu mới | Vì sao |
| --- | --- | --- | --- |
| `tests/don-mot-kieu/call.test.tsx`, «a note on its way: leaving asks first, …» → «a note on its way: left at once, nothing is asked, …» (hàng NQ-C; 1 ca) | Đang lưu một cuộc gọi có ghi chú mà bấm «Thôi»: hỏi trước. Bỏ rồi mà lưu hỏng thì vẫn báo, đúng một lần, đúng câu ấy | Đang lưu mà bấm «Thôi»: **đi ngay, không hỏi**. Vế sau giữ nguyên từng chữ: lưu hỏng thì vẫn báo, đúng một lần, đúng câu ấy | AC-3, AC-4. Hai hồ sơ đã ký cho đóng ngay, hai hồ sơ nói vẫn hỏi (`don-mot-khoi-mot-kieu`, AC-6; `ghi-cuoc-goi`, AC-1), nên giám sát không tự gật mà hỏi chủ kho: **chủ kho chọn lúc 12:12:25 ngày 28/12**, nguyên văn: «Khung chung, rời đi lúc đang lưu cuộc gọi hay sau khi máy chủ báo vai này không được sửa: đóng ngay, không hỏi, cả ở Bảng hàng» |

Đo thêm ở `leave-saving.test.tsx` (58 ca) và `leave-page.test.tsx` (13 ca mới): các lối rời hồ sơ và rời trang, lúc đang lưu và lúc bị từ chối vì vai; lưu hỏng vì năm cớ khác
thì năm lối rời hồ sơ vẫn hỏi, kể cả lúc câu trả lời hỏng vừa về mà khung chưa vẽ lại.

## Chỉ bỏ một thiết lập không còn

`tests/don-mot-kieu/call.test.tsx` (2 chỗ), `choice.test.tsx`, hàm mở ngăn của `ghi-cuoc-goi-moi-trang-thai.test.tsx`, và hàm mở ngăn của `gia-chua-ro-don-vi-man.test.tsx` (khi ghép hàng giá): bỏ `writes="call"`. Ngăn nay
chỉ có một cách ghi là cuộc gọi, nên không còn gì để chọn. Không ca nào đổi vì việc này. `call-memory.test.tsx` cũng bỏ thiết lập ấy; các ca của nó đổi
thêm theo mục dưới.

## Sáu bài mở Hôm nay ở cửa sổ rộng

Sáu bài này dựng cả màn Hôm nay ở cửa sổ rộng rồi tìm ngăn cũ. Nay cửa sổ rộng mở khung hồ sơ, nên bài phải đưa cho màn thứ mà trang thật
vẫn đưa: hồ sơ của các căn trong danh sách (`tests/support/today-units.ts`, tính bằng chính hàm của trang). 34 ca đổi, 25 ca thêm, không ca nào
bỏ. Hai bài cuối chạy trọn ở **cả hai** nơi, nên ca màn rộng tương đương là chính ca ấy.

| Bài và ca | Câu cũ | Câu mới | Ca màn rộng tương đương | Vì sao |
| --- | --- | --- | --- | --- |
| `tests/hom-nay-man.test.tsx`, `luu-giu-gia-roi-danh-sach` (hàng 14; 1 ca) | «Ghi cuộc gọi» mở ngăn; phím G, «Lưu» | Mở khung hồ sơ của **đúng căn** ở chế độ gọi, **tiêu điểm ở nhóm kết quả**; phím G, «Lưu cuộc gọi». Vế sau giữ nguyên: số đầu màn từ 3/5 lên 4/5, căn rời danh sách, câu báo | chính ca ấy | AC-1, AC-3 |
| `tests/nhan-chu-nha-hom-nay.test.tsx`, «a call that was saved starts another round» (hàng ZL-5; 1 ca) | Như trên | Như trên. Vế sau giữ nguyên: hỏi lại dấu nhắn đúng một lần, dấu của căn kia hiện | chính ca ấy | AC-1, AC-3 |
| `tests/don-mot-kieu/call-today.test.tsx`, hai ca ở cửa sổ rộng (2 ca; hai ca điện thoại không đổi) | Mở ngăn, một Esc là rời | Mở khung ở chế độ gọi, **đúng một chỗ ghi**; Esc thứ nhất về hồ sơ, Esc thứ hai đóng. Vế sau giữ nguyên: mất trả lời rồi bị từ chối thì bảo xem lịch sử trước; căn khác thì không | chính hai ca ấy | AC-1, AC-4 |
| `tests/nhac-coc-tam-ngung-man.test.tsx`, `khong-nghe`, `co-nghe`, `bang-hold`, `bang-pending` (hàng DT-3; 4 ca) | Đọc kết quả ở ngăn | Đọc kết quả trong khung của đúng căn; mọi vế sau giữ nguyên | chính bốn ca ấy | AC-1, AC-2 |
| Cùng bài, `phien-goi` (1 ca) | Cửa sổ rộng: kết quả đã chọn còn sau khi tải lại, trong ngăn | **Điện thoại**: cùng câu ấy, trong ngăn đáy. Chỉ «Gọi» ở điện thoại giữ cuộc gọi qua lần tải lại; «Ghi cuộc gọi» ở máy tính chưa bao giờ giữ | `today-768.test.tsx`, «a call begun on a phone»: tải lại ở 1024 thì mở trong hồ sơ, kết quả còn chọn | AC-5, AC-7 |
| `tests/mot-khoi-mot-kieu/today.test.tsx` (hàng NQ-B; 11 ca thành 22) | 11 ca ở ngăn của cửa sổ rộng | 11 ca ở ngăn đáy của điện thoại **và** 11 ca ấy ở khung hồ sơ, cùng từng câu đòi, thêm: không bao giờ có hai chỗ ghi cùng lúc | nửa ở khung hồ sơ | AC-1, AC-3 |
| `tests/don-mot-kieu/call-memory.test.tsx` (hàng NQ-C; 14 ca ở Hôm nay đổi, 14 ca thêm; 42 thành 56) | Hôm nay ghi ở ngăn của cửa sổ rộng | Hôm nay và «Hỏi lại hàng chờ» ghi ở khung hồ sơ **và** ở ngăn đáy của điện thoại; mọi câu đòi giữ nguyên | nửa ở khung hồ sơ | AC-1, AC-2 |

Trang chưa đọc được hồ sơ của căn mà vẫn mở đúng khung ấy và ghi được cuộc gọi: `record-unread.test.tsx`, ở cửa sổ rộng.

Sau mỗi ca, sáu bài trả địa chỉ trang về như cũ (`leaveRecord`). Thiếu bước ấy, trên máy chậm một ca điện thoại mở nhầm hồ sơ của ca trước; đã
gặp hai lần ngày 28/12, đã tìm ra nguyên nhân, không phải lỗi của khung.

## Hai bảng viết sẵn của kho

| Bài và ca | Câu cũ | Câu mới | Vì sao |
| --- | --- | --- | --- |
| `tests/vong-doi-thao-tac.test.ts`, bảng «màn nào hiện thực thể nào» (12 ca đọc bảng) | Hôm nay hiện sáu thực thể | Thêm bốn: `Unit`, `PendingUnit`, `ListingPhoto`, `Contact`. Không bớt | Hồ sơ của căn mở ngay ở Hôm nay (AC-9). Đây là quyền xem: ai xem được gì vẫn theo Bảng hàng, đo ở `tests/e2e-db/hom-nay-quyen.spec.ts` |
| `tests/vai-man-nut-sinh.test.ts`, «today names exactly its six actions…» | Đúng sáu nút | Sáu nút ấy **và** mười một nút của hồ sơ, viết tên từng nút; **thêm** vế: không nút nào trong mười một nút ấy vắng ở Bảng hàng | AC-9 |
| Cùng bài, «pha: a declared button outside the permission table is red» | Chèn tên nút lạ vào danh sách viết trên một dòng | Chèn vào danh sách viết mỗi tên một dòng. Câu đòi giữ nguyên: `today: nut khongCo khong co trong bang quyen` | Danh sách nút của Hôm nay dài ra |

## Bài trình duyệt, công ty mẫu (`tests/e2e/`)

17 ca đổi ở bảy tệp, không ca nào bỏ. Tên hai ca đổi; hồ sơ đã ký gọi bài theo tệp và theo khổ, không theo tên hai ca ấy. Tệp thứ tám,
`cham-hai-lan-khong-doi-gia`, đến cùng ZL-5 và có bốn dòng ở cuối bảng, mỗi vế một dòng: chỉ các ca «call · from Today» ở 1024 và 1440 đổi, 360 và
414 không đổi vế nào.

| Bài và ca | Câu cũ | Câu mới | Vì sao |
| --- | --- | --- | --- |
| `nut-luu-dung-cho`, «ngăn kết quả từ hồ sơ» ở 1024 → «chế độ gọi từ Hôm nay», 1024 và 1440 | «Thôi» không đứng lên chỗ vừa bấm «Lưu», qua hỏi giá, đang lưu, mất mạng, bị từ chối; nút cao từ 44 | Cùng các bước ấy, lần lưu thật qua mạng, thêm chỗ bấm của «Đúng, lưu giá này» và giá đã gõ còn nguyên. **Vế 44 thành: từ 28, và bằng đúng nút ấy trong chế độ gọi ở Bảng hàng**; điện thoại vẫn 44 | 1024 không còn ngăn (AC-8). Cỡ nút của máy tính là 28 theo quyết định 0051 (dòng 53) và `design/behaviors.md` (dòng 86); 44 chỉ dưới 768 |
| `nut-luu-dung-cho`, bốn ca bấm hai lần, giữ phím, chạm hai lần ở 1024 | Đo ở ngăn; hai ca «lưu hỏng» bỏ qua 1440 | Đo ở chế độ gọi. Hai ca «lưu hỏng» mở từ Hôm nay, nơi lần lưu đi qua mạng, và nay chạy **cả 1440** | AC-2, AC-8 |
| `nut-luu-dung-cho`, «ngăn kết quả, 1440» → «chế độ gọi từ Hôm nay, 1440» | Bấm hai lần lên hộp hỏi không trúng «Lưu» ở dưới | Vế giữ nguyên, nút «Lưu» là của chế độ gọi | AC-1 |
| `ngan-goi-hoi-truoc-khi-bo`, «Hôm nay 1440 × Thôi» | «Thôi» đóng ngăn | «Thôi» về xem hồ sơ của **đúng căn ấy**; phần hỏi, giữ chữ, tiêu điểm, axe, không ghi gì giữ nguyên | Bảng chức năng, dòng 9 |
| `ngan-goi-hoi-truoc-khi-bo`, «Hôm nay 1440 × bấm ra ngoài» | Bấm ra ngoài thì đóng, có chữ thì hỏi | «Ra ngoài» là nút của căn kế trong danh sách: chưa gõ thì sang ngay; đã gõ thì hỏi, «Ở lại» giữ chữ và đúng căn, «Bỏ thay đổi» mới sang, ô không mang chữ cũ. **Ca thêm**: bấm chỗ trống thì không hỏi, chữ còn | Bảng chức năng, dòng 10; 0024 |
| `ngan-goi-hoi-truoc-khi-bo`, «Esc hai lần», «lưu Giữ giá đếm một lần ghi» | Tìm trong ngăn | Tìm trong khung; câu trả lời giả của máy chủ nay là một căn đủ trường | AC-1, AC-2 |
| `mot-khoi-mot-kieu` (của hàng NQ-B), «a status picked, a call logged …», ở 360 | Câu trả lời giả của máy chủ chỉ có mã căn và phiên bản | Câu trả lời giả là một căn đủ trường, như máy chủ thật trả; mọi vế giữ nguyên: chữ đang gõ còn, danh sách không vẽ lại từ đầu, bộ lọc giữ nguyên | AC-2: cuộc gọi lưu ở ngăn đáy nay tới danh sách ngay, nên danh sách đọc cả câu trả lời. Ở 1440 bài không dùng câu trả lời giả này |
| `nut-do-du-tuong-phan`, nút «Bỏ thay đổi», sáng và tối | Mở hộp hỏi từ ngăn | Mở hộp hỏi từ khung; mọi số đo tương phản giữ nguyên | AC-1 |
| `ghi-cuoc-goi`, `vao-goi-theo-kho` | Vùng dưới 800 mở ngăn: 1024 có cột phụ mở (655), và 768 (431) | Hai cỡ ấy mở trong khung, không có ngăn thứ hai; **thêm** 767 mở ngăn đáy | AC-8 |
| `nhan-chu-nha`, hai ca màn thấp (của ZL-5) | Ngăn đổi từ đáy sang phải khi rộng từ 768 | Mở ở điện thoại thì giữ ngăn đáy tới khi đóng; phần «với tới được» giữ nguyên | AC-5 |
| `ho-so-can`, «opens full screen with status and price on top, closes back to the unit code», 360 và 414 (1 ca) | Hồ sơ là con đầu của thân khung | Hồ sơ là thứ đầu tiên **được vẽ** trong thân khung. Bài chỉ đi qua lớp không có hộp (`display: contents`) và chỉ chứa đúng một con; lớp có hộp riêng, hay có gì vẽ trước hồ sơ, thì vẫn đỏ. Mọi vế khác giữ nguyên | Khung nay dựng thân một lần rồi dời giữa điện thoại và máy tính để giữ chữ đang gõ (AC-5), nên có thêm hai lớp không vẽ gì. Màn hình không đổi |
| `cham-hai-lan-khong-doi-gia` (của PR 462), «call · from Today», phím lưu ở ô giá | Enter trong ô giá của ngăn | Ctrl + Enter trong ô giá của khung; Enter một mình trong ô không làm gì | 1024 và 1440 không còn ngăn (AC-1); phím của chế độ gọi có sẵn ở Bảng hàng. Câu chủ kho đã ký; chủ kho đồng ý đổi lúc 09:48 ngày 28/12/2026 |
| Cùng nhóm ca, tiêu điểm khi câu hỏi giá mở | Ở «Thôi», không ở nút xác nhận; Tab một lần thì tới nút xác nhận | Ở lại chỗ vừa bấm, không ở nút xác nhận; từ nút lưu, Shift + Tab hai lần thì tới. **Thêm** ở bài của hàng này: gõ lại phím ấy lần hai, lần ba, cách 0,7 · 1 · 3 giây, vẫn không ghi giá nào | Như trên. Hồ sơ PR 462 đã đo chế độ gọi và để ngoài phạm vi (OOS-1: «không ghi giá lần nào, nên không sửa»). Câu chủ kho đã ký; chủ kho đồng ý đổi lúc 09:48 ngày 28/12/2026 |
| Cùng nhóm ca, cỡ hai nút của câu hỏi | Cao từ 44 | Cao từ 28 | Quyết định 0051 (dòng 53), `design/behaviors.md` (dòng 86); 44 chỉ dưới 768. Chủ kho đồng ý lúc 12:12:25 ngày 28/12 |
| Cùng nhóm ca, chỗ đứng của «Thôi» khi câu hỏi giá mở | Hợp đồng đã ký (AC-4): «hai nút của nó đứng ở mép trái». Bài chưa bao giờ đo mép trái, chỉ đo không nút nào nằm trên bề ngang nút «Lưu» vừa bấm | Nút xác nhận ở mép trái, dưới câu hỏi; «Thôi» ở chân khung, ngay trước nút lưu. Vế của bài giữ nguyên, cho cả hai nút | Chế độ gọi có sẵn «Thôi» ở chân khung, câu hỏi không thêm một nút trùng việc. Chủ kho đồng ý lúc 12:12:25 ngày 28/12 |

Ở `cham-hai-lan-khong-doi-gia`, mọi khổ, giữ nguyên: bấm, gõ Enter, giữ Enter, phím cách hai lần không ghi giá nào; câu hỏi còn mở; giá đã gõ còn
nguyên; hai nút không nằm trên bề ngang nút «Lưu» vừa bấm; xác nhận thì ghi đúng một lần; lưu hỏng không để nút nào dưới ngón tay. Ở khung bài
còn chặt hơn: câu hỏi phải còn mở ở mọi mốc, kể cả 700 ms.

## Bài trình duyệt, đăng nhập thật (`tests/e2e-db/`)

| Bài và ca | Câu cũ | Câu mới | Vì sao |
| --- | --- | --- | --- |
| `hom-nay.spec.ts`, các ca ở 1440 (`ket-qua-25-o`, `ha-gia-hieu-la`, `giu-gia-tro-lai-sau-10-ngay`, `hang-tuoi-nam-loi-ghi`) | Chọn và lưu ở ngăn; lưu xong ngăn đóng; lưu hỏng ngăn còn mở, không việc nào ghi | Chọn và lưu trong khung hồ sơ, tiêu điểm ở nhóm kết quả; mọi vế giữ nguyên. **Thêm**: mỗi lần lưu đúng một dòng `owner_calls`, đúng kết quả, đúng người gọi; lưu hỏng hay chưa xác nhận giá thì không dòng nào | AC-1, AC-2 |
| `hom-nay.spec.ts`, `ghi-cuoc-goi-1440-khong-dau` | Phím K đóng ngăn, không ghi gì; thứ tự và dấu không đổi | Phím K **chọn**, chưa ghi; lưu thì đúng một cuộc «Không nghe máy», căn không đổi cột nào; thứ tự, dấu và sổ mở số như cũ | AC-2, AC-3 |
| `hom-nay.spec.ts`, các ca điện thoại gọi rồi «Không nghe máy» (`callThenNoAnswer`) | Phím K là đóng | Phím K rồi «Lưu» mới đóng; phần dấu và thứ tự giữ nguyên | AC-2, AC-7 |
| `khung-luoi-3.spec.ts`, «kết quả cuộc gọi»: «Lưu» và «Đúng, lưu giá này» ở 1440 | Nút của ngăn giữ chữ và cỡ khi đang lưu | Nút «Lưu cuộc gọi» của khung. Ở câu hỏi giá, câu hỏi biến mất ngay khi trả lời, nên nút được đo lúc chờ là «Lưu cuộc gọi» đứng cạnh; ở 360 vẫn đo chính nút ấy | AC-1; khung thay ngăn |
| `nhac-coc-tam-ngung.spec.ts`, hàm `callFromFrame` | Tìm nút tên đúng «Lưu» | Nút lưu của khung ở 1440, của ngăn đáy ở 360 | AC-1 |
| `don-mot-kieu.spec.ts`, «the answers of a call stay where they are» | Ở Hôm nay bỏ qua «Không nghe máy», vì bấm là đóng | Bấm và nhìn **mọi** câu trả lời, kể cả «Không nghe máy» | Chọn không còn là lưu (AC-2); chặt hơn |
| `nhan-chu-nha-san.ts`, hàm `call` (của ZL-5) | «Không nghe máy» là một lần bấm, không «Lưu»; ngăn đóng | Chọn rồi lưu như mọi kết quả khác; khung đóng | AC-2, AC-3 |
| `nhan-chu-nha-san.ts`, hàm `said` (của ZL-5), ca «E6 · trả lời hiện trong một phút» | Ba câu chữ nằm trong vùng duy nhất của ngăn | Ba câu ấy nằm trong vùng tên «Cuộc trò chuyện với …». Thân của khung chung cũng là một vùng, nên phải gọi tên; vế nào cũng giữ | AC-6 |
| `hoi-dau-chu-bao-sai.spec.ts`, hàm `footStuck`, ca «E1 · the foot bar sticks under the body at every width» | Con cuối của thân không nằm dưới chân hồ sơ | Thứ cuối cùng **được vẽ** trong thân không nằm dưới chân hồ sơ; thân không vẽ gì thì đỏ. **Thêm một ca phá** ở 1440 và 360: kéo chân đè lên thân thì phải đỏ «footer covers the body» | Cùng lý do với `ho-so-can`: con cuối của thân nay là lớp không có hộp, số đo của nó luôn bằng 0, nên câu cũ xanh dù chân che nội dung |

## Rào `tests/behavior-guard.test.ts`

Thêm luật, không bớt: danh sách nguồn bị cấm từ 13 lên 14, thêm nhóm ca đọc mọi tệp của ứng dụng để tìm ngăn mở từ mép phải ngoài khung hồ
sơ. Trước hàng này nhóm ca ấy đỏ ở 6 chỗ; nay 0 chỗ, không thêm ngoại lệ nào.

## Bài của chính hàng này

| Bài và ca | Câu cũ | Câu mới | Vì sao |
| --- | --- | --- | --- |
| `today-record.test.tsx`, «where the page read %s, its call is recorded in the sheet» → `record-unread.test.tsx`, «where it did not read %s, a call is recorded in the same frame» | Máy tính, trang chưa đọc được hồ sơ: mở ngăn đáy; cuộc gọi vào lịch sử; tiêu điểm về nút của dòng | Máy tính, trang chưa đọc được hồ sơ: **không có ngăn nào**, khung hồ sơ mở ở chế độ gọi với giá và mã căn, một câu và nút «Thử lại»; cuộc gọi vào lịch sử đúng phiên bản; tiêu điểm về nút của dòng | Giám sát chốt ngày 28/12/2026: máy tính không mở ngăn đáy, kể cả làm đường dự phòng (0024, điều 1) |

## `tests/mot-khoi-mot-kieu/page.test.tsx` (hàng NQ-B)

Giám sát cho đổi ngày 28/12/2026, kèm điều kiện: 22 câu đòi ấy phải chạy cả ở vùng hẹp trong khung hồ sơ, bằng đúng câu cũ khi khối còn ở đó.

| Ca | Câu cũ | Câu mới | Vì sao |
| --- | --- | --- | --- |
| 22 ca «trên trang hẹp» | Cửa sổ 1440, vùng danh sách rộng 600: «Ghi cuộc gọi» mở ngăn riêng, rồi kiểm ngăn ấy | Điện thoại rộng 375: «Ghi cuộc gọi» mở ngăn đáy, rồi kiểm ngăn ấy. **Không vế nào đổi**; tên ca đổi chữ «trang hẹp» thành «điện thoại» | Từ 768 không còn ngăn riêng nào (AC-8, AC-10); ngăn đáy nay chỉ có trên điện thoại |

Đối chiếu 22 câu đòi ở vùng hẹp 600 trong khung hồ sơ, bài `tests/hom-nay-dung-khung-chung/narrow-call.test.tsx`:

| # | Câu đòi của ca cũ | Trong khung hồ sơ |
| --- | --- | --- |
| 1 | Đang ghi chủ nhà mà ghi cuộc gọi: ngăn mở đè lên, không hỏi, chữ còn nguyên | **Không áp nguyên văn được.** Khung chỉ chứa một thứ một lúc (0024), nên cuộc gọi thay chỗ hồ sơ và phải hỏi trước. Câu mới: hỏi đúng một lần; «Ở lại» thì chữ còn nguyên; «Bỏ thay đổi» thì vào chế độ gọi; không có ngăn thứ hai |
| 2, 3 | Đang lưu thì ô khoá suốt lúc chờ; hỏng (máy chủ lỗi, đứt mạng) thì mở lại đúng chữ; lưu xong thì lần sau mở được | Nguyên văn |
| 4, 5 | Hai cuộc đang trên đường: cuộc thứ ba so với giá gửi sau cùng | Nguyên văn; câu báo trùng giá là câu của khung («không có gì để đổi») |
| 6 | Gửi lại khi cuộc trước đang lưu: xếp hàng rồi lưu được | Nguyên văn |
| 7, 8 | «Giữ giá» và «Chốt»: đang lưu thì không nút nào, phím nào đổi được thứ đã gửi; lưu lại gửi đúng thứ cũ | Nguyên văn; phím gõ cả ở trang lẫn trong khối gọi |
| 9 | Trang chưa đọc lại sau khi lưu: cuộc sau đi trên phiên bản và giá mới | Nguyên văn |
| 10, 11 | Sau một lần hạ giá: giá xa giá vừa gửi thì hỏi, gần thì không | Nguyên văn |
| 12 đến 20 | Cuộc đầu hỏng (đứt mạng, 403, 500): gõ lại đúng giá ấy thì vẫn gửi; giá lệch được so với giá đang giữ, không so với giá chưa lưu | Nguyên văn |
| 21 | Sau một cuộc lưu được và một cuộc hỏng: đi trên phiên bản và giá của cuộc lưu được | Nguyên văn |
| 22 | Sau «Giữ giá», sau một lần hạ giá hỏng: giá hỏng không phải giá của căn | Nguyên văn |

## `tests/cham-hai-lan-khong-doi-gia.test.tsx` (của PR 462, ghép cùng ZL-5)

| Ca | Câu cũ | Câu mới | Vì sao |
| --- | --- | --- | --- |
| «the call panel saves %i at once», hai giá gần | Lần ghi là thay đổi giá: `field: "listPrice"`, giá mới | Lần ghi là cuộc gọi: `field: "call"`, `outcome: "PriceLowered"`, giá mới. Vế «đúng một lần ghi» giữ nguyên | AC-2. Giám sát gật ngày 28/12/2026, một dòng |

## `tests/hom-nay-kho.ts` (hàm dùng chung `setWidth`)

| Hàm | Câu cũ | Câu mới | Vì sao |
| --- | --- | --- | --- |
| `setWidth` | Chỉ dựng câu trả lời về bề rộng cửa sổ | Thêm vật thay `ResizeObserver` khi môi trường kiểm không có | Hôm nay ở cửa sổ rộng nay mở khung hồ sơ, khung theo dõi bề rộng danh sách. Vật thay báo kích thước như trình duyệt: khi bắt đầu theo dõi, khi cửa sổ đổi, khi trang đổi (`tests/support/size-observer.ts`, có bài riêng `size-observer.test.tsx`). Giám sát cho đổi ngày 28/12/2026 |

## Phép đo của hồ sơ đã ký, không sửa

Hồ sơ đã ký giữ nguyên từng chữ. Vài mẫu phá của chúng tìm một câu mã nay đã đổi, nên nếu có ai chấm lại các hồ sơ ấy thì phải viết lại mẫu
phá: `canh-mot-khoi-mot-kieu/rang/faults.py` dòng 155 (câu trong `today-screen.tsx`). `the-loai-hinh-bang-hang/rang/cau-doi.json` ghi số dòng của
`ghi-cuoc-goi.spec.ts`; phép so của hồ sơ ấy (`rang/ky-vong-cu.mjs`) chỉ đứng được trên nhánh của chính nó, ở nhánh này nó đã đỏ hơn bốn nghìn
dòng về tệp của các hàng khác, nên bản sửa ở đây không làm gì thêm cho nó.

`cham-hai-lan-khong-doi-gia/rang/`: phép E1 có năm cách phá tệp `call-result.tsx` khai cả 360 và 1440. Ở 1440 nay là khung chung, tệp ấy không
còn vẽ gì, nên các ca được nhắm ở đó xanh và phép thoát mã 1. Phép E4 so các bài đã ký với mốc trong `base.txt`, và hàng này đổi ba bài trong đó:
`hom-nay-ngan.test.tsx`, `ngan-goi-hoi-truoc-khi-bo` (cả bài đơn vị lẫn bài trình duyệt), `nut-luu-dung-cho.spec.ts`. Giám sát ghim lại hồ sơ ấy
trong một PR chung sau 31/12/2026.
