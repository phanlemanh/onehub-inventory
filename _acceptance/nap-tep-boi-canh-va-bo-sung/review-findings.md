# Review findings: nap-tep-boi-canh-va-bo-sung (round 5)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **`paths` của E11 không có `db/scripts/**`, nơi chứa chính bộ kiểm cách ly mà E11 chạy**
  Người dùng thấy gì: Người dùng chưa gặp gì ở lượt này. Về sau, nếu bộ kiểm việc các sàn không thấy dữ liệu của nhau bị sửa, kết quả cũ vẫn có thể được coi là còn đúng mà không được đo lại.
  Căn cứ: Hiện không lộ hay mất dữ liệu và lượt này phép đo đã chạy lại; rủi ro nằm ở các lần thay đổi sau, đúng vào phần giữ dữ liệu giữa các sàn tách nhau, nên cần ghi lại để không quên.
  file: `_acceptance/nap-tep-boi-canh-va-bo-sung/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **`chay_rieng` chỉ khai cho 4 trong 11 phép dùng chung khoá `csdl.lock`, và chú thích đầu tệp vẫn nói `long_running` đủ giờ để chờ khoá**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì. Khi chạy lại cả bộ kiểm, vài phép có thể hết giờ vì phải chờ nhau và phải chạy lại, làm việc nghiệm thu chậm hơn.
  Căn cứ: Hậu quả chỉ là tốn thời gian chạy kiểm, không lộ hay mất dữ liệu, và chạy lại riêng từng phép là gỡ được.
  file: `_acceptance/nap-tep-boi-canh-va-bo-sung/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Luật ontology `price-unit-from-column` trái với luật đơn vị giá mới trong mã (r4)**
  Người dùng thấy gì: Người dùng không thấy gì khác trên màn. Bản mô tả luật nghiệp vụ về đơn vị giá còn theo cách cũ, nên người hay trợ lý máy đọc nó sau này sẽ hiểu sai lúc nào máy tự đọc giá và lúc nào hỏi.
  Căn cứ: Không mất hay lộ dữ liệu và không đổi điều người dùng gặp; sửa rẻ, nhưng để lâu thì người làm sau có thể dựa vào mô tả sai khi đụng tới giá.
  file: `ontology/entities/ImportRun.yaml`
  severity: medium
  Đề xuất: known-limits

- **Mã 503 «matches-busy» bị nuốt ở màn khớp căn và ô thêm căn: sàn chỉ đang bận mà người bấm được báo máy chủ gặp lỗi (r4)**
  Người dùng thấy gì: Khi sàn đang có lần nạp tệp khác chạy, người bấm khớp căn hay thêm căn được báo là máy chủ gặp lỗi, thay vì được báo sàn đang bận. Câu ở nút khớp còn nhắc một nút «Thử lại» không có ở đó.
  Căn cứ: Không mất dữ liệu và bấm lại sau thì được, nhưng câu báo sai gặp không hiếm khi sàn mở tệp lớn và lệch với điều chủ kho đã nhận là người bấm được báo bận, nên đáng mở một việc riêng.
  file: `src/modules/company-config/ui/layer-screen.tsx`
  severity: medium
  Đề xuất: new-contract

