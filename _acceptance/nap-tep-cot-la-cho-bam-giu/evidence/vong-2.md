# Vòng hai: dừng giữa chừng, tính là một vòng

- Commit chấm: `7b00391bd526c93da6f049a122576820ff8fd383`, bản kit 3.10.0, Mini M6-01. Mở 02:48:40, dừng 02:56:50 ngày 01/01/2027.
- Vì sao dừng: người đọc mã tìm ra hai lỗi sản phẩm nặng, tôi chạy lại được cả hai. Giám sát quyết dừng và tính là vòng hai. Còn một vòng.
- Phép đã xong, đều mã 0: E1, E4, E7, E9, E10, E11, E12, E13, E16, E17, E18, E19.
- Phép chưa có kết quả: E2, E3, E5, E6, E8, E14, E15, `make check`, build, `make e2e`, người phản bác.

## Tám mục người đọc mã nêu

| # | Mục | Mức | Có trên main? | Xử lý |
|---|---|---|---|---|
| 1 | Cột có lựa chọn dài hơn 40 chữ: màn cho giữ, cửa trả 400, tệp kẹt (AC-2) | nặng | không, do hàng này | cửa nhận lựa chọn dài bằng một ô (`target-schema.ts`) |
| 2 | Hai số máy trong một ô, số mất số 0 đầu, số bắt đầu bằng 84 tự vào trường cũ, không hỏi (AC-10) | nặng | có | dùng chung `personalIn` của `personal-cell.ts` |
| 3 | Ma trận nói 252 ca, thật ra 228 | vừa | | sửa số, thêm ca đếm |
| 4 | Ca «ô không được giữ» lọc mất đúng thứ cần đo | vừa | | bỏ bộ lọc |
| 5 | Ca «cột đã bỏ» dùng ô không bao giờ thành lựa chọn | vừa | | dùng ô thành lựa chọn, thêm đối chứng và bản phá |
| 6 | Ca «theo tên trên dòng» dùng cột có hai tên giống nhau | nhẹ | | dùng tiêu đề dài hơn tên trường, thêm bản phá |
| 7 | Ba luật chưa khai trong ontology | vừa | | khai ở `ontology/entities/ImportRun.yaml` |
| 8 | `mark.ts` dài quá 800 dòng | nhẹ | có | để lại, ghi trên thẻ ký |

## Bảng cửa vào

Lập sau khi dừng vòng: mỗi giá trị đi qua những cửa nào, cửa nhận tới đâu. Dòng in đậm là chỗ lệch.

