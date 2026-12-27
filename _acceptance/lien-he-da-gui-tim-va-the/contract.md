---
schema_version: 1
feature: Đầu chủ tìm người theo tên hoặc số ngay trên Liên hệ, và đọc trọn danh sách người trên điện thoại
slug: lien-he-da-gui-tim-va-the
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [contacts]
status: approved
approved_by: Phan Le Manh
approved_at: 2026-12-25
design_doc: _acceptance/lien-he-da-gui-tim-va-the/design.md
---

# Acceptance Contract: lien-he-da-gui-tim-va-the

## Context

Hàng BH-10 của lộ trình, đợt `bo-cuc-bang-hang`, làm sau mốc 31/12. Chủ kho chốt hướng ngày 25/12 11:24 («Chốt hướng này»), rồi giao soạn lúc 17:39
(«Soạn tiếp phạm vi cho Liên hệ và Đã gửi»), và duyệt phạm vi này lúc 21:31. Các lời ở `docs/tri-thuc/raw/2026-12-25-the-bang-hang/loi-chu-kho.md`.

Hôm nay (đo 25/12 trên `03a43d565`, sàn mẫu 50 liên hệ):

- Muốn tìm một người thì gõ vào ô lọc nhỏ dưới cột Tên hoặc dưới cột Số. Ô ⌘K ở thanh trên chỉ tìm căn.
- Bên trái dòng công cụ trống: 1.147 trên 1.270 px ở khổ 1440.
- Ở điện thoại 360, bảng rộng 1.175 px trong khung 326 px: số, căn và người phụ trách đều khuất.

Hàng này theo Hỏi-1: chỉ làm Liên hệ. Phần thẻ lọc của Đã gửi thành một hàng nhỏ riêng,
làm sau ZL-8, vì ZL-8 thay cả sáu cột của màn ấy và đã có sẵn dạng thẻ điện thoại, còn thẻ «Đã mở, Chưa mở» dựa trên lượt mở link mà quyết định 0078
đã bỏ. Chủ kho nhận lối này khi duyệt.

Không migration, không cửa đọc hay ghi mới, không đổi quyền, không đổi `ontology/`. SP-1, SP-3, SP-4 không chạm. Tra số đủ dùng lại cửa
`POST /api/v1/contacts/lookup` của hàng 13a.

Từ dùng dưới đây. **Ô tìm**: ô «Tìm tên hoặc số» của Liên hệ. **Số đủ**: chuỗi đọc được thành số điện thoại mười chữ số, gõ liền, có dấu cách, dấu chấm, hay
+84. **Số dở**: từ bốn chữ số trở lên mà không phải số đủ. **Dòng chờ xoá**: liên hệ đã gỡ còn phải xoá dữ liệu cá nhân, chỉ Trưởng nhóm thấy.

## Criteria

- AC-1: Given Liên hệ có dòng, When mở ở 768, 1024 và 1440, cột thứ hai mở và gập, hồ sơ đóng, nổi và ghim, và khi toàn màn hình, Then đầu dòng công cụ bên trái có đúng
  một ô tìm, ghi «Tìm tên hoặc số»; dòng công cụ vẫn đúng một dòng, không nút nào đè nhau. Ô rộng từ 160 px; hẹp hơn thì ô thu thành một nút kính lúp cùng tên, bấm thì ô phủ cả dòng công cụ,
  còn chữ thì ô còn mở, Esc khi ô trống thì thu lại. Dưới tiêu đề Tên liên hệ và Số liên hệ không còn ô lọc; hai
  tiêu đề ấy thẳng hàng với năm tiêu đề kia. Năm cột kia vẫn lọc như hôm nay, bảy cột vẫn sắp xếp được. Vùng đang tải, trống, lỗi hay không đủ quyền thì không có ô tìm. Ở 360 và 414, ô tìm và «Lọc» chung một hàng, số dòng ở ngay dưới, trong cùng thanh ấy;
  thanh dính ở trên khi cuộn; ô cao từ 44 px, chữ 16 px để máy không tự phóng to. Ngăn «Lọc» có «Sắp theo» đủ bảy cột và bộ lọc của năm cột.
