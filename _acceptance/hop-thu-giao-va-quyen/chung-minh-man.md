# Chứng minh màn — hop-thu-giao-va-quyen

Chủ kho duyệt phạm vi ngày 24/12/2026. Hàng này không có màn mới (ở Bảng hàng và Liên hệ chỉ mở khối có sẵn cho Trưởng nhóm): nó thêm ba chỗ, ô người phụ trách và người lạ vào Hộp thư của ZL-2. Màn ấy do ZL-2
khai trong sổ màn; mục «Màn inbox» ở cuối, bảng đầy đủ điền ở bước dựng. Ảnh dưới là mẫu chủ kho đã xem ngày 08/12, vẽ từ khối ReUI `app-shell-4`.

| Mặt | Ảnh | Nay khác mẫu ở đâu |
| --- | --- | --- |
| Trưởng nhóm, ba chỗ, ô chọn người | anh/chung-truong-nhom-1440-sang.png, anh/chung-truong-nhom-1440-toi.png | Ba chỗ sang cột thứ hai, không số đếm |
| Người lạ | anh/chung-so-la-1440-sang.png | Hiện «Người chưa nhận ra», không có số vì Zalo không cho biết |
| Điện thoại | anh/chung-360-sang-toi.png | Ba chỗ nằm trong ngăn ☰, tên chỗ ở đầu danh sách |

## Màn inventory

Trưởng nhóm thấy khối «người Zalo» mà ZL-4 đã dựng cho Đầu chủ ở phần Chủ nhà của hồ sơ căn. Không khối mới, không đổi dáng.

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | luật «Nhà Liên hệ chỉ cho Đầu chủ (người mình giữ) và Trưởng nhóm (cả sàn)» | ai được đọc số thì được tìm và mời: Trưởng nhóm cả sàn, Đầu khách không thấy gì của Zalo | không có khối Zalo nào ở Quỹ hàng để giữ hay bỏ | quyền tìm và mời không rộng hơn quyền đọc số chủ nhà |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng ZL-3 chỉ mở khối có sẵn của ZL-4 cho Trưởng nhóm, không đổi dáng |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4, ảnh chép từ `_acceptance/so-chu-nha/evidence/reui/`.

### Ma trận trạng thái

Đo trên phần hàng này mở: khối «người Zalo» ở phần Chủ nhà, vai Trưởng nhóm; dòng nào đo bằng vai khác thì ghi rõ. Trạng thái của lưới chung không đổi và đã chứng ở các hồ sơ trước.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | src/modules/contacts/ui/owner-part.test.tsx (vai thấy chủ của mọi căn: phần Chủ nhà hiện khung chờ); src/modules/messaging/ui/person/use-people.test.tsx (đang tìm thì hỏi tiếp tới khi có kết quả) |
| Trống | đạt | src/modules/messaging/ui/person/people.test.tsx (chưa biết gì về chủ nhà: không chiếm chỗ dưới dòng của họ) |
| Không có dòng nào khớp | không áp | Khối nằm trong hồ sơ của một căn, không có lọc hay tìm; lưới của Bảng hàng không đổi ở hàng này |
| Lỗi | đạt | src/modules/messaging/ui/person/person.test.tsx (tìm hỏng: lý do và nút tìm lại; lời mời không đi: lý do, chữ còn nguyên) |
| Một phần hỏng | đạt | src/modules/messaging/ui/person/person.test.tsx (không đọc được quan hệ: khối không nói gì, hồ sơ vẫn đọc được); src/modules/contacts/ui/owner-part.test.tsx (đọc hỏng: nói ra, «Thử lại») |
| Chữ dài | đạt | tests/e2e/ket-ban.spec.ts (tên 60 chữ ở bốn khổ, vai Đầu chủ, cùng một khối: khối không vượt hồ sơ) |
| Không đủ quyền | đạt | src/modules/messaging/ui/person/person.test.tsx (bảng tám người, sáu thứ); tests/db/giao-quyen-tim-moi.db.test.ts (Trưởng nhóm tìm được chủ của căn đồng nghiệp giữ, không bao giờ tìm được người chỉ mua) |
| Xung đột khi lưu | đạt | src/modules/messaging/ui/person/use-people.test.tsx (số đổi giữa lúc đang mời: nói ra); src/modules/messaging/ui/person/people.test.tsx (ghi số khác: người của số cũ mất khỏi khối) |
| Phiên hết hạn | đạt | src/modules/messaging/ui/person/use-people.test.tsx (hết phiên: nói ra, thôi hỏi, không giữ tên hay ảnh của ai) |
| Mất mạng khi lưu | đạt | src/modules/messaging/ui/person/person.test.tsx (không ai trả lời: tìm thì hỏng, mời thì «chưa rõ»); src/modules/messaging/ui/person/use-people.test.tsx (bấm lại là đúng lời mời ấy, không thành hai) |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Item | trong-kho | | | | khối «người Zalo» của ZL-4, nay hiện cho Trưởng nhóm |
| Avatar | trong-kho | | | | ảnh trên Zalo, không có ảnh thì chữ đầu tên |
| InputGroup | trong-kho | | | | ô lời chào của ZL-4 |
| RowActions | trong-kho | | | | «Tìm trên Zalo» trong «…» của dòng chủ nhà |
| Button | trong-kho | | | | «Tìm trên Zalo», «Kết bạn» |

