## Trong hợp đồng

- **CompanyWorkArea.subdivisionName gives RESO SubdivisionName the meaning of a phân khu, but this repo already uses that name for the project** — `ontology/entities/CompanyWorkArea.yaml:12` · high · AC: AC-3
  The repo's ontology already fixes these names. `Subdivision` (Dự án, the project) carries RESO `SubdivisionName`: see ontology/entities/Subdivision.yaml:5,9, labels.yaml:63-65, Listing.subdivisionName and the glossary row `Subdivision`. Phân khu is `Complex`, which carries RESO `ComplexName`. The new entity breaks this. `projectName` (line 11) holds the project as a free name with no RESO tag. `subdivisionName: { ..., reso: SubdivisionName }` (line 12) holds 'its subdivision when known', which the glossary row and wiki/entities/company-work-area.md both call 'phân khu khi biết'. So the RESO name `SubdivisionName`, and the glossary term `Subdivision` (Dự án), now mean something different on this one entity. That breaks two AGENTS.md rules: 'Never reuse a RESO name for a different meaning' and 'Use the names from ontology/glossary.md. Do not invent synonyms'. The generated type `CompanyWorkArea` in src/generated/ontology.ts already carries this naming, and NT-D will create a table and columns from it. If it stays, a reader of `subdivisionName` will get a project in Listing and a phân khu in CompanyWorkArea. Fix: name the project field `subdivisionName` (reso SubdivisionName) and the phân khu field `complexName` (reso ComplexName), as Listing/Subdivision/Complex already do. Then update the glossary row, labels and wiki/entities/company-work-area.md, and run `make gen`.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **cot-danh-muc.sh exits 0 when the expected value sets are never read**
  Người dùng thấy gì: If the check that compares the catalog's allowed values fails to start, it can still report success. The product is unaffected. Only the acceptance check could wrongly look green.
  Căn cứ: It affects only the acceptance check, not users; the pinned 3/3 grading line would normally expose the problem, and a rerun shows it, so it is cheap to note and live with.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/cot-danh-muc.sh`
  severity: low
  Đề xuất: known-limits

- **The four new *Source fields are classed "value" in FIELD_CLASS but are not in SOURCES, so history would log them as separate changes**
  Người dùng thấy gì: Once the new low-rise fields can be written, the change history could show a source change as a separate entry instead of attaching it to the field. Today nothing writes them, so no one sees it.
  Căn cứ: No user is affected now because nothing writes these fields yet; the contract already accepted this and the follow-up task fixes it cheaply when writing starts.
  file: `src/modules/listings/events.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình) và 5 (số assert khác số phần tử): E12 không bao giờ khẳng định đủ 3 tập giá trị đã được so**
  Người dùng thấy gì: The check on the catalog's allowed values does not insist that all three value lists were actually compared. If something breaks upstream it might compare none and still pass. The product itself is unaffected.
  Căn cứ: There is no user impact; the printed count still reveals the gap on a normal read, and fixing it only tightens the check, so it can be recorded as a known limit.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/cot-danh-muc.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm case): khong-cham in 'chỉ thêm 10/10' và '4/4' nhưng không khẳng định số đó**
  Người dùng thấy gì: The check that the history table only gained new lines does not insist that all ten were added. A missing line would be caught by other checks, not by this one.
  Căn cứ: Users are not affected; other checks already catch a missing line, and the owner accepted this limit at the evidence gate.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): 'không thực thể dãy riêng' chỉ kiểm một tên đoán trước và không có ca phá đối chứng**
  Người dùng thấy gì: The check that no separate entity for a row of low-rise houses exists only looks for one expected name. Someone could add such an entity under another name and the check would not notice.
  Căn cứ: No user is affected today; it is a narrow gap in a review check that the owner already accepted, and reviewers would see a new entity in the change anyway.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: known-limits

- **The generated source type now allows Supplemented, but the hand-written AttributeSource in listings still says Typed|File and a cast hides the gap (r1)**
  Người dùng thấy gì: Hiện chưa có chỗ nào ghi giá trị nguồn bổ sung nên người dùng chưa thấy gì sai. Khi hàng sau bắt đầu ghi nguồn này, màn hình có thể thiếu chữ hiển thị và thứ hạng nguồn tính sai nếu không ai nhớ sửa.
  Căn cứ: Chưa ảnh hưởng người dùng vì chưa có dữ liệu nào mang nguồn này, và sửa đúng lúc hàng sau làm thì rẻ.
  file: `src/modules/listings/unit-attributes.ts`
  severity: medium
  Đề xuất: known-limits