- AC-2: Given danh sách có tên và số đã biết, When gõ vào ô tìm, Then bảng còn đúng người có tên chứa chữ vừa gõ, không kể dấu và hoa thường, hoặc có
  đuôi số đang hiện kết thúc bằng một tới ba chữ số vừa gõ. Tên có chữ số thì gõ chữ số vẫn ra. Ô tìm cộng dồn với loại liên hệ đang mở ở cột thứ hai và với ô lọc của
  năm cột kia; đổi sang loại khác thì màn mở lại từ đầu, ô tìm trống, như hôm nay với ô lọc. Số dòng đếm người khớp trên tổng số, và cách sắp xếp giữ nguyên. Dòng chờ xoá: theo AC-10.
- AC-3 (cross-layer): Given một người mang số đã biết, kể cả là số thứ hai của người ấy, When gõ số đủ theo bốn cách viết, Then đúng một lệnh tra đi,
  người ấy là dòng còn lại, và ô Số hiện đúng chữ vừa gõ, như hôm nay. Trong lúc chờ, bảng nói đang tìm. Gõ tiếp trước khi có câu trả lời thì câu trả lời
  cũ bị bỏ. Chỉ nói không có ai mang số khi máy chủ trả lời đúng như vậy; ba cảnh sau có câu riêng: người ấy có nhưng bộ lọc hay loại đang mở ẩn đi, kèm nút «Bỏ lọc, giữ số»:
  bấm là còn đúng người ấy, số vừa gõ còn nguyên; người ấy có nhưng danh sách trên màn chưa có, mời tải lại trang; tra hỏng vì mất mạng, hết phiên hay quá 30 lần một phút, kèm «Thử lại».
- AC-4: Given ô tìm có chữ, When không người nào khớp, Then câu trả lời nói đúng vì sao: số dở thì mời gõ ba số cuối hoặc cả mười số; một tới ba chữ số thì nói không có số
  nào có đuôi ấy, cũng không có tên nào chứa chúng; chữ thì nói không
  có tên nào chứa chữ ấy; đang có thêm bộ lọc khác thì nói rõ là trong phần đang lọc và nêu bộ lọc ấy; danh sách
  tải thiếu thì nói thêm là danh sách đang thiếu. «Xoá lọc» và «Xoá tất cả» xoá cả chữ trong ô
  tìm; Esc trong ô chỉ xoá chữ, và tiêu điểm ở lại ô.
- AC-5 (cross-layer): Given người dùng gõ số đủ rồi mở hồ sơ, sắp xếp, lùi lại, tải lại trang, When đọc địa chỉ, lịch sử trang, `localStorage`,
  `sessionStorage`, cookie, nhật ký máy chủ và địa chỉ của mọi lệnh gọi, Then không nơi nào có số ấy hay chữ đã gõ. Số chỉ đi trong thân của lệnh tra.
  Mở hồ sơ rồi đóng hay lùi thì chữ còn nguyên; tải lại trang thì ô tìm trống. Trình duyệt không gợi lại chữ đã gõ lần trước.
- AC-6: Given đang gõ dở trong hồ sơ một người, When gõ ô tìm cho người ấy rời bảng, Then hồ sơ và chữ đang gõ còn nguyên. Given đang sửa ô tên ngay trên
  bảng, When bấm sang ô tìm và gõ, Then tên dùng được thì được gửi lưu một lần. Chừng nào ô ấy còn mở, vì tên chưa dùng được, đang lưu, hay lần lưu bị từ
  chối, thì dòng ấy ở lại bảng cùng lời báo của nó, dù không khớp chữ đang tìm. Không khung sửa nào trôi khỏi ô của nó.
