# Chứng minh màn — gui-can-qua-zalo-cua-san

Hàng ZL-8 thêm một lối gửi bằng chữ vào ngăn «Gửi cho khách» của Bảng hàng (`inventory`) và cho Đã gửi (`sent`) đọc các lần gửi thật. Ảnh lối khuyên ở `anh/`,
nguồn bản mẫu ở `ban-mau/ngan.html`. Các bảng từ «Ma trận trạng thái» trở xuống điền ở vòng dựng; ảnh cạnh
màn mẫu chụp bằng `rang/anh-man.pw.ts`.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/da-gui-va-trang-khach.md | link sống gửi qua Zalo, mọi chữ và ảnh khách thấy dựng từ một luật ẩn ở lõi | luật ẩn ở lõi; khách không thấy mã căn, chỉ toà và tầng cao hay thấp | link sống, trang khách | Quyết định 0078 bỏ link; khách nhận thẳng tin |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng này chỉ thêm một lối gửi vào thân ngăn, không đổi khuôn lưới |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | sheet-9 | evidence/ung-vien/sheet-9.png | |
| màn | sheet-8 | evidence/ung-vien/sheet-8.png | |
| màn | dialog-2 | evidence/ung-vien/dialog-2.png | |

Ba khối gần nhất cho «chọn một người rồi gửi». Khuyên không lấy khối nào: ngăn, thẻ căn và ô chọn người đều đã có trong kho, và chủ kho đã chọn cùng ngăn.

### Ma trận trạng thái

Trạng thái của lối gửi mới. Lưới Bảng hàng phía sau ngăn không đổi.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/gui-can-zalo-chon-khach.test.tsx (danh sách khách hỏi khi ngừng gõ, câu trả lời cũ tới muộn thì bỏ); tests/e2e/gui-can-zalo-bon-kho.spec.ts («Đang gửi…» đứng ở chỗ nút, bốn khổ) |
| Trống | đạt | tests/gui-can-zalo-chon-khach.test.tsx (chưa phụ trách khách nào: nói ngay, kèm «Lưu khách mới») |
| Không có dòng nào khớp | đạt | tests/gui-can-zalo-chon-khach.test.tsx (gõ không ra ai: một câu nói ở đây chỉ có khách mình phụ trách) |
| Lỗi | đạt | tests/gui-can-zalo-chon-khach.test.tsx (danh sách khách không đọc được thì hỏi lại được); tests/gui-can-zalo-loi-gui.test.tsx (tin chưa đi: lý do và lối mở cuộc trò chuyện) |
| Một phần hỏng | đạt | tests/gui-can-zalo-loi-gui.test.tsx (một căn không còn đang chào: bỏ khỏi tin kèm lý do, các căn kia giữ thứ tự) |
| Chữ dài | đạt | tests/gui-can-zalo-loi-gui.test.tsx (quá 2.000 ký tự hay quá 10 căn: câu nói phải làm gì, không có nút); tests/e2e/gui-can-zalo-bon-kho.spec.ts (mọi trạng thái ở bốn khổ) |
| Không đủ quyền | đạt | tests/e2e-db/gui-can-zalo-quyen.spec.ts (vai không gửi được thì không có lối gửi, cửa máy chủ cũng từ chối); tests/gui-can-zalo-loi-gui.test.tsx (khách đã sang người khác: nói ra, không gì đi) |
| Xung đột khi lưu | đạt | tests/gui-can-zalo-ngan.test.tsx (căn đổi trước lúc bấm: chữ mới hiện ở cả hai lối, lần bấm sau mới gửi); tests/e2e-db/gui-can-zalo-can-doi.spec.ts (trên máy chủ thật) |
| Phiên hết hạn | đạt | tests/gui-can-zalo-gui.test.ts (hết phiên trước lúc bấm: không gì đi; hết phiên sau lúc bấm: chưa rõ và nói vì sao) |
| Mất mạng khi lưu | đạt | tests/gui-can-zalo-loi-gui.test.tsx (mất câu trả lời: nói chưa rõ, mở lại ngăn vẫn thế, bấm lại vẫn là một tin); tests/e2e-db/gui-can-zalo-mot-lan.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link, và lối gửi này không tạo link nào |

Mỗi trạng thái riêng của hàng này trong bảng của `design.md` có một cảnh trong `tests/e2e/gui-can-zalo-ngan.ts` hay `tests/e2e/gui-can-zalo-trang-thai.ts`; `tests/gui-can-zalo-bang.test.ts` giữ hai bên khớp nhau.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Autocomplete | trong-kho | | | | ô «Gửi cho ai» |
| Item | trong-kho | | | | thẻ một khách |
| Avatar | trong-kho | | | | |
| Input | trong-kho | | | | |
| Button | trong-kho | | | | |

