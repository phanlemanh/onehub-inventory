---
type: entity
title: ImportRun (Lần nhập)
links:
  [
    ontology/entities/ImportRun.yaml,
    ontology/entities/ImportTemplate.yaml,
    ontology/entities/PendingUnit.yaml,
    ontology/entities/CompanyWorkArea.yaml,
  ]
sources:
  [
    "_acceptance/nhap-excel/contract.md",
    "_acceptance/danh-muc-can-nhu-onehub-invest/de-xuat-nhap-la-luc-anh-xa.md",
    "docs/tri-thuc/wiki/chu-de/nhap-excel.md",
    "_acceptance/nap-tep-xoa-chu-goc/contract.md",
  ]
---

# ImportRun (Lần nhập)

## Definition

Một lần người trong sàn nạp tệp bảng tính (`.xlsx`, `.csv`) vào Bảng hàng: ai nạp, cho đầu chủ nào, dạng tệp, thêm bao
nhiêu căn, sàn học được gì từ lựa chọn của người, ô nào giữ chữ gốc, đã hoàn tác chưa. Không phải bản thân tệp — tệp được
đọc trên trình duyệt và không lên máy chủ.

## Rules

- Chữ gốc của ô không vào căn chỉ giữ có hạn (`kept`, quyết định [0116](../decisions/0116-chu-goc-cua-lan-nap-co-han.md)): mất
  khi hoàn tác lần nạp, khi sàn xoá dữ liệu cá nhân của một người bất kỳ, và sau 30 ngày. Dòng, tên cột và lý do ở lại nên số
  ô không đổi. Lần nạp đang ghi dở lúc ấy thì không ghi tiếp được, màn mời mở lại tệp. Luật ở
  `db/migrations/093_bo_chu_goc_cua_lan_nap.sql`; sàn thôi nạp thì dùng `make don-chu-goc`.

- Tệp nhiều trang: máy chọn sẵn trang có nhiều dòng căn nhất trong giới hạn số dòng (bằng nhau thì trang đứng trước),
  người đổi được trang; trang có cùng dòng tiêu đề được gộp khi người chọn và tổng số dòng còn trong giới hạn (hàng NT-A,
  `src/modules/imports/shape.ts`).
- Trang quá giới hạn không chặn cả tệp (hàng NT-I): trang dài hơn 50.000 dòng không được mở, các trang khác vẫn đọc;
  màn nêu tên, số dòng và lý do của trang không chọn được. Tệp chỉ bị từ chối khi không trang nào vừa, câu báo nêu đúng trang.
- Dòng tiêu đề được tìm trong mười dòng có chữ đầu tiên của trang, không mặc định là dòng một; dòng tên tài liệu hay dòng
  trống phía trên bị bỏ qua, người sửa được dòng máy chọn trên khối «Đọc từ tệp».
- Ô mang lỗi công thức (`#N/A`, `#REF!`, `#VALUE!`…) được đọc như ô trống có dấu riêng và giữ chữ gốc trong bản ghi lần
  nhập (`kept`, lý do `formula-error`), trừ ô nằm trong cột số thứ tự mà máy tự bỏ; dòng có ô lỗi ở cột mã căn không
  thành tin, được đếm riêng trên màn và không chặn Áp.
- Lỗi kiểu mới của Excel 365 (`#SPILL!`, `#CALC!`…) và `#ERROR!` của Google Sheets đọc đúng như vậy (hàng NT-H). Excel 365
  ghi `#VALUE!` vào ô rồi để lỗi thật ở phần khác của tệp; máy đọc phần ấy và hiện đúng chữ Excel hiện
  (`src/modules/imports/rich-errors.ts`), thiếu hay lạ thì giữ `#VALUE!`. Một trong các cột ghép thành
  mã căn có ô lỗi thì dòng ấy không thành tin.
- Khi đoán cột, ô lỗi tính như ô trống, trừ ở cột chạy liền số. Cột ấy tự bỏ khi tên là STT, Số TT, Số thứ tự, Thứ tự,
  No. hoặc #, chữ lỗi trong cột không giữ (chủ kho chốt 23/12, hàng NT-H); hoặc khi cột không tên và không có ô lỗi. Tên
  khác thì cột chờ người giữ hay bỏ, dù có ô lỗi hay không (hàng nap-tep-cot-la-cho-bam-giu).
- Năm chỗ ghép: cột, tên cột, giá trị, căn, dạng tệp; mỗi ô đúng một dấu (giữ nguyên · máy sửa · cần người · chặn) và
  một đích; còn ô chặn thì không áp được.