- AC-7: Given điện thoại 360 và 414, When mở Liên hệ, Then mỗi người là một thẻ đọc trọn, không phải kéo ngang: tên và loại; đuôi số và căn người ấy
  đang làm chủ; người phụ trách. Tên dài thì xuống dòng, không cắt; nhiều loại thì ghi loại đầu và số loại còn lại. Màn đầu ở 360 thấy trọn từ năm
  người. Bấm thẻ thì mở hồ sơ, lùi thì về đúng chỗ, chữ tìm còn nguyên. Việc của từng người vẫn ở «…», gồm cả sửa. Khi sàn đã nối Zalo, chữ của
  cột «Zalo» (hàng ZL-4) hiện trên thẻ; chưa nối thì thẻ không có khoảng trống nào cho nó.
- AC-8: Given bàn phím và trình đọc màn hình, sáng và tối, ở 360 và 1440, When dùng ô tìm và danh sách, Then Tab tới được ô, tên ô đọc được, số dòng còn lại
  được đọc lên sau khi gõ, mỗi thẻ đọc ra đủ các dòng của nó, và axe không có lỗi nào mà màn hôm nay chưa có.
- AC-9: Given mọi màn khác dùng chung khung bảng (Bảng hàng, Đã gửi, Căn chờ khớp, các danh sách trong Cài đặt), When hàng này xong, Then chúng y như
  trước, không màn nào có thêm ô tìm. Các câu trên màn Liên hệ đang chỉ «ô lọc Số liên hệ» thì chỉ sang ô tìm. Khuôn Lưới và bảng hành vi nói rõ chỉ
  Liên hệ có ô tìm người, còn tìm căn vẫn ở ô ⌘K. Bài cũ xanh, số phép so không giảm; dòng bài cũ nào phải đổi thì ghi trước khi viết mã (Notes).
- AC-10 (cross-layer): Given Trưởng nhóm có dòng chờ xoá, When tìm, lọc hay sắp xếp, trên bảng và trên thẻ, Then dòng ấy vẫn mờ, ở trên cùng, chỉ có việc xoá, như hôm nay. Đang tìm thì số dòng không đếm nó, và khi không người nào khác khớp thì dưới nó vẫn có
  đủ các câu của AC-3 và AC-4. Gõ số đủ của một người đã gỡ thì thấy dòng chờ xoá của người ấy, và
  không có câu nói không có ai. Vai khác gõ cùng số thì không thấy dòng ấy. Hai cảnh hôm nay máy tự tra lại số còn trong ô thì vẫn tra lại, đọc từ ô tìm:
  xoá xong mà lần đọc lại danh sách hỏng, và đóng hộp xoá khi người ấy đã rời danh sách.

## Màn cùng khối

Khối đổi: khung bảng chung (`data-region.tsx`) và danh sách thẻ điện thoại (`phone-list.tsx`). Khai báo mới là tuỳ chọn; bảng không khai thì vẽ như cũ.

| Nơi dùng cùng khối | Đổi theo? | Lý do |
| --- | --- | --- |
| Liên hệ trên máy tính | đổi | ô tìm ở đầu dòng công cụ, bớt hai ô lọc đầu cột |
| Liên hệ trên điện thoại | đổi | từ bảng cuộn ngang sang thẻ |
| Bảng hàng | giữ | tìm căn ở ô ⌘K; bên trái là thẻ loại nhà và trạng thái |
| Đã gửi | giữ | theo Hỏi-1, một hàng riêng sau ZL-8 |
| Căn chờ khớp | giữ | giữ bảng, nút lọc theo tình trạng là việc của hàng NQ-C |
| Dự án chờ khớp và bốn danh sách khác trong Cài đặt | giữ | đổi sang danh sách ở hàng BH-11 |

## Coverage

Quét theo khuôn entity-feature: thứ gõ vào × kết quả × cảnh đang mở × khổ. Đối chiếu với 17 cảnh và 11 thao tác thử trên bản nháp (`design.md` §3).

- Trục thứ gõ: chữ có dấu · không dấu · một tới ba số · số dở · số đủ bốn cách viết · chữ lẫn số · trống [thước CE: mọi nhánh của `readPhone` và luật khớp
  tên] → AC-2, AC-3, AC-4.