Không có khối mới trong `src/components`: `BuyerPicker`, `Relation` và `SendButton` nằm trong `src/modules/messaging/ui/send/`, ghép từ các khối trên.

## Màn sent

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/da-gui-va-trang-khach.md | Đã gửi bằng thẻ `wishlist-4`, có lượt mở và «Tắt link» | một dòng cho mỗi lần gửi: khách, kết quả, giờ, số căn | thẻ, lượt mở, tắt link | Đã gửi đã dựng trên cùng Lưới với Bảng hàng; không còn link để mở hay tắt |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | Đã thuộc họ Lưới từ hàng `da-gui-tren-luoi`; hàng này đổi cột và nguồn dữ liệu |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/sent-360.png | evidence/inventory-360.png | sàn thử của `rang/anh-man.pw.ts` (ba khách, ba lần gửi, một lần Zalo từ chối), vai Đầu khách, nền sáng |
| 414 | evidence/sent-414.png | evidence/inventory-414.png | sàn thử của `rang/anh-man.pw.ts` (ba khách, ba lần gửi, một lần Zalo từ chối), vai Đầu khách, nền sáng |
| 1024 | evidence/sent-1024.png | evidence/inventory-1024.png | sàn thử của `rang/anh-man.pw.ts` (ba khách, ba lần gửi, một lần Zalo từ chối), vai Đầu khách, nền sáng |
| 1440 | evidence/sent-1440.png | evidence/inventory-1440.png | sàn thử của `rang/anh-man.pw.ts` (ba khách, ba lần gửi, một lần Zalo từ chối), vai Đầu khách, nền sáng |

Ảnh Bảng hàng chụp lại ngày 30/12: màn mẫu nay có thêm lọc «Loại hình» (dãy thẻ từ 1024, nút ở điện thoại), vào `main` 26/12 bằng `605a6cd99`. Hàng này không đổi Bảng hàng ở chỗ ấy.

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, đầu màn, khung vùng có tên, thanh công cụ, lưới và chân bảng ở cùng chỗ như Bảng hàng; đầu màn có thêm nút «Gửi căn» |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/messaging/ui/sent/sent-rows.ts`: cột đầu là Khách rồi Kết quả, Khách trả lời, Gửi lúc, Số căn, Người gửi; một dòng là một tin, không có toà hay dự án để nhóm, nên không có góc nhìn |
| Thanh công cụ, lọc, tìm, sắp xếp | khác — có lý do | `src/components/candidate/data-region.tsx`: cùng thanh công cụ, ô lọc và mũi tên sắp xếp ở đầu cột; Đã gửi không có «Loại hình», «Trạng thái», «Góc nhìn» và «Thêm góc nhìn» của riêng Bảng hàng |
| Bảng | khác — có lý do | `src/components/candidate/column-kind.ts`: cùng cột số dòng, đường kẻ, số canh phải; ở 1440 dòng của Đã gửi cao 48 px và chữ to hơn (Bảng hàng 34 px), vì sáu cột vừa chỗ nên lưới chọn cỡ dòng thường. Ở 1024 hai màn cùng cỡ dòng; ở điện thoại xem dòng Điện thoại |
| Mở chi tiết cạnh bảng | giống | ảnh 1440: chữ ở cột đầu là nút mở hồ sơ, cùng chỗ và cùng kiểu như mã căn |
| Trạng thái tải, trống, lỗi | khác — có lý do | `src/modules/messaging/ui/sent/sent-units.tsx`: cùng các trạng thái của lưới; lúc trống nói lần chép không ghi ở đây và dẫn về Bảng hàng, vì gửi bắt đầu ở đó |
| Ghi và báo đã lưu | khác — có lý do | `_acceptance/gui-can-qua-zalo-cua-san/contract.md`: màn chỉ đọc, tin đã gửi không sửa được |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím của `design/behaviors.md` |
| Điện thoại | khác — có lý do | `design/patterns/luoi.md`: chỉ Bảng hàng khai thẻ trên điện thoại; Đã gửi giữ bảng cuộn ngang trong vùng, trang không cuộn ngang |
| Tốc độ mở màn | giống | ảnh 1024: danh sách dựng ở máy chủ trong một lần đọc như Bảng hàng; nguyên văn một tin chỉ đọc khi mở dòng ấy |
| Chữ và nhãn | giống | ảnh 1440: tên màn và tên vùng lấy từ `ontology/labels.yaml`; câu riêng nằm ở `src/modules/messaging/ui/sent/sent-copy.ts` |
| Quyền theo vai | khác — có lý do | `_acceptance/gui-can-qua-zalo-cua-san/contract.md`: Đã gửi mở cho người gửi căn cho khách, không mở cho Đầu chủ và Quản trị sàn |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | |
| RecordField | trong-kho | | | | |
| PageHeader | trong-kho | | | | |
| PaneState | trong-kho | | | | |
| Button | trong-kho | | | | |
