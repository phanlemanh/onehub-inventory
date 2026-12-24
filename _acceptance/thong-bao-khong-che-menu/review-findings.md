# Review findings: thong-bao-khong-che-menu (round 2)

## Trong hợp đồng

- **Khi mục menu không còn bị thông báo che, bài đỏ vì hết giờ poll chung, không đỏ với câu ghim «điều kiện chưa đạt: mục menu không nằm dưới thông báo»** — `tests/e2e-db/thong-bao-che-menu.spec.ts:224` · low · AC: AC-2
  evals.yaml E2 hứa: điều kiện không đạt thì ca đỏ với câu NOT_SET_UP. Trong vòng lặp dựng ca, sau mỗi lần cuộn có `await expect.poll(async () => (await spot(page))?.item.y ?? before).not.toBe(before)` không kèm thông điệp. Nếu lần cuộn không làm mục dời chỗ, poll hết 20 giây (expect.timeout của playwright.db.config.ts) rồi ném lỗi chung. Dòng 227 mang câu ghim không chạy tới.  Kịch bản: sản phẩm được sửa để menu nằm trên thông báo (lối B). Lượt lặp đầu đưa tâm mục vào giữa thông báo, nhưng `covered(s)` vẫn false vì `top` là «mục». Lượt hai có `dy` xấp xỉ 0, nên `scrollBy(0, Math.round(dy))` không dời gì và poll hết giờ. Số đo thật của E2 khớp: tâm mục 770, tâm thông báo 734 + 73/2 = 770,5, `Math.round(-0,5)` = 0. Hồ sơ đã cuộn hết tầm, hoặc menu đóng giữa chừng (`spot` trả null nên lấy `before`), cũng rơi vào chỗ này.  Bài vẫn đỏ, không xanh giả; sai là thông điệp và nguyên nhân được báo. Kết luận này từ đọc mã và số đo trong log, tôi chưa chạy bài trên một bản sản phẩm đã sửa. Hướng sửa: truyền NOT_SET_UP làm thông điệp cho poll, hoặc thoát vòng lặp khi dy làm tròn bằng 0 hay mục không dời, để dòng 227 báo lỗi. Finding này trùng với mục «Trong hợp đồng» đã ghi ở review-findings.md vòng 2; mã ở HEAD 0d0224def chưa đổi.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **`paths` của E1–E4 hẹp hơn các tệp mà phép đo dùng, trong khi kho dùng `paths` để quyết hồ sơ hoá cũ và eval nào phải chạy lại**
  Người dùng thấy gì: Người dùng sản phẩm không thấy gì khác. Về sau, một thay đổi ở phần hỗ trợ bài kiểm có thể không làm hồ sơ này được chấm lại, nên kết quả đạt cũ vẫn được coi là còn đúng.
  Căn cứ: Không đụng dữ liệu hay màn hình người dùng, chỉ làm giảm độ tin của kết quả đã ký về sau, nên ghi thành hạn chế đã biết để người quyết nắm.
  file: `_acceptance/thong-bao-khong-che-menu/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Đối chứng của E4 in «<m> lần intercepts pointer events» nhưng m là số lần cụm chữ xuất hiện trong báo cáo, không phải số lần cú bấm bị chặn**
  Người dùng thấy gì: Người đọc kết quả chấm có thể tưởng mọi lượt đỏ đối chứng đều do thông báo che, trong khi báo cáo chỉ chứng được một phần. Người dùng sản phẩm không bị ảnh hưởng.
  Căn cứ: Chỉ là một dòng thông tin dễ đọc nhầm, không làm đổi kết quả đạt hay đỏ, nên ghi lại để người đọc biết là đủ.
  file: `_acceptance/thong-bao-khong-che-menu/rang/bao.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): kiem-diff báo «câu khẳng định cũ còn nguyên chỗ» khi khẳng định ấy đã bị vô hiệu**
  Người dùng thấy gì: Một thay đổi về sau có thể làm một phép kiểm cũ mất tác dụng mà công cụ soi vẫn báo còn nguyên. Thay đổi lần này không làm vậy.
  Căn cứ: Hiện chưa có hại gì cho người dùng hay dữ liệu, và chặn hết mọi kiểu lách thì tốn công hơn lợi ích, nên ghi rõ giới hạn để người duyệt thay đổi còn tự để mắt.
  file: `_acceptance/thong-bao-khong-che-menu/rang/kiem-diff.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên MỌI phép đo mới có chiều đỏ, nhưng E2 không có chiều nào)**
  Người dùng thấy gì: Lượt chấm không tự chứng minh được rằng bài dựng ca thông báo che menu sẽ báo đỏ khi có sai. Bằng chứng duy nhất là một lần thử tay trước đó.
  Căn cứ: Người dùng sản phẩm không bị ảnh hưởng, chỉ độ chắc của một phép đo thấp hơn lời đã tuyên, nên người quyết cần thấy ghi chú này.
  file: `_acceptance/thong-bao-khong-che-menu/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert chuỗi có mặt trong khi lời hứa là QUAN HỆ): kiem-goi in «dời con trỏ rồi chờ» nhưng không kiểm thứ tự hay toạ độ**
  Người dùng thấy gì: Nếu sau này ai đó đổi thứ tự hoặc chỗ đặt con trỏ trong bước chờ thông báo tắt, phần soi nhanh vẫn báo đạt, và bài kiểm có thể chập chờn trở lại.
  Căn cứ: Đây là lớp soi phụ, còn lượt chạy thật vẫn có thể bắt được lỗi, người dùng sản phẩm không bị ảnh hưởng, nên ghi lại là đủ.
  file: `_acceptance/thong-bao-khong-che-menu/rang/kiem-goi.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): mẫu «thử lại» của bao.mjs không rút từ một lượt Playwright có retry**
  Người dùng thấy gì: Người dùng không gặp gì. Chỉ có phần tự kiểm việc phát hiện lượt chạy lại dựa trên một mẫu viết tay chứ không phải ghi từ lượt thật.
  Căn cứ: Các lượt chấm không cho chạy lại và đọc báo cáo thật, nên hậu quả gần như không có so với công dựng mẫu thật.
  file: `_acceptance/thong-bao-khong-che-menu/rang/mau/json-thu-lai-360.json`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion âm-tính không đối chứng dương): «không ghi» và «ảnh còn 2» ở chiều đỏ của bài che menu**
  Người dùng thấy gì: Hai phép kiểm «không có gì bị ghi» và «ảnh còn đủ hai» trong bài thông báo che menu có thể vẫn đạt dù cú bấm lọt tới mục. Phép đếm cú bấm vẫn bắt được trường hợp đó.
  Căn cứ: Phần chứng minh chính vẫn đứng vững và không có dữ liệu người dùng nào bị đụng, nên ghi lại hạn chế là đủ.
  file: `tests/e2e-db/thong-bao-che-menu.spec.ts`
  severity: low
  Đề xuất: known-limits

- **kiem-diff vẫn thoát 0 và in «42 câu khẳng định cũ còn nguyên chỗ» khi khẳng định cuối của Review Focus 5 bị vô hiệu bằng «false &&», switch, hàm mũi tên không được chờ, hoặc test.fail() (r2 · tệp đã đổi)**
  Người dùng thấy gì: Phép soi có thể vẫn báo các khẳng định cũ còn nguyên dù ai đó đã vô hiệu một khẳng định bằng cách chèn thêm dòng quanh nó. Thay đổi hiện tại không làm vậy, nhưng lần sau người duyệt không nên chỉ tin vào dòng báo xanh ấy.
  Căn cứ: Người dùng sản phẩm không bị ảnh hưởng và không mất dữ liệu; chặn hết mọi cách lách kiểu này tốn công và khó trọn, nên ghi lại giới hạn để người duyệt tự đọc thay đổi.
  file: `_acceptance/thong-bao-khong-che-menu/rang/kiem-diff.mjs`
  severity: medium
  Đề xuất: known-limits

- **Đối chứng của E4 in «<m> lần intercepts pointer events» nhưng m là số dòng chữ trong báo cáo, không phải số lần bị chặn (r2 · tệp đã đổi)**
  Người dùng thấy gì: Báo cáo chấm in một con số dễ bị đọc là số lần cú bấm bị thông báo chặn, trong khi nó không đếm điều đó. Người đọc báo cáo có thể hiểu sai mức độ của lỗi cũ.
  Căn cứ: Chỉ là dòng tham khảo, không quyết định đạt hay không và không đụng tới người dùng sản phẩm hay dữ liệu.
  file: `_acceptance/thong-bao-khong-che-menu/rang/bao.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): kiem-diff in «câu khẳng định cũ còn nguyên chỗ» dù câu ấy đã nằm trong hàm không ai gọi, trong switch, hay sau throw (r2 · tệp đã đổi)**
  Người dùng thấy gì: Phép soi hứa rộng hơn điều nó thực sự bắt được: một khẳng định cũ có thể không bao giờ chạy mà vẫn được báo là còn nguyên chỗ. Một phần phần bắt lỗi cũng có thể hỏng mà không phép thử nào phát hiện.
  Căn cứ: Người dùng sản phẩm không bị ảnh hưởng và thay đổi hiện tại không dùng các dạng này; bắt hết mọi dạng tốn công so với lợi ích.
  file: `_acceptance/thong-bao-khong-che-menu/rang/kiem-diff.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên mọi phép đo đều có chiều đỏ trên bản sao, E2 không có chiều nào) (r2 · tệp đã đổi)**
  Người dùng thấy gì: Phép chấm cho ca thông báo che menu chỉ được chạy lúc mọi thứ đúng, chưa được chứng minh là sẽ báo đỏ khi bài bị làm hỏng. Người ký không nên hiểu rằng mọi phép đo đều đã được thử hai chiều.
  Căn cứ: Không ảnh hưởng người dùng sản phẩm hay dữ liệu; là khoảng trống về độ tin của phép chấm, nên ghi rõ để người ký biết.
  file: `_acceptance/thong-bao-khong-che-menu/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» thay cho quan hệ): kiem-goi chấp nhận mọi toạ độ của page.mouse.move, kể cả toạ độ ở góc dưới phải nơi thông báo hiện (r2 · tệp đã đổi)**
  Người dùng thấy gì: Nếu sau này bài kiểm bị sửa để đưa con trỏ vào đúng chỗ thông báo, phép soi phụ vẫn báo đạt. Lúc bài chạy, việc chờ thông báo biến mất vẫn chặn được trường hợp đó.
  Căn cứ: Hậu quả nhẹ vì đã có lớp chặn khi bài chạy, không đụng tới người dùng sản phẩm hay dữ liệu.
  file: `_acceptance/thong-bao-khong-che-menu/rang/kiem-goi.mjs`
  severity: low
  Đề xuất: known-limits

