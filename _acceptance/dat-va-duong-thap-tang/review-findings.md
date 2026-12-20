# Review findings: dat-va-duong-thap-tang (round 1)

## Trong hợp đồng

- **Căn chờ đã khớp danh mục mất đường của dãy: rowRoad không được chép sang đơn vị của căn chờ (trái AC-5)** — `src/modules/listings/inventory-read.ts:293` · medium · AC: AC-5
  `readCatalogUnitsByKey` đã trả `rowRoad` (cùng câu READ_UNITS với catalog_buildings). Nhưng nhánh dựng đơn vị cho căn chờ đã khớp trong `readInventory` chỉ chép `kindFieldsOf(m)` cùng vài trường gọi tên. `kindFieldsOf` (inventory-data.ts) chỉ lặp ALL_UNIT_FIELDS nên bỏ `rowRoad`, và không dòng nào khác chép nó. Căn gắn thẳng UPI thì giữ được, vì `withCode` spread cả đơn vị.  Kịch bản lỗi: lần chào nằm trên căn chờ có `pending_unit_key`, căn danh mục để trống loại đường và độ rộng đường, dãy trong catalog_buildings có hai giá trị ấy. `recordsOf` đọc `unit.rowRoad` là undefined, nên hồ sơ hiện «—» ở «Loại đường» và «Độ rộng đường». Trạng thái sửa cũng không có gợi ý danh mục, và không có dấu lệch khi sàn gõ khác đường của dãy. Cùng căn ấy gắn thẳng UPI thì hiện đúng đường của dãy.  AC-5 đòi hồ sơ hiện giá trị của dãy. Giới hạn đã ghi ở Notes chỉ nói bản nháp «Thêm căn», không nói hồ sơ của căn chờ đã khớp. Phép đo không bắt được: E2 khớp căn chờ vào LK01-02, căn này có đường riêng ở danh mục; E5 db chỉ gọi `readCatalogUnits`.  Sửa: thêm `...(m?.rowRoad ? { rowRoad: m.rowRoad } : {})` vào `units.push`.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật own-value-beats-catalog trong ontology vẫn ghi «five unit attributes», mã đã áp cho 13 trường và thêm bậc «đường của dãy»**
  Người dùng thấy gì: Tài liệu mô tả luật ưu tiên giá trị riêng còn nói năm thuộc tính, trong khi sản phẩm đã áp cho nhiều trường hơn. Người đọc tài liệu có thể hiểu sai phạm vi luật; người dùng cuối không thấy gì khác.
  Căn cứ: Chỉ là tài liệu cũ, không làm sai dữ liệu hay màn hình nào, và sửa sau rất rẻ.
  file: `ontology/entities/Listing.yaml`
  severity: medium
  Đề xuất: known-limits

- **Mô tả ListingEvent.change trái với mã: tám giá trị đất và đường được lưu cũ → mới, ontology nói chỉ lưu `{changed: true}`**
  Người dùng thấy gì: Tài liệu nói lịch sử chỉ ghi là có đổi, nhưng thực tế lịch sử ghi cả giá trị cũ và mới của các trường đất và đường. Người dùng không bị ảnh hưởng, chỉ tài liệu lệch.
  Căn cứ: Hậu quả chỉ là tài liệu sai, không mất hay lộ dữ liệu, sửa sau rất rẻ.
  file: `ontology/entities/ListingEvent.yaml`
  severity: low
  Đề xuất: known-limits

- **design/behaviors.md còn liệt kê `length` vào nhóm canh trái, trong khi mã canh phải**
  Người dùng thấy gì: Tài liệu thiết kế nói cột độ dài canh trái, còn màn hình thật canh phải. Người dùng thấy màn đúng; chỉ người dựng màn sau này có thể bị tài liệu dẫn sai.
  Căn cứ: Chỉ là tài liệu lệch, màn hình đã đúng, sửa sau rất rẻ.
  file: `design/behaviors.md`
  severity: low
  Đề xuất: known-limits

