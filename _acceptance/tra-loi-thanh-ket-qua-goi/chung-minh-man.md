# Chứng minh màn — tra-loi-thanh-ket-qua-goi

Màn `inbox` và họ Hộp thư sinh ra ở ZL-2. Hàng này thêm một khối dưới tin, dùng chung cho Hộp thư và ngăn nhắn của Hôm nay, và một công tắc ở «Cài đặt › Zalo của sàn». Không màn nào đổi bố cục.

## Màn inbox

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không có hộp thư Zalo | không có | không có gì để giữ | không có gì để bỏ | Hộp thư Zalo là việc mới của kho này (đợt zalo-1) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| inbox | màn mẫu mới | Chính màn mẫu của họ, chủ kho nhận ở ZL-2 ngày 24/12; hàng này chỉ thêm một khối dưới tin |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | app-shell-20 | evidence/reui/app-shell-20.png | x |
| màn | app-shell-4 | evidence/reui/app-shell-4.png | |
| màn | ai-chat-1 | evidence/reui/ai-chat-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng ZL-2, ảnh chép từ `_acceptance/hop-thu-doc-va-tra-loi/evidence/reui/`.

### Ma trận trạng thái

Bảng này nói về phần hàng ZL-6 thêm: khối gợi ý dưới tin và ngăn kết quả mở từ nó. Các trạng thái khác của Hộp thư là của ZL-2 đến ZL-7, không đổi.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/goi-y-tra-loi-khoi.test.tsx (says nothing and shows no sign while it is being read: không có dấu chờ, tin hiện ngay; «Đang ghi…» khi đang ghi) |
| Trống | đạt | tests/goi-y-tra-loi-khoi.test.tsx (does not ask of a conversation in which the owner wrote nothing; trạng thái `none`: máy không chắc thì không có gì dưới tin) |
| Không có dòng nào khớp | không áp | khối gợi ý không có chỗ tìm hay lọc; tìm trong Hộp thư là của ZL-2, không đổi |
| Lỗi | đạt | tests/goi-y-tra-loi-khoi.test.tsx (nor when reading fails: đọc lỗi thì không nói gì; trạng thái `failed`: ghi lỗi thì nói ra và có «Ghi lại») |
| Một phần hỏng | đạt | tests/goi-y-tra-loi-hop-thu.test.tsx (a unit the page has no record of: «Thử lại» đọc lại hồ sơ căn, chữ đang gõ còn nguyên) |
| Chữ dài | đạt | tests/e2e/goi-y-tra-loi.spec.ts (every state: ở bốn khổ, sáng và tối, câu dài xuống dòng, không gì của khối ra ngoài cửa sổ, có phép phá). Không đo riêng một tên người dài bất thường |
| Không đủ quyền | đạt | tests/goi-y-tra-loi-khoi.test.tsx (trạng thái `not-keeper`, `locked`, `unkept`; takes the suggestion back once the unit is somebody else’s); tests/db/goi-y-tra-loi-quyen-sua.db.test.ts (cửa ở máy chủ) |
| Xung đột khi lưu | đạt | tests/goi-y-tra-loi-khoi.test.tsx (trạng thái `newer`, `changed`, `changed-other`, `saved-before`); tests/goi-y-tra-loi-hop-thu.test.tsx (the unit changed after the suggestion: không ghi, nói ra, chữ còn để chép) |
| Phiên hết hạn | đạt | tests/goi-y-tra-loi-khoi.test.tsx (once signed out; the session ends before it is saved: không nhận điều chưa xảy ra, chữ còn để chép); tests/goi-y-tra-loi-hop-thu.test.tsx (the session ends) |
| Mất mạng khi lưu | đạt | tests/goi-y-tra-loi-khoi.test.tsx (sent again after a lost answer is the very same one; trạng thái `unsure`: nói chưa rõ, «Ghi lại» không ghi thành hai lần) |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Item | trong-kho | | | | |
| Button | trong-kho | | | | |

Khối gợi ý là `Item` và `Button` ghép trong `src/modules/messaging/ui`, không thêm tệp vào `src/components`. Đã tra ReUI: gần nhất là `agent-activity-1` (duyệt, sửa, từ chối ngay trong dòng), nhưng nó là cả bảng theo dõi tác tử nên chỉ mượn cách đặt ba nút.

## Màn today

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không nối Zalo | không có | không có gì để giữ | không có gì để bỏ | Ghi câu trả lời từ tin nhắn là việc mới của kho này |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| home | màn mẫu mới | Hôm nay là màn mẫu của họ Trang chủ; gợi ý nằm trong ngăn nhắn của ZL-5, dòng việc không đổi. Chọn lối C ở Hỏi-2 thì dòng việc có ba nút, phải sửa màn mẫu |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | |
| màn | solution-agents-2 | evidence/reui/solution-agents-2.png | |

Khuyên giữ khung danh sách đang có (gốc `solution-users-8`), như ZL-5. Khối gợi ý mượn cách đặt ba nút của `agent-activity-1`.

### Ma trận trạng thái