| Tiêu chí | Người nạp gửi được | Cửa nhận | Lệch và cách xử lý |
|---|---|---|---|
| AC-1, AC-4 | cột chờ chưa trả lời, ở cửa xem trước, mở, ghi; lần nạp của mã cũ | xem trước nhận, mở và ghi trả 400, mã cũ trả 409 | không |
| AC-2 | tên cột tới 200 chữ | tên trường 40 chữ, máy cắt | **cắt giữa một biểu tượng thì lỗi 500 lúc mở**: nay cắt trọn ký tự |
| AC-2 | tên cột dài hơn 200 chữ | xem trước trả 400 | **có từ trước, để lại, ghi trên thẻ** |
| AC-2 | 1 tới 30 lựa chọn, dài tới 2.000 chữ | nay nhận tới 2.000 chữ | **trước nhận 40** |
| AC-2 | ô chữ tới 2.000 chữ | trường chữ giữ 500; dài hơn thì hỏi, và giữ chữ gốc ở bản ghi lần nạp | không |
| AC-2 | ô có nửa ký tự hoặc byte 0 | cơ sở dữ liệu không nhận | **lỗi 500 lúc mở**: nay cửa bỏ hai thứ không ai nhìn thấy ấy |
| AC-2 | ô lỗi công thức, `#REF!` | màn báo để trống, bản ghi giữ chữ | **máy chủ lại ghi `#REF!` vào trường mới**: nay để trống đúng như màn |
| AC-2, AC-6 | lần nạp sau trả lời ô lạ bằng một lựa chọn dài | nay nhận tới 2.000 chữ | **trước nhận 80** |
| AC-2, AC-6 | nhớ câu trả lời ấy | từ điển giữ 40 chữ | **dài hơn thì lỗi 500 lúc ghi**: nay dùng cho lần này, không nhớ |
| AC-2 | số lựa chọn của một cột | cả màn và cửa: tối đa 30; từ 31 giá trị khác nhau thì thành trường chữ | không |
| AC-2 | ô nhiều dòng, có tab | nhận, giữ nguyên xuống dòng | không |
| AC-2 | tổng cỡ một lần gửi | mã không đặt trần cho lần gửi; tệp tối đa 10 MB, 500 cột, 5.000 dòng. Lời giữ mang thêm danh sách lựa chọn, nhiều nhất 60.000 chữ mỗi cột | không do hàng này; trần của nơi chạy chưa đo |
| AC-3, AC-5, AC-8, AC-9, AC-11 | bấm giữ, bỏ, hỏi lại; gửi thẳng lựa chọn | cùng một luật ở ba cửa | không thấy chỗ lệch |
| AC-10 | số máy viết mọi cách | cùng luật với NT-C4 | **trước chỉ nhận một số viết trọn**: nay chắc là số máy hay chỉ có thể là số máy đều hỏi |
| AC-7, AC-12 | 87 tệp mẫu; lời của ontology và wiki | | không |

Bốn lỗi mà bảng này tìm ra thêm đều có trên main. Đã chạy trên mã `514cce87d`, qua ba cửa thật trên Postgres, ngày 01/01/2027:

| Đưa vào | main trả |
|---|---|
| Trả lời ô lạ bằng lựa chọn 90 chữ | xem trước 400 |
| Nhớ câu trả lời bằng lựa chọn 60 chữ | ghi 500 |
| Ô có nửa ký tự, ô có byte 0 | mở 500 |
| Tên cột cắt giữa một biểu tượng | ghi 200, nhưng mọi ô của cột không vào đâu, không lời báo |
| `#REF!`, `#N/A` ở cột thành trường chữ | ghi 200, trường nhận nguyên chữ ấy |

## Bài sinh dữ liệu

- `tests/nap-tep-cot-la.test.ts`: hơn 700 cách viết một, hai, ba số máy trong một ô, có đối chứng là số tiền, diện tích, năm.
- `tests/db/nap-tep-cot-la.db.test.ts`: tên cột và ô quanh từng mức trần, một chữ dưới và một chữ trên, qua ba cửa thật. Cột giữ được thì Áp phải qua; giá trị trong tin bằng giá trị màn đã báo; không ô nào mất.

## Hệ quả đã biết

- Trường chữ của sàn mà ô ghi giá trần như `8500000000` thì cột bị hỏi: trong ô chữ không phân biệt được với số máy. Hỏi thừa, không mất gì.

## Bốn người đọc độc lập, trước vòng ba

Giám sát đòi thêm bước này: người đọc không biết ai đã tìm ra gì, đọc mã rồi chạy thử. Còn ra lỗi sản phẩm thì chữa và cho người mới đọc lại, chưa mở vòng.

Hai người đầu đọc bản trước khi ghép NT-Y. Họ tìm ra, tôi chạy lại được:

| Lỗi | Tiêu chí | Có trên main? | Xử lý |
|---|---|---|---|
| Cột số máy hay căn cước được giữ thành trường số, mất số 0 đầu; một số máy giữa các ngày thì ô không vào trường | AC-11, AC-2 | có trường số, nhưng main không hỏi | cột có ô của người thành trường chữ; số không ghi lại được nguyên chữ cũng vậy |
| Đổi câu trả lời thì lần sau vẫn theo câu cũ | AC-6 | có | mẫu mới thay mẫu cũ khi lần nạp ghi xong; hoàn tác thì mẫu trước trở lại |
| Mẫu của tệp gần giống thắng mẫu của chính tệp | AC-6 | có | bằng điểm thì mẫu đúng tệp đi trước |
| Cột không tên không được nhớ, sinh trường thứ hai | AC-6 | có | nhớ theo vị trí, chỉ khi mọi tên cột giống hệt |
| «Số TT», «Số thứ tự» bị hỏi có phải Pháp lý | AC-9 | có | tên nói số thứ tự thì đọc ô trước |
| Bốn cột chờ mà còn hai chỗ, màn không nói | AC-2 | không, do hàng này | đếm cả hai nhóm |
| Cột trống lần trước, có chữ lần này: bỏ, không báo | | có | mẫu ghi riêng cột máy tự bỏ |
| Trường «HSĐT», «Giá USDT» nhận số máy không hỏi | AC-10 | có | bỏ các từ ấy khỏi chữ chỉ số máy |
| Cột «0,5 · 0,75 · 1,2» bị đoán là có/không (tự tìm, khi viết đối chứng) | AC-2 | có | số có phần lẻ không phải có hay không |

Giám sát hỏi thêm về luật mã căn: cột được nhận khi bốn phần năm số mã ghi đủ, vậy phần còn lại đi đâu? Mã cũ của hàng cho các dòng ấy vào căn trùng mã. Nay mỗi dòng như vậy bị giữ riêng.

Người đọc thứ ba đọc bản đã ghép NT-Y, không biết hai người trước tìm ra gì:

| Lỗi | Tiêu chí | Có trên main? | Xử lý |
|---|---|---|---|
| Cột «Column1» chứa số thứ tự thành giá tỷ đồng hay diện tích, không hỏi | do hàng này | không, main tự bỏ | số đếm tăng dưới tên máy đặt thì chờ |
| Còn một câu hỏi để mở thì quên mọi câu đã trả lời; tên dài sinh trường thứ hai | AC-6 | quên thì có, trường thứ hai thì không | ghi mẫu cả khi còn câu mở, đánh dấu câu ấy là chưa ai trả lời |
| «Lan», «Mẫu» dưới «Chủ Trung» thành lựa chọn | AC-11 | có | tên cột nói về người thì là trường chữ |
| Cột STT đã nhớ bị hỏi lại khi tệp sau lọc dòng | do hàng này | không | tên nói số thứ tự là câu trả lời |
| Hai người cùng tạo một trường mới: người sau lỗi máy chủ ở đợt cuối | không | có | ghi hạn chế |
| Số máy giữ vào trường số đã có thì mất số 0 đầu | không | có | ghi hạn chế |

Chạy rộng sau đó tìm ra một lỗi của chính bản chữa: ngày `08/05/2026` lẫn trong cột số làm cả cột thành chữ. Đã chữa.

Người đọc thứ tư đọc cùng bản với người thứ ba:

| Lỗi | Tiêu chí | Có trên main? | Xử lý |
|---|---|---|---|
| Hai cột cùng tên, một cột trống: nạp lại thì cả hai bị chặn | AC-6, do hàng này | không | cột chưa ai trả lời không theo tên vào trường mà mẫu đã giao cho cột kia |
| Tệp có quá nửa cột không tên không tự nhận ra: hỏi lại, mỗi lần đề nghị một trường mới | AC-6 | có, và không hỏi | mọi tên cột giống hệt là đủ để nhận |
| Họ tên lẫn trong cột số, ngày, có/không: cột giữ kiểu ấy, ô tên không vào trường | AC-11 | có | thành trường chữ |
| Cột «Khu» đã bỏ mà chữ vẫn nằm trong bối cảnh của lần nạp (`import_runs.contexts`) | không | có | ghi hạn chế |
| Đồng nghiệp tạo trường cùng tên, hay lấp chỗ thứ 20, giữa lúc mở và đợt cuối: lỗi máy chủ | không | có | ghi hạn chế, chung với lỗi hai người cùng ghi |
| «Giá KBP» lần nạp thứ hai mất nghĩa chưa gồm phí bảo trì | không | có | ghi hạn chế |
| Câu báo dòng mã trần không đúng lý do | không | không | đã khai |

