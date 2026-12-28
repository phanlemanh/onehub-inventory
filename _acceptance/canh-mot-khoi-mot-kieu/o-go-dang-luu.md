# Mọi ô gõ của sản phẩm, xét lúc đang lưu

Viết ngày 26/12/2026, trước lượt chấm lại, theo luật L3 của `wiki/decisions/0056-luat-cham-bai-do.md`. Dáng lỗi: đã bấm lưu, máy
chủ chưa trả lời, ô vẫn nhận chữ hoặc lặng lẽ bỏ chữ; câu trả lời về thì phần gõ thêm mất mà không báo.

Tìm lại cả lớp: `node _acceptance/canh-mot-khoi-mot-kieu/rang/o-go.mjs --liet-ke`. Lệnh in từng ô, dòng mã và thứ đang khoá nó; đỏ khi
bảng này thiếu hay thừa ô ở tệp nào. Số ô khớp với số của E5: **59 ô gõ trong 31 tệp** (26/12, bản đã có ZL-4). Lệnh chỉ đếm và in thứ khoá ô; cột xếp loại do
đọc mã từng ô mà ghi.

| Xếp loại | Số ô |
| --- | --- |
| Hàng này sửa: khoá lại lúc đang lưu | 35, thêm ô Dự án của phần sửa căn và của 2 hộp: 38 |
| Đã an toàn từ trước | 12, thêm ô Dự án của bản nháp căn (2 nơi) |
| Không có lúc đang lưu | 11, thêm ô Dự án của Nạp tệp |
| Ô Dự án dùng chung, xếp theo nơi dùng ở bảng dưới | 1 |

**Bảng và lệnh chỉ đếm ô gõ.** Ô chọn, nút chọn và phím tắt không nằm trong 59 ô; chúng ở mục «Nút chọn và phím tắt» bên dưới, do ca của
E2 giữ. Bảng là ảnh chụp ngày 26/12/2026 ở `efe9d8f22`; lệnh đếm chạy tay, không bài nào gọi, nên hàng sau thêm ô thì bảng này không phải
sửa theo.

## Hàng này sửa

Ô khoá bằng `readOnly`, con trỏ ở nguyên chỗ; lưu hỏng thì mở lại với đủ chữ. Ô chọn và ô đánh dấu ở các nơi này khoá cùng cách. Mỗi nơi
có ca lưu chậm, lưu hỏng, mất mạng và lưu xong trên trang thật (E2).

| Tệp | Số ô | Nơi người dùng gặp |
| --- | --- | --- |
| `src/modules/listings/ui/listing-record-edit.tsx` | 1 | sửa căn: một khối vẽ mọi ô chữ và số |
| `src/modules/listings/ui/record-parts/call-mode.tsx` | 4 | ghi cuộc gọi, màn rộng: giá, giá chốt, ngày chốt, ghi chú |
| `src/modules/listings/ui/record-parts/call-calc.tsx` | 3 | ghi cuộc gọi, màn rộng: phần tính phí |
| `src/modules/listings/ui/record-parts/call-missing.tsx` | 1 | ghi cuộc gọi, màn rộng: ghi phần còn thiếu |
| `src/modules/listings/ui/record-parts/floor-field.tsx` | 1 | ghi cuộc gọi, màn rộng: giá sàn |
| `src/modules/listings/ui/record-parts/call-result.tsx` | 3 | ghi cuộc gọi, màn hẹp: giá, giá chốt, ngày chốt |
| `src/modules/contacts/ui/owner-part.tsx` | 4 | ghi và sửa chủ nhà: tên, số; trên `main` chưa khoá |
| `src/modules/contacts/ui/contacts-grid.tsx` | 5 | thêm và sửa liên hệ: tên, số, email, ghi chú; ô tên trên lưới |

## Có sẵn trên `main`, sửa theo lời «Sửa luôn» của chủ kho

Chủ kho trả lời câu 2 ngày 26/12/2026. Trước đó, lưu xong thì hộp đóng hoặc trang nạp lại, phần gõ thêm mất. Nay khoá bằng `readOnly` như
các ô trên; mỗi nơi có ca ở `tests/mot-khoi-mot-kieu/saving.test.tsx` (E15).

| Tệp | Số ô | Nơi người dùng gặp |
| --- | --- | --- |
| `src/app/(app)/settings/members/member-dialogs.tsx` | 2 | Thành viên: mời thành viên, email và tên |
| `src/modules/company-config/ui/layer-dialogs.tsx` | 5 | Tuỳ chỉnh sàn: các hộp thêm, đổi tên |
| `src/modules/company-config/ui/fee-part.tsx` | 2 | Thuế phí: tên khoản, mức |
| `src/modules/contacts/ui/erase-dialog.tsx` | 1 | Liên hệ: ngày ở hộp xoá thông tin |
| `src/modules/listings/ui/listing-cell-edit.tsx` | 2 | Bảng hàng: hộp «Đổi trạng thái», giá chốt và ngày chốt |
| `src/modules/listings/ui/view-name-dialog.tsx` | 1 | Bảng hàng: đặt, đổi tên góc nhìn |

## Đã an toàn từ trước

| Tệp | Số ô | Vì sao |
| --- | --- | --- |
| `src/modules/listings/ui/record-parts/quick-edit.tsx` | 1 | khoá bằng `readOnly` |
| `src/modules/company-config/ui/layer-cell-edit.tsx` | 1 | khoá bằng `readOnly` |
| `src/modules/listings/ui/draft-unit-fields.tsx` | 2 | bản nháp căn: khoá bằng `disabled` |
| `src/modules/listings/ui/record-parts/draft-offer.tsx` | 1 | bản nháp căn: khoá bằng `disabled` |
| `src/modules/listings/ui/record-parts/draft-place-fields.tsx` | 1 | bản nháp căn: khoá bằng `disabled` |
| `src/modules/listings/ui/record-parts/draft-unit-code.tsx` | 1 | bản nháp căn: khoá bằng `disabled` |
| `src/modules/listings/ui/listing-cell-edit.tsx` | 2 | ô giá và ô trường riêng: ô đóng ngay khi gửi |
| `src/modules/listings/ui/add-row.tsx` | 1 | giữ phần gõ thêm |
| `src/modules/messaging/ui/inbox/write-box.tsx` | 1 | giữ phần gõ thêm |
| `src/modules/messaging/ui/person/greeting-box.tsx` | 1 | lời chào Zalo (ZL-4): khoá bằng `readOnly` |

## Không có lúc đang lưu

