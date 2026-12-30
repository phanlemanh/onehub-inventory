# E10 chấm lại trên bản ghép với NQ-B (26/12)

Lượt ghim máy không chạy E10 (`ui-check`), mà NQ-B có đổi màn này, nên ảnh được chụp mới và chấm lại.

- **Mã:** `7fc786d8084918edda968b37700f745c18516d3c`, đúng commit vừa ghim (`repin-20261226T134047Z-10613`).
- **Ảnh:** Mini M6-01, 21:40; `rang/chay.sh anh` thoát 0, hai ca qua (360 và 1440). Tám tệp `phi-*` và `truong-*` trong thư mục này. Tám tệp `E10-step*.png` là ảnh của vòng hai, để nguyên.
- **Người chấm:** một tác tử `feature-loop:cham-doc` mới, chỉ có quyền đọc, chỉ được giao tám ảnh và đề bài; không được cho biết phán quyết cũ hay NQ-B đổi gì.
- **Phán quyết:** ĐẠT.

## Dãy A đối chiếu sau khi có phán quyết

- Chữ người chấm chép khớp mã: câu báo và hai nút ở `src/modules/company-config/ui/copy.ts` và `fee-copy.ts`.
- Người chấm yêu cầu so số «1,5»: kịch bản gõ đúng «1,5» (`tests/e2e-db/phi-truong-khong-de.spec.ts`, ca `pictures for E10`), mức mặc định là 1%, nên ảnh cho thấy phần đang gõ còn nguyên.
- Khung «Các mức đã áp» trong ảnh còn ghi chưa đổi mức lần nào: màn chỉ lấy bản mới khi người dùng bấm một trong hai nút (`fee-part.tsx`, `onKeepMine` và `onUseTheirs`). Đọc mã, không có phép đo riêng.

## Nguyên văn lời người chấm