- Áp theo gói 200 dòng; gửi lại một gói không ghi trùng; sàn học một lần sau gói cuối.
- Mỗi gói phải là đúng phần bảng đã mở: lúc mở máy ghi dấu vân tay của tên cột, lựa chọn và từng gói 200 dòng; gói lệch
  dấu, sai chỗ hay vượt số dòng thì 409 và không ghi gì. Dòng người đã bỏ tính theo vị trí trong cả tệp.
- Nghĩa từng cột máy quyết trên cả tệp được ghim vào lần nhập lúc mở; mọi gói ghi theo đúng bản ấy, không đoán lại trên
  200 dòng của mình, nên trường riêng tạo sau gói cuối có đủ lựa chọn và giá trị của cả tệp (migration 036). Lần nhập
  mở trước migration ấy không có bản ghim: gói của nó bị trả 409 như bảng đã đổi; màn nói đã ghi bao nhiêu dòng, không mời «Thử lại», bảo tải lại trang rồi nạp lại tệp.
- Cột số hay tên chủ nhà chỉ có một lối là bỏ cột, kể cả khi mẫu nhập cũ trỏ nó đi đâu (Hỏi-12).
- Trưởng nhóm chọn Đầu chủ trên màn trước khi áp; danh sách chỉ có mã và tên (`GET /api/v1/imports/list-agents`,
  hàm `app.import_list_agents()` của migration 016). Từ migration 019, vai «của mình» gọi hàm thì chỉ thấy chính mình, và
  chỉ gắn được căn vào lần chào mình giữ. Từ migration 053, luật ấy hỏi `app.listing_kept_by_me` cho đúng lần chào đang
  gắn (`db/migrations/053_gan_can_tra_mot_tin.sql`); trước đó nó có lúc hỏi quyền lại cho mọi tin của sàn.
- Mã căn dài quá 80 ký tự và trường riêng sàn không thêm được bị chặn ở bước xem trước; máy chủ không bao giờ bỏ lặng lẽ
  một dòng hay một cột đã hứa.
- Màn Nạp tệp đứng yên ở bước của nó khi đang ghi, khi ghi dở và khi đang hoàn tác: `go()` và `choose()` trong
  `src/modules/imports/ui/import-wizard.tsx` là hai cửa chặn, chuột hay phím đều qua đó. Ghi dở thì chỉ «Thử lại» trên đúng lần nhập ấy,
  hoặc tải lại trang; ở «Xong» chỉ bước một còn mở. «Áp», «Thử lại» và «Hoàn tác» bỏ cú bấm thứ hai của một lần bấm đúp.
- Hoàn tác gỡ các căn của lần nhập chưa ai sửa, ngừng dùng những gì chính lần nhập dạy, và liệt kê căn được giữ.
  Căn chờ lần nhập học được ngừng dùng bằng một câu lệnh cho cả lần nhập (hàng NT-K2, `undoImport` trong
  `src/modules/imports/store.ts`): chỉ căn chờ chưa khớp danh mục và không còn tin nào khác; mã không đúng dạng uuid
  không khớp gì, như trước. Hoàn tác 1.600 căn chờ phải xong trong 15 giây và không chậm quá 6 lần 400 căn (Hỏi-1),
  với kết quả giống hệt mã trước khi sửa.
- Cột thuộc tính căn (diện tích, phòng ngủ, hướng, tầng, loại hình) được nhận nhưng không ghi vào căn hay danh mục
  chung: chữ gốc giữ nguyên văn trong bản ghi lần nhập (`kept`, lý do `unit-attribute`) cho hàng 3h đọc lại (G-2711-4).
- Cột giá bán và ngày bán được đọc (để hỏi khi thiếu) nhưng không ghi lên căn, vì lần chào do nhập tạo ra không ở «Đã
  bán»: chữ gốc giữ trong bản ghi lần nhập (`kept`, lý do `close-field`).
- Chữ toà chỉ ghi lên căn chờ mới mà dòng tạo ra; dòng của căn đã có giữ chữ toà nguyên văn trong bản ghi lần nhập
  (`kept`, lý do `unit-attribute`).
- Mỗi ô giữ chữ gốc (`kept`) mang `row`, `header`, `raw` (chữ như trong tệp), `why` (lý do giữ) và, khi màn xem trước
  đã hiện một giá trị cho ô ấy, `value` (giá trị máy đọc ra hay đáp án người gõ), để không mất điều màn đã hứa.
- Giá trị người chọn cho một ô của trường chọn-một mới tạo khi nhập được ghi lên căn dù người không bấm «nhớ».
- Bước Ghép cột đi theo trường chuẩn (hàng NT-B): mỗi trường sản phẩm cần biết một dòng, cột lạ chờ người giữ hay bỏ.
  Máy tự quyết khi tên cột gợi ý và giá trị ô cùng chỉ một trường; chỉ hỏi người khi hai nguồn lệch.