| Tệp | Số ô | Vì sao |
| --- | --- | --- |
| `src/app/login/login-form.tsx` | 2 | đăng nhập |
| `src/components/candidate/column-filter-cell.tsx` | 1 | lọc |
| `src/modules/contacts/ui/contacts-grid.tsx` | 1 | ô tìm khi gộp liên hệ |
| `src/modules/listings/ui/unit-jump.tsx` | 1 | ô tìm |
| `src/modules/messaging/ui/inbox/conversation-list.tsx` | 1 | ô tìm |
| `src/modules/imports/ui/value-questions.tsx` | 2 | Nạp tệp: câu trả lời giữ trong trang; việc ghi ở bước sau |
| `src/modules/sharing/ui/copy-panel.tsx` | 1 | lời nhắn cho khách: chỉ chép |
| `src/modules/listings/ui/report-unit-error.tsx` | 2 | báo sai thông tin căn: chỉ chia sẻ; xong thì hộp vẫn mở, chữ còn |

## Ô Dự án dùng chung

| Tệp | Số ô | Dùng ở |
| --- | --- | --- |
| `src/modules/company-config/ui/project-field.tsx` | 1 | sáu nơi dưới đây |

| Nơi dùng | Xếp loại |
| --- | --- |
| Sửa căn, `listing-record-edit.tsx` | hàng này sửa: `readOnly`, trước là `disabled` nên mất con trỏ; mở lại lúc đang lưu thì hiện dự án vừa gửi |
| Bản nháp căn, `draft-unit.tsx`, `draft-place-fields.tsx` | đã an toàn: `disabled` |
| Nạp tệp, `file-context.tsx` | không có lúc đang lưu |
| Nối dự án, `link-project.tsx`; gán dự án, `assign-project.tsx` | hàng này sửa: `readOnly` (dòng 1 của câu 2) |

## Mở lại lúc đang lưu: ô bắt đầu từ đâu

Thêm ngày 26/12/2026. Dáng lỗi thứ hai của cùng lúc ấy: bấm lưu, rời ô, mở lại khi máy chủ chưa trả lời. Ô hiện giá trị cũ và so với giá
trị cũ, nên gõ một chữ rồi xoá đúng chữ ấy là ghi giá trị cũ đè lên giá trị vừa lưu; ô nào gửi kèm số bản ghi thì còn bị báo «người khác
vừa sửa» dù chính người ấy vừa sửa.

Cách chung sau khi sửa: ô mở lại hiện giá trị vừa gửi và so với nó. Lưu hỏng mà chưa gõ thì ô về giá trị thật trong sổ, kèm lời báo; đã gõ
thì chữ còn nguyên. Cố ý gõ lại giá trị cũ vẫn lưu được. Lần lưu thứ hai chờ lần đầu trả lời rồi mới gửi, với số bản ghi mới nhất.

Giá trị vừa gửi được giữ ở trang, theo từng dòng và cột, nên cuộn đi hay đóng ô rồi quay lại vẫn còn. Nó chỉ được bỏ khi dòng ấy đã đọc
lại **sau** lần lưu, nhận ra bằng số phiên bản của dòng, không bằng cách so giá trị: người khác sửa tiếp thì ô theo người ấy. Ô lớp riêng
của sàn không có số phiên bản, nên số thứ tự là lượt đọc của trang: mỗi lần lưu xong trang đọc lại và bỏ mọi lượt đọc bắt đầu trước đó, kể
cả khi chúng về ngược thứ tự. Máy chủ không trả lời rõ (đứt mạng giữa chừng, lỗi máy
chủ) thì Liên hệ, phần Chủ nhà và Tuỳ chỉnh sàn đọc lại dòng; đọc lại hỏng thì màn giữ nguyên. Căn thì không đọc lại: lần lưu sau mang số
phiên bản cũ nên máy chủ báo xung đột, không ghi đè.

### Nguồn của từng lỗi, chạy thật trên hai bản

Cùng một bộ ca, chạy ngày 26/12/2026 trên `main` `9796466ff` và trên bản hàng này đã chấm `a78baeddc`. «Đè» là yêu cầu gửi đi mang giá trị cũ.

| Nơi | `main` | `a78baeddc` | Hậu quả người dùng gặp | Nguồn |
| --- | --- | --- | --- | --- |
| Ô tên ở Liên hệ | ghi một lần: câu trả lời đóng luôn ô vừa mở lại | đè | tên cũ đè tên mới | hàng này |
| Tấm giá trên điện thoại | ghi một lần, cùng lý do | đè | giá cũ đè giá mới | hàng này |
| Ô lớp riêng của sàn | **đè**, khi trang đọc lại dưới ô đang mở | đè, khi câu trả lời về dưới ô đang mở | chữ cũ đè chữ mới, không ai được báo | **có sẵn trên `main`**; hàng này thêm một đường nữa |
| Ghi cuộc gọi, màn rộng: ô giá không ai gõ | **đè**, khi giá mới về dưới cuộc gọi đang mở và chọn «bổ sung thông tin» | đè, cùng ca | giá cũ được gửi lại dù không ai gõ | **có sẵn trên `main`** |
| Ghi cuộc gọi, màn rộng: mở lại lúc giá mới đang lưu | ghi một lần: câu trả lời đóng cuộc gọi vừa mở lại | đè, khi chọn «hạ giá» | giá cũ đè giá mới | hàng này |
| Ghi cuộc gọi, màn hẹp: gửi lần hai | hai lần gửi cùng lúc | hai lần gửi cùng lúc | bị báo «người khác vừa sửa»; không đè | **có sẵn trên `main`** |
| Sửa căn | câu trả lời đóng phần sửa vừa mở lại | cố ý gõ lại giá trị cũ thì không được ghi; «Hoàn tác» lùi quá một bước. Riêng ô Dự án của căn chờ khớp còn sai tới `4477a819d`, xem «Quét từng khoá» | việc sửa bị bỏ qua, không báo | hàng này |
| Sửa liên hệ, sửa chủ nhà | câu trả lời đóng phần sửa vừa mở lại | mốc cũ; hai lần gửi cùng lúc | bị báo «người khác vừa sửa»; máy chủ không để đè | hàng này |

Mọi dòng trên nay đã sửa; ba chỗ còn sót ở `4477a819d` nằm ở bảng dưới. Có ca giữ ở `tests/mot-khoi-mot-kieu/` (E1, E2). Hai dòng có sẵn trên `main` được sửa cùng vì chung một cách.
Mỗi nơi có ca kiểm thân yêu cầu lần hai: ô không ai gõ thì không có trong đó. Riêng liên hệ và chủ nhà, máy chủ nhận trọn bản ghi, nên ca
đòi phần không ai gõ mang giá trị vừa gửi, không mang giá trị cũ.

### Quét từng khoá của yêu cầu gửi đi

Ngày 26/12/2026, sau `4477a819d`. Lần trước soát theo nơi, nên ô Dự án lọt: nó nằm trong yêu cầu mà không nằm trong bản ghi tin rao. Lần
này kê theo khoá của yêu cầu mà mỗi phần sửa mở lại được gửi đi. `version` có ở mọi yêu cầu, không tính vào số khoá.