Bảng này nói về phần hàng ZL-6 thêm vào Hôm nay: khối gợi ý trong ngăn nhắn và kết quả điền sẵn. Danh sách việc là của hàng `hom-nay`, ngăn nhắn là của ZL-5, không đổi.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/ngan-nhan-goi-y-trang-thai.test.tsx (while the machine reads: tin hiện ngay, không có dấu chờ nào trong ngăn, gợi ý hiện sau) |
| Trống | đạt | tests/goi-y-tra-loi-ngan.test.tsx (nobody was written to yet: chưa nhắn ai thì không hỏi máy) |
| Không có dòng nào khớp | không áp | Hôm nay không có ô tìm hay bộ lọc; ngăn chỉ có một căn |
| Lỗi | đạt | tests/ngan-nhan-goi-y-trang-thai.test.tsx (the machine fails to read: không nói gì; ghi lỗi thì ngăn nói ra, «Ghi lại» gửi đúng lần bấm ấy) |
| Một phần hỏng | đạt | tests/goi-y-tra-loi-ho-so.test.tsx (the inventory could not be read: ngăn kết quả vẫn mở và vẫn ghi được) |
| Chữ dài | đạt | tests/e2e/goi-y-tra-loi.spec.ts (every state: đo khối ở Hộp thư, bốn khổ, sáng và tối; ngăn nhắn dùng cùng khối). Không đo riêng một tên người dài bất thường |
| Không đủ quyền | đạt | tests/goi-y-tra-loi-ngan.test.tsx (whoever keeps none of the units there asks for nothing and sees nothing) |
| Xung đột khi lưu | đạt | tests/goi-y-tra-loi-ngan.test.tsx (the owner cannot be asked any more: điều vừa sửa còn để chép); tests/goi-y-tra-loi-ho-so.test.tsx (the owner cannot be asked any more) |
| Phiên hết hạn | đạt | tests/ngan-nhan-goi-y-trang-thai.test.tsx (the session has ended: ngăn nói phiên đã hết, không nhận điều chưa xảy ra, giá và tin đang gõ còn nguyên) |
| Mất mạng khi lưu | đạt | tests/ngan-nhan-goi-y-trang-thai.test.tsx (no network: ngăn nói chưa rõ đã ghi chưa, chữ đang gõ còn nguyên, «Ghi lại» không ghi thành hai lần) |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Sheet | trong-kho | | | | ngăn kết quả cuộc gọi sẵn có (`CallResultPanel` của module listings), nhận thêm giá điền sẵn |

## Màn company-zalo

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không nối Zalo | không có | không có gì để giữ | không có gì để bỏ | Bật việc đọc tin cho cả sàn là việc mới của kho này |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| settings-page | theo mẫu | thêm một dòng cài đặt dưới phần số Zalo, không đổi bố cục |

### Ảnh cạnh màn mẫu

Lấy từ bộ 142 ảnh của `rang/anh.pw.ts`, mỗi cặp cùng một lần chụp.

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/man/company-zalo-360.png | evidence/man/profile-360.png | sàn thử của `rang/anh.pw.ts`, vai Quản trị sàn, nền sáng |
| 414 | evidence/man/company-zalo-414.png | evidence/man/profile-414.png | sàn thử của `rang/anh.pw.ts`, vai Quản trị sàn, nền sáng |
| 1024 | evidence/man/company-zalo-1024.png | evidence/man/profile-1024.png | sàn thử của `rang/anh.pw.ts`, vai Quản trị sàn, nền sáng |
| 1440 | evidence/man/company-zalo-1440.png | evidence/man/profile-1440.png | sàn thử của `rang/anh.pw.ts`, vai Quản trị sàn, nền sáng |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: hàng công tắc nằm trong khung viền tròn, rộng bằng khung ở Hồ sơ của tôi, cột Cài đặt bên trái |
| Hàng: tên trái, giá trị hay điều khiển cuối hàng | giống | ảnh 1440: tên và câu mô tả bên trái, công tắc ở cuối hàng |
| Chữ dài xuống dòng | giống | ảnh 360: câu nói ai bật và bốn câu dưới khung xuống dòng, không cắt |
| Trạng thái chờ, lỗi, không đủ quyền | khác — có lý do | `src/modules/messaging/ui/reading-switch.test.tsx`: công tắc có bốn trạng thái và các câu khi không bật được, màn mẫu chỉ xem nên không có |
| Chữ và nhãn | khác — có lý do | `src/modules/messaging/ui/copy.ts`: dưới khung có bốn câu nói chữ nào ra khỏi sàn, như bản vẽ đã duyệt; màn mẫu không có câu nào dưới khung |
| Điện thoại | khác — có lý do | `src/components/candidate/settings-row.tsx`: điều khiển chỉ xuống dưới tên khi không đủ chỗ; công tắc nhỏ nên vẫn ở cuối hàng ở khổ 360 |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Switch | trong-kho | | | | |
| Item | trong-kho | | | | |

Trạng thái mới của ba màn vào sổ màn (`design/screens/`) khi dựng; các trạng thái sẵn có của từng màn giữ nguyên.