- Mẫu nhập khớp một phần: tệp có ít nhất một nửa tên cột trùng mẫu cũ thì các cột trùng lấy theo mẫu, cột đổi tên đi
  qua luật thường; lần áp sau ghi mẫu mới cho dòng tiêu đề mới.
- Tên cột hỏng (trống hay là một con số, như «11.5») mượn tên cùng vị trí của trang khác cùng dạng trong tệp; màn ghi
  «tên lấy từ trang …». Trang khác số cột thì không mượn.
- Mã căn ghép từ ba cột Toà · Tầng · Căn khi tệp không có cột mã căn: chỉ nhận khi đúng một dạng mã của danh mục chung
  đọc lại được cả ba phần trên mười dòng đầu; không thì hỏi người chọn cột mã căn. Lần nạp có mẫu nhập nhớ
  sẵn thì câu trả lời không đưa cột khác vào thay cột mã căn đã nhớ mà tệp có và đọc ra được mã, để «01» của tầng 14 không vào căn «01»
  của tầng 12 (`codeAgainstMemory`, `src/modules/imports/held-columns.ts`).
- Cột không vào trường chuẩn nào thì chờ, chưa thành trường riêng (hàng `nap-tep-cot-la-cho-bam-giu`,
  `src/modules/imports/held-columns.ts`): người nạp bấm giữ hay bỏ từng cột hoặc cả nhóm, còn cột chờ thì cửa mở lần nhập
  từ chối. Cột trông như của người (theo tên hoặc theo ô) được hỏi riêng, trừ cột sẽ vào trường sàn đã có: ở đó chỉ số máy hay email mới làm nó hỏi riêng. Cột trùng tên trường sàn đã có vào thẳng trường
  ấy, trừ khi trong ô có số máy hay email mà tên trường không nói tới. Lần nhập mở ở mã cũ, chưa có dấu bấm giữ
  (`pressed`), thì gói sau bị trả 409 như bảng đã đổi.
- Quá 20 trường riêng (ADR-0018): cột vượt trần cũng chờ; màn nói còn chỗ cho mấy trường và phải bỏ ít nhất mấy cột. Lần
  nhập trước hàng này giữ chữ gốc của cột vượt trần ở `kept`, lý do `field-overflow`; lý do ấy nay chỉ còn ở bản ghi cũ.
- Mọi chữ của ô ghi vào trường riêng, ghi chú hay `kept` đi qua một cửa, `cellOut` (`src/modules/imports/cell-out.ts`).
- Cửa nhập từ chối (422 `owner-column`) mọi lời gửi đưa cột chủ nhà vào bất kỳ trường nào, chuẩn hay riêng.
- Giá viết số trần (hàng NT-C): trên nửa số ô của cột giá là số từ 1 tới 100 thì các số ấy đọc là tỷ; số trần khác dưới
  một triệu thì hỏi người. Máy xét trên cả tệp và ghim vào cột lúc mở, nên lô sau đọc giống lô đầu
  (`src/modules/imports/column-facts.ts`). Riêng dưới tiêu đề trơn, khi người chưa chọn đơn vị và máy chưa nhớ gì hoặc nhớ
  Đồng, cột mà mọi số nhỏ đều viết một nhóm ba chữ số sau dấu phẩy («8,000») không tự nói là tỷ: các số ấy
  được đọc hay được hỏi y như khi viết chấm (hàng `gia-chua-ro-don-vi`).
- Đơn vị ghi ở tiêu đề cột giá (`src/modules/imports/price-header.ts`): dưới «nghìn đồng», số trần nhân 1.000 ra từ 1 tới
  100 tỷ được ghi luôn và Xem trước nói rõ; cột gõ đủ đồng dưới tiêu đề ấy vì thế bị đọc cao gấp 1.000 lần. Số trần từ 1 tới
  100 triệu dưới tiêu đề triệu, tỷ, ngoại tệ hay có chữ lạ thì hỏi; dưới tiêu đề mỗi m², số trần và ô
  tự ghi đơn vị tới 500 triệu cũng hỏi, trừ số trần khi người đã chọn đơn vị giá cả căn cho tệp.
- Máy hỏi thay vì đoán khi giá lệch quá năm lần giá ở giữa cột (cột có từ năm giá), khi Excel đã đổi chữ thành ngày, và khi
  số có đúng một nhóm chấm ba chữ số («1.250»). Mỗi ô hỏi kèm lý do; câu trả lời chỉ sửa tệp này, sàn không học.
- Ngày thiếu năm lấy năm nay; ngày xác nhận và ngày chốt lùi một năm nếu rơi vào tương lai. Năm tính theo lúc mở lần nhập.
- Một căn có ở nhiều dòng không chặn tệp: máy lấy dòng đầu, người đổi được dòng ở bước Giá trị và mã. Căn có đúng một
  tin; dòng không lấy nằm nguyên trong bản ghi lần nhập (`kept`, lý do `duplicate-unit`).