| Phần sửa | Khoá gửi đi | Mở lại lấy từ | Có câu trả lời thì | «Hoàn tác» lấy từ | Kết quả |
| --- | --- | --- | --- | --- | --- |
| Sửa căn | `listPrice`; 13 khoá trong `unitAttributes`; 4 khoá trong `details` | lần đang gửi | đổi theo | giá trị lúc lần ghi ấy tới lượt | mở lại đúng; hoàn tác sai khi ba lần lưu nối nhau, **đã sửa** |
| Sửa căn | `project` (căn chờ khớp) | trước: bản trang đã đọc. Nay: lần gửi gần nhất, tới khi trang đọc lại căn | trước: không đổi. Nay: đổi theo, hỏng thì về dự án thật | trước: bản trang đã đọc. Nay: dự án lúc lần ghi ấy tới lượt | **sai, đã sửa** |
| Sửa căn | `projectSaid` | không có ô; chỉ «Hoàn tác» gửi | | đi cùng `project` | đã sửa cùng `project` |
| Tấm giá trên điện thoại | `listPrice` | lần đang gửi | đổi theo | giá trị lúc lần ghi ấy tới lượt | mở lại đúng; hoàn tác cùng lỗi ba lần lưu, **đã sửa** |
| Tấm trạng thái trên điện thoại | `standardStatus` | bản đang vẽ | đổi theo | bản đang vẽ | **sai, có sẵn trên `main`, đã sửa** (dòng 11 của câu 2) |
| Ghi cuộc gọi, màn hẹp và Hôm nay | `listPrice`: ô mở trống; giá đem so là | lần gửi gần nhất chưa hỏng | trước: hỏng thì tấm đã mở lại vẫn so với giá hỏng. Nay: đổi theo | không có hoàn tác | **sai, đã sửa** |
| Ghi cuộc gọi, màn hẹp và Hôm nay | `outcome` | các nút theo bản trang đã đọc | không đổi tới khi trang đọc lại | không có hoàn tác | **sai, có sẵn trên `main`, chưa sửa** |
| Ghi cuộc gọi, màn hẹp và Hôm nay | `closePrice`, `closeDate` | mở trống; ngày hôm nay | | không có hoàn tác | đúng |
| Ghi cuộc gọi, màn rộng | `listPrice` | lần đang gửi | đổi theo | không có hoàn tác | đúng |
| Ghi cuộc gọi, màn rộng | `outcome` | các nút theo bản đang vẽ | đổi theo; kết quả không còn hợp thì bỏ chọn và nói phải chọn lại | không có hoàn tác | đúng |
| Ghi cuộc gọi, màn rộng | 4 khoá trong `details`; `floorPrice`; `note`; `closePrice`; `closeDate` | mở trống; chi tiết đã có thì không hỏi | | không có hoàn tác | không ô nào tự gửi giá trị cũ; đọc mã |
| Liên hệ, ô tên | trọn bản ghi, 7 khoá | lần đang gửi | đổi theo | tên lúc bấm lưu ô ấy | đúng |
| Liên hệ, sửa hồ sơ | trọn bản ghi, 7 khoá | lần đang gửi | đổi theo | không có hoàn tác | **sai tới `1c250fd66`**, đã sửa: xem «Lưu đè lên lần trước» |
| Chủ nhà | `fullName`, `phones` | lần đang gửi | đổi theo | không có hoàn tác cho lần sửa | đúng |
| Tuỳ chỉnh sàn, ô lớp riêng | một trong `label`, `value`, `name` | lần đang gửi | đổi theo | không có hoàn tác | đúng |

Đã soát 53 khoá. **4 khoá sai ở lúc mở lại:** 3 đã sửa (`project`; `listPrice` của cuộc gọi màn hẹp; trạng thái trên điện thoại), 1 có sẵn
trên `main`, chưa sửa. Chỗ còn lại không ghi sai: máy chủ từ chối và người dùng được báo.

- Kết quả cuộc gọi, màn hẹp: chủ tạm ngừng rồi mở lại thì tấm vẫn chào các kết quả của căn đang bán, tới khi trang đọc lại.

Ngoài ra một lỗi không ở một khoá mà ở giá trị trước của «Hoàn tác», chung cho 18 khoá của tin rao trong Sửa căn và ô giá trên điện thoại:
đã sửa. Ô của Bảng hàng không kê: chúng đi chung một hàng đợi ghi, mỗi lần ghi tự giữ giá trị trước của nó.

Hai chỗ nữa cùng dáng, có sẵn trên `main`, nay đã sửa (dòng 9 và 10 của câu 2): bấm «Hoàn tác» rồi «Sửa» trước khi có câu trả lời; nút lấy
lại giá trị danh mục bấm khi một lần lưu còn đang gửi.

Tìm lại: `grep -rlE "useSends|SentLog|useLastCalls|calls\.of|onWay\?|onWay\(|project\?\.\(" src --include="*.ts" --include="*.tsx"` cho các tệp giữ
giá trị đang gửi; `grep -rnE "undo:|undoRecord\(|attributeUndo\(|undoOf\(" src/modules --include="*.ts" --include="*.tsx"` cho mọi nơi dựng «Hoàn tác».

### Các nơi còn lại

| Nơi | Lúc mở lại | Xếp loại |
| --- | --- | --- |
| Sửa chủ nhà, đã đóng hẳn hồ sơ rồi mở lại | mốc cũ; tự xung đột, chữ còn | **có sẵn trên `main`**, không nằm trong mười một dòng, ghi ở «Known limits» |
| Đổi tên góc nhìn; các hộp đổi tên, sửa trong Tuỳ chỉnh sàn | trước: hiện chữ cũ, bấm «Lưu» là gửi chữ cũ. Nay: chữ vừa gửi | có sẵn trên `main`, **đã sửa** (dòng 4) |
| Ô giá trên Bảng hàng, sau khi sửa giá trong hồ sơ căn; ô tên ở Liên hệ, sau khi sửa tên trong hồ sơ | trước: hộp thứ hai hiện giá trị cũ, lưu ở đó có thể đè. Nay: hai hộp chung một sổ thứ đã gửi | có sẵn trên `main`, **đã sửa** (dòng 6) |
| Ô giá và ô trường riêng trên Bảng hàng, mở lại chính ô ấy | hàng hiện ngay giá trị vừa gửi; các lần ghi của một căn đi nối nhau | an toàn |
| Hộp «Đổi trạng thái» | cùng một căn thì không mở lại được lúc đang lưu | an toàn |
| Thuế phí | sửa ngay trên trang, không có hộp để mở lại | không có dáng này |
| Thêm liên hệ, ghi chủ nhà, thêm căn, bản nháp căn, mời thành viên, nối và gán dự án, giá sàn, ghi chú cuộc gọi | bắt đầu trống, không có mốc | không có dáng này |

## Nút chọn và phím tắt lúc đang lưu

Thêm ngày 26/12/2026. Đổi được một lựa chọn sau khi đã gửi thì màn không còn khớp với thứ đang lưu, và lưu hỏng rồi lưu lại thì gửi thứ khác.