- **Diện tích gõ có dấu chấm hàng nghìn bị lưu sai 1000 lần mà không báo: «1.250 m²» thành 1,25**
  Người dùng thấy gì: Nếu Đầu chủ gõ diện tích lớn theo kiểu hiển thị như «1.250», hệ thống lưu thành 1,25 m² mà không báo lỗi. Căn biệt thự lớn có thể mang diện tích đất sai nghiêm trọng.
  Căn cứ: Dữ liệu sai nằm im, không có cảnh báo, và chỉ xảy ra với diện tích từ 1.000 m² trở lên nên người gõ khó tự nhận ra, nhưng người dùng sửa lại được sau khi thấy.
  file: `src/modules/listings/land-road.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 4 (âm tính một mình): E8 «company B cannot write» dùng người không có quyền sửa ở bất kỳ sàn nào**
  Người dùng thấy gì: Bài kiểm chứng minh sàn khác không ghi được vào dữ liệu của sàn này chưa đủ chặt, nên có thể không phát hiện nếu cách ly sàn bị lỏng. Hiện chưa có dấu hiệu dữ liệu bị lộ.
  Căn cứ: Là lỗ hổng của phép kiểm, không phải lỗi người dùng đang gặp; sản phẩm vẫn có các lớp chặn khác.
  file: `tests/db/dat-va-duong-thap-tang.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (số assert khác số phần tử): E1 ghim 11 ca nhưng tệp có 12, nên E1 thoát mã 3 ở HEAD**
  Người dùng thấy gì: Lệnh chạy phép đo cho hồ sơ căn báo lỗi vì đếm sai số bài kiểm, nên các bước đo sau nó bị bỏ qua khi chạy trọn. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ làm bộ nghiệm thu đỏ giả, không ảnh hưởng người dùng, và các bước bị bỏ chạy riêng vẫn khớp.
  file: `_acceptance/dat-va-duong-thap-tang/rang/chay.sh`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E1 hứa ma trận 4 loại × 8 trường = 32 ô trên hồ sơ thật**
  Người dùng thấy gì: Bài kiểm hồ sơ không phủ hết mọi loại hình như đã hứa, nên một lỗi về dòng hiện ở biệt thự hay căn không rõ loại có thể lọt qua mà không bị bắt.
  Căn cứ: Chưa thấy lỗi thật nào, chỉ là lưới kiểm thưa; bổ sung sau không đụng người dùng.
  file: `tests/dat-va-duong-thap-tang-hang.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên ma trận, chỉ có điểm-case): E7 không đo «không để lại căn chờ khớp» và không đo cửa sửa qua HTTP**
  Người dùng thấy gì: Chưa có bài kiểm chắc chắn rằng thêm căn bị từ chối thì không để lại căn chờ thừa, và chưa thử sửa qua cửa với giá trị sai. Một lỗi ở đó có thể lọt mà không ai biết.
  Căn cứ: Là chỗ kiểm còn thưa, chưa có lỗi thật; nếu xảy ra thì chỉ để lại căn chờ thừa, người dùng xoá được.
  file: `tests/db/dat-va-duong-thap-tang.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không có chiều đỏ thật): vế «giá trị sai ở trường đang ẩn không chặn lưu» chỉ được thử bằng giá trị đúng**
  Người dùng thấy gì: Chưa có bài kiểm xác nhận rằng giá trị sai ở trường đang bị ẩn thì không chặn việc lưu. Nếu có lỗi, người dùng có thể bị chặn lưu vì ô họ không nhìn thấy.
  Căn cứ: Chỉ là khoảng trống của phép kiểm, chưa thấy lỗi thật, và tình huống này hiếm.
  file: `tests/dat-va-duong-thap-tang-cua.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ một phần): E10 hứa bài cũ của 3h, 12, NT-G, DT-4, DT-7 xanh nhưng không chạy bộ nào trong số đó**
  Người dùng thấy gì: Phép kiểm hồi quy chưa chạy hết bài cũ của các hàng trước, nên một chức năng cũ có thể hỏng mà phép kiểm vẫn báo xanh.
  Căn cứ: Chưa có bài cũ nào đỏ, và bộ kiểm đầy đủ của kho vẫn chạy trước khi gộp.
  file: `_acceptance/dat-va-duong-thap-tang/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 và 5: E6 hứa «Diện tích» giữ vị trí ở mọi loại hình theo danh sách ghi trước, bài chỉ thử Nhà phố với một phép so «đứng trước»**
  Người dùng thấy gì: Bài kiểm chỉ chắc chắn dòng «Diện tích» còn đúng chỗ ở nhà phố; ở căn hộ hay biệt thự nó có thể bị dời chỗ mà không bị phát hiện.
  Căn cứ: Chỉ là độ phủ của phép kiểm, chưa thấy dòng nào dời chỗ thật, và nếu dời thì chỉ là thứ tự hiển thị.
  file: `tests/dat-va-duong-thap-tang-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): căn hộ «không có dòng nào» xanh cả khi phần căn không có dòng nào**
  Người dùng thấy gì: Bài kiểm «căn hộ không hiện dòng đất» sẽ vẫn xanh nếu hồ sơ căn hộ trống hoàn toàn, nên không chứng minh được hồ sơ đã vẽ đúng.
  Căn cứ: Là chỗ kiểm yếu, chưa có hồ sơ trống thật; các bài khác vẫn mở hồ sơ căn hộ.
  file: `tests/e2e-db/dat-va-duong-thap-tang.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5: ma trận E5 lấy ba trường thay cho tám, bỏ đúng ô «số mặt thoáng không lấy từ dãy»**
  Người dùng thấy gì: Phép kiểm thứ tự ưu tiên giá trị mới chỉ thử ba trong tám trường, nên nếu số mặt thoáng hay trường khác lấy nhầm giá trị của dãy thì chưa bị phát hiện.
  Căn cứ: Chỉ là độ phủ phép kiểm, chưa thấy giá trị nào lấy sai, và bổ sung sau rất rẻ.
  file: `tests/dat-va-duong-thap-tang.test.ts`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 5/14 lỗi rơi vào file không bộ đo nào phủ (ontology/entities/Listing.yaml, ontology/entities/ListingEvent.yaml, design/behaviors.md, _acceptance/dat-va-duong-thap-tang/rang/chay.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