- **`--reporter=list,json` tắt chốt gac-hydration của cấu hình, nên E1/E2/E4 vẫn xanh khi React báo lệch hydration (r1 · tệp đã đổi)**
  Người dùng thấy gì: Khi chấm hồ sơ này, nếu trang dựng lên bị lệch nội dung giữa máy chủ và trình duyệt thì lượt chấm vẫn báo đạt. Lỗi loại đó chỉ lộ ra khi chạy bộ kiểm theo cách thường.
  Căn cứ: Người dùng không bị gì trực tiếp vì hồ sơ không đổi sản phẩm, và cách chạy kiểm thường vẫn còn chốt này.
  file: `_acceptance/thong-bao-khong-che-menu/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Bài mới báo «passed» ở 360, 414 và 1024 dù không kiểm gì (r1)**
  Người dùng thấy gì: Báo cáo kiểm đếm bài mới là đạt ở ba khổ màn hình nhỏ hơn dù ở đó không kiểm gì. Người đọc báo cáo có thể tưởng cả bốn khổ đã được kiểm.
  Căn cứ: Không ảnh hưởng người dùng sản phẩm hay dữ liệu; chỉ làm số bài đạt trông nhiều hơn thực tế, và khổ cần kiểm vẫn được kiểm thật.
  file: `tests/e2e-db/thong-bao-che-menu.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Đối chứng của E4 in «không tái hiện (0/0 đỏ)» khi bài cũ không chạy lượt nào (r1 · tệp đã đổi)**
  Người dùng thấy gì: Khi lượt chạy thử bài cũ để so sánh không chạy được, màn hình vẫn ghi là không tái hiện được lỗi. Người đọc có thể hiểu nhầm sự cố máy là một kết quả đo.
  Căn cứ: Lượt so sánh chỉ để tham khảo, không chặn việc chấm và không chạm tới người dùng hay dữ liệu.
  file: `_acceptance/thong-bao-khong-che-menu/rang/bao.mjs`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 2 (fixture không đi qua bên đọc thật): tự kiểm của bao.mjs chỉ thử nhánh đọc log chữ, còn mọi lượt chấm thật đi nhánh đọc JSON (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phần tự thử của bộ đếm lượt không chạm tới cách đọc kết quả được dùng khi chấm thật. Nếu cách đọc đó hỏng và tính lượt đỏ thành xanh, không có gì báo.
  Căn cứ: Đây là chỗ thiếu bằng chứng cho công cụ chấm chứ chưa phải kết quả sai, và không ảnh hưởng người dùng sản phẩm.
  file: `_acceptance/thong-bao-khong-che-menu/rang/bao.mjs`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 4 (chiều đỏ đỏ vì lý do khác, thông điệp ghim không phân biệt): mẫu đỏ của bao.mjs đỏ do thiếu lượt, không do có lượt đỏ (r1 · tệp đã đổi)**
  Người dùng thấy gì: Mẫu thử của bộ đếm không đạt chỉ vì thiếu lượt, nên chưa chứng được rằng một lượt đỏ sẽ bị bắt. Nếu sau này bộ đếm tính nhầm lượt đỏ thành xanh, phần tự thử vẫn báo ổn.
  Căn cứ: Chỉ là phần tự thử của công cụ chấm còn yếu, người dùng và dữ liệu không bị ảnh hưởng.
  file: `_acceptance/thong-bao-khong-che-menu/rang/bao.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): kiem-diff tuyên không nới/không bỏ qua bài nhưng để lọt nhiều dạng nới, gồm một dạng đang có trong chính diff (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép soi chỉ bắt một số cách nới bài kiểm đã kể tên. Đổi giá trị mong đợi, cho bài dừng sớm hay kéo dài giờ chờ theo cách khác vẫn lọt, nên câu báo không nới gì rộng hơn điều thực sự được kiểm.
  Căn cứ: Không ảnh hưởng người dùng sản phẩm; bắt mọi cách nới bằng máy là việc khó, người đọc thay đổi vẫn là chốt còn lại.
  file: `_acceptance/thong-bao-khong-che-menu/rang/kiem-diff.mjs`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên mọi phép đo đều có chiều đỏ, thực tế chỉ hai điểm): kiem-goi --json, lớp chính của E1, không có chiều đỏ (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép chấm chính cho việc chờ thông báo tắt chưa từng được thử với kết quả xấu. Nếu nó luôn cho qua thì không ai biết.
  Căn cứ: Đây là thiếu bằng chứng cho công cụ chấm, chưa thấy kết quả sai, và không chạm tới người dùng hay dữ liệu.
  file: `_acceptance/thong-bao-khong-che-menu/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo giấy tờ thay vì đầu ra): E4 nhận ra «cây có chân DT-2» bằng sự có mặt của contract.md, không bằng mã chân hồ sơ (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép chấm coi phần chân hồ sơ mới đã có chỉ vì giấy tờ của nó có mặt. Nếu phần đó bị gỡ mà giấy tờ còn, lượt chấm vẫn chạy như thường.
  Căn cứ: Cách nhận biết này đã được ghi trong hợp đồng và có bước kiểm khác đỡ, khả năng xảy ra thấp và không chạm tới người dùng.
  file: `_acceptance/thong-bao-khong-che-menu/rang/chay.sh`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
