# Thiết kế · the-loai-hinh-bang-hang (hàng BHH2)

Đọc cùng `contract.md`, `evals.yaml`, sổ `decisions.jsonl` và `design-pass.md`. Hình vẽ trên Bảng hàng đang chạy với dữ liệu mẫu; `src/`
chưa đổi dòng nào.

## 1. Việc của người dùng

Đầu chủ giữ cả căn hộ và nhà phố. Khách hỏi nhà phố thì bấm Nhà phố: còn đúng nhà phố, không có cột Tầng trống. Chép địa chỉ gửi đồng
nghiệp thì người kia mở ra cùng thẻ ấy.

## 2. Bốn câu chờ chủ kho

1. **Hỏi-1, mỗi thẻ hiện cột nào.**

   | Thẻ | Khuyên: chỉ bớt cột | Lối kia: thêm cột nhà đất |
   | --- | --- | --- |
   | Tất cả | như hôm nay | như hôm nay |
   | Căn hộ | bớt Loại hình | bớt Loại hình |
   | Nhà phố, Biệt thự | bớt Loại hình, Tầng | bớt hai cột ấy, thêm Diện tích đất, Mặt tiền, Số tầng |

   Khuyên chỉ bớt. Lối kia cộng thêm cỡ 50 giờ máy (hàng 3i thêm ba cột mất 50,2), giám sát tính là không kịp 31/12; Diện tích đất và Mặt tiền
   hôm nay chỉ có số khi có người gõ tay; và góc nhìn đã lưu từ trước sẽ hiện thêm cả ba cột. Đi kèm lời khuyên: cột người dùng tự tắt thì tắt ở cả bốn thẻ (§4).
   Nói thẳng một điều: ở màn 1440, hai cột bị bớt vốn đã nằm ngoài khung nhìn đầu, nên chỉ thấy khác khi cuộn ngang hay trên màn rộng.

2. **Hỏi-2, có làm luôn hai việc gần đó không**: sàn tự đổi tên bốn loại, và tách nhà liền kề, song lập… thành thẻ riêng. Khuyên để ngoài cả
   hai. Hôm nay sàn mới đổi được tên trường (`LABELABLE_CONCEPTS`), chưa đổi được tên từng loại, và chưa có hàng nào cho việc ấy; làm sau
   thì thẻ tự đổi theo vì đọc cùng bảng chữ. Tách nhỏ hơn thì dòng công cụ hết chỗ, và dữ liệu hôm nay đã gộp chúng về Nhà phố, Biệt thự.
3. **Hỏi-3, trên máy tính mỗi thẻ có ghi số căn không.** Khuyên có khi đủ chỗ, chật thì tự bỏ số; chân bảng vẫn giữ số dòng. Câu này đổi một
   lời đã duyệt ngày 27/11: số dòng chỉ nằm ở chân bảng. Lối kia là không ghi số: đúng nguyên lời ấy và thẻ gọn hơn, nhưng muốn biết mỗi
   loại có bao nhiêu căn thì phải bấm vào từng thẻ.
4. **Hỏi-4, điện thoại và lúc chật.** Khuyên: điện thoại một nút «Loại hình» cạnh nút «Trạng thái»; máy tính chật thì bốn thẻ gọn thành nút
   ấy; chật nữa, thường là lúc mở hồ sơ trên màn 1024, thì nút nhường chỗ và loại đang lọc đọc ở dải «Đang lọc». Ngày 16/12 bạn chọn «Gọn
   một nút» cho trạng thái vì dải cũ dài thành nhiều dòng; thẻ loại hình đi cùng lối ấy khi chật, nên không bao giờ thêm dòng. Lối kia: bốn
   thẻ trên điện thoại ngay ở hàng này, như ảnh đã gửi sáng 25/12. Lối ấy mất dòng «60 dòng», ở máy 360 cắt chữ nút trạng thái khi đang
   lọc, và đổi hai tiêu chí đã ký của điện thoại; hàng gộp nút trên điện thoại sẽ làm trọn cả cụm một lần.

Không hỏi lại: thẻ đứng ở đầu dòng công cụ (chủ kho chốt 25/12 11:24).