- Trục kết quả tra số: thấy · thấy mà bộ lọc ẩn · thấy mà màn chưa có · người đã gỡ · không ai · đang chờ · hỏng · câu trả lời muộn [thước CE: bốn kết
  cục của `ContactLookup`, cộng chờ, muộn và hai cảnh có mà không hiện] → AC-3, AC-10.
- Trục đường ra của số: địa chỉ · lịch sử · bộ nhớ trình duyệt · cookie · nhật ký máy chủ · gợi ý của trình duyệt → AC-5.
- Trục thứ đang mở khi gõ: không có gì · hồ sơ đang xem · hồ sơ đang gõ dở · ô tên đang sửa (dùng được, chưa dùng được, đang lưu, bị từ chối) → AC-5, AC-6.
- Trục khổ: 360 · 414 · 768 · 1024 · 1440 × cột thứ hai mở, gập × hồ sơ đóng, nổi, ghim × toàn màn hình → AC-1, AC-7.
- Trục dòng: người thường · nhiều số · nhiều loại · tên dài · không làm chủ căn nào · dòng chờ xoá → AC-2, AC-7, AC-10.
- Trục trạng thái vùng: có dòng · không khớp · tải · trống · một phần · lỗi · không đủ quyền → AC-1, AC-4, AC-7.

Ngoài vùng quét, có tên: chép ô ra ngoài và kéo rộng cột (theo lưới như hôm nay).

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| contacts | được — tìm và đọc mọi liên hệ của sàn (AC-1 tới AC-8) | được — như Đầu chủ | được — như Đầu chủ, thêm dòng chờ xoá (AC-10) | chặn — như hôm nay |

## Đường đo

- Thước: tìm được theo tên không dấu và ba số cuối · số từ: E1 · bảo đảm bởi: AC-2
- Thước: tìm được theo số đủ · số từ: E3 · bảo đảm bởi: AC-3
- Thước: số điện thoại không vào địa chỉ trang · số từ: E3b · bảo đảm bởi: AC-5
- Thước: một ô tìm thay hai ô lọc dưới Tên và Số · số từ: E2 · bảo đảm bởi: AC-1
- Thước: Liên hệ trên điện thoại là thẻ, không kéo ngang · số từ: E2b · bảo đảm bởi: AC-7
- Thước: Bảng hàng không có thêm ô tìm · số từ: E5 · bảo đảm bởi: AC-9

## Out of scope

- Đã gửi: thẻ lọc nhanh thành hàng riêng sau ZL-8; dạng thẻ trên điện thoại đã nằm trong ZL-8 (theo Hỏi-1).
- Tìm người ở ô ⌘K của thanh trên: ô ấy vẫn chỉ tìm căn.
- Tìm theo ghi chú, email, căn đang làm chủ bằng ô tìm. Căn vẫn lọc được ở ô dưới cột Chủ nhà căn.
- Khớp tên nhảy chữ («Nguyễn An» ra «Nguyễn Văn An»): vẫn phải gõ liền nhau, như ô lọc hôm nay.
- Thẻ hay nút lọc theo loại liên hệ ở đầu bảng: bốn loại đã có ở cột thứ hai.
- Nút gọi ngay trên thẻ điện thoại: số đủ phải qua «Hiện số» trong hồ sơ, và lần mở số được ghi lại.
- Nhớ chữ đã tìm sau khi tải lại trang hay đổi loại ở cột thứ hai, hay lưu nó thành góc nhìn. Đổi loại hôm nay cũng mở lại màn từ đầu.

## Notes

**Lời đã ký bị chạm.** Hướng 11:24 đã nói rõ hai lời cũ sẽ đổi.