| Nơi | Lỗi | `main` | `a78baeddc` | Nay |
| --- | --- | --- | --- | --- |
| Ghi cuộc gọi, màn rộng: Alt+1, Alt+2 | màn đổi sang «không bao phí» mà giá gửi lại vẫn là giá đã gồm phí: 4,146 tỷ thay vì 4 tỷ | đỏ | đỏ | khoá |
| Ghi cuộc gọi, màn hẹp: nút kết quả, nút «đã cọc / bán», phím H G B K và phím số | đổi được kết quả đang lưu | đỏ | đỏ | khoá ở hàm chung của nút và phím |
| Ghi chủ nhà: ô «Vai» | đổi được, không vào lần lưu | đỏ | đỏ | `readOnly` |

Cả ba có sẵn trên `main`, sửa luôn ở hàng này theo lời giám sát.

**Bốn hộp dưới đây trên `main` còn đổi được ô chọn hay nút chọn lúc đang lưu. Đã khoá ở hàng này (dòng 2 của câu 2):**

- `handover-dialog.tsx`, bàn giao khi một người rời sàn: ô chọn người nhận. Trước khi sửa, lưu xong thì căn về người chọn trước, không phải
  người đang hiện trên màn.
- `fee-part.tsx`: các lựa chọn của từng khoản phí.
- `member-dialogs.tsx`, chỉ hộp «Mời thành viên»: ô đánh dấu vai. Hộp «Đổi vai» **chưa khoá**: một hàng khác đang sửa hộp ấy.
- `layer-dialogs.tsx`: ô chọn trong các hộp của Tuỳ chỉnh sàn.
- `listing-cell-edit.tsx`: lý do ngừng hẳn ở hộp «Đổi trạng thái».

### Lưu đè lên lần trước: chữ cũ đi theo phiên bản mới

Thêm ngày 26/12/2026. Một lần lưu đi sau lần khác lấy phiên bản lần trước để lại. Nếu chữ gửi đi vẫn dựng từ lúc phần sửa mở ra thì chữ cũ đè
chữ vừa lưu, và máy chủ không thấy gì sai. Hồ sơ Liên hệ mắc lỗi này tới `1c250fd66`, do chính hàng này gây ra, chưa vào `main`.
Nay ô chưa đụng lấy theo lần trước, cả trong phần đang sửa; ô cả hai cùng đổi thì hỏi.

| Nơi lưu | Gửi gì | Lấy phiên bản từ | Kết quả |
| --- | --- | --- | --- |
| Liên hệ, sửa hồ sơ | trọn bản ghi | lần trước, chỉ khi mọi lần ở giữa là của mình; có đồng nghiệp xen vào thì hỏi | đã sửa, `contacts` |
| Liên hệ, ô tên | chỉ tên vừa gõ | lần trước | đúng |
| Sửa căn | chỉ ô đã đổi, dựng lại khi tới lượt | lần trước | đúng |
| Ô trên Bảng hàng, dán, «Hoàn tác», giá và trạng thái trên điện thoại, cuộc gọi | một giá trị | lần trước | đúng |
| Sửa chủ nhà | tên và số; ô mở ở thứ đã gửi | lần trước | đúng |
| Vai thành viên, tên góc nhìn, một phần của Tuỳ chỉnh sàn | một giá trị | lần trước | đúng |
| Thuế phí | trọn danh sách | bản người sửa đã thấy; khác thì máy chủ trả 409 | đã sửa ở hàng Thuế phí |
| Trường riêng | tên, và danh sách lựa chọn khi có đổi | danh sách người sửa đã thấy; mở lại lúc lần trước còn đang lưu thì là danh sách lần ấy đã lưu | đã sửa ở hàng Thuế phí, phần mở lại ở `saving` |

Tìm lại: `grep -rnE "\(ahead\)|ready: \(\)|remade" src --include="*.tsx" --include="*.ts"`. Máy thứ hai đọc trọn bảng; ở đây đọc lại bốn nơi: hồ sơ Liên
hệ, ô tên, sửa chủ nhà, sửa căn. Đổi dự án ở căn có hai dòng trên lưới: mở từ dòng nào cũng sửa tin mới nhất của căn, nên không báo nhầm;
có ca giữ ở `page`.

### Câu trả lời về muộn ghi lại giá trị lấy từ lúc bấm

Thêm ngày 26/12/2026. Dáng lỗi: bấm lưu, máy chủ chưa trả lời, người dùng làm tiếp; câu trả lời về thì màn đặt lại ô, bản nháp hay mốc so
bằng giá trị của lúc bấm. Lệnh quét in mọi chỗ đặt trạng thái sau một lần chờ, đọc theo cây mã chứ không theo chữ:

`git diff --name-only $(git merge-base HEAD origin/main) HEAD -- src | grep -vE "test|messaging" | xargs node _acceptance/canh-mot-khoi-mot-kieu/rang/late-writes.mjs`

**171 chỗ trong 29 tệp** của các tệp nhánh này đổi, trừ Hộp thư (hàng khác đọc). Lệnh này chỉ thấy chỗ màn đặt trạng thái của chính nó; việc khối cha làm khi được gọi thì ở mục kế. Phần lớn chỉ bật tắt cờ bận, đặt câu báo, đóng đúng hộp đã gửi hay nạp danh sách. Các chỗ chở chữ người dùng gõ
hoặc mốc để so nằm ở bảng này:

| Nơi | Đặt lại gì | Lúc chờ, người dùng đổi được không | Kết quả |
| --- | --- | --- | --- |
| Trường riêng, bị từ chối vì người khác vừa sửa | danh sách lựa chọn | được, bằng hai nút của câu báo | **sai**, đã sửa: chỉ ghim khi ô chưa có gì được gõ; `saving` |
| Sửa liên hệ, tới lượt sau lần lưu trước | bản nháp, mốc so, phiên bản | phần đang gửi thì khoá; «Thôi» rồi mở lại thì gõ được | **sai**, do chính hàng này gây ra; đã sửa: chỉ đặt khi phần đã gửi còn mở; `contacts` |
| Sửa liên hệ, mở ra sau khi lấy số | bản nháp, mốc so | được, nếu rời đi | đúng: kiểm phần còn mở trước khi đặt |
| Sửa liên hệ, sửa chủ nhà: mở lại lúc đang lưu | bản nháp, mốc so | được | đúng: chỉ ô chưa đụng đổi theo |
| Sửa chủ nhà, tới lượt | chỉ phiên bản | được | đúng: không chạm chữ; kiểm đúng người |
| Chủ nhà, mất quyền xem | phần sửa | được | đúng: đọc chữ đang có lúc ấy, không phải lúc bấm |
| Liên hệ, chủ nhà: câu báo xung đột | bản mới của người kia | được | đúng: chữ của mình không đổi tới khi bấm một nút; đã rời thì báo tên liên hệ và chữ chưa được lưu |
| Thuế phí, đọc bảng lần đầu hay thử lại | trọn bản nháp | không: chưa có ô nào trên màn | đúng |
| Thêm dòng ở Bảng hàng | ô mã căn | được | đúng: chỉ xoá khi chữ còn như lúc gửi |
| Hộp xoá thông tin liên hệ | bản đã thấy | không: hộp khoá | đúng |

