# Chứng minh màn — chep-1-o-gui-khach

Hàng này thêm một câu báo vào hai màn đã có, không đổi dáng, không đổi quyền.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/da-gui-va-trang-khach.md | link sống gửi qua Zalo, mọi chữ và ảnh khách thấy dựng từ một luật ẩn ở lõi | luật ẩn ở lõi; khách không thấy mã căn, chỉ toà và tầng cao hay thấp | link sống, trang khách | Quyết định 0078 bỏ link; khách nhận thẳng tin |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng này chỉ thêm một câu dưới đoạn chữ trong ngăn gửi |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | sheet-9 | evidence/ung-vien/sheet-9.png | |
| màn | sheet-8 | evidence/ung-vien/sheet-8.png | |
| màn | dialog-2 | evidence/ung-vien/dialog-2.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng ZL-8, ảnh chép từ `_acceptance/gui-can-qua-zalo-cua-san/evidence/ung-vien/`.

### Ma trận trạng thái

Hàng này thêm một câu dưới đoạn chữ. Trạng thái nào không đổi thì căn cứ là bài của hàng trước, ghi rõ «không đổi».

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/gui-can-zalo-chon-khach.test.tsx (danh sách khách hỏi khi ngừng gõ, câu trả lời cũ tới muộn thì bỏ); tests/e2e/gui-can-zalo-bon-kho.spec.ts («Đang gửi…» đứng ở chỗ nút, bốn khổ); không đổi |
| Trống | đạt | tests/gui-can-zalo-chon-khach.test.tsx (chưa phụ trách khách nào: nói ngay, kèm «Lưu khách mới»); không đổi |
| Không có dòng nào khớp | đạt | tests/gui-can-zalo-chon-khach.test.tsx (gõ không ra ai: một câu nói ở đây chỉ có khách mình phụ trách); không đổi |
| Lỗi | đạt | tests/gui-can-zalo-chon-khach.test.tsx (danh sách khách không đọc được thì hỏi lại được); tests/gui-can-zalo-loi-gui.test.tsx (tin chưa đi: lý do và lối mở cuộc trò chuyện); không đổi |
| Một phần hỏng | đạt | tests/gui-can-zalo-loi-gui.test.tsx (một căn không còn đang chào: bỏ khỏi tin kèm lý do, các căn kia giữ thứ tự); không đổi |
| Chữ dài | đạt | tests/e2e-db/chep-1.spec.ts (câu báo ở bốn khổ, sáng và tối: đọc đủ, không tràn, đứng giữa đoạn chữ và nút) |
| Không đủ quyền | đạt | tests/e2e-db/gui-can-zalo-quyen.spec.ts (vai không gửi được thì không có lối gửi, cửa máy chủ cũng từ chối); tests/gui-can-zalo-loi-gui.test.tsx (khách đã sang người khác: nói ra, không gì đi); không đổi |
| Xung đột khi lưu | đạt | tests/chep-1-bao-nguoi-gui.test.tsx (căn đổi trước lúc bấm: chữ mới hiện cùng câu báo của nó); tests/db/chep-1-gui.db.test.ts (chữ cũ thì không gửi) |
| Phiên hết hạn | đạt | tests/gui-can-zalo-gui.test.ts (hết phiên trước lúc bấm: không gì đi; hết phiên sau lúc bấm: chưa rõ và nói vì sao); không đổi |
| Mất mạng khi lưu | đạt | tests/gui-can-zalo-loi-gui.test.tsx (mất câu trả lời: nói chưa rõ, mở lại ngăn vẫn thế, bấm lại vẫn là một tin); tests/e2e-db/gui-can-zalo-mot-lan.spec.ts; không đổi |
| Link hết hạn | không áp | chỉ trang khách có link, và lối gửi này không tạo link nào |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Item | trong-kho | | | | |
| Tabs | trong-kho | | | | |
| Button | trong-kho | | | | |

Không có khối mới trong `src/components`: câu báo là `HeldBackNote` trong `src/modules/sharing/ui/`, chỉ có chữ, dùng chung cho ba chỗ.