| Lời hôm nay | Ở đâu | Hàng này đổi gì |
| --- | --- | --- |
| «vùng không có ô tìm riêng», lọc tên ở ô dưới cột | hàng 13a `lien-he-tren-luoi`, AC-1 | Liên hệ có một ô tìm; ô dưới cột Tên bỏ |
| tra số đủ ở ô lọc dưới «Số liên hệ» | hàng 13a, AC-11 | tra ở ô tìm; lệnh tra, quyền và giới hạn 30 lần giữ nguyên |
| không chỗ nào nói vùng có ô tìm | hàng 2e `bo-o-tim-cua-vung`, AC-7; bài canh `tests/khong-o-tim.test.ts` | cho đúng một câu ở mỗi tệp khuôn Lưới và bảng hành vi, nêu tên Liên hệ; mọi câu khác vẫn đỏ |
| bên trái dòng công cụ của bảng khác Bảng hàng để trống | hàng BH-7 `luoi-mot-kieu-dong-cong-cu`, AC-1 | Liên hệ có ô tìm; các bảng còn lại vẫn trống |
| bảng không có dạng thẻ thì có «Hiển thị» ở 360 | hàng BH-7, AC-3; `tests/e2e/luoi-mot-kieu-buoc.ts` | Liên hệ thành màn có dạng thẻ, nên không còn nút ấy ở 360; luật giữ nguyên cho bảng khác |
| Liên hệ trên điện thoại là bảng cuộn trong vùng | hàng 13a; `design/patterns/luoi.md` | thành danh sách thẻ, như Bảng hàng |
| họ Lưới không có ô tìm, bài mẫu chung `o-tim-vang` | hàng 2e; `tools/e2e_templates/recipes.ts` | cho qua đúng màn `contacts`, theo tên; mọi màn Lưới khác vẫn đỏ |
| sửa tên ngay trong ô | `design/behaviors.md` đã ghi ô chỉ mở sửa từ 768 px; mã hôm nay chưa chặn ở Liên hệ | điện thoại sửa tên trong hồ sơ, đúng luật đã ghi; máy tính giữ nguyên (hàng 13a, AC-4) |

**Bài cũ phải đổi.** Tìm bằng chữ trong cả bộ bài trên `03a43d565`, chưa chạy. Mười sáu tệp chắc chắn đổi:

| Tệp | Đổi gì |
| --- | --- |
| `tests/e2e/lien-he.spec.ts`, `tests/e2e-db/lien-he.spec.ts` | chỗ gõ lọc tên, lọc số; câu đòi không có ô tìm; các ca chạy ở 360, 414 đọc thẻ |
| `tests/e2e/sua-go-xoa-du-lieu.spec.ts`, `tests/e2e/nut-do-du-tuong-phan.spec.ts` | chỗ gõ lọc tên |
| `tests/e2e-db/sua-go-xoa-du-lieu.spec.ts`, `tests/e2e-db/xoa-du-lieu-khong-sot.spec.ts`, `tests/e2e-db/dong-hop-xoa.spec.ts` | hàm gõ lọc tên, lọc số |
| `src/modules/contacts/ui/erase-item.test.tsx`, `src/modules/contacts/ui/erase-paths.test.tsx`, `tests/contacts-screen-ui.test.tsx` | chỗ gõ số vào ô lọc cột Số |
| `tests/e2e/ma-can-khong-cat.spec.ts`, `tests/e2e/bang-hang-keo-gian-cot.spec.ts` | câu đòi Liên hệ là bảng ở điện thoại |
| `tests/e2e/luoi-mot-kieu-buoc.ts`, `tests/e2e-db/luoi-mot-kieu.spec.ts` | khai Liên hệ là màn có dạng thẻ; số màn được trừ ở 360 từ 2 thành 3 |
| `tests/mot-khoi-mot-kieu/declared.ts` | thêm một dòng lý do cho ô gõ mới, như ô tìm của Hộp thư |
| `tests/khong-o-tim.test.ts` | hai câu được phép, theo bảng trên |

Ngoài ra `tools/e2e_templates/recipes.ts` cùng bài của nó: `o-tim-vang` cho qua Liên hệ; `loc-dau-cot` phải biết cột đầu của Liên hệ không còn ô lọc và đọc
được thẻ người. Năm tệp nữa mở Liên hệ ở khổ điện thoại, phải soát từng ca khi dựng:
`khung-luoi-3` (hai bản), `cot-trai-mot-kieu`, `cwv-nguoi-dung-that`, `bang-hang-cot-trai-gap`. Riêng `khung-luoi-3` đòi số dòng nằm trong thanh điện
thoại (AC-1 đã ký của hàng ấy): giữ nguyên bài, vì số dòng đứng trong cùng thanh với ô tìm.