Dán ở Bảng hàng mắc dáng của mục «Mở lại lúc đang lưu»: phần xem trước so với giá trị đang bị thay. Nay nó đọc cùng bản mà ô mở ra đọc,
cho mọi cột; ca ở `undo` đo giá chào và diện tích.

### Khối cha làm gì khi hộp con báo đã xong

Thêm ngày 26/12/2026. Máy thứ hai chỉ ra lệnh quét ở trên không thấy lớp này: hộp con chờ máy chủ, rồi gọi một hàm khối cha đưa xuống
(`onDone`, `onSaved`, `done`, `close`, `refresh`…); việc đặt trạng thái hay chuyển trang nằm ở khối cha, nơi không có lần chờ nào.

`node _acceptance/canh-mot-khoi-mot-kieu/rang/late-writes.mjs --handed`

**120 lời gọi trong 33 tệp**, trên mọi tệp giao diện của kho, trừ Hộp thư và khối Zalo (hàng khác đọc), các tệp không vẽ màn, và
component có sẵn của thư viện. Lệnh lấy mọi hàm nhận qua tham số, mọi tên `on…`, và các tên `done`, `close`, `refresh`, `reload`,
`changed`, `say`… Đã đọc đủ; bảng gộp theo nơi. Cột «Nhớ lần lưu cuối»: nơi ấy có so với lần lưu gần nhất không, và so bằng gì.

| Nơi | Số lời gọi | Khối cha làm gì | Rời hộp rồi làm việc khác thì sao | Nhớ lần lưu cuối | Kết quả |
| --- | --- | --- | --- | --- | --- |
| Góc nhìn: lưu mới, đổi tên | 4 | đóng hộp, chuyển trang sang góc nhìn mới, đọc lại | trang vẫn chuyển, hồ sơ mở sau mất chữ | không cần: gửi trọn tên | **sai**, đã sửa: rời hộp thì trang ở lại; hộp còn mở mà hồ sơ có chữ thì hỏi trước; `page` |
| Góc nhìn: xoá góc đang mở | 2 | chuyển trang về Bảng hàng | hồ sơ đang gõ mất chữ, không được hỏi | không | **sai**, đã sửa: hỏi trước, và trang đọc lại không còn góc ấy thì lưới giữ nguyên; `page` |
| Danh sách Hôm nay, qua phiếu gọi | 5 | tính lại danh sách, dời con trỏ, đóng phiếu | danh sách quay về lúc bấm, căn vừa gọi xong hiện lại; con trỏ nhảy | có, theo số bản của căn | **sai**, đã sửa: tính trên danh sách đang có; con trỏ chỉ dời khi phiếu còn mở; `today` |
| Liên hệ: gộp hai hồ sơ | 2 | đóng hộp, đọc lại | đóng luôn hộp gộp mở sau; hỏng thì không ai báo | không cần: máy chủ so số bản | **sai**, đã sửa cả hai; `contacts` |
| Liên hệ: hồ sơ, ô tên, ghi chú | 13 | đọc lại; ô và phần sửa tự đóng đúng lần mở của mình | không đổi gì trên màn | có, theo số bản | đúng |
| Liên hệ: hộp xoá thông tin | 8 | sang bước kế, đọc lại | hộp khoá lúc gửi; đóng rồi thì không gọi | không | đúng |
| Chủ nhà | 6 | báo cho khung hồ sơ, đặt lại phần sửa | kiểm phần còn mở và đúng người trước khi đặt | có, theo số bản | đúng; mục trên |
| Tuỳ chỉnh sàn: thêm, đổi tên, trường riêng, ô trên lưới | 13 | báo, đọc lại danh sách | không đóng hộp mở sau | trường riêng có, theo giá trị; các hộp khác gửi trọn giá trị | hộp trường riêng **sai**, đã sửa: lần lưu đã được danh sách đọc lại thì thôi làm mốc; `saving` |
| Gán dự án cho căn chờ | 1 | bỏ mọi dấu tích | dấu tích đặt thêm trong lúc chờ mất | không | **sai**, đã sửa: chỉ bỏ dấu của căn đã gửi; `saving` |
| Nối dự án | 4 | báo, đọc lại | không đóng hộp mở sau | không | đúng |
| Thuế phí | 4 | đặt trọn bản nháp, mở khoá | mọi ô khoá lúc đang lưu, không có hộp để rời | có, máy chủ so bản đã thấy | đúng |
| Bàn giao, «Hoàn tác bàn giao» | 3 | đọc lại | «Hoàn tác bàn giao» hỏng thì không ai báo; câu lỗi hiện ở hộp mở sau | không cần: không gửi số bản, ô chọn khoá lúc đang gửi | «Hoàn tác bàn giao» **sai**, đã sửa; `saving` |
| Thành viên: mời, đổi vai, khoá, gỡ, mở khoá | 7 | báo, đọc lại, đóng hộp | đổi vai, khoá, gỡ: đóng luôn hộp mở sau; hỏng thì không ai báo | không cần: gửi trọn vai | ba hộp ấy **sai**, đã sửa; `saving` |
| Đổi người giữ căn | 1 | đóng hộp | đóng luôn hộp của căn khác mở sau; hỏng thì không ai báo | không cần: gửi kèm người giữ đã thấy | **sai**, đã sửa; `saving` |
| Hồ sơ căn: sửa, giá và trạng thái, thuộc tính, gắn sang căn khác, xác nhận, sẵn sàng rao, chế độ gọi | 19 | đọc lại; đóng đúng tấm đã gửi | không đóng tấm mở sau | có, theo số bản | đúng |
| Gỡ căn khỏi kho, từ «…» của hồ sơ | 3 | đóng hồ sơ, đọc lại | chỉ đóng khi đúng hồ sơ ấy còn mở | không | đúng |
| Ô trên Bảng hàng, dán, thêm dòng, dán thêm căn | 13 | đọc lại, đóng đúng ô | không đóng ô mở sau | có, theo số bản | đúng |
| Đăng xuất, đổi sàn | 3 | rời trang | ngoài phạm vi | không | không xét ở hàng này |
| Trình nạp tệp | 9 | đọc lại bảng, sang bước kế | chưa kết luận ở hàng này | chưa đọc | **hàng khác**: máy thứ hai đã thấy lỗi cùng dáng và mở hàng riêng |

Đọc thêm ngoài lệnh: hẹn việc ở Hôm nay chỉ lưu qua phiếu gọi; Đã gửi chỉ đọc; hộp sao chép và chia sẻ (`copy-panel.tsx`) nhớ đúng lời nhắn
của lúc chép, nên sửa lời nhắn thêm thì đóng vẫn hỏi. Hộp thư (ô viết, bộ đọc hội thoại) và hộp dán thêm căn do máy thứ hai đọc.