- Cách viết gộp theo nhóm (hàng NT-C2): hai chữ chung một nhóm khi chỉ khác hoa thường, dấu thanh, dấu cách thừa hay dấu
  câu không mang nghĩa; dấu mang nghĩa (`? < > + ~ ≤ ≥ % =`) giữ nhóm riêng. Cột có tập giá trị đóng hỏi một câu cho mỗi
  nhóm, trả lời bằng nút, một lần cho mọi cách viết của nhóm. Ô có thể chứa dữ liệu người hay câu nghi ngờ của NT-C không
  vào nhóm nào (`src/modules/imports/table.ts`).
- Ô nhiều nghĩa (hàng NT-C3): ô cắt ở dấu phẩy, chấm phẩy, xuống dòng, gạch chéo không nằm giữa hai số, gạch có cách hai
  bên hay chữ «và»; không cắt ở «+» hay gạch dính chữ. Phần cột đọc được vào trường của cột, phần còn lại vào ghi chú của
  tin theo thứ tự, chữ báo bán thành đề xuất «Ngừng hẳn · Chủ bán nơi khác» chờ người nhận; không chữ nào mất. Ô có dữ liệu
  người, ô giống ô bị che, ô NT-C đang hỏi không tách. Ghi chú không có trường chứa hay quá dài thì các ô góp vào nó giữ
  nguyên, đọc như trước khi tách (`src/modules/imports/split-cell.ts`, `cell-value.ts`, `split-write.ts`, `table.ts`).
  Cột có/không (hàng nap-tep-co-khong-giu-chu) đọc từ có/không cùng các chữ của tên trường đứng sau nó: «Có, chủ k nghe
  máy» ghi có vào trường và «chủ k nghe máy» vào ghi chú; chữ còn lại chỉ nhắc lại tên trường thì không thành ghi chú, kể
  cả khi tên trường có «/», «,» hay «và». Chữ báo bán đứng ngay sau, kể cả không có dấu tách, thành đề xuất, trừ khi có từ
  phủ định ngay trước. Ô hỏi người được trả lời bằng cả ô, không bằng một chữ bên trong; không chữ nào mất
  (`src/modules/imports/guess.ts`, `split-cell.ts`, `column-facts.ts`).
  Ô có/không đọc theo nghĩa (hàng nap-tep-co-khong-doc-dung-nghia): từ cùng ý đứng liền sau («chưa có», «đã có rồi») là một
  câu trả lời; ô phủ định giữ cả cụm ở ghi chú («chưa cọc»), nên ghi chú không nói ngược ô; ô mở đầu bằng «đã cọc»,
  «đã thuê» ở trường không nói chữ ấy thì trường để trống và cả ô vào ghi chú; «N/A», «n.a.», «NA» là ô trống. Chữ có
  dấu chỉ là chính nó: «đá», «cổ», «bẩn» không phải «đã», «có», «bán», ở câu trả lời, tên trường, chữ giao dịch hay chữ báo
  bán của mọi cột; chỉ chữ viết không dấu mới đọc theo chữ trần. Gạch dài và «và» nối chữ như dấu phẩy.
- Trường chọn một tạo từ tệp lấy một lựa chọn cho mỗi nhóm, cách viết nhiều ô nhất đứng đầu; pháp lý và hình thức thanh
  toán (chữ tự do) ghi cách viết nhiều ô nhất của nhóm vào tin.
- Từ điển của sàn chỉ nhớ cách viết như tệp viết, không dài quá tên trường và không có gì luật che dữ liệu che; cách viết
  lô cuối không tìm thấy nguyên văn thì không nhớ, không bao giờ nhớ bằng dạng đã bỏ dấu (`src/modules/imports/store.ts`).
- Không AI.
- Hai luật gửi của đề xuất nghĩa cột bằng AI được ghi ở `ontology/entities/ImportRun.yaml` (hàng NT-K2):
  `ai-send-allow-list` — ô chỉ đi ra nguyên chữ khi cả ô là số, ngày, mã, cụm giá trị của tập đóng hay từ trường kèm số,
  còn lại thành «[chữ]»; tối đa 8 giá trị 60 ký tự một cột; cột về người không gửi giá trị; không gọi khi dòng tiêu đề
  chưa chắc (`src/modules/imports/send-rule.ts`, `src/modules/imports/redact.ts`); `named-number-column-measure` —
  cột số là giá hay diện tích chỉ khi tên cột có từ của phép đo ấy và mọi từ khác giữ nghĩa ấy, độ lớn của số không
  quyết (`src/modules/imports/guess.ts`).