- **`matchPendingUnits` báo sai số căn còn chờ khi một lượt khác khớp hay gỡ căn trong lúc nút này đợi khoá (r4)**
  Người dùng thấy gì: Khi hai người cùng bấm khớp căn, người bấm sau có thể thấy «còn 100 căn chờ» dù không còn căn nào chờ.
  Căn cứ: Chỉ sai con số trong câu kết quả, dữ liệu không sai và tải lại màn là thấy đúng; chỉ xảy ra khi hai việc chạy trùng lúc.
  file: `src/modules/company-config/store.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, thước chỉ thấy vài điểm): ca «every door answers by name … and nothing is written» đếm ba con số không đổi được khi cửa record, move, assign ghi (r4)**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi nào. Bài kiểm chưa chứng minh được rằng khi sàn bận, việc đổi dự án, chuyển tin hay gán dự án thật sự không ghi gì.
  Căn cứ: Đây là chỗ hở của phép kiểm chứ chưa phải lỗi đã thấy trên sản phẩm; nếu sau này có lần ghi lọt khi báo bận thì bài này không bắt được.
  file: `tests/db/nap-tep-boi-canh.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): các ca «… is asked» của E7 chỉ kiểm giá trị null, không kiểm dấu ask (r4)**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi nào. Nếu sau này máy lặng lẽ bỏ trống một giá lạ mà không hỏi ai, các bài kiểm này vẫn báo đạt.
  Căn cứ: Đây là chỗ hở của phép kiểm, hành vi hiện tại chưa bị chỉ ra là sai; bổ sung rẻ, và đáng ghi lại vì liên quan tới việc giá có được hỏi người hay không.
  file: `tests/nap-tep-boi-canh-gia.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): ma trận «chuyển tin sang căn khác» của E6 thiếu 4 trên 12 ô (r4)**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi nào. Vài tình huống chuyển một tin đang ở căn chờ đúng lúc có người nạp hay mở tệp chưa được kiểm.
  Căn cứ: Đây là chỗ thiếu của phép kiểm ở một tình huống trùng lúc hiếm; chưa có bằng chứng sản phẩm xử lý sai các tình huống ấy.
  file: `tests/db/nap-tep-boi-canh.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, bộ lọc bỏ sót phần tử): hai-chieu.mjs nói mọi câu đỏ ghim trong evals.yaml đều có phép phá, nhưng bỏ qua câu thứ hai của E18 (r4)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Công cụ tự soát bài kiểm bỏ sót một câu, nhưng hôm nay câu ấy vẫn đang được kiểm.
  Căn cứ: Không chạm sản phẩm hay dữ liệu, hiện chưa gây hở nào, nên công sửa lớn hơn lợi ích.
  file: `_acceptance/nap-tep-boi-canh-va-bo-sung/rang/hai-chieu.mjs`
  severity: low
  Đề xuất: wont-fix

- **The new retire rule for PendingUnit is written as an UPDATE from imports on a company-config table, though the same commit moved the place rule to the right module (r3)**
  Người dùng thấy gì: Người dùng không thấy khác gì hôm nay. Rủi ro là lần sửa sau về việc khi nào một căn chờ thôi được dùng dễ bị sót một chỗ.
  Căn cứ: Không mất hay lộ dữ liệu, chỉ là nợ sắp xếp bên trong và dọn sau được khi có việc đụng tới phần này.
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: known-limits

- **An undo now retires waiting units made by OTHER undone imports, but the ontology rule still says only what this import taught (r3)**
  Người dùng thấy gì: Sau khi hoàn tác, số căn được báo là thôi dùng có thể gồm cả căn do lần nạp đã hoàn tác trước đó tạo ra, trong khi bản mô tả nghiệp vụ chưa nói điều này.
  Căn cứ: Không mất dữ liệu đang dùng; hành vi đã được ghi ở trang ghi chú, bổ sung câu mô tả sau thì rẻ.
  file: `ontology/entities/ImportRun.yaml`
  severity: low
  Đề xuất: known-limits

- **The rule for which import gives a unit its project after an undo is in imports/store.ts, but the ontology points only to company-config/store.ts (r3)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Người bảo trì đọc mô tả nghiệp vụ có thể khó tìm đúng chỗ quyết định dự án của căn sau khi hoàn tác.
  Căn cứ: Không có hậu quả với người dùng hay dữ liệu, và bổ sung chỉ dẫn sau rất rẻ.
  file: `ontology/entities/PendingUnit.yaml`
  severity: low
  Đề xuất: known-limits