Danh sách đọc lại hỏng thì hộp đang mở đóng theo, mất chữ đang gõ: có sẵn trên `main`, không sửa ở hàng này, chuyển hàng riêng
`doc-lai-loi-giu-dong-cu`, chủ kho định tuyến.

### Cú thứ hai của lần bấm đúp trúng nút trong hộp hỏi

Thêm ngày 26/12/2026. Dáng lỗi: cú bấm đầu làm hiện câu hỏi, cú thứ hai rơi vào nút của câu hỏi trước khi người dùng kịp đọc. Cách chặn là khoá
chung `src/components/candidate/own-press.ts`: trong 0,6 giây từ lúc câu hỏi hiện ra, nút làm mất chữ không nhận cú bấm hay phím nào. Nút giữ chữ
lại («Ở lại», «Thôi», «Giữ bản của tôi») nhận ngay.

| Chỗ hiện câu hỏi | Nút làm mất chữ hay ghi ngay | Chặn cú thứ hai |
| --- | --- | --- |
| `record-panel.tsx`, `useLeaveAsk`: mọi phần sửa trong hồ sơ, ngăn gửi, tấm trên điện thoại | «Bỏ thay đổi» | có, sửa ở hàng này |
| `form-dialog.tsx`, `discard-changes`: mọi hộp nhập dùng chung | «Bỏ thay đổi» | có, sửa ở hàng này |
| `contacts-grid.tsx`, `contact-conflict` | «Dùng bản mới» | có, sửa ở hàng này; chặn cả ở mép nút trên điện thoại |
| `owner-part.tsx`, `owner-conflict` | «Dùng bản mới» | có, sửa ở hàng này |
| `quick-edit.tsx`, `quick-edit-ask`: giá lệch nhiều, trên điện thoại | «Đổi giá», hiện đúng chỗ của «Lưu» vừa bấm | chưa; hàng `cham-hai-lan-khong-doi-gia` sửa |
| `listing-cell-edit.tsx`, `price-ask`: ô giá trên lưới | «Đổi giá» | không cần với phím: con trỏ đứng ở «Huỷ» |
| `conflict-note.tsx` | hai nút của sửa chồng | có sẵn, 600 ms riêng; giữ nguyên vì bài đã ký của Thuế phí đo đúng cách chặn ấy |

Hộp có nút chính không lấy lại được và chạy ngay khi mở, nên cú thứ hai của lần bấm mở hộp là đủ để làm luôn việc ấy:

| Hộp | Việc | Chặn cú thứ hai |
| --- | --- | --- |
| `erase-dialog.tsx`, «Xoá dữ liệu cá nhân» | xoá tên và số của một người | có; tính giờ lại khi hộp chuyển sang người kế hoặc khi tên trong hộp vừa đổi |
| `member-dialogs.tsx`, gỡ thành viên | muốn lại thì phải mời lại | có |
| Gộp liên hệ, bàn giao, chuyển nháp sang căn khác | phải chọn người hay căn trước | không cần: chưa chọn thì nút không làm gì |
| Báo sai thông tin căn | phải gõ trước | không cần |
| Khoá thành viên, đổi vai, đổi người giữ, hoàn tác bàn giao, dán ô, dán thêm căn, đặt tên góc nhìn, hộp Tuỳ chỉnh sàn | lấy lại được | không cần |
| `use-change.tsx`, hộp xác nhận chung; `listing-cell-edit.tsx`, chuyển sang Đã bán, Đã cho thuê | xem bảng dưới | chưa; hàng riêng sau khi các hàng Zalo vào, chủ kho định tuyến |

Hai hộp để lại cho hàng riêng, việc nào làm rồi lấy lại được (đọc mã, chưa bấm thử):

| Việc | Làm rồi thì |
| --- | --- |
| Gỡ căn khỏi kho | không có đường lấy lại trên màn |
| Xoá liên hệ | không có đường lấy lại; chỉ thêm mới được |
| Xoá góc nhìn | không có đường lấy lại; phải lưu góc nhìn mới |
| Ngừng dùng một mục ở Tuỳ chỉnh sàn | không có đường mở lại trên màn; giá trị đã có trên căn vẫn giữ |
| Đã bán, Đã cho thuê | không có «Hoàn tác»; trạng thái này không lùi được |
| Gỡ chủ nhà khỏi căn | ghi lại chủ nhà được, liên hệ vẫn còn |
| Ngắt Zalo của sàn | nối lại được bằng quét mã |

Đo trên `main` (`26e7b28ff`, bài đơn vị, ngày 26/12/2026): bấm ngay khi hộp «Xoá dữ liệu cá nhân» vừa mở thì yêu cầu xoá đi luôn; hộp vừa chuyển sang
người kế thì cú bấm ấy xoá người kế. Hai lỗi có thật. Mép nút: nút của hộp này không nằm trong vùng chạm 44 px nối thêm nên không có đường ấy;
chỗ duy nhất có là «Dùng bản mới» ở Liên hệ, và ca của nó bấm cả vào mép. Ca chuột thật ở 360 và 1440: `tests/e2e-db/xoa-bam-dup.spec.ts`.

### Ô sửa và những hồ sơ đã ký nói về nó

Đối chiếu ngày 26/12/2026, sau khi hai ca ở `tests/bang-hang-du-cot-nguoi-khac.test.tsx` đỏ trên bản ghép: một lần sửa của hàng này làm Enter ở ô
chưa gõ thôi gửi, trái câu đã ký.

| Ô | Hồ sơ đã ký nói gì | Hàng này |
| --- | --- | --- |
| Ô giá, ô cột riêng ở Bảng hàng, chưa gõ | `bang-hang-du-cot` Ngoài-1, `design/behaviors.md`: bấm ra ngoài thì đóng và không ghi, Enter và Tab giữ như cũ | trái, đã sửa: Enter và Tab gửi lại giá của mình khi lần trước lưu hỏng; giá mới hơn của người khác không bị ghi đè |
| Ô ở Bảng hàng, đã gõ | `chuan-hoa-he-design` AC-7: bấm ra ngoài ghi như Enter, mỗi lần sửa ghi đúng một lần, Esc huỷ | khớp |
| «Hoàn tác» ở Bảng hàng | `bang-hang-du-cot` AC-10: chỉ về một giá trị đã từng lưu | khớp; hàng này sửa thêm lúc hai lần lưu chồng nhau |
| Ô và nút trạng thái | `khung-luoi-va-ngan-chi-tiet-3` AC-5; `design/behaviors.md`: ô tạm khoá thì nói lý do | khớp |
| Ô tên ở Liên hệ | `lien-he-tren-luoi` AC-4: một yêu cầu mang phiên bản, «Hoàn tác» trả giá trị cũ | khớp; lưu hỏng thì ô về tên thật nên Enter không có gì để gửi lại |
| Ô ở Tuỳ chỉnh sàn | `chuan-hoa-he-design-2` AC-8: Enter hoặc bấm ra ngoài ghi, Esc huỷ, bị từ chối thì khung ở lại với câu lỗi | khớp; đã rời ô rồi mới bị từ chối thì báo bằng tên ô |
| Dán vào ô | `dan-tu-excel` AC-6 | khớp |
| Phím trong danh sách của ô | `go-chu-khong-chon-nham` | khớp; ghép giữ cả hai phía |