- Số dài không đi nguyên (hàng nap-tep-che-so-ngan): ô có từ 7 chữ số chỉ đi khi là ngày, hai năm liền nhau, một số tiền
  kèm đơn vị, các số nhỏ kèm đơn vị, mã căn, hay giá tròn nghìn của một cột toàn giá tròn nghìn (từ ba giá khác nhau);
  chữ O, I, l gõ thay số cũng được đếm, và số ngay sau ĐT, DT, DĐ, LH không phải mã căn. Một số máy ở bất kỳ dòng nào làm cả cột giá bị che. Tên cột có chuỗi từ 7 chữ số
  thì chuỗi ấy thành «[STK]», trừ ngày và hai năm liền nhau. Luật chỉ che thêm (`src/modules/imports/short-numbers.ts`).
- `owner-column-never-imported` (hàng nap-tep-giu-kin-chu-nha): cột mà tên nói về chủ nhà hay cách liên hệ chủ nhà thì
  không ô nào của nó vào sàn, kể cả ở dòng bị bỏ, và không thành trường nào; lời gửi ép nó vào một trường thì bị từ chối.
  Riêng tên cột vẫn nằm ở bản ghi lần nạp và mẫu nhập, để lần sau nhận ra cùng dạng tệp. Tên đọc được cả hai nghĩa thì coi
  là của chủ nhà: cột bị bỏ có tên trên màn, còn ô đã lưu thì khó gỡ. Ngoại lệ là ba danh sách đóng, vẫn vào sàn:
  cụm quen viết không dấu, đủ khoảng trắng («Ten chuong trinh», «So chua ban», «Ghi chu nhap lieu»), và từ thường tình cờ
  chứa chữ của số máy («Officetel», «Stella», «USDT», «HSĐT»), trừ khi tên cột có chữ chỉ chủ ở bất cứ đâu hoặc có chữ chỉ
  người khác đứng sát từ ấy (`src/modules/imports/targets.ts`); và 52 tên cột thường viết đúng dấu dưới một ô gộp, có
  hay không kèm đơn vị đo («Montela · Giá bán (tỷ)», `src/modules/imports/standard-columns.ts`).
  Luật này chỉ đọc tên cột, không đọc ô, nên không nhận ra hết cột về chủ nhà: «Người bán», «Email chủ», «CCCD chủ» hay
  «Chủ Trung» không bị nó chặn. Các cột ấy chờ người theo `unknown-column-waits`, và vào sàn khi người nạp bấm giữ.
- `unknown-column-waits` (hàng nap-tep-cot-la-cho-bam-giu): không trường riêng nào sinh ra từ tệp khi chưa có người bấm giữ.
  Ô có số máy thì nhận bằng `personalIn` (`src/modules/imports/personal-cell.ts`), kể cả số chỉ có thể là số máy; vì vậy cột
  trùng tên một trường chữ mà ô ghi giá trần như `8500000000` cũng bị hỏi.
- `remembered-code-column-stays`: tệp có cột mã căn mà mẫu nhập đã nhớ, và cột ấy đọc ra được mã, thì câu trả lời của người
  nạp không đưa cột khác vào thay; cột được chọn chờ, dù mã của nó ghi đủ hay thiếu (`codeAgainstMemory`,
  `src/modules/imports/held-columns.ts`). Tệp không có cột đã nhớ thì nhận cột người nạp chọn, trừ cột mà mẫu nhập đã nhớ là
  trường khác hay đã bỏ. Còn hai lối đi vòng: cột đã nhớ chỉ ghi số căn trong tầng («Trục», «Căn») mà không ghép được với
  Tòa, Tầng của tệp thì máy nhận cột người nạp chọn, kể cả mã trần; và khi người nạp bỏ cột đã nhớ thì máy ghép mã từ ba
  cột Tòa, Tầng, Căn.
- `person-cells-are-no-choices`: cột có ô mang dữ liệu người thì thành trường chữ, không có danh sách lựa chọn, dù các ô
  khác là số hay ngày. Cột đọc ra là có/không thì vẫn là có/không, kể cả cột toàn «Cô Mẫu» vì «Cô» đọc thành «có»: ô của
  người trong đó bị hỏi và không ghi vào tin. Một phép xét quyết cả hai việc, cột có bị hỏi riêng không và giữ thành kiểu gì:
  máy nghi vì chữ trong ô thì cột thành trường chữ, kể cả khi nghi nhầm, và không đổi lại được; máy không nghi thì cột giữ
  kiểu mà các giá trị nói lên. Số tiền có đơn vị, có dấu ngăn hay tròn nghìn, số lẻ và ngày giờ không bị coi là dãy số của
  người, trừ khi có hình số máy, hay là số từ chín chữ số ngăn bằng chấm hoặc phẩy mà không tròn trăm và không có chữ «đ»; cột toàn số lẻ chỉ bị nghi khi mọi ô đều có hình số máy. Cột số có ô như `012` hoặc dài hơn mười lăm chữ số cũng là trường chữ, để không mất chữ số, trừ số lẻ mà máy đọc rồi viết
  lại y nguyên, như kết quả phép chia của Excel. Máy chỉ xét chữ trong ô: tên
  trơ («Lan», «Mẫu») không phân biệt được với từ khác, nên vẫn có thể thành lựa chọn khi người nạp giữ cột.