Bài sinh mọi tổ hợp hai và ba cột rồi nạp lại hai lần (E8) giữ cả nhóm lỗi «nạp lại vẫn hỏi».

Người đọc thứ năm và thứ sáu đọc cùng một bản đứng yên (băm `ee2ce54ac2556f5f`), không biết kết quả của nhau:

| Lỗi | Ai thấy | Tiêu chí | Có trên main? | Xử lý |
|---|---|---|---|---|
| Nạp lại lần hai: dòng mã trần bị giữ ở lần một nay vào căn tầng khác | cả hai | không | có, khi sàn đã nhớ cột ấy | gỡ phần nhận cột mã căn mới |
| Dòng để trống ô Tòa, Tầng: mã trần được coi là mã đủ | cả hai | không | không, main bỏ qua lựa chọn | gỡ cùng phần trên |
| Mã đủ bên cạnh ô «Tầng 12», «Tòa A» lại bị từ chối; nút chọn căn không có tác dụng | thứ sáu, thứ năm một nửa | không | không | gỡ cùng phần trên |
| Cột không tên nhớ theo vị trí: số thứ tự ghi thành diện tích | thứ năm | AC-6 | không, main tự bỏ | gỡ phần nhớ cột không tên |
| «Cơ cấu căn», «Ghi chú», «Có thang máy» mất danh sách lựa chọn vì chữ trong tên cột | cả hai | AC-2 | không | gỡ phần đoán người theo tên cột |

Bốn lỗi nặng do hàng này sinh ra, nên theo điểm dừng đã hẹn với giám sát thì gỡ ba phần gây lỗi, không vá tiếp. Không ai trong hai người thấy lỗi ở phần còn giữ: câu trả lời mới thay câu cũ, hoàn tác, câu còn để mở.

Sau khi gỡ, đo cùng một tệp trên bản này và trên main:

| Ca | Sau khi gỡ | Trên main |
|---|---|---|
| Sàn nhớ «Mã căn», người nạp chọn «Ký hiệu» có một mã trần `01` tầng 14 | cột chờ, 0 tin | bỏ qua lựa chọn, sáu tin theo «Mã căn» |
| Như trên, dòng mã trần để trống Tòa, Tầng | cột chờ, 0 tin | bỏ qua lựa chọn, sáu tin theo «Mã căn» |
| Sàn đã nhớ «Ký hiệu», hay chưa nhớ gì | `01` tầng 14 vào căn `01` tầng 12 | như vậy; thuộc hàng «mã căn thiếu tòa hoặc tầng» |
| Tệp đổi tên cột mã, người nạp chọn cột mới | năm tin, đúng mã | như vậy |

## Sau khi gỡ: người đọc thứ bảy, và lỗi bài Postgres bắt được

Người đọc thứ bảy đọc bản đã gỡ (băm `685d0cdcb3fe4a10`): không lỗi nặng. Người ấy và người thứ sáu cùng thấy một chỗ kẹt: chọn cột mã căn khác rồi chọn lại cột sàn đã nhớ thì màn vẫn chặn. Đã chữa ở `moveTo` (`src/modules/imports/ui/column-mapping.tsx`), kèm một bài và một bản phá.

Lúc 06:40 ngày 1/1, hai bài Postgres đã ký đỏ trên băm ấy: `nhap-tep-co-khong-doc-dung-nghia` (4 trên 20 ca) và `nhap-tep-co-khong-giu-chu` (8 trên 16 ca). Lỗi do quyết định 22 của chính hàng này: cột có/không lẫn ô của người bị đổi thành trường chữ, nên số máy vào thẳng tin.