## Màn inbox

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không có hộp thư Zalo | không có | không có gì để giữ | không có gì để bỏ | Hộp thư Zalo là việc mới của kho này (đợt zalo-1) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| inbox | màn mẫu mới | Chính màn mẫu của họ, chủ kho nhận ở ZL-2 ngày 24/12; hàng này chỉ thêm một câu dưới chữ của thẻ căn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | app-shell-20 | evidence/ung-vien/app-shell-20.png | x |
| màn | app-shell-4 | evidence/ung-vien/app-shell-4.png | |
| màn | ai-chat-1 | evidence/ung-vien/ai-chat-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng ZL-2, ảnh chép từ `_acceptance/hop-thu-doc-va-tra-loi/evidence/reui/`.

### Ma trận trạng thái

Hàng này thêm một câu dưới đoạn chữ. Trạng thái nào không đổi thì căn cứ là bài của hàng trước, ghi rõ «không đổi».

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | src/modules/messaging/ui/inbox/photo-group.test.tsx (ảnh chỉ hỏi khi cuộn tới; đang thêm thì nói «Đang thêm 1/3…» và không bấm được gì khác); tests/e2e/the-can-anh.spec.ts (photo-loading: ô chờ đúng khổ); màn chờ của cả Hộp thư là của ZL-2, không đổi; không đổi |
| Trống | đạt | src/modules/messaging/ui/inbox/unit-card.test.tsx (không giữ căn nào của chủ nhà này: không có gì để bấm); src/modules/messaging/ui/inbox/photo-group.test.tsx (người không giữ căn chỉ xem ảnh, không nút mờ); không đổi |
| Không có dòng nào khớp | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (tìm không ra ai, của ZL-2, không đổi); hàng này không thêm chỗ tìm hay lọc nào; không đổi |
| Lỗi | đạt | src/modules/messaging/ui/inbox/photo-group.test.tsx (ảnh không tải được: câu lý do ở đúng ảnh và «Thử lại»); src/modules/messaging/ui/inbox/write-box.test.tsx (thẻ không đọc được: nói ra, thẻ trước đó ở lại); không đổi |
| Một phần hỏng | đạt | src/modules/messaging/ui/inbox/use-add-photos.test.tsx (một ảnh không vào được thì các ảnh kia vẫn vào, nói rõ ảnh nào và vì sao); src/modules/messaging/ui/inbox/photo-group.test.tsx («Đã vào 2/3 ảnh.», «Thử lại» chỉ thử ảnh còn thiếu); không đổi |
| Chữ dài | đạt | tests/e2e-db/chep-1-the.spec.ts (câu báo trên thẻ ở bốn khổ, sáng và tối: đọc đủ, không tràn, đứng giữa chữ thẻ và nút «Gửi») |
| Không đủ quyền | đạt | tests/db/the-can-anh-cua.db.test.ts (cửa ảnh và cửa thẻ từ chối theo vai và theo căn đang giữ); src/modules/messaging/ui/inbox/photo-group.test.tsx (căn không còn của mình: một câu; ảnh ở căn người khác giữ: không mã căn, không lối mở); không đổi |
| Xung đột khi lưu | đạt | tests/db/chep-1-gui.db.test.ts (căn đổi giữa lúc soạn: thẻ cũ không đi, thẻ mới kèm tên ô bị bỏ); src/modules/messaging/ui/inbox/write-box.test.tsx (chữ còn nguyên, không tự gửi) |
| Phiên hết hạn | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (chữ đang viết còn để chép, đăng nhập quay về đúng cuộc, của ZL-2); src/modules/messaging/ui/inbox/use-inbox.test.tsx (hết phiên lúc xem hay thêm ảnh: không gì đã đọc ở lại trên màn, chữ còn; thẻ đã chọn là điều đã đọc nên bỏ, chọn lại một lần bấm); không đổi |
| Mất mạng khi lưu | đạt | src/modules/messaging/ui/inbox/write-box.test.tsx (không biết tin đã đi chưa: chữ và thẻ còn, bấm lại là đúng tin ấy); src/modules/messaging/ui/inbox/card-lost.test.tsx (thẻ đã bỏ, đã hết phiên hay đã sang cuộc khác: vẫn nói chưa rõ, gửi lại đúng thẻ vẫn là tin ấy); src/modules/messaging/ui/inbox/photo-group-lost.test.tsx (mất câu trả lời lúc thêm ảnh: tám nơi bấm, không nơi nào nói điều chưa ai biết); không đổi |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| InputGroup | trong-kho | | | | |
| Button | trong-kho | | | | |