- `learn-on-success`, phần mẫu nhập: câu trả lời mới của người nạp cho cùng các tên cột thay mẫu cũ của cả sàn, chỉ khi lần
  nạp ghi xong; hoàn tác thì mẫu trước đó trở lại (`src/modules/company-config/import-learn.ts`). Cột chưa ai
  trả lời, vì trống hay vì câu hỏi còn để mở, được ghi riêng (`auto`): tệp sau đọc lại cột ấy từ đầu, các câu khác vẫn nhớ. Cột không
  có tên không bao giờ được nhớ: lần nào cũng đọc và hỏi lại. Tệp rộng hơn 200 cột, mức một mẫu chứa được, hay có hàng tên cột quá dài để làm khoá của mẫu, ghi như thường và
  không để lại mẫu.
- `only-a-row-number-drops-itself`: máy chỉ tự bỏ cột số tăng đều khi cột không tên hoặc tên nói là số thứ tự. Dưới tên do
  máy đặt («Column1», «Cột 1») thì cột chờ, không bị đoán là giá hay diện tích theo độ lớn của số.
- Tên cột gửi đi qua luật che tên; riêng một từ thường của tiêu đề đứng sau kính ngữ thì giữ nguyên chữ, như «Ghi chú /
  Note» (`HEADER_PLAIN_WORDS` trong `src/modules/imports/known-words.ts`). Ngoại lệ chỉ ở tên cột, không bao giờ ở ô:
  `redactCell` che như trước (Hỏi-3 của hàng NT-K2).
- Bối cảnh lần nhập (`ImportContext`, hàng NT-F đặt tên ở từ điển và nhãn): dự án, phân khu, loại hàng, đơn vị giá và
  tầm áp (cả tệp, một trang, một cột); một tệp có thể có nhiều bối cảnh. Danh sách `contexts` của lần nhập đến cùng cột
  của nó ở NT-D (migration riêng của hàng ấy), vì mô hình chỉ nói cái bảng đang giữ. Bối cảnh dùng lại cho nhiều lần nạp là [vùng làm việc](company-work-area.md) của sàn.
- Chữ báo căn đã giao dịch ở cột trạng thái («Đã cọc», «Đang thuê», «Đã bán»…, một danh sách đóng) không bao giờ thành Đang
  bán nhờ từ điển của sàn; người bấm Đang bán thì chỉ có giá trị cho tệp ấy (hàng NT-S, `src/modules/imports/deal-words.ts`).
- Dòng Ngừng hẳn có đúng một lý do: của tệp, rồi của người trả lời cho dòng, rồi của đề xuất bán đã nhận (hàng NT-S,
  `src/modules/imports/table.ts`).
- Chữ trạng thái gốc vào lịch sử của căn chỉ khi mỗi phần của ô là đúng một cụm trong danh sách đóng các chữ trạng thái; ô có
  chữ khác, số hay tên thì không vào (hàng NT-S, quyết định 0100, `src/modules/imports/status-written.ts`).
- Bối cảnh của tệp (hàng NT-D): người chốt một lần dự án, phân khu, loại hình và đơn vị giá mà máy đã đoán sẵn; danh sách ấy
  (`contexts`) ghim lúc mở, mọi gói đọc cùng một bản (migration 067). Điều đoán chưa chắc mà chưa ai trả lời thì không ghi.
  Dòng chỉ có chữ giữa bảng là bối cảnh của các dòng dưới, không thành căn (`kept`, lý do `context-row`)
  (`src/modules/imports/file-context.ts`, `group-rows.ts`).
- Bảng từ chung (hàng NT-J, `src/modules/imports/shared-words.ts`): ở ba cột nội thất, loại hình và hướng, một từ mọi sàn
  hiểu như nhau («full», «villa», «south») được đọc sau cách viết riêng của sàn và trước khi hỏi người. Có từ cố ý để
  ngoài bảng vì hiểu được hai cách, như «N» (Nam hay North), «cơ bản», «LK». Ô chứa một từ ấy, dù đứng cạnh từ khác, dấu
  hay số, thì không đọc bằng bảng: «Đ/N» được hỏi, không thành Đông. Sàn đã dạy từ ấy thì phần đó đọc theo lời sàn
  (`src/modules/imports/cell-value.ts`). Thêm một từ vào bảng thì xem trước nó có nằm trong danh sách để ngoài không.