- **The rule low-rise-type-sub-type invents a 'pairs:' key that no tool reads and has no implemented_in (r1)**
  Người dùng thấy gì: Bảng ghép loại hình thấp tầng với loại bất động sản hiện nằm trong mô tả, và sau này có thể bị viết lại ở chỗ khác. Người dùng chưa gặp hậu quả gì ngay.
  Căn cứ: Chỉ là rủi ro lệch nhau về sau, không mất dữ liệu, và có thể xử lý khi hàng nạp danh mục dùng đến.
  file: `ontology/entities/Unit.yaml`
  severity: low
  Đề xuất: known-limits

- **purchaseContractPrice allows 0 (min: 0), unlike the other prices of Listing (r1)**
  Người dùng thấy gì: Giá gốc hợp đồng bằng 0 có thể được chấp nhận khi nhập sai một ô, thay vì bị từ chối. Người dùng có thể sửa lại giá sau đó.
  Căn cứ: Hậu quả nhẹ, chỉ là một giá trị vô nghĩa lọt vào, người dùng tự sửa được và chưa có cửa ghi nào dùng ràng buộc này.
  file: `ontology/entities/Listing.yaml`
  severity: low
  Đề xuất: known-limits

- **The entity's reso: summary line was not updated for the new RESO fields Stories and ListingContractDate (r1)**
  Người dùng thấy gì: Dòng tóm tắt các trường RESO của thực thể thiếu hai trường mới, nên người đọc tài liệu thấy danh sách chưa đầy đủ. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ là tài liệu nội bộ lệch chút, không ảnh hưởng dữ liệu hay màn hình, sửa sau rất rẻ.
  file: `ontology/entities/Listing.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (quét LỚP nhưng chỉ phủ một phần ma trận): on2 tuyên «mọi thuộc tính mới không bắt buộc» nhưng chỉ kiểm required trên 10 trong 14 thuộc tính mới (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm tự động chưa bắt được trường hợp ai đó đặt bốn thuộc tính nguồn mới thành bắt buộc. Hiện tại chúng đang không bắt buộc nên người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ là lưới an toàn hơi thưa, chưa có lỗi thật nào xảy ra với người dùng.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (quét LỚP nhưng chỉ phủ một phần ma trận): on3 tuyên «0 khái niệm mới mang tên RESO cấm» nhưng bỏ qua thuộc tính nguồn mới và cả thực thể CompanyWorkArea (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm tên RESO chưa soi hết các khái niệm mới, nên một tên RESO gắn nhầm vào đó có thể lọt qua. Hiện chưa thấy tên nào bị gắn nhầm.
  Căn cứ: Rủi ro chỉ tiềm ẩn trong công cụ kiểm, không có dữ liệu sai nào đến tay người dùng.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên cả lớp, chỉ kiểm một điểm): «không thực thể dãy riêng» chỉ kiểm sự có mặt của tệp Row.yaml (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm chỉ chặn một tên thực thể dãy cụ thể, nên một thực thể dãy đặt tên khác sẽ không bị bắt. Hiện không có thực thể nào như vậy.
  Căn cứ: Chỉ là kẽ hở của công cụ kiểm, không ảnh hưởng người dùng, và người rà soát thay đổi có thể thấy được.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (phép kiểm phủ định đứng một mình): «ImportRun chưa có contexts» không có ca phá trong E11 và không có thông điệp được ghim (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa có bằng chứng rằng phép kiểm này sẽ báo đỏ khi cột bối cảnh xuất hiện sớm, nhưng người dùng không bị ảnh hưởng gì.
  Căn cứ: Chỉ ảnh hưởng độ tin cậy của công cụ kiểm nội bộ, không có hậu quả với người dùng.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: known-limits

- **FIELD_CLASS classes the four new source fields as 'value', but SOURCE_OF does not list them, so they will not travel with their attribute in the history (r1)**
  Người dùng thấy gì: Chưa có chỗ nào ghi bốn trường nguồn mới, nên người dùng chưa thấy gì sai. Khi lần nạp sau bắt đầu ghi chúng, lịch sử đổi thông tin có thể hiện hai dòng cho một lần đổi và một dòng mang nhãn chung chung.
  Căn cứ: Chưa ảnh hưởng ai vì chưa có dữ liệu ghi vào, và hàng ghi dữ liệu sẽ phải xử lý khi làm; sửa lúc đó rẻ, không mất dữ liệu.
  file: `src/modules/listings/events.ts`
  severity: medium
  Đề xuất: known-limits

- **The hand-written AttributeSource still says Typed|File after the ontology added Supplemented, and casts hide the gap (r1)**
  Người dùng thấy gì: Mô hình nghiệp vụ đã cho phép nguồn «bổ sung» nhưng phần code và cơ sở dữ liệu hiện tại vẫn chỉ nhận gõ tay hoặc từ tệp. Nếu sau này ghi giá trị này mà chưa mở rộng, lần ghi sẽ bị từ chối.
  Căn cứ: Chưa có tính năng nào ghi giá trị này nên người dùng chưa gặp; lỗi sẽ hiện rõ khi ghi chứ không âm thầm mất dữ liệu, và hàng nạp tệp sau sẽ sửa.
  file: `src/modules/listings/unit-attributes.ts`
  severity: medium
  Đề xuất: known-limits

- **The same change applies 'the model says only what the table holds' to ImportRun but not to Listing and Unit (r1)**
  Người dùng thấy gì: Mô hình nghiệp vụ mô tả một số thuộc tính thấp tầng mà bảng dữ liệu chưa có cột. Người dùng không thấy gì cho đến khi các hàng sau thêm cột.
  Căn cứ: Chỉ là chênh lệch tài liệu so với bảng, không ảnh hưởng người dùng hay dữ liệu, và đã được ghi nhận là việc của hàng sau.
  file: `ontology/entities/Listing.yaml`
  severity: low
  Đề xuất: known-limits

- **The rule low-rise-type-sub-type adds a 'pairs:' key that no tool reads and has no implemented_in (r1)**
  Người dùng thấy gì: Quy tắc ghép loại hình thấp tầng với loại bất động sản mới chỉ là dữ liệu mô tả, chưa có máy nào kiểm. Người dùng chưa bị ảnh hưởng.
  Căn cứ: Không ảnh hưởng người dùng lúc này; rủi ro chỉ là sau này có hai bản quy tắc lệch nhau, và hàng thấp tầng sẽ xử lý khi dùng.
  file: `ontology/entities/Unit.yaml`
  severity: low
  Đề xuất: known-limits

- **Shape 3: the day measure only checks that the word 'dãy' appears in the Building glossary row, but the promise is that Building's definition says it (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm tự động có thể báo xanh dù định nghĩa «toà» không còn nhắc dãy của thấp tầng, miễn là chữ đó nằm ở ô khác cùng dòng. Người dùng cuối không bị ảnh hưởng, chỉ là phép kiểm lỏng hơn lời hứa.
  Căn cứ: Đây là công cụ kiểm, không phải sản phẩm; định nghĩa hiện tại đúng, và nếu sau này bị sửa sai thì người đọc duyệt vẫn thấy; sửa rẻ nhưng không gấp.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Shape 5: khong-cham counts the added events.ts lines but never asserts all 10 keys are there (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm có thể vẫn xanh khi chỉ có chín trên mười dòng được thêm, vì nó chỉ in số đếm chứ không đòi đủ. Người dùng cuối không thấy gì.
  Căn cứ: Chỉ làm phép kiểm lỏng; thiếu dòng sẽ làm kiểm kiểu của dự án đỏ nên vẫn bị chặn ở chỗ khác, sửa rẻ khi có dịp.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 5: nhan-giu claims 'only alt was added' but checks a hand-picked list of 5 keys, not every key of the old entry (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm chỉ so năm thông tin của nhãn cũ, nên đổi một thông tin phụ khác của nhãn cũ có thể không bị phát hiện. Người dùng khó gặp vì chữ hiển thị chính vẫn được giữ.
  Căn cứ: Hợp đồng chỉ nêu năm thông tin phải giữ, và chúng được kiểm; phần phụ nếu lệch thì ít hậu quả và dễ sửa lại.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 5: 'no separate row entity' is checked against one file name only (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm chỉ tìm đúng một tên tệp cho «dãy riêng», nên nếu ai đó thêm thực thể dãy với tên khác thì không bị bắt. Hiện chưa có thực thể nào như vậy.
  Căn cứ: Chưa có vi phạm thật, chỉ là phép kiểm hẹp; nếu có thực thể thừa thì lộ ra khi duyệt và gỡ được dễ dàng.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: known-limits

- **Shape 4: the kieu-sinh break case pins a message prefix, not the broken element (r1 · tệp đã đổi)**
  Người dùng thấy gì: Ca thử phá của phép kiểm kiểu sinh ra chỉ khớp phần đầu thông báo, nên không chứng minh bắt đúng kiểu bị phá. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ là độ chặt của phép thử nội bộ, không liên quan đến dữ liệu hay màn hình; chi phí sửa lớn hơn lợi ích rất nhiều.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