Duyệt phạm vi là xác nhận luôn: liền kề, shophouse vào thẻ Nhà phố; song lập, tứ lập, đơn lập vào thẻ Biệt thự. Cách xếp này suy từ luật
loại hình nhà chủ kho chốt 23/12 («Sát nhau thành dãy là nhà phố; đứng riêng, ghép hai hay ghép bốn là nhóm biệt thự»); mã đã quy đúng như vậy.

## 3. Một luật theo chỗ trống

Dòng công cụ phải luôn đúng một dòng (hàng BH-4). Nhóm bên phải rộng hẹp tuỳ hồ sơ đang mở và hai nút lưu góc nhìn, nên thẻ không đoán
theo khổ màn mà theo **chỗ trống** ở bên trái:

| Chỗ trống | Dạng | Vì sao ngưỡng ấy |
| --- | --- | --- |
| từ 576 px | bốn thẻ có số căn | số hàng nghìn 430 + khe 8 + nút trạng thái dài nhất 137 |
| từ 408 px | bốn thẻ, không số | 259 + 8 + 137 |
| từ 240 px | một nút, cùng dạng với nút trạng thái | «Loại hình» 95 + 8 + «Nhiều trạng thái» 137. Chỉ «Nhiều loại hình» (130) có lúc bị cắt gọn, vì cần tới 276; tên từng loại khi ấy đọc ở chip của dải |
| hẹp hơn | phần loại hình nhường chỗ; nút trạng thái như hôm nay; loại đang chọn hiện thành chip ở dải «Đang lọc» | giữ lời đã duyệt 19/12: nút trạng thái giữ chữ để biết bảng đang lọc gì. Thêm một nút chỉ có hình (32 + 8 px) thì nút ấy còn 58 px ở chỗ 98 và 114 px ở chỗ 154, cắt chữ «Đang giao dịch» (132) |

Dưới 768 px luôn là một nút, kể cả máy 440 px, để điện thoại chỉ có một hình.

Đo 60 trạng thái trên bản đang chạy (Chromium, dữ liệu mẫu, số căn hàng nghìn; «đổi» là góc nhìn đang mở đã đổi, thêm hai nút lưu; «ghim» là hồ sơ
đứng thành cột cạnh bảng, bảng hẹp lại):

| Khổ | Cột trái | Hồ sơ | Chỗ trống → dạng | Khi góc nhìn đã đổi |
| --- | --- | --- | --- | --- |
| 1440 | mở | đóng | 691 → bốn thẻ có số | 454 → bốn thẻ |
| 1440 | mở | nổi | 412 → bốn thẻ | 243 → một nút |
| 1440 | mở | ghim | 383 → một nút | 214 → nhường |
| 1440 | gập | đóng | 916 → bốn thẻ có số | 679 → bốn thẻ có số |
| 1440 | gập | nổi | 637 → bốn thẻ có số | 468 → bốn thẻ |
| 1440 | gập | ghim | 608 → bốn thẻ có số | 439 → bốn thẻ |
| 1024 | mở | đóng | 479 → bốn thẻ | 310 → một nút |
| 1024 | mở | nổi (khổ này không ghim được) | 98 → nhường | hôm nay đã đè nhau |
| 1024 | gập | đóng | 500 → bốn thẻ | 263 → một nút |
| 1024 | gập | nổi | 323 → một nút | 154 → nhường |
| 1024 | gập | ghim | 304 → một nút | 135 → nhường |
| 768 | mở | đóng | 255 → một nút | 86 → nhường |
| 768 | mở | nổi | hôm nay đã đè nhau | hôm nay đã đè nhau |
| 768 | gập | đóng | 480 → bốn thẻ | 311 → một nút |
| 768 | gập | nổi | 173 → nhường | hôm nay đã tràn |

Mọi ca hôm nay đang một dòng thì vẫn một dòng, không đè, không cắt chữ thêm. Hai chỗ sát ngưỡng (412 và 243) nên bài đo so dạng với **chỗ
trống đọc được**, không ghim dạng theo khổ: chữ trên máy khác rộng hơn 1% là đổi mức.

Dạng của ba mức đầu làm bằng CSS (`@container` trên phần trái của dòng công cụ), nên đúng ngay lần vẽ đầu. Riêng mức cuối cần biết phần
loại hình đang ẩn để trả chip về dải: đo bằng `ResizeObserver` trên chính phần trái ấy.

## 4. Ai ẩn cột

