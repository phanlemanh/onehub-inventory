---
schema_version: 1
feature: "Nạp tệp: cột «Giá KBP», «Giá BP» luôn ghi đúng giá đã gồm phí hay chưa, kể cả từ lần nạp thứ hai"
slug: nap-tep-gia-kbp-giu-nghia-phi
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui, api]
screens: [nhap-tep]
status: machine-cleared
approved_by: Phan Le Manh
approved_at: 2027-01-02
---

# Acceptance Contract: nap-tep-gia-kbp-giu-nghia-phi

## Context

Tên cột «Giá KBP» nói giá chưa gồm phí, «Giá BP» nói giá đã gồm phí. Máy chỉ hiểu điều đó khi nhận ra cột bằng từ điển. Lần nạp đầu, máy lưu cách ghép cột thành mẫu nhập; từ lần hai, máy nhận cột bằng mẫu nên nghĩa ấy mất.

Đo ngày 02/01/2027 qua màn thật và Postgres, ở `main` (`49c68b745`) và ở hàng «Cột lạ» (`914a5cf93`), kết quả như nhau:

- Lần đầu: 6/6 căn được ghi «Không bao phí». Lần hai, cùng tên cột, không bấm gì: 0/6 căn được ghi, cột «Về tay» trống. Giá vẫn đúng.
- Lần đầu mà người nạp bấm vào ô «Gọi cột này là «Giá KBP» trên bảng»: cũng 0/6.
- Để ô ấy như mặc định thì cột giá của cả sàn đổi tên thành «Giá KBP». Nạp tiếp tệp «Giá BP», các căn đã gồm phí cũng nằm dưới tên «Giá KBP».

Trang tối 01/01 nêu hai lỗi. Lỗi thứ hai, ô «có, gọi lại sau tết» mất phần chữ, không có trong sản phẩm: bài thử tối đó gửi thiếu phần chữ mà màn thật có gửi. Chạy lại qua màn thật ở cả hai bản trên, phần chữ vào «Ghi chú» đủ. Hàng này chỉ còn lỗi thứ nhất.

Chủ kho nhận làm hàng này ngày 01/01/2027, 16:43. Câu về ô «Gọi cột này là …» (AC-4) là câu mới; chủ kho duyệt cùng phạm vi ngày 02/01/2027.

## Acceptance Criteria

- **AC-1:** (cross-layer) Given cột «Giá KBP» hay «Giá BP» đi vào Giá chào, When nạp xong tệp, Then mọi tin mới có giá mang điều kiện phí theo đúng tên cột, «Giá KBP» là «Không bao phí», «Giá BP» là «Bao phí», và cột «Về tay» có số tính theo đúng điều kiện ấy. Đúng với mọi cách cột tới Giá chào: máy nhận ra, người chọn lại cột, mẫu nhập, tên riêng của sàn; ô «Gọi cột này là …» đánh dấu hay không, kể cả khi người nạp bỏ đánh dấu mọi ô. Đúng cả với mẫu nhập sàn đã có từ trước hàng này. Căn đang có tin trong Bảng hàng thì tệp bỏ qua, như hôm nay.
- **AC-2:** (cross-layer) Given tệp có thêm cột «Phí» ghép vào điều kiện phí, When nạp, Then ô «Phí» có chữ thì theo ô ấy; ô trống thì theo tên cột giá. Ô có chữ máy không đọc được thì máy hỏi như hôm nay; người nạp để trống câu ấy thì theo tên cột giá. Thứ tự hai cột trong tệp không đổi kết quả.
- **AC-3:** (cross-layer) Given cột «Giá KBP» hay «Giá BP» mà người nạp bỏ hay ghép vào chỗ khác, When nạp, Then không căn nào được ghi điều kiện phí từ tên cột ấy, kể cả khi một cột khác đang giữ Giá chào. Tệp có cả hai tên thì theo cột người nạp giữ lại. Các tên khác như «Giá», «Giá bao phí», «Giá chưa thuế phí» cho kết quả như trước hàng này.
- **AC-4:** Given cột tên «Giá KBP» hay «Giá BP» vào Giá chào và sàn chưa đặt tên ấy cho cột giá, When mở bước Ghép cột, Then ô «Gọi cột này là … trên bảng» vẫn hiện, và để trống sẵn. Để nguyên thì cột giá trên Bảng hàng giữ tên đang có; đánh dấu thì cột giá mang tên ấy. Sàn đã có cột giá tên «Giá KBP» thì tên ấy không đổi khi nạp «Giá BP». Các cột khác giữ ô đánh dấu sẵn như hôm nay.
- **AC-5:** (cross-layer) Given sàn đã đặt tên cột giá là «Giá KBP», When dán một khối vào dòng thêm căn của Bảng hàng, Then các căn ấy không được tự ghi điều kiện phí, như trước hàng này.

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — ô đặt tên để trống sẵn ở hai tên này, điều kiện phí được ghi đúng (AC-1, AC-4) | chặn — không có quyền nạp tệp, như hôm nay | được — như Đầu chủ (AC-1, AC-4) | chặn — không có quyền nạp tệp, như hôm nay |

## Coverage