### Cú thứ hai rơi vào thứ vừa lộ ra khi một lớp phủ đóng

Thêm chiều ngày 26/12/2026. Dáng lỗi ngược với mục trên: cú bấm đầu ĐÓNG câu hỏi, hộp hay menu, cú thứ hai rơi vào nút nằm bên dưới, thường là
«Lưu». Cách chặn là một luật chung ở `src/components/candidate/second-press.ts`, nghe một lần cho mọi màn trong ứng dụng: cú đầu bấm trong một lớp
phủ và lớp ấy đã đóng hay đang đóng thì cú thứ hai cùng chỗ trong 0,6 giây không làm gì, dù rơi vào đâu. Lớp còn mở thì mọi cú bấm vẫn ăn.
Chỉ tính lớp che trang: câu hỏi, hộp, menu. Chọn một mục trong danh sách, hay bấm trong ô bật ra cạnh nút của nó, thì cú sau ăn như ở `main`; có gõ
chữ xen giữa thì cú sau cũng ăn, trừ nút gửi ra ngoài sàn vẫn chờ. Hai điều này sửa sau khi CI của `5ca2f137b` đỏ bốn bài ở khổ điện thoại: người điền nhanh bấm mà không ăn.

| Lớp phủ | Nơi dùng | Bên dưới có nút lưu, xoá | Luật chung nhận ra | Lớp nền khi nằm trong hộp khác |
| --- | --- | --- | --- | --- |
| Câu hỏi «Bỏ thay đổi?» của hồ sơ | sửa giá, sửa căn, sửa và ghi chủ nhà, tấm Đổi giá, phiếu gọi, ngăn gửi | «Lưu», «Đổi giá» | có; ca chuột ở 360, 1440 | có sẵn |
| Câu hỏi «Bỏ thay đổi?» của hộp nhập | mọi `FormDialog` ở dòng dưới | nút chính của chính hộp ấy | có; ca chuột ở hộp xoá dữ liệu cá nhân | **thiếu**, đã thêm ở hàng này |
| Hộp nhập `FormDialog` | thành viên, bàn giao, người giữ, chuyển nháp, báo sai, đặt tên góc nhìn, Tuỳ chỉnh sàn, dán ô, dán thêm căn, đổi trạng thái trên lưới, gộp và xoá liên hệ | lưới, hoặc «Lưu» của hồ sơ khi mở từ hồ sơ | có; bài đơn vị, đóng bằng nền và bằng «Thôi» | có sẵn ở thân và chân hồ sơ; **thiếu** ở hộp mở từ «…» đầu hồ sơ trên điện thoại (chuyển nháp sang căn khác), đã thêm ở hàng này |
| Tấm trên điện thoại `BottomSheet` | Đổi giá, đổi trạng thái, phiếu gọi | nút của hồ sơ | có: cùng loại hộp với dòng trên | có sẵn |
| Hồ sơ căn trên điện thoại | cả màn | thẻ căn trên danh sách | có: là một hộp của thư viện | không nằm trong hộp nào |
| Hồ sơ căn trên màn rộng | cạnh lưới | lưới, không có nút lưu | không, và không cần: hồ sơ đứng cạnh, không che | không áp |
| Hộp xác nhận chung `use-change.tsx` | gỡ căn, gỡ chủ nhà, gỡ ảnh, đổi giá lệch nhiều, tắt kênh | «Lưu», «…» của hồ sơ | có | **thiếu** khi mở trong hồ sơ trên điện thoại, đã thêm ở hàng này; khoá bấm đúp cho nút xác nhận vẫn ở hàng riêng |
| Hộp mã `code-dialog.tsx`, tấm lọc `phone-list.tsx`, ngăn `pane-sheet.tsx`, ô tìm ⌘K | kênh Zalo, lưới, Hộp thư, khung | tuỳ màn | có khi đóng bằng nền hay nút đóng; ở ô tìm ⌘K, chọn một kết quả là chọn mục danh sách nên cú sau ăn | không nằm trong hộp nào |
| Menu | «…» của dòng và của hồ sơ, trạng thái, hiển thị, ảnh, tài khoản, đổi sàn, phí | tuỳ màn | có khi chọn một mục; bấm cạnh menu thì không, cú sau vẫn ăn | có sẵn của thư viện |
| Danh sách chọn | mọi ô chọn trong hộp nhập, hồ sơ, trình nạp tệp; nút chọn mang vai `option` ở ô sửa trên lưới | ô và nút cạnh nó | **không**: cú sau luôn ăn; riêng nút gửi ra ngoài sàn vẫn chờ | có sẵn của thư viện |
| Ô sửa bật ra trên lưới, tấm góc nhìn | `cell-editor.tsx`, `views-button.tsx`, dấu lệch thuộc tính | lưới | **không**: không che trang, thứ bên dưới vẫn thấy từ đầu | không cần |
| Lời báo nổi | «Hoàn tác» | tuỳ màn | **không**: không phải lớp phủ của thư viện; nút gửi ra ngoài sàn có dấu riêng của hàng Zalo | không áp |

Ba điều luật chọn, có ca giữ:

- **Chọn một mục của menu cũng là đóng lớp ấy.** Chỗ có hậu quả: ở điện thoại, đang ở góc nhìn đã lưu, chạm đúp một trạng thái thì
  «Lưu thay đổi» hiện ra ngay dưới thanh công cụ, đúng vùng menu vừa mở; cú sau mà ăn thì góc nhìn bị ghi đè không hỏi. Ca trên Postgres
  `tests/e2e-db/cham-dup-muc-loc.spec.ts`, ở 360 và 414: đo trước hai chỗ có chồng nhau không; không chồng thì ca ghi toạ độ rồi bỏ qua, không ép.
- **Menu hay danh sách đang mở, bấm cạnh nó: menu đóng, cú sau ngay tại đó ăn.** Rơi vào một nút thì chính cú đầu cũng bấm nút ấy, trên bản này và
  trên `main` như nhau (máy thứ hai chạy ở 360 và 1440 ngày 26/12). Lớp nền của menu trong suốt, nút ấy người
  dùng vẫn nhìn thấy từ đầu, nên không có gì vừa lộ ra. Bản trước (`f0db79cc4`) bỏ cả cú sau: người dùng bấm lại đúng nút mà màn không báo gì, trong
  khi nhánh chính nhận. Nút gửi ra ngoài sàn vẫn chờ 0,6 giây. Hộp không vẽ nền mờ vẫn là hộp. Ca đơn vị «by a press beside it» và «no backdrop drawn»
  của `layer-press.test.tsx`; ca chuột ở menu «…» của hồ sơ.