Nạp thử 60 lượt rồi đọc lại từ tin, sau khi chữa:

| Kiểu cột | Cột mới, bấm giữ | Trường sàn đã có |
|---|---|---|
| Có/không | vẫn là có/không; ô của người không vào tin, nằm ở «Cần người» | như cột mới |
| Số, ngày | thành trường chữ, hỏi riêng; giữ thì ô vào tin | ô không vào tin |
| Lựa chọn | thành trường chữ, hỏi riêng; giữ thì ô vào tin | ô không vào tin |
| Chữ | hỏi riêng; giữ thì ô vào tin | số máy, email hỏi riêng; họ tên không hỏi riêng |

Không kiểu nào để số máy vào tin mà không hỏi. Chỉ cột chữ sàn đã có nhận họ tên mà không hỏi riêng; chủ kho đã nhận ở AC-3. Hai bài đã ký giữ nguyên từng chữ.

Người đọc thứ tám, chưa biết kết luận nào, đọc riêng hai chỗ chữa này (băm `e9e40f788b92e977`). Mọi ca đều chạy lại trên bản chính `f06082e15`:

| Lỗi | Tiêu chí | Có trên main? | Xử lý |
|---|---|---|---|
| «Cô Mẫu», «Cô Thử» đọc thành «có»: giữ cột thì không ô nào vào tin | không: AC-11 nói cột có/không giữ kiểu, ô của người không vào tin | có | thử cho thành trường chữ rồi gỡ ra: cột `co sổ`, `chua có sổ` kèm số máy khi ấy cũng thành chữ và số máy vào tin |
| Đổi chéo hai cột khi bảng chưa vẽ lại: mất lời chọn đầu | không | có | ghi hạn chế |
| Chọn lại cột «Căn»: thôi ghép Tòa, Tầng, 12 căn còn 4 tin | không | có | ghi hạn chế; thuộc hàng «mã căn thiếu tòa hoặc tầng» |
| «Giá KBP» chọn lại thì mất nghĩa chưa gồm phí | không | có | ghi hạn chế |
| «có, Trịnh Văn Mẫu»: tên vào ghi chú; họ ngoài danh sách có thể thành lựa chọn | AC-11, tên máy không nhận ra | có | ghi hạn chế |
| «Tệp không có» không làm gì ở hàng máy đang hỏi | không | có | ghi hạn chế |
| Chín chữ số trong cột ngày, cột số: cột giữ kiểu | AC-11 | có | luật ontology nói đúng điều máy làm; ghi hạn chế |

`make check` lúc 07:33 đỏ một ca cũ, `tests/nhap-excel-hoc.test.ts`: phần ghi mẫu hỏi cơ sở dữ liệu trước khi ghi. Nay ghi trước, chỉ gỡ mẫu cũ khi bị báo trùng; bài cũ giữ nguyên.

Người đọc thứ tám đọc nốt hai chỗ vừa chữa (băm `2217732606b6c96e`), tìm ra một lỗi nặng do chính chỗ chữa «Cô Mẫu» sinh ra:

| Ca | Kết quả | Xử |
|---|---|---|
| Cột `co sổ`, `chua có sổ`, `co sổ đỏ`, `chua có sổ`, `co sổ`, `chị Mẫu 0900000001` | cột thành trường chữ, số máy vào tin | **gỡ chỗ chữa**. AC-11 đã duyệt: cột có/không giữ kiểu, ô của người không vào tin. Nay cột là có/không, không ô nào vào tin, cả sáu ô ở mục «Cần người» |
| Cột `Cô Mẫu`, `Cô Thử`, `Cô Mẫu Hai` | sau khi gỡ: trường có/không, không ô nào vào tin, cả ba ô ở mục «Cần người» | như bản chính; ghi hạn chế |
| Mẫu đang dùng bị ngừng đúng lúc lần nạp ghi | câu trả lời của lần ấy không được nhớ | chỉ dựng được bằng cách chèn lệnh; ghi hạn chế |
| Cột `CO MAU`, `CO THU`, `CO LAN` | `MAU`, `THU`, `LAN` vào ghi chú | bản chính y hệt; ghi hạn chế |