- Cột giá tên «Giá KBP» hay «Giá BP» tự nói giá chưa gồm hay đã gồm phí. Nghĩa ấy đi theo tên cột vào Giá chào bằng mọi
  đường: máy nhận ra, người chọn, mẫu nhập, tên riêng của sàn (`src/modules/imports/mark.ts`). Ô «Phí» có chữ thì thắng tên
  cột. Cột bị bỏ hay ghép vào chỗ khác thì không nói gì. Khối dán vào lưới tự khai mình là khối dán, và không suy gì từ tên cột
  của lưới. Ô «Gọi cột này là …» của hai tên này để trống sẵn, vì một sàn nạp cả hai loại tệp.
- Máy bổ sung (hàng NT-D): chỉ điền ô trống từ bối cảnh đã chốt; ô sàn đã ghi khác thì đề xuất, chưa trả lời thì giữ chữ của
  sàn; số tầng đọc trong cột hoàn thiện chỉ ghi khi người bấm «Lấy» (`src/modules/imports/supplement.ts`).
- Dòng Xem trước đã hứa mà lúc ghi không thành tin thì được nêu tên ở màn kết và ở hộp dán: số dòng, mã, lý do (hàng
  `man-ket-neu-dong-bi-bo`, `src/modules/imports/left-out.ts`). Máy lấy các dòng đã hứa trừ đi các dòng đã có tin, nên
  không dòng nào vắng; không đọc ra lý do thì nói thế. Lý do không kể tin đang giữ căn là của ai. Đọc danh sách hỏng thì
  lô vẫn đứng, và màn nói chưa đọc được đủ.

## Where in the code

`src/modules/imports/` (luật dấu, lưu lần nhập, cửa `/api/v1/imports`; ghép mã căn ở `compose.ts`, mượn tên cột ở `shape.ts`), bảng `import_runs` ở migration 015, dấu vân
tay của bảng đã mở ở migration 017. Lần chào tạo
qua cửa server của `src/modules/listings/`; phần học qua `src/modules/company-config/` và `src/modules/catalog/`.

## History

- 2026-11-17 — Thêm ở hàng 11 «Nhập Excel» (`_acceptance/nhap-excel/`), chủ kho duyệt Cổng Phạm vi.
- 2026-11-27 — Thêm hai chỗ ghép Tầng và Loại hình, giữ chữ gốc trong bản ghi lần nhập (G-2711-4, lời chủ kho «Tin rao
  giữ giá trị riêng»); Bảng hàng có nút «Nạp tệp» cho vai được nhập và liên kết trong câu trạng thái trống.
- 2026-11-27 — Sau lượt chấm 1: gói gắn với bảng đã mở (migration 017), dòng bỏ theo vị trí trong tệp, cột chủ nhà
  chỉ bỏ được, Trưởng nhóm chọn Đầu chủ trên màn, chặn mã quá dài và trường riêng bị từ chối ở bước xem trước.
- 2026-11-28 — Từ hai phát hiện của lượt chấm 1 hàng VP11: giá trị đã chọn cho trường chọn-một mới không còn mất khi
  không bấm «nhớ»; ô giá bán, ngày bán giữ chữ gốc trong bản ghi lần nhập thay vì bị bỏ.
- 2026-12-10 — Hàng NT-A «Nạp tệp đọc đúng hình dạng» (`_acceptance/nap-tep-doc-dung-hinh-dang/`): chọn sẵn trang nhiều
  căn nhất, tìm dòng tiêu đề trong mười dòng có chữ đầu, ô lỗi công thức thành ô trống có dấu; thanh bước không còn
  kéo dài bước cuối.
- 2026-12-11 — Hàng NT-B «Nạp tệp ghép cột theo chuẩn» (`_acceptance/nap-tep-ghep-cot-theo-chuan/`): bước Ghép cột theo
  trường chuẩn, mẫu nhập khớp một phần, mượn tên cột hỏng, mã căn ghép từ toà · tầng · căn, cột vượt trần giữ chữ gốc,
  cửa nhập chặn cột chủ nhà.
- 2026-12-12 — Sau lượt chấm 1 của NT-B: nghĩa cột ghim lúc mở cho mọi gói (migration 036); cột máy chưa biết và cột
  chủ nhà bị mẫu cũ đưa vào trường có dòng vàng để trả lời.
- 2026-12-17 — Hàng NT-C «Nạp tệp đọc đúng giá trị» (`_acceptance/nap-tep-doc-dung-gia-tri/`): đơn vị giá theo cả cột,
  ngày và số viết kiểu Việt, ô đáng ngờ hỏi kèm lý do, mã căn trùng chọn một dòng thay vì chặn tệp. Số điện thoại và địa
  chỉ trong ô tách sang hàng `nap-tep-so-dien-thoai-trong-o`; tới khi hàng ấy xong, ô có chúng vào tin như trước.