- **bai-cu.sh nói `make e2e` chạy mọi bài trình duyệt cũ, nhưng `make e2e` không chạy tests/e2e-db, nơi có gần hết bài trình duyệt cũ của nạp tệp (r3)**
  Người dùng thấy gì: Vòng chấm không chạy phần lớn bài kiểm trên trình duyệt đã có của việc nạp tệp, nên một thao tác nạp tệp cũ bị hỏng có thể không bị vòng chấm phát hiện. Người ký không nên hiểu là vòng chấm đã đo chúng.
  Căn cứ: Chưa thấy lỗi nào với người dùng và hệ kiểm tự động lúc gửi thay đổi vẫn chạy các bài ấy, nhưng người ký cần biết vòng chấm không ghi kết quả của chúng.
  file: `_acceptance/nap-tep-boi-canh-va-bo-sung/rang/bai-cu.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (lời hứa là QUAN HỆ bằng nhau, assert lỏng hơn): bài chuỗi «an undo as if the import had never run» có bốn lối thoát trả null khi hai trạng thái KHÁC nhau, không đếm và không báo (r3)**
  Người dùng thấy gì: Bài kiểm về hoàn tác bỏ qua một số khác biệt, nên nếu sau này hoàn tác để sót dự án, phân khu hay lần khớp của lần nạp đã bỏ thì có thể không ai được báo.
  Căn cứ: Chưa thấy dữ liệu người dùng bị sai, đây là độ chặt của bài kiểm và siết thêm được ở việc sau.
  file: `tests/db/nap-tep-boi-canh.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (đo giá trị sau chuẩn hoá, không đo QUAN HỆ đã hứa): bài chuỗi tra lại danh mục cho mọi căn chờ ngay trước khi đọc, nên hoàn tác làm mất lần khớp vẫn xanh (r3)**
  Người dùng thấy gì: Nếu sau này hoàn tác làm một căn mất liên kết với danh mục dù đáng được giữ, bài kiểm hàng loạt sẽ không phát hiện; hiện chỉ một trường hợp riêng canh điều đó.
  Căn cứ: Hiện chưa thấy lỗi với người dùng, căn mất liên kết thì khớp lại được, và bổ sung bài kiểm sau thì rẻ.
  file: `tests/db/nap-tep-boi-canh.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, bộ lọc bỏ sót phần tử): bai-cu.sh nói bài trình duyệt cũ do «make e2e» chạy hết, nhưng make e2e không chạy tests/e2e-db, nơi có gần như mọi bài trình duyệt nạp tệp (r3)**
  Người dùng thấy gì: Hồ sơ nói mọi bài kiểm cũ trên trình duyệt đã được chạy, nhưng phần lớn bài của việc nạp tệp không nằm trong vòng chấm. Một thao tác cũ bị hỏng có thể lọt qua vòng chấm.
  Căn cứ: Chưa thấy lỗi với người dùng và hệ kiểm tự động lúc gửi thay đổi vẫn chạy các bài ấy, nhưng lời khẳng định về độ phủ cần được người ký biết là không đúng.
  file: `_acceptance/nap-tep-boi-canh-va-bo-sung/rang/bai-cu.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, không có ma trận viết trước): ca «every pair of places…» chỉ duyệt các cặp có sẵn trong fixture, bỏ luôn số đếm cặp, và thiếu cặp «mã căn trái tên trang» (r3)**
  Người dùng thấy gì: Trường hợp mã căn nói một dự án còn tên trang nói dự án khác chưa có đáp án nào được kiểm, nên nếu cách xử lý đổi sau này sẽ không ai được báo.
  Căn cứ: Chưa thấy lỗi với người dùng, người dùng còn xem lại được dự án trước khi áp, và thêm trường hợp kiểm sau thì rẻ.
  file: `tests/nap-tep-boi-canh.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hoàn tác lần nạp A xoá luôn dự án và lần khớp do lần nạp B cho căn, trái luật pending-unit-matches-once (r2)**
  Người dùng thấy gì: Hoàn tác một lần nạp cũ có thể xoá luôn dự án, phân khu và lần khớp mà một lần nạp sau, vẫn còn hiệu lực, đã ghi cho cùng căn. Màn hình không báo gì.
  Căn cứ: Hậu quả nặng vì mất dữ liệu âm thầm và người dùng phải tự phát hiện rồi gán lại; luật chấm của kho coi lỗi mất dữ liệu là loại chặn vòng, nên người quyết cần cân nhắc trước khi ship dù không tiêu chí nào phủ ca này.
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: new-contract

- **Module imports tự gỡ dự án và lần khớp của PendingUnit bằng SQL thẳng vào bảng của company-config; vòng này mở rộng thêm sang unit_key và matched_at (r2)**
  Người dùng thấy gì: Người dùng chưa thấy khác gì. Rủi ro là lần sau đổi luật gỡ dự án thì dễ sửa sót phần hoàn tác.
  Căn cứ: Không tự làm mất hay lộ dữ liệu; đây là nợ bảo trì, có thể dọn sau.
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: known-limits

- **Hoàn tác lần nạp cũ xoá dự án, phân khu và lần khớp mà một lần nạp khác còn sống đã ghi (r2)**
  Người dùng thấy gì: Đầu chủ hoàn tác một lần nạp cũ thì căn có thể mất dự án, phân khu và lần khớp do một lần nạp khác còn hiệu lực đã ghi. Không có thông báo nào.
  Căn cứ: Mất dữ liệu âm thầm, đã được người tìm lỗi chạy lại được, chỉ gỡ bằng cách tự phát hiện và gán lại; luật chấm của kho coi loại này là chặn vòng, nên cần người quyết xem xét trước khi ship.
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 3 (assert «chuỗi có mặt» trong khi lời hứa là QUAN HỆ): ca «every pair of places is answered…» xanh dù cả 8 cặp trỏ vào một ca không có xung đột nào (r2)**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào. Nếu sau này máy đoán sai khi hai chỗ trong tệp nói khác nhau, bài kiểm tổng hợp có thể không phát hiện.
  Căn cứ: Không mất hay lộ dữ liệu; từng ca đoán vẫn được chấm riêng, chỉ lời tuyên phủ đủ mọi cặp là chưa được bảo đảm.
  file: `tests/nap-tep-boi-canh.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): `pairs` nói «every pair of places» nhưng thiếu cặp cùng tầm «tên trang trái dòng trên tiêu đề của chính trang ấy» (r2)**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào. Trường hợp tên trang và dòng đầu trang nói hai dự án, trong đó có dự án sàn tự tạo, chưa được kiểm.
  Căn cứ: Đã có ca đo cho dự án trong danh mục, không mất dữ liệu, và bổ sung ca sau này rẻ.
  file: `tests/fixtures/nhap-excel/boi-canh/dap-an.json`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, bộ lọc bỏ sót phần tử): bai-cu.sh nói «every import and project test that was on BASE» nhưng không chạy bài trình duyệt cũ nào (r2)**
  Người dùng thấy gì: Nếu hàng này làm hỏng một thao tác cũ trên màn nạp tệp, lượt nghiệm thu có thể không phát hiện và người dùng là người gặp trước.
  Căn cứ: Chưa thấy lỗi thật nào, nhưng lời hứa «các bài cũ vẫn xanh» mới được kiểm một phần nên người ký cần biết khoảng trống này.
  file: `_acceptance/nap-tep-boi-canh-va-bo-sung/rang/bai-cu.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): ca «follows the catalog's kind…» chỉ kiểm ô KHÔNG có loại hình máy bổ sung, không kiểm ô có loại hình của danh mục (r2)**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào. Nếu sau này ô loại hình ở hồ sơ căn hiện trống hoặc sai khi theo danh mục, bài kiểm này không báo.
  Căn cứ: Không mất hay lộ dữ liệu, và siết bài kiểm sau này rẻ.
  file: `tests/nap-tep-boi-canh-ho-so.test.tsx`
  severity: low
  Đề xuất: known-limits

- **«Hoàn tác» đổi dự án làm mất phân khu và nguồn mà lần nạp đã ghi (r1)**
  Người dùng thấy gì: Đổi dự án của một căn chờ rồi bấm «Hoàn tác» thì dự án trở lại nhưng phân khu do lần nạp ghi bị mất, và nguồn hiện thành sàn tự gõ.
  Căn cứ: Mất dữ liệu phân khu trên từng căn khi người dùng đổi rồi hoàn tác, không lộ dữ liệu ra ngoài, nhưng người dùng khó tự khôi phục nên cần ghi rõ để người ký cân nhắc.
  file: `src/modules/listings/save-door.ts`
  severity: medium
  Đề xuất: known-limits

- **Module imports ghi thẳng vào bảng của company-config để gỡ dự án và phân khu (r1)**
  Người dùng thấy gì: Người dùng chưa thấy khác biệt gì; rủi ro là sau này sửa luật dự án và phân khu ở một nơi mà quên nơi kia.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, không lộ dữ liệu, chỉ làm việc bảo trì về sau tốn hơn.
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: known-limits

- **Hai tệp vượt trần 800 dòng vì diff này, ba tệp đã vượt thì dài thêm (r1)**
  Người dùng thấy gì: Người dùng không thấy gì; chỉ người bảo trì đọc và sửa các phần này khó hơn.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, tách lúc này tốn công và có rủi ro hơn lợi ích.
  file: `src/modules/imports/table.ts`
  severity: low
  Đề xuất: wont-fix

- **Hoàn tác lần nạp không trả lại căn chờ đã khớp danh mục nhờ dự án của chính lần nạp ấy (r1)**
  Người dùng thấy gì: Nạp nhầm dự án rồi hoàn tác thì căn chờ đã khớp danh mục vẫn giữ dự án sai, và nạp lại đúng dự án thì dòng ấy bị chặn là thuộc dự án khác.
  Căn cứ: Dữ liệu dự án sai có thể ở lại và người dùng không tự gỡ được, không lộ ra ngoài; hôm nay danh mục chưa có căn thấp tầng nhưng người ký nên cân nhắc kỹ.
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): ma trận bổ sung E8 thiếu 6 trên 16 ô (r1)**
  Người dùng thấy gì: Một số tình huống trả lời về loại hình chưa được thử tự động, nên nếu chúng sai sau này thì người dùng gặp trước khi ai phát hiện.
  Căn cứ: Chưa có lỗi nào được chỉ ra trên sản phẩm, chỉ thiếu bằng chứng đo; bổ sung sau rẻ.
  file: `tests/nap-tep-boi-canh-bo-sung.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): các cặp của bảng «Đoán» không được nhân với dự án sàn tự tạo, và thiếu cặp cùng tầm (r1)**
  Người dùng thấy gì: Vài tổ hợp bằng chứng trái nhau, nhất là với dự án sàn tự tạo, chưa được thử tự động nên máy đoán sai ở đó sẽ không bị phát hiện sớm.
  Căn cứ: Chưa có lỗi nào được chỉ ra, người dùng vẫn được hỏi và chốt trước khi ghi; bổ sung ca thử sau rẻ.
  file: `tests/nap-tep-boi-canh.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): bộ đo hai chiều nói «every red sentence evals.yaml pins is seen once» nhưng bỏ cả hai câu đỏ của E16 (r1)**
  Người dùng thấy gì: Người dùng không thấy gì; phần kiểm giữ các bài cũ chưa được chứng minh là sẽ báo đỏ khi có người sửa bài cũ ngoài danh sách.
  Căn cứ: Không ảnh hưởng dữ liệu hay màn hình, chỉ làm niềm tin vào một phép kiểm nội bộ yếu hơn; bổ sung sau rẻ.
  file: `_acceptance/nap-tep-boi-canh-va-bo-sung/rang/hai-chieu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): ca «marked as before this row, byte for byte» chỉ kiểm vắng khoá, không so với kết quả cũ (r1)**
  Người dùng thấy gì: Lời hứa «để trống cả bốn thì tệp vào y như hôm nay» chưa được so trực tiếp với kết quả cũ, nên một thay đổi ngoài ý ở lối này có thể lọt.
  Căn cứ: Chưa có lỗi nào được chỉ ra, nhưng phép đo yếu ở đúng lời hứa không đổi hành vi; thêm đáp án ghi sẵn sau rẻ.
  file: `tests/nap-tep-boi-canh-bang.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): «the customer's page holds no source of any value» không có đối chứng dương (r1)**
  Người dùng thấy gì: Người dùng không thấy gì; một bài thử phụ về việc không lộ nguồn ra trang khách có thể xanh một cách vô nghĩa, nhưng bài khác đã đo cùng điều đó.
  Căn cứ: Không có lộ dữ liệu và đã có phép đo khác che cùng lời hứa, nên sửa thêm không đáng.
  file: `tests/nap-tep-boi-canh-nguon.test.ts`
  severity: low
  Đề xuất: wont-fix

⚠ Cụm ngoài vùng phủ: 2/2 lỗi rơi vào file không bộ đo nào phủ (_acceptance/nap-tep-boi-canh-va-bo-sung/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