Hai việc khác nhau cùng ẩn cột: thẻ ẩn, và người dùng ẩn. Trộn làm một thì về Tất cả không biết trả lại cột nào. Vì vậy nhớ riêng hai thứ:

- `cột người dùng ẩn`: một tập, dùng chung cho mọi thẻ. Ban đầu là các cột vốn ẩn sẵn (`HIDDEN_AT_FIRST`).
- `cột bật lại ở thẻ`: mỗi thẻ một tập, chỉ gồm cột do chính thẻ ấy ẩn.

Cột ẩn ở một thẻ = (người dùng ẩn ∪ thẻ ẩn) − bật lại ở thẻ ấy.

- «Hiển thị» đổi đúng một trong hai tập: cột do thẻ ẩn thì đổi tập thứ hai, cột khác thì đổi tập thứ nhất.
- Mở góc nhìn đã lưu có tập ẩn H ở thẻ t: người dùng ẩn = H − thẻ ẩn(t); bật lại(t) = thẻ ẩn(t) − H. Tính lại ra đúng H, nên góc nhìn thắng,
  đi thẻ khác rồi về vẫn khớp và hết báo «đã đổi».
- Không thẻ nào sáng (chỉ Đất, hay từ hai loại): thẻ ẩn là rỗng, tức các cột hôm nay.
- Dùng chung một tập vì lời đã ký là đổi lọc không đụng cột đã ẩn (`behaviors.md`, «Lọc từng cột»). Nhớ riêng từng thẻ thì «Xoá tất cả» đưa về
  Tất cả, và cột người dùng đã tắt hiện lại.
- Hai tập sống ở `inventory-grid.tsx`, nơi không dựng lại cùng vùng lưới, nên qua được lần bấm nút trạng thái. Bấm «Tất cả hàng» ở cột trái
  (`place.reopened` tăng) hay tải lại trang thì cả hai về ban đầu, như hôm nay.
- Áp bộ cột khi bấm thẻ (kể cả thẻ đang sáng), khi mở trang, khi lọc loại hình về không. Không áp khi đang tích ở ô lọc cột Loại hình: cột ấy
  mà biến mất thì danh sách đang mở mất chỗ đứng.

## 5. Chỗ đặt trong mã

| Phần | Tệp | Việc |
| --- | --- | --- |
| Luật thẻ (thuần) | `src/modules/listings/ui/type-scope.ts` (mới) | thẻ nào sáng theo bộ lọc; bộ lọc khi bấm thẻ; số căn từng thẻ (như `countByStatus`); cột thẻ ẩn, đọc `fieldsFor` của `field-set.ts`; phép tính ở §4 |
| Hình thẻ | `src/modules/listings/ui/type-tabs.tsx` (mới) | `Tabs` của kho khi đủ chỗ; dạng một nút là `DropdownMenu` cùng hình với nút trạng thái |
| Nối vào lưới | `src/modules/listings/ui/inventory-grid.tsx` | đặt trước nút trạng thái, chỉ khi bảng có cột Loại hình; giữ hai tập cột của §4 |
| Phần chung | `src/components/candidate/data-region.tsx` | phần tử đặt ở `toolbarFilter` nhận một cửa đổi ô lọc của một cột và bộ cột ẩn **tại chỗ**, cùng đường với chip và ô lọc cột; cửa ấy đợi ô đang sửa lưu xong, ô còn hỏi thì không đổi gì; `told` nhận nhiều cột; phần trái dòng công cụ thành vùng đo có tên (`flex-1 min-w-0`, giữ lớp `mr-auto`) |
| Dòng để thử | `src/modules/listings/ui/inventory-rows.ts` | thêm một giá trị cho `?sample=` (chỉ có ở bản phát triển): vài căn nhà phố, biệt thự, đất, chưa rõ loại; bộ mẫu «60 dòng» không đổi |

Không đổi `src/app/(app)/inventory/page.tsx`, `use-geo-place.ts`, `filter-address.ts`, `saved-view.ts`, `status-menu.tsx`, `status-strip.tsx`,
`ontology/`, `db/`.

Mười hai chỗ dễ sai:

- **Dựng lại vùng lưới.** Nút trạng thái đổi lọc theo đường ấy (`pickStatus`). Đo 25/12 trên bản đang chạy, đang gõ giá trong hồ sơ: bấm nút trạng
  thái thì chữ mất, không một câu hỏi, tiêu điểm nhảy về tiêu đề hồ sơ; bỏ chip, «Xoá tất cả» hay tích ở ô lọc cột thì chữ còn nguyên, kể cả khi căn
  đang mở rời bảng. Thẻ đi đường thứ hai. Dòng thêm căn ở cuối bảng nằm trong vùng ấy, nên cũng được giữ.
- **Ô đang sửa trên bảng.** Lọc tại chỗ mà dòng đang sửa rời bảng thì khung sửa mất chỗ đứng. Hôm nay cảnh ấy cần hai lần bấm ở ô lọc đầu cột; thẻ làm
  nó trong một lần. Đo 25/12 bằng một nút dựng tay đi đúng đường của thẻ: giá dùng được thì đã lưu, khung đóng, bảng đổi; chữ chưa hiểu được, hay giá
  lệch phải hỏi lại, thì khung trôi lên góc trái trên của màn, câu «đổi chứ?» không nói căn nào mà «Đổi giá» vẫn lưu. Khung sửa lưu sau khi nhả chuột
  một nhịp (`cell-editor.tsx`), nên cửa đổi tại chỗ nhường nhịp ấy, rồi xem còn ô nào mở không (`editingNow` của `data-region.tsx`, có trong bản r5 của NQ-B);
  còn thì không đổi gì. Thử luật ấy trên bản đang chạy, ba cảnh đều đúng: khung nằm đúng ô, chữ còn nguyên, trả lời xong bấm lại là đổi. Đo trên r4
  (`348bd75e4`) rồi trên r5 (`03a43d565`), ra như nhau. Còn cảnh giá dùng được, dòng đã rời bảng theo thẻ mà lần lưu bị từ chối: lời báo gọi tên căn và
  giá vừa gõ («Chưa lưu được giá chào căn 0905: 5,82 tỷ — mất kết nối mạng…»), về Tất cả thì ô đã về giá cũ. Như hôm nay, không cần thêm gì.
- **Góc nhìn cũ.** Áp thêm bộ cột của thẻ lên góc nhìn đang mở thì nó báo «đã đổi» ngay khi mở.
- **Tiêu điểm.** Bấm thẻ khi đang mở góc nhìn thì hai nút lưu hiện ra, dạng có thể đổi ngay lúc ấy: bốn thẻ gọn thành nút thì trả tiêu điểm về nút;
  phần loại hình nhường chỗ thì trả về chip của nó ở dải.
- **Lần vẽ đầu.** Bộ cột của thẻ phải tính từ địa chỉ ở máy chủ, không đợi máy khách chạy.
- **Hai lần đếm.** Số trên thẻ tính bằng cùng hàm lọc của lưới (`filterRows`), nếu không thì lệch chân bảng khi có lọc chữ hay lọc số.
- **Thẻ trong hồ sơ.** Hồ sơ căn đã có bốn thẻ (`role=tab`). Hai danh sách thẻ trên một trang phải có tên riêng cho trình đọc màn hình.
- **Mở lại từ đầu.** Mục «Tất cả hàng» dựng lại vùng lưới với lọc ban đầu: lọc loại hình mất, cột đã tắt hiện lại (đo 25/12). Hai tập cột ở §4
  nằm ngoài vùng ấy; không cho chúng về ban đầu cùng lúc thì bảng một đằng, thẻ nhớ một nẻo.
- **Hai dạng cùng có trong trang.** CSS chọn dạng, nên bốn thẻ và một nút cùng nằm trong trang, một cái ẩn bằng `display: none`. Bài đơn vị
  không đọc CSS nên thấy cả hai. Không có vùng đo (điện thoại) thì mặc định là một nút.
- **Chỗ bài cũ bám vào.** Cả phần loại hình nằm trong một phần tử `data-slot="type-scope"`: bảy chỗ của bài cũ bỏ qua nút của nó bằng đúng tên ấy
  (`rang/cau-doi.json`). Ba bài khác tìm phần trái bằng lớp `mr-auto`. Số trên thẻ không dùng tên `region-count`, `region-footer-count`. Tên nhóm
  «Loại hình» đặt ở danh sách thẻ; không thêm `role="group"` vào dòng công cụ.