- Trục «cột tới Giá chào bằng cách nào»: từ điển, người chọn lại, mẫu nhập, tên riêng của sàn, khối dán vào lưới. Thước: thứ tự ghép cột trong `matchColumns` (`src/modules/imports/mark.ts`) và cửa dán `src/modules/imports/ui/paste-add-plan.ts`.
- Trục «tên cột»: «Giá KBP», «Giá BP», tên giá khác. Thước: bảng `HEADER_DICTIONARY` ở `src/modules/imports/targets.ts`, chỉ hai tên mang nghĩa phí.
- Trục «cột Phí riêng»: không có, có chữ, ô trống. Trục «ô đặt tên»: để nguyên, đánh dấu, bỏ đánh dấu một ô, bỏ đánh dấu mọi ô.
- Bảng ca viết trước khi có mã: `rang/bang-ca.tsv`, mỗi dòng một kết quả mong đợi.

## Out of scope

- Căn đã nạp thiếu điều kiện phí từ trước không được sửa lại. Nạp lại tệp cũng không sửa, vì căn đang có tin thì bị bỏ qua; sàn sửa tay, hoặc hoàn tác lần nạp cũ rồi nạp lại.
- Sàn đã có cột giá tên «Giá KBP» thì tên ấy ở lại tới khi sàn đổi ở Nhãn riêng.
- Lần nạp mở trước khi bản này lên và còn dở thì ghi tiếp theo cách cũ.
- Màn nạp tệp chưa nói cho người nạp biết điều kiện phí được suy từ tên cột.
- Thêm tên cột mới mang nghĩa phí, như «Giá bao phí» hay «Giá thu về».

## Notes

- Đổi một lời đã ký: AC-3 của hồ sơ `nhap-excel` (ký 28/11/2026), «When lần nhập thành công với ô «Gọi cột này là “Block” trên Bảng hàng» để mặc định, Then sàn có nhãn riêng». Thêm «riêng cột tên «Giá KBP» hay «Giá BP» thì mặc định là không đặt tên». Ca «Block» của tiêu chí ấy không đổi. Tệp hợp đồng đã ký giữ nguyên, lời mới nằm ở đây.
- Giới hạn Ngoài-1 của `nap-tep-ghep-cot-theo-chuan` (chủ kho nhận 13/12/2026), «bấm vào ô … thì lần nhập ấy không ghi giá đã gồm hay chưa gồm phí», hết hiệu lực khi hàng này vào `main`.
- Không đổi cách lưu mẫu nhập, không migration, không đổi `ontology/`.
- Người nạp bỏ đánh dấu mọi ô thì yêu cầu gửi lên hôm nay giống hệt khối dán vào lưới. Hàng này phải cho máy chủ phân biệt hai đường ấy; không thì AC-1 và AC-5 trái nhau.
- Ảnh ở `evidence/design-pass/` chụp màn thật. Ảnh «sau khi sửa» dùng bản vá nháp, chưa phải mã của hàng; bản vá ấy chưa phân biệt được khối dán.
- Viết mã từ đầu nhánh «Cột lạ» (`914a5cf93`), không chờ NT-C4: hàng nào đạt trước vào `main` trước, hàng sau ghép rồi ghim lại. Dãy A và dãy C đã xác nhận không trùng dòng (02/01/2027). Hàng «Hỏi lại cột đã nhớ» của dãy C sửa chỗ khác trong tệp ấy.
- Hàng này phải có trên bản thật trước khi mời sàn nạp tệp thật.
- Ước khoảng 3 giờ máy từ lúc viết mã tới lúc chấm xong, chưa đo.
- Ngoài-1 (máy định tuyến 2027-01-02, đề xuất S4 known-limits): Người dùng không thấy gì khác khi nạp tệp. Nhưng luật «tên cột giá quyết định giá đã gồm phí hay chưa» chưa có trong sổ mô tả nghiệp vụ chung, nên người làm sau dễ bỏ sót hoặc hiểu khác đi. — `src/modules/imports/mark.ts`
- Ngoài-2 (máy định tuyến 2027-01-02, đề xuất S4 known-limits): Nếu sau này đổi tên gọi của Bảng hàng, người còn để trang mở từ bản cũ mà dán căn vào có thể bị ghi điều kiện phí ngoài ý muốn, không có thông báo nào. — `src/modules/imports/store.ts`
- Ngoài-3 (máy định tuyến 2027-01-02, đề xuất S4 known-limits): Người dùng không gặp gì. Người sửa phần nạp tệp về sau có thể đọc lời ghi chú cũ, hiểu sai luật ghi phí và làm hỏng lại. — `src/modules/imports/ui/column-mapping.tsx`
- Ngoài-4 (máy định tuyến 2027-01-02, đề xuất S4 known-limits): Trường hợp sàn đã lưu cách ghép cột từ trước bản này chưa được thử riêng. Nếu nó chạy sai, căn nạp vào có thể thiếu điều kiện phí mà không ai hay. — `tests/nap-tep-gia-kbp-giu-nghia-phi.test.ts`
- Ngoài-5 (máy định tuyến 2027-01-02, đề xuất S4 known-limits): Người dùng không gặp gì. Một phép tự kiểm có thể báo đạt dù chưa thật sự thử tới việc cột «Về tay» bị trống ở lần nạp thứ hai. — `_acceptance/nap-tep-gia-kbp-giu-nghia-phi/rang/pha.mjs`
- Ngoài-6 (máy định tuyến 2027-01-02, đề xuất S4 known-limits): Người dùng không gặp gì. Hai trường hợp thử cho việc dán căn vào Bảng hàng vẫn có thể báo đạt ngay cả khi cột giá bị mất. — `tests/nap-tep-gia-kbp-giu-nghia-phi.test.ts`