## Màn contacts

Trưởng nhóm thấy cột «Zalo» và khối «người Zalo» mà ZL-4 đã dựng cho Đầu chủ. Không khối mới, không đổi dáng.

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | luật «Nhà Liên hệ chỉ cho Đầu chủ (người mình giữ) và Trưởng nhóm (cả sàn)» | Trưởng nhóm có cột «Zalo» và khối «người Zalo» trên cả sàn | không có khối Zalo nào ở Quỹ hàng để giữ hay bỏ | Quản trị sàn không đọc Liên hệ nên không có phần này |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn Liên hệ theo mẫu Lưới từ hàng 13a (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng ZL-3 chỉ mở cột và khối có sẵn của ZL-4 cho Trưởng nhóm |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/contacts-360.png | evidence/inventory-360.png | sàn dựng của `rang/anh-mau.pw.ts`: bốn chủ nhà, mỗi người một căn; một đã mời, một tìm ra chưa mời, hai chưa tìm; vai Trưởng nhóm, nền sáng |
| 414 | evidence/contacts-414.png | evidence/inventory-414.png | sàn dựng của `rang/anh-mau.pw.ts`: bốn chủ nhà, mỗi người một căn; một đã mời, một tìm ra chưa mời, hai chưa tìm; vai Trưởng nhóm, nền sáng |
| 1024 | evidence/contacts-1024.png | evidence/inventory-1024.png | sàn dựng của `rang/anh-mau.pw.ts`: bốn chủ nhà, mỗi người một căn; một đã mời, một tìm ra chưa mời, hai chưa tìm; vai Trưởng nhóm, nền sáng |
| 1440 | evidence/contacts-1440.png | evidence/inventory-1440.png | sàn dựng của `rang/anh-mau.pw.ts`: bốn chủ nhà, mỗi người một căn; một đã mời, một tìm ra chưa mời, hai chưa tìm; vai Trưởng nhóm, nền sáng |

Hồ sơ một chủ nhà mở cạnh bảng: `evidence/contacts-record-1440.png`.

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: App Shell, cột thứ hai, đầu màn, khung vùng, thanh công cụ, lưới và chân bảng ở cùng chỗ như Bảng hàng; hàng này không đổi bố cục |
| Cột chính và góc nhìn | khác — có lý do | `src/modules/contacts/ui/contacts-grid.tsx`: cột đầu là Tên liên hệ, từ hàng 13a; hàng này chỉ cho Trưởng nhóm thấy cột «Zalo» của ZL-4 |
| Thanh công cụ, lọc, tìm, sắp xếp | giống | ảnh 1440: «Hiển thị» và toàn màn hình ở cùng chỗ, hàng ô lọc dưới đầu cột, mũi tên sắp xếp; cột «Zalo» lọc bằng «Chọn» như cột Trạng thái của Bảng hàng |
| Bảng | giống | ảnh 1440: cột số dòng và cột đầu ghim, kẻ dọc giữa cột, chiều cao dòng và cỡ chữ như Bảng hàng |
| Mở chi tiết cạnh bảng | giống | ảnh 1440: chữ cột đầu là nút mở; ngăn nổi cạnh bảng (`evidence/contacts-record-1440.png`), lời về Zalo đứng ngay dưới số |
| Trạng thái tải, trống, lỗi | giống | ảnh 1440: cùng khung vùng nên cùng cách chờ, trống và lỗi của Lưới; chưa tìm thì ô «Zalo» ghi «Chưa tìm»; không đọc được phần Zalo thì ô để trống, danh sách vẫn hiện (`src/modules/messaging/ui/person/column.ts`, của ZL-4) |
| Ghi và báo đã lưu | khác — có lý do | `src/modules/messaging/ui/person/person.tsx`: tìm và mời là việc của Zalo, mỗi lần bấm một việc, kết quả hiện tại chỗ dưới số; không sửa trong ô như Bảng hàng |
| Phím tắt | giống | ảnh 1440: cùng lưới nên cùng phím của `design/behaviors.md`; hàng này không thêm phím |
| Điện thoại | khác — có lý do | `design/patterns/luoi.md`: Bảng hàng khai thẻ nên thành danh sách thẻ, Liên hệ chưa khai thẻ nên giữ bảng; ở 360 cột số dòng và cột đầu đứng yên, bảng cuộn ngang trong vùng, trang không cuộn ngang |
| Tốc độ mở màn | giống | ảnh 1024: trang dựng ở máy chủ như Bảng hàng; phần Zalo cũng đọc ở máy chủ lúc dựng trang, mở màn không tìm ai trên Zalo |
| Chữ và nhãn | giống | ảnh 1440: đầu cột, tên vùng và nút lấy từ `ontology/labels.yaml`; hàng này không thêm nhãn, chỉ thêm câu hỏi «có phải là một người không» trong hộp gộp (`src/modules/contacts/ui/contacts-copy.ts`) |
| Quyền theo vai | khác — có lý do | `_acceptance/hop-thu-giao-va-quyen/contract.md`: Trưởng nhóm thấy phần Zalo của cả sàn, Đầu chủ như ZL-4, Đầu khách vào màn như cũ mà không có gì của Zalo, Quản trị sàn không đọc Liên hệ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | cột «Zalo» của ZL-4 trên lưới chung, nay hiện cho Trưởng nhóm |
| Item | trong-kho | | | | khối «người Zalo» của ZL-4, nay hiện cho Trưởng nhóm |
| Avatar | trong-kho | | | | ảnh trên Zalo, không có ảnh thì chữ đầu tên |
| InputGroup | trong-kho | | | | ô lời chào của ZL-4 |
| RowActions | trong-kho | | | | «Tìm trên Zalo» đứng sau «Sửa», trước việc xoá |
| Button | trong-kho | | | | «Tìm trên Zalo» cạnh «Hiện số», «Kết bạn» trong khối |

## Màn inbox

Hàng này thêm ba chỗ, ô người phụ trách, phần người lạ và mở khoá sau khi gọi vào màn của ZL-2; không đổi khung ba vùng.

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không có hộp thư Zalo | không có | không có gì để giữ | không có gì để bỏ | Giao cuộc và mở cho Trưởng nhóm là việc mới của kho này |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| inbox | màn mẫu mới | Hộp thư là màn mẫu của họ Hộp thư do hàng ZL-2 mở; hàng ZL-3 thêm phần vào vùng danh sách và đầu cuộc trò chuyện, không đổi khung |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | app-shell-20 | evidence/reui/app-shell-20.png | x |
| màn | app-shell-4 | evidence/reui/app-shell-4.png | |
| màn | ai-chat-1 | evidence/reui/ai-chat-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng ZL-2, ảnh chép từ `_acceptance/hop-thu-doc-va-tra-loi/evidence/reui/`.

### Ma trận trạng thái

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (loading, của ZL-2); src/modules/messaging/ui/inbox/conversation-list.test.tsx (đang hỏi cả sàn: chưa nói «không có ai»); src/modules/messaging/ui/inbox/unlock.test.tsx (thẻ cuộc gọi đang tới: chưa xác nhận được gì) |
| Trống | đạt | tests/e2e/hop-thu.spec.ts (none-unassigned, none-mine: mỗi chỗ một câu khi không có cuộc nào) |
| Không có dòng nào khớp | đạt | src/modules/messaging/ui/inbox/conversation-list.test.tsx (tìm không ra ai, sau khi đã hỏi cả sàn) |
| Lỗi | đạt | src/modules/messaging/ui/inbox/inbox-screen.test.tsx (error, của ZL-2: câu ba phần và «Thử lại»); src/modules/messaging/ui/inbox/in-charge.test.tsx (không đọc được danh sách người: nói ra, lần mở sau hỏi lại) |
| Một phần hỏng | đạt | src/modules/messaging/ui/inbox/conversation-list.test.tsx (không đọc được cả sàn: người đã thấy còn nguyên, có câu báo và «Thử lại»); tests/db/giao-quyen-tim-moi.db.test.ts (cửa vẫn trả danh sách và nói phần ấy chưa đọc được) |
| Chữ dài | đạt | tests/e2e/hop-thu.spec.ts (long-text và mọi trạng thái của hàng này ở bốn khổ: trang đứng yên, ô viết còn nguyên) |
| Không đủ quyền | đạt | src/modules/messaging/ui/inbox/assign-screen.test.tsx (Đầu chủ chỉ đọc tên người phụ trách; mất vai giữa chừng thì không còn gì đã đọc); src/modules/messaging/ui/inbox/save-sender.test.tsx (lưu liên hệ theo bảng quyền); tests/db/giao-ma-tran.db.test.ts (cửa từ chối theo từng vai) |
| Xung đột khi lưu | đạt | src/modules/messaging/ui/inbox/in-charge.test.tsx («Hoàn tác» tới muộn: không đổi, nêu ai đang phụ trách); src/modules/messaging/ui/inbox/save-sender.test.tsx (đồng nghiệp ghi số khác giữa lúc soạn: không bỏ chữ đang gõ) |
| Phiên hết hạn | đạt | src/modules/messaging/ui/inbox/assign-screen.test.tsx (hết phiên khi đang lưu liên hệ hay đang soạn lời mời: chữ còn để chép, đăng nhập quay về đúng chỗ); src/modules/messaging/ui/inbox/viewers.test.tsx (dòng người cùng mở mất đi) |
| Mất mạng khi lưu | đạt | src/modules/messaging/ui/inbox/in-charge.test.tsx và src/modules/messaging/ui/inbox/save-sender.test.tsx (câu trả lời bị mất: bấm lại là đúng việc ấy); src/modules/messaging/ui/inbox/unlock.test.tsx (hỏi lại cùng mã) |
| Link hết hạn | không áp | chỉ trang khách có link |

Trạng thái riêng của hàng này có cảnh trong `tests/e2e/hop-thu-nhieu-nguoi.ts`, chạy ở bốn khổ bởi `tests/e2e/hop-thu.spec.ts`. Trừ hai trạng thái không dừng lại trên màn (đang giao, vừa có người khác giao): chỉ `src/modules/messaging/ui/inbox/in-charge.test.tsx` giữ.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Combobox | trong-kho | | | | ô người phụ trách ở đầu cuộc trò chuyện: có ô tìm riêng, để gõ tên có dấu không rơi sang ô khác |
| Select | trong-kho | | | | ô chọn loại liên hệ trong hộp lưu liên hệ |
| FormDialog | trong-kho | | | | hộp «Lưu thành liên hệ» và hộp xác nhận cuộc gọi, bỏ chữ đang gõ thì hỏi trước |
| RecordField | trong-kho | | | | các ô của hộp lưu liên hệ |
| Input | trong-kho | | | | tên và số trong hộp lưu liên hệ |
| PaneState | trong-kho | | | | chỗ không có cuộc nào; câu báo không đọc được cả sàn |
| Badge | trong-kho | | | | trạng thái cuộc ở dòng danh sách, của ZL-2 |
| Avatar | trong-kho | | | | chữ đầu tên, của ZL-2 |
| InputGroup | trong-kho | | | | ô tìm và ô viết, của ZL-2 |
| Tabs | trong-kho | | | | ba thẻ của danh sách, của ZL-2 |
| Button | trong-kho | | | | «Tìm trên Zalo», «Lưu thành liên hệ», «Đúng là họ nhắn» |

Câu báo không đọc được cả sàn cũng là `PaneState`, với chữ báo lỗi chung của lưới (`src/components/candidate/grid-copy.ts`) và nút «Thử lại».