- **Bài quét của NQ-B.** `tests/mot-khoi-mot-kieu/` đọc mọi tệp dưới `src/`, kể cả hai tệp mới của hàng này. Số trên thẻ viết bằng `formatCount`
  (`src/lib/format`), không `toLocaleString`; thẻ 0 căn không `disabled`; phần loại hình không tự ghi địa chỉ mà đi qua vùng lưới.
- **Bảng không có cột Loại hình.** Ba cột Loại hình, Tầng, Hướng là tuỳ chọn (`inventory-rows.ts`), và mười bài đơn vị dựng lưới không có
  chúng: không có cột thì không vẽ phần loại hình.

## 6. Chữ mới đề nghị cho `design/behaviors.md`

Viết trong cùng thay đổi với mã, trên bản r5 của NQ-B, vì NQ-B đang giữ tệp này:

- «Lọc nhanh trên dòng công cụ», thêm: «Riêng loại hình của Bảng hàng: đủ chỗ thì nút ấy bày thành bốn thẻ, đứng trước nút trạng thái; hẹp thì
  về đúng nút trên; hẹp nữa thì nhường chỗ cho nút trạng thái, loại đang chọn hiện thành chip. Lọc từ hai loại ở chỗ hẹp thì chữ «Nhiều loại
  hình» cắt gọn, tên từng loại đọc ở chip của dải.»
- Mục mới «Lọc nhanh theo loại hình (Bảng hàng)»: «Bốn thẻ Tất cả, Căn hộ, Nhà phố, Biệt thự là cùng một trạng thái với ô lọc cột Loại hình; địa
  chỉ dùng chữ lọc của cột ấy. Mỗi thẻ ghi số căn ở nơi đang mở dưới các ô lọc khác, thẻ 0 vẫn chọn được. Danh sách của nút có «Mọi loại
  hình» rồi từng loại, có Đất. Thẻ bớt cột Loại hình và cột mà bộ trường của loại ấy không có; không thêm cột; cột người dùng tự ẩn giữ ở mọi
  thẻ; mục «Tất cả hàng» và tải lại trang đưa về ban đầu. Góc nhìn đã lưu thắng bộ cột của thẻ. Đang sửa một ô trên bảng mà ô ấy còn hỏi thì
  bấm thẻ chưa đổi bảng. Điện thoại: một nút trước nút trạng thái, vùng chạm 44 px.»
- «Lọc từng cột», sau «cột ẩn» thêm: «(cột do thẻ loại hình ẩn thì hiện lại)».
- «Mở hồ sơ cạnh bảng», sau câu về nút trạng thái thêm: «và phần loại hình khi còn chỗ»; bỏ «giám sát phán tạm, chờ chủ kho xác nhận», vì chủ
  kho đã xác nhận 19/12.
- D1, sau «60 dòng» chỉ ở chân bảng, thêm: «thẻ loại hình ghi số căn của từng loại (hàng BHH2)».

## 7. Tệp chung với hàng khác

- #438 (NQ-B) sửa `data-region.tsx`, `behaviors.md`, `decisions.yaml`, `release-notes.md`; hàng này viết chồng lên bản r5 của nó. Phần nào viết lúc nào:
  bảng ở Notes của `contract.md`.
- Khe `toolbarFilter` trong `data-region.tsx`, theo dòng của r5 (`03a43d565`): khai báo ở 1032 và 1081, dải chip ở 2354 tới 2359, hàng công cụ trên điện thoại
  ở 2447 tới 2449, dòng công cụ trên máy tính ở 2649. NQ-B sửa phần mở và đóng ô ở 1177 tới 1183, 2101 tới 2119, 2571 tới 2582, 2617 tới 2627: không
  chạm dòng nào vừa kể, và cho sẵn `editingNow` mà cửa đổi tại chỗ cần đọc.
- NQ-B đổi khung hồ sơ (`record-panel.tsx`), mà các số đo ở đây lấy trên `main` trước đó. Chiều 25/12 đã đo lại trên cả hai bản ghép của NQ-B
  (14:29 `54044361d`, 16:24 `348bd75e4`): 32 ca có hồ sơ ở bảng §3 ra đúng từng số cũ; bỏ chip, tích ở ô lọc cột, «Xoá tất cả» vẫn giữ chữ đang gõ, nút
  trạng thái vẫn làm mất. Trên r5 (`03a43d565`) đo lại phần giữ chữ, vẫn vậy; 32 ca không chạy lại, vì r5 không đổi khung hồ sơ hay dòng công cụ. NQ-B còn
  đổi khung ấy lần nữa thì đo lại hai thứ này. Nếu đổi lọc tại chỗ cũng làm mất chữ thì AC-2 cần một lối khác, và phải
  báo giám sát trước khi viết.