`make check` lúc 07:52 đỏ `tests/mot-lan-luu/doors.test.ts`: phần ghi mẫu gọi lệnh ghi ở hai chỗ, sổ của bài khai một. Nay một chỗ gọi; bài và sổ giữ nguyên.

Đo lại sau khi gỡ (băm `acad6cb8ba315e87`): 60 lượt nạp giống bảng trên từng dòng. Tên nằm trong ghi chú của tin không có trong chữ «Chép cho khách» và thẻ căn Zalo, đo trên tám tin.

## Lượt thử trên trình duyệt trước vòng ba

Commit `b8bf4a8c8`, Mini M6, ngày 1/1/2027. Ca «cot la (4)» đỏ ở cả hai khổ với câu «a long choice runs out of the page»: nút của một
lựa chọn 311 chữ rộng tới 2300 điểm. Trước hàng này cửa từ chối lựa chọn dài, nên chỗ tràn chưa từng lộ.

Viết thêm ca «cot la (5)» quét mọi bước của màn nạp với tên cột 200 chữ và lựa chọn 2.000 chữ không dấu cách. Chạy trước khi sửa, ca đỏ
ở ba chỗ nữa, khổ 1024 và 1440:

| Chỗ | Mép phải của chữ ở khổ 1024 | Nay |
|---|---|---|
| Nút trả lời ở bước Giá trị | 2300 (ca 4) | xuống dòng trong nút |
| Nút «hỏi lại» của cột đã bỏ | 1701 | xuống dòng trong nút |
| Câu nêu tên cột còn chờ, khi bấm Áp | 2027 | xuống dòng |
| Khung của câu hỏi về một ô lạ | 10595 | xuống dòng |

Dòng của cột chờ, ô mẫu, bảng xem trước và trang kết quả không tràn. Sửa ở ba tệp `value-questions.tsx`, `column-mapping.tsx`,
`import-wizard.tsx`, chỉ đổi lớp trình bày; câu đo của ca 4 giữ nguyên. Dưới 768 màn chỉ hiện câu mời mở trên máy tính.

196 tệp `tests/db` đã xanh trọn trên `b8bf4a8c8` và không chạy lại: từ đó mã sản phẩm chỉ đổi lớp trình bày ở ba tệp trên.

Phép phá «a field name is cut inside an emoji» không đỏ khi chỉ tắt lớp cắt tên, vì cửa vào cũng bỏ nửa ký tự. Nay phép ấy tắt cả hai lớp và
đỏ đúng câu đã ghim. Số phép không đổi: 51 và 19.

Mỗi bản phá Postgres nay chỉ chạy ca canh nó. Lượt 10:30 ngày 1/1: 17 trên 19 bản đỏ đúng câu; hai bản còn lại do chọn nhầm ca canh, đổi
bộ lọc rồi chạy riêng thì đỏ đúng câu. Cả 19 bản mất khoảng 6 phút. Lượt chưa phá vẫn chạy trọn ba tệp bài ở phép `may-chu`.

Ô sửa ở Bảng hàng, đo một lần ngoài bộ bài, bề rộng của danh sách lựa chọn (điểm), như nhau ở 1024 và 1440:

| Lựa chọn dài nhất | Bề rộng | Ra ngoài màn |
|---|---|---|
| 3 chữ | 143 | không |
| 41 chữ | 297 | không |
| 311 chữ | 1.929 | có, mép trái ở -946 và -530 |
| 2.000 chữ | 15.648 | có |