> Tôi đã mở đủ tám ảnh và không đọc tệp nào khác.
>
> **1. phi-360-sang.png**
> - Câu báo: «[Tên] P vừa sửa Thuế phí lúc 21:40. Nếu giữ bản của bạn, lần lưu tới sẽ thay phần [Tên] P vừa sửa.»
> - Hai nút: «Giữ bản của tôi» (nền trắng, có viền) và «Dùng bản mới» (nền xanh đậm, chữ trắng).
> - Phần đang gõ: ô Phí môi giới «1,5», đơn vị «%». Dòng tính bên dưới: «Giá chào 3 tỷ bao phí → về tay 2,88 tỷ».
> - Chữ bị cắt, đè, tràn hay khó đọc: không. Câu báo xuống ba dòng, nằm trọn trong khung.
> - Đạt: có tên, có giờ, nói rõ hậu quả của việc giữ bản mình, hai nút khác nhau cả chữ lẫn màu.
>
> **2. phi-360-toi.png**
> - Câu báo: «[Tên] P vừa sửa Thuế phí lúc 21:40. Nếu giữ bản của bạn, lần lưu tới sẽ thay phần [Tên] P vừa sửa.»
> - Hai nút: «Giữ bản của tôi» (nền tối, có viền, chữ trắng) và «Dùng bản mới» (nền xanh nhạt, chữ tối).
> - Phần đang gõ: ô Phí môi giới «1,5», «%».
> - Chữ bị cắt, đè, tràn hay khó đọc: không.
> - Đạt: đủ các ý như ảnh 1, đọc rõ trên nền tối.
>
> **3. phi-1440-sang.png**
> - Câu báo (một dòng): «[Tên] P vừa sửa Thuế phí lúc 21:40. Nếu giữ bản của bạn, lần lưu tới sẽ thay phần [Tên] P vừa sửa.»
> - Hai nút: «Giữ bản của tôi» (nền trắng, có viền) và «Dùng bản mới» (nền xanh đậm).
> - Phần đang gõ: ô Phí môi giới «1,5», «%».
> - Chữ bị cắt, đè, tràn hay khó đọc: không. Câu báo dài gần hết bề ngang khung nhưng còn lề.
> - Đạt: đủ các ý như ảnh 1.
>
> **4. phi-1440-toi.png**
> - Câu báo (một dòng): «[Tên] P vừa sửa Thuế phí lúc 21:40. Nếu giữ bản của bạn, lần lưu tới sẽ thay phần [Tên] P vừa sửa.»
> - Hai nút: «Giữ bản của tôi» (nền tối, có viền) và «Dùng bản mới» (nền xanh nhạt, chữ tối).
> - Phần đang gõ: ô Phí môi giới «1,5», «%».
> - Chữ bị cắt, đè, tràn hay khó đọc: không.
> - Đạt: đủ các ý, đọc rõ trên nền tối.
>
> **5. truong-360-sang.png** (hộp «Sửa Hướng view»)
> - Câu báo: «Người khác vừa sửa các lựa chọn của Hướng view. Nếu giữ bản của bạn, lần lưu tới sẽ thay phần họ vừa sửa.»
> - Hai nút: «Giữ bản của tôi» (nền trắng, có viền) và «Dùng bản mới» (nền xanh đậm).
> - Phần đang gõ: Tên trường «Hướng view»; Lựa chọn, mỗi dòng một lựa chọn: «Hồ», «Phố», «Vườn».
> - Chữ bị cắt, đè, tràn hay khó đọc: không. Ô lựa chọn hiện đủ ba dòng.
> - Đạt: nói người khác vừa sửa và sửa phần nào, nói rõ hậu quả, phần đang gõ còn đó. Câu báo không nêu tên và giờ, nhưng đề chỉ đòi hai thứ này ở Thuế phí.
>
> **6. truong-360-toi.png**
> - Câu báo: «Người khác vừa sửa các lựa chọn của Hướng view. Nếu giữ bản của bạn, lần lưu tới sẽ thay phần họ vừa sửa.»
> - Hai nút: «Giữ bản của tôi» (nền tối, có viền) và «Dùng bản mới» (nền xanh nhạt, chữ tối).
> - Phần đang gõ: «Hướng view»; «Hồ», «Phố», «Vườn».
> - Chữ bị cắt, đè, tràn hay khó đọc: không. Chữ «Chọn một» ở ô Kiểu mờ vì ô bị khoá, vẫn đọc được.
> - Đạt: như ảnh 5, đọc rõ trên nền tối.
>
> **7. truong-1440-sang.png**
> - Câu báo: «Người khác vừa sửa các lựa chọn của Hướng view. Nếu giữ bản của bạn, lần lưu tới sẽ thay phần họ vừa sửa.»
> - Hai nút: «Giữ bản của tôi» (nền trắng, có viền) và «Dùng bản mới» (nền xanh đậm).
> - Phần đang gõ: «Hướng view»; «Hồ», «Phố», «Vườn».
> - Chữ bị cắt, đè, tràn hay khó đọc: không trong hộp. Trang phía sau bị làm mờ vì hộp đang mở.
> - Đạt: như ảnh 5. Bảng mờ phía sau có vẻ ghi «Hồ, Phố», nên «Vườn» nhiều khả năng là phần vừa gõ, chưa lưu.
>
> **8. truong-1440-toi.png**
> - Câu báo: «Người khác vừa sửa các lựa chọn của Hướng view. Nếu giữ bản của bạn, lần lưu tới sẽ thay phần họ vừa sửa.»
> - Hai nút: «Giữ bản của tôi» (nền tối, có viền) và «Dùng bản mới» (nền xanh nhạt, chữ tối).
> - Phần đang gõ: «Hướng view»; «Hồ», «Phố», «Vườn».
> - Chữ bị cắt, đè, tràn hay khó đọc: không trong hộp.
> - Đạt: như ảnh 7, đọc rõ trên nền tối.
>
> **Giới hạn của phép nhìn, cần đối chiếu:** ở bốn ảnh `phi-*`, ảnh chỉ cho thấy ô còn giữ «1,5», không tự chứng minh đó là số người xem đã gõ. Cạnh ô có chữ «Mặc định», và đề không cho biết số đã gõ. Hãy so «1,5» với số kịch bản chụp đã gõ; nếu khác thì bốn ảnh này không đạt ý «phần đang gõ còn thấy».
>
> **Thấy lạ, không tính vào phán quyết:**
> - Ở `phi-1440-*`, câu báo nói người kia vừa sửa Thuế phí, nhưng khung «Các mức đã áp» vẫn ghi «Sàn chưa đổi mức lần nào». Có thể trang chưa tải lại phần này; tôi không xác định được từ ảnh.
> - Cả hai cảnh đều không cho biết người kia đã đổi thành giá trị gì trước khi người xem phải chọn.
> - Nút «Lưu» và «Lưu trường» vẫn hiện cùng màu nhấn với «Dùng bản mới» khi chưa chọn bản nào. Ảnh tĩnh không cho biết bấm vào thì ra sao.
>
> ĐẠT