- NQ-C (đã duyệt phạm vi, chưa bắt đầu) sẽ giữ `status-menu.tsx`, `status-strip.tsx`. Hàng này không chạm hai tệp ấy. NQ-C dựng khối «chọn một»
  dùng chung; dạng một nút của hàng này vẽ giống nút trạng thái, nên hàng nào vào sau thì đổi sang khối ấy.
- Không chạm `record-panel.tsx`, `late-answer.ts`, `add-row.tsx`, `listing-record-*`, `record-parts/**`.
- Trước khi viết mã: `/design-assembly:brief inventory`, theo luật của `.claude/rules/design-assembly.md`.

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->
### 1. Luồng

- Suôn sẻ: mở Bảng hàng → bấm Nhà phố → còn nhà phố, cột Loại hình và Tầng ẩn đi → chép địa chỉ gửi đồng nghiệp (điểm ra: vẫn ở bảng)
- Biên: căn chưa rõ loại hình và căn đất chỉ ở Tất cả; lọc hai loại thì không thẻ nào sáng, dải «Đang lọc» nói rõ; chật thì thẻ gọn thành nút
- Lỗi & quay lại: thẻ không có căn → câu «không khớp» của lưới và lối bỏ lọc; địa chỉ có mã lạ → Tất cả và lời «không áp được»

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Inventory (inventory) | Xem, lọc và sửa nhanh mọi căn đang chào | từ thanh bên, góc nhìn đã lưu, địa chỉ có lọc / tới hồ sơ căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | khung chờ của lưới, chưa có thẻ, như nút trạng thái hôm nay | chờ |
| ST-inventory-empty | inventory | câu trống của Bảng hàng, không đổi | thêm căn hoặc nạp tệp |
| ST-inventory-error | inventory | câu lỗi của lưới, không đổi | «Thử lại» |
| ST-inventory-no-results | inventory | thẻ đang sáng không có căn nào: câu chung của lưới | bỏ lọc hoặc bấm Tất cả |
| ST-inventory-dang-loc | inventory | một loại: thẻ nói, dải không lặp; Đất hay nhiều loại: chip ở dải | bỏ chip, bấm thẻ |
| ST-inventory-loc-khong-ap-duoc | inventory | mã loại hình lạ trên địa chỉ: Tất cả sáng, dải nói «không áp được» | bỏ lời nhắc |
| ST-inventory-dien-thoai | inventory | một nút loại hình cạnh nút trạng thái; thẻ căn không đổi | chọn loại |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Bấm thẻ chỉ đổi lọc Loại hình, như nút trạng thái chỉ đổi lọc Trạng thái. Tiêu điểm ở lại thẻ, chữ đang gõ dở trong hồ sơ còn nguyên.
- Bộ cột đổi khi bấm thẻ, khi mở trang, và khi lọc loại hình về không.
- Dạng một nút: không lọc thì ghi «Loại hình», một loại thì ghi tên loại (Đất cũng vậy), từ hai loại thì «Nhiều loại hình».
- Chật chỗ thì thẻ bỏ số, rồi gọn thành một nút, rồi nhường chỗ cho nút trạng thái (bảng ở §3). Người dùng chọn trong danh sách của nút, gập
  cột trái, bỏ ghim hay đóng hồ sơ thì thẻ bày ra lại.
- Bấm «Tất cả hàng» ở cột trái thì bảng mở lại từ đầu như hôm nay: thẻ về Tất cả, cột về ban đầu.
- Dưới 768 px không có cột, nên chỉ lọc đổi.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Tabs | dùng | kho đã có, bản thử cũng dùng |
| DropdownMenu kèm nút | ghép | cùng hình với nút trạng thái khi hẹp |
| DataRegion | mở rộng | khai báo tuỳ chọn; lưới khác không khai thì y như cũ |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: màn đã có, là màn mẫu của họ Lưới (`design/patterns/luoi.md`); hàng này thêm một lọc nhanh, không đổi khuôn.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Xem, lọc và sửa danh sách hàng thay cho bảng tính |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | hàng trăm trở lên |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->