- **Bấm ở chỗ khác, hoặc cùng chỗ sau 0,6 giây, luôn ăn.** Ca đơn vị cho từng kiểu đóng; ca chuột ở menu «…» của hồ sơ.

**Người làm nhanh có mất cú bấm thật không** (cùng chỗ, trong 0,6 giây; chỗ khác thì không bao giờ mất, có ca cho từng kiểu đóng):

| Vừa làm xong | Cú kế ở đúng chỗ ấy | Vì sao giữ, hay bỏ |
| --- | --- | --- |
| Trả lời câu hỏi «Bỏ thay đổi?» | mất, phải bấm lại | giữ: lời hứa của hợp đồng; nút lộ ra thường là «Lưu» |
| Đóng một hộp nhập, một tấm, hộp xác nhận | mất, phải bấm lại | giữ: nút lộ ra có thể ghi hay xoá, và người dùng chưa thấy nó trước đó |
| Chọn một mục trong menu | mất, phải bấm lại | giữ: chạm đúp mục lọc ghi đè góc nhìn đã lưu |
| Đóng hồ sơ căn trên điện thoại rồi bấm một thẻ ở đúng chỗ × | mất, phải bấm lại | giữ như hiện nay; đo ở 360 và 414: dưới nút × chỉ có nút tìm căn của thanh đầu trang; bấm đúp thật thì chưa đo |
| Chọn một mục trong danh sách; bấm trong ô bật ra trên lưới | ăn | bỏ khỏi luật |
| Gõ chữ xen giữa, sau bất kỳ kiểu đóng nào | ăn | bỏ khỏi luật |

Cột cuối của bảng trên đo bằng `tests/mot-khoi-mot-kieu/nested.test.tsx`: hai loại hộp, mở từ đầu và từ thân hồ sơ, trên điện thoại và máy tính, mỗi lần đúng một lớp
nền và bấm vào nền thì chỉ hộp ấy đóng. Hộp thư: ngăn căn của chủ nhà chỉ có danh sách căn, không mở hộp nào trong nó.

Màn ngoài ứng dụng (`login`, `members`, `company-layer`) không có lớp phủ nào. Màn mẫu dưới `/proto` không xét.

Quét lại, chạy ở gốc kho. Lệnh đầu kê mọi lớp phủ; lệnh hai kê thứ tự vẽ mà thư viện không quản, dòng mới thì phải có trong bảng:

```
grep -rnE "<(Dialog|Sheet|Popover|DropdownMenu|Select)Content\b|<(BottomSheet|FormDialog|CommandDialog)\b|<(Dialog|PopoverPrimitive)\.Popup\b" src --include=*.tsx | grep -vE "src/components/(ui|reui)/|/proto/|\.test\."
grep -rnE "createPortal\(|<Toaster|role=.*\"dialog\"" src --include=*.tsx | grep -vE "src/components/(ui|reui)/|/proto/|\.test\."
```

## Một lần sửa bắt đầu từ đâu, và gửi với phiên bản nào (26/12)

Câu hỏi của bảng: giá trị đọc từ trước có thể được gửi kèm một phiên bản mới hơn nó không. Có thì máy chủ không thấy ai vừa
sửa, và giá trị cũ thay giá trị mới. «Đọc mã» là chưa có ca riêng.

| Nơi sửa | Bắt đầu từ | Phiên bản gửi đi | Lệch được không | Bài giữ | Phép phá |
| --- | --- | --- | --- | --- | --- |
| Hồ sơ Liên hệ | dòng và các số đã mở | của dòng lúc mở biểu mẫu | không, từ lần sửa này: số đi kèm phiên bản lúc mở, sang bản khác thì che lại và hỏi lại máy chủ | `renumbered.test.tsx` | «version · the contact's numbers…» |
| Ô tên ở bảng Liên hệ | tên ở dòng lúc bắt đầu gõ | của dòng lúc bắt đầu gõ; đi tiếp qua các lần lưu của chính người ấy | không, từ lần sửa này: xen một lần lưu của người khác thì máy chủ báo người khác vừa sửa | `renumbered.test.tsx`, `contacts.test.tsx` | «version · the name typed…» và hai phép sau nó |
| Phần Chủ nhà | tên ở dòng; số hỏi máy chủ mỗi lần sửa | của dòng lúc bấm sửa | không: số chỉ có thể mới hơn, khi ấy máy chủ báo người khác vừa sửa | `owner.test.tsx`; số đang hiện: `renumbered.test.tsx` | «version · the owner's number…» |
| Xoá tên và số | tên và số hiện trong hộp | cùng bản với thứ đang hiện | không | `press.test.tsx` | đọc mã |
| Chế độ gọi, ngăn kết quả, tấm đổi giá | ô trống hoặc giá hiện hành; chỉ gửi thứ vừa gõ | mới nhất lúc bấm | không có giá trị cũ để gửi | `price.test.tsx`, `undo.test.tsx`, `page.test.tsx` | đọc mã |
| Sửa cả hồ sơ căn | mọi ô như lúc mở; chỉ gửi ô người ấy đổi | mới nhất lúc bấm | không với ô không chạm; ô đã chạm thì giá trị vừa gõ được lưu, theo VP10-4 | `page.test.tsx` | đọc mã |
| Dự án của căn chờ khớp | dự án lúc mở, gửi kèm | gửi kèm dự án đã thấy | không: máy chủ so với dự án đã thấy | `page.test.tsx`, `du-an-cho-khop.db.test.ts` | «7 the project seen is not sent» |
| Ô của Bảng hàng, dán nhiều ô, hộp đổi trạng thái | dòng lúc mở | nhớ phiên bản lúc mở; người khác đổi từ đó thì không gửi | không | `bang-hang-du-cot-nguoi-khac.test.tsx` | đọc mã |
| Thuế phí | lịch phí lúc đọc | phiên bản của lịch ấy | không | `fee-part.test.tsx` | đọc mã |
| Lựa chọn của trường riêng | danh sách lúc bắt đầu gõ, gửi kèm | gửi kèm danh sách đã thấy | không | `layer-screen.test.tsx` | đọc mã |
| Tên góc nhìn, tên nhãn và mục ở Tuỳ chỉnh sàn, vai thành viên | giá trị hiện hành hoặc thứ vừa gõ | không có phiên bản | máy chủ nhận lần lưu cuối, như trước hàng này | đọc mã | không |

Danh sách lấy từ mọi dòng có chữ `version` ở các màn, rồi đọc từng nơi gửi:

```
grep -rnE "[vV]ersion" src/modules/{listings,contacts,company-config,workspace,sharing}/ui "src/app/(app)/settings" src/components/candidate --include=*.ts --include=*.tsx | grep -v "\.test\."
```

Lệnh ấy không thấy nơi lưu nào không gửi phiên bản; dòng cuối của bảng kê các nơi như vậy mà lượt đọc gặp, chưa chắc đủ.