Bản chép nguyên văn từng dòng cũ và dòng thay (`rang/cau-doi.json`, như hàng BHH2) viết ở đầu bước dựng, trước dòng mã đầu tiên. Không viết bây giờ
vì năm nhánh khác còn đang đổi chính các tệp ấy.

**Vùng tệp và thứ tự (giám sát phán 25/12).** Tệp mới: `src/components/candidate/region-search.tsx`, `src/modules/contacts/ui/contact-card.tsx`,
`contact-search.ts`. Tệp sửa: `contacts-grid.tsx`, `contacts-copy.ts`, `data-region.tsx`, `phone-list.tsx`, `region-state.tsx`, `tools/e2e_templates/recipes.ts`,
`design/behaviors.md`,
`design/patterns/luoi.md`, `design/decisions.yaml`, `design/release-notes.md`, và các bài ở bảng trên. Năm hàng khác cũng sửa một phần các tệp
này. Vì vậy viết mã sau khi BHH2, ZL-4, ZL-8a, NQ-C và hàng sửa lưới của dãy K vào `main`, trên `main` lúc ấy. Đọc lại các tệp trên nền mới trước khi
viết, rồi khai vùng từng tệp. ZL-4 là tiền đề của phần cột Zalo trong AC-7: tệp
`src/modules/contacts/ui/person-slots.tsx` do hàng ấy thêm. ZL-4 không vào `main` thì bỏ câu ấy khỏi AC-7 và bỏ E3c, báo chủ kho một câu.

**Giờ máy.** Ước 14 tới 28 giờ từ lúc bắt đầu viết mã tới vòng chấm đạt. Đây là ước, không có số đo; hàng gần giống mất 2,7 tới 58,6 giờ. Phần nặng là
sửa bài cũ ở khổ điện thoại.

**Hạng.** T2, và cần chữ ký người ở Cổng Bằng chứng: hàng sửa `tools/e2e_templates/recipes.ts`, mà `tools/**` nằm trong vùng T3 của kho. Cổng nhận hồ sơ T2
cho vùng ấy khi có người ký, nên hàng này không tự thông bằng máy được.

**Giới hạn đã biết.**

- Người có hai số: ba số cuối chỉ tìm theo số đang hiện trên bảng. Số thứ hai phải gõ đủ. Hôm nay cũng vậy.
- Trên điện thoại: màn đầu ở 360 thấy 6 người, hôm nay 12. Nguồn liên hệ và Ngày tạo không có trên thẻ, muốn đọc thì mở hồ sơ;
  ngăn «Lọc» vẫn lọc và sắp được theo cả hai. Nút «Hiển thị» để ẩn cột cũng không còn, vì thẻ không có cột.
- Ở 768, cột thứ hai kéo rộng hết cỡ (320 px) và hồ sơ cùng mở thì dòng công cụ còn 2 px, nên các nút đè nhau. Hôm nay đã vậy, hàng này không sửa;
  gập cột hay đóng hồ sơ là hết. Cột rộng như mặc định (224 px) thì AC-1 vẫn đúng.
- Lệnh tra số đủ không tự gửi khi mới gõ số dở, vì mỗi lần tra là một lần hỏi «ai mang số này» và có giới hạn.
- Hỏng sẵn từ trước: đang sửa ô tên chưa dùng được mà lọc ở **ô lọc đầu cột** khác cho dòng ấy rời bảng thì khung sửa vẫn trôi. AC-6 chỉ sửa cho ô tìm;
  lỗi ở ô lọc đầu cột đã có trong danh sách của hàng sửa phím trên lưới (dãy K).
- Bản nháp chưa thử được dòng chờ xoá và cột Zalo, vì sàn mẫu không có. Dòng chờ xoá mờ trên thẻ là việc mới của danh sách thẻ chung. Hai điều này chỉ được đo ở bài có cơ sở dữ liệu.