- 2026-12-19 — Hàng NT-C2 «Nạp tệp gộp giá trị theo nhóm» (`_acceptance/nap-tep-gia-tri-theo-nhom/`): cách viết gộp
  theo nhóm, câu hỏi nhóm trả lời bằng nút, trường chọn một tạo từ tệp một lựa chọn mỗi nhóm, từ điển nhớ từng cách viết
  như tệp viết. Sau lượt chấm 1: ô có dữ liệu người không vào nhóm, cách viết của lô trước không còn nhớ bằng dạng đã bỏ dấu.
- 2026-12-19 — Hàng NT-K2 (`_acceptance/nap-tep-ai-siet-bai-canh/`): mỗi bài canh chuỗi
  gửi Claude đỏ gọi tên chỗ hỏng khi luật nó canh bị phá (bàn chấm `rang/chay.sh` chạy ca phá trên bản sao cây); «Ghi chú
  / Note» đi ra nguyên chữ ở tên cột; hai luật gửi vào ontology; hoàn tác căn chờ một câu lệnh.
- 2026-12-22 — Hàng NT-D «Nạp tệp theo bối cảnh và máy bổ sung» (`_acceptance/nap-tep-boi-canh-va-bo-sung/`): hai khối người trả
  lời một lần, dòng tiêu đề nhóm, nhiều dự án một tệp, đơn vị giá của tệp, nguồn «Máy bổ sung»; quyết định
  [0092](../decisions/0092-boi-canh-lan-nhap-va-may-bo-sung.md).
- 2026-12-22 — Hàng NT-I «Nạp tệp có trang đầu quá dài» (`_acceptance/nap-tep-trang-dau-qua-dai/`): đếm dòng riêng từng
  trang trước khi mở (`src/modules/imports/sheet-rows.ts`), trang quá dài không chặn trang khác, câu từ chối nêu tên trang.
- 2026-12-23 — Hàng NT-S (`_acceptance/nap-tep-trang-thai-da-giao-dich/`): câu hỏi lý do ngừng một lần cho mỗi cách viết,
  chữ đã giao dịch không lên Đang bán nhờ từ điển, chữ trạng thái gốc vào lịch sử của căn.
- 2026-12-24 — Hàng `gia-so-tran-dung-don-vi` (`_acceptance/gia-so-tran-dung-don-vi/`): số trần ở cột giá đọc theo đơn vị ghi ở tiêu
  đề, nhân 1.000 dưới «nghìn đồng», hoặc hỏi; Xem trước hiện giá đã đọc và dòng tổng của ô đã nhân.
- 2026-12-24 — Hàng NT-J (`_acceptance/nap-tep-ai-gia-tri/`): bảng từ chung cho nội thất, loại hình và hướng, cùng danh sách
  từ để ngoài bảng.
- 2026-12-25 — Hàng `man-ket-neu-dong-bi-bo` (`_acceptance/man-ket-neu-dong-bi-bo/`): màn kết và hộp dán nêu từng dòng đã
  hứa mà chưa thêm được; trước đó người nạp chỉ thấy con số «Đã thêm» nhỏ hơn số đã hứa.
- 2026-12-26 — Hàng `gia-chua-ro-don-vi` (`_acceptance/gia-chua-ro-don-vi/`): ô có cả dấu chấm lẫn dấu phẩy luôn được hỏi; số
  viết một nhóm ba chữ số sau dấu phẩy mà chưa ai nói đơn vị thì hỏi như viết chấm; các số nhỏ của một cột giá hỏi một câu
  chung, trả lời một lần cho cả cột.
- 2026-12-31 — Hàng `nap-tep-cot-la-cho-bam-giu` (`_acceptance/nap-tep-cot-la-cho-bam-giu/`): cột lạ chờ người bấm giữ hay
  bỏ, thay cho tự thành trường riêng; cột có tên mà số tăng đều thôi tự bỏ, trừ tên nói là số thứ tự.
- 2026-12-31 — Hàng NT-Y (`_acceptance/nap-tep-khoa-khi-dang-ghi/`): khoá đường đổi bước lúc ghi và hoàn tác, nói vì sao, và cú bấm
  thứ hai không ghi hay gỡ gì; trước đó câu trả lời của tệp cũ về muộn đè lên tệp mới chọn.
- 2027-01-02 — Hàng `nap-tep-gia-kbp-giu-nghia-phi` (`_acceptance/nap-tep-gia-kbp-giu-nghia-phi/`): điều kiện phí của «Giá KBP»
  và «Giá BP» còn ở mọi lần nạp; trước đó chỉ lần đầu có, từ lần hai cột «Về tay» trống. Hai tên này thôi tự thành tên cột giá.
