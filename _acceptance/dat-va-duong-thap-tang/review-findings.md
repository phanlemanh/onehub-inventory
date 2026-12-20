# Review findings: dat-va-duong-thap-tang (round 2)

## Trong hợp đồng

- **Hình dạng 5 (tuyên quét lớp, chỉ một phần): E10 hứa bài cũ của hàng 3h, 12, NT-G, DT-4, DT-7 xanh nhưng danh sách ghim không có bài trình duyệt nào của các hàng ấy** — `_acceptance/dat-va-duong-thap-tang/rang/bai-cu.json:51` · medium · AC: AC-10
  `bai-cu.json` chỉ có nhóm `unit` và `db`; `bai-cu.mjs` và nhánh E10 của `chay.sh` cũng chỉ chạy hai nhóm ấy. Bài trình duyệt của đúng các hàng được nêu tên có trong kho mà không được chạy: `tests/e2e-db/bo-truong-theo-loai-hinh.spec.ts` (DT-7), `tests/e2e-db/thap-tang.spec.ts` (NT-G), `tests/e2e-db/tin-rao-gia-tri-rieng.spec.ts` (3h), `tests/e2e-db/them-can.spec.ts` (12). E14 chỉ chạy bộ trình duyệt không cơ sở dữ liệu, còn E2-E4 chỉ chạy tệp spec của hàng này, nên không eval nào trong hồ sơ phủ bốn tệp đó. Hàng này đổi màn hồ sơ và bản nháp «Thêm căn» mà các bài ấy đi qua. `expected` của E10 («bài cũ của hàng 3h, 12, NT-G, DT-4, DT-7 xanh với số ca ghim») và chú thích đầu `bai-cu.mjs` nói trọn lớp, không khai phần bỏ.

  Phiên thợ ghi thêm sau lượt chấm (21/12, không phải lời của lượt chấm; mục vẫn chờ người quyết): CI của PR #384 trên
  `b386d536` chạy đủ bốn tệp ấy, 53 lượt xanh, không lượt đỏ, không lượt phải thử lại —
  https://github.com/phanlemanh/onehub-inventory/actions/runs/50665900385. Mã sản phẩm và bài trùng bản đã chấm
  `4383634d`; hai commit chỉ khác tệp hồ sơ.

  | Tệp | Ca đo, đều đã chạy | Lượt xanh | Theo khổ 360 · 414 · 1024 · 1440 |
  | --- | --- | --- | --- |
  | `tests/e2e-db/bo-truong-theo-loai-hinh.spec.ts` (DT-7) | 6 | 12 | 4 · 1 · 1 · 6 |
  | `tests/e2e-db/thap-tang.spec.ts` (NT-G) | 2 | 8 | 2 · 2 · 2 · 2 |
  | `tests/e2e-db/tin-rao-gia-tri-rieng.spec.ts` (3h) | 7 | 17 | 6 · 2 · 2 · 7 |
  | `tests/e2e-db/them-can.spec.ts` (12) | 13 | 16 | 3 · 0 · 0 · 13 |

  Lượt bị bỏ qua: bài tự khai chỉ đo ở một số khổ. Hai ca chỉ để chụp ảnh (một ở tệp của DT-7, một ở tệp của NT-G)
  không chạy ở khổ nào vì chỉ bật bằng biến riêng.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật đọc dấu chấm hàng nghìn của «Diện tích» viết lần thứ hai và trái với luật đã có ở Nạp tệp**
  Người dùng thấy gì: Cùng một con số diện tích có thể được Nạp tệp chấp nhận nhưng bị ô nhập tay từ chối, ví dụ lô «12.500,5 m²» do chính hệ thống gợi ý lại bị báo «chưa rõ dấu chấm» khi gõ lại.
  Căn cứ: Người dùng chỉ bị chặn nhầm ở vài dạng số lớn và tự sửa được bằng cách gõ lại kiểu khác; không mất hay sai dữ liệu đã lưu.
  file: `src/modules/listings/unit-attributes.ts`
  severity: medium
  Đề xuất: known-limits

- **street-of-row được ghi là đã hiện thực ở land-road.ts, nhưng tên đường của dãy không được đọc ở đâu**
  Người dùng thấy gì: Căn không có tên đường riêng sẽ không hiện tên đường của dãy, dù tài liệu nghiệp vụ nói luật này đã được làm.
  Căn cứ: Không ảnh hưởng dữ liệu hay thao tác của người dùng, chỉ làm tài liệu sai lệch so với thực tế; ghi chú một dòng là đủ.
  file: `ontology/entities/Building.yaml`
  severity: low
  Đề xuất: known-limits

- **Chú thích của landRoadFits sai sau khi bộ đọc siết còn hai chữ số lẻ: cửa /api/v1 nhận giá trị bộ đọc từ chối**
  Người dùng thấy gì: Đường nhập dữ liệu trực tiếp có thể lưu mặt tiền như 5,123 m trong khi màn hình từ chối, và màn sẽ hiện lại thành 5,12 m, không đúng số đang lưu.
  Căn cứ: Chỉ lệch ở phần lẻ rất nhỏ và chỉ khi gửi trực tiếp qua đường nhập dữ liệu; người dùng thường gõ ở màn nên ít gặp.
  file: `src/modules/listings/land-road.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, không ghim thông điệp): E7 hứa cửa trả 400 «với lý do có tên» nhưng bài chỉ đòi `error` là một chuỗi**
  Người dùng thấy gì: Bài kiểm có thể vẫn xanh dù yêu cầu bị từ chối vì lý do khác với lý do đã hứa, nên lỗi lý do từ chối có thể lọt mà không ai thấy.
  Căn cứ: Không làm người dùng mất dữ liệu; giá trị sai vẫn bị chặn, chỉ là lời báo lý do chưa được kiểm chặt.
  file: `tests/db/dat-va-duong-thap-tang.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (thiếu đối chứng dương): cửa sửa từ chối giá trị sai của tám trường, nhưng chỉ `openSides` có giá trị đúng được nhận**
  Người dùng thấy gì: Chưa có bài nào chứng minh năm trong tám trường sửa được qua đường nhập dữ liệu trực tiếp; nếu một trường bị gõ nhầm tên thì việc sửa trường đó sẽ luôn báo lỗi mà không bài nào đỏ.
  Căn cứ: Nếu có lỗi thì người dùng thấy ngay khi sửa và không mất dữ liệu; thêm bài đối chứng là việc rẻ nhưng không chặn việc giao.
  file: `tests/db/dat-va-duong-thap-tang.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 1 (đo chữ trong mã bài thay vì đầu ra): `quet-loi-hua.mjs` tìm mảnh chữ của thông điệp ghim trong mã nguồn mọi bài, gộp chung các phép đo**
  Người dùng thấy gì: Công cụ rà soát lời hứa của các bài kiểm có thể báo đủ trong khi một bài thực ra đã bị bỏ, nên độ tin của lượt rà này thấp hơn vẻ ngoài.
  Căn cứ: Chỉ ảnh hưởng độ chắc của quy trình nghiệm thu nội bộ, không chạm tới người dùng; giới hạn đã được ghi sẵn.
  file: `_acceptance/dat-va-duong-thap-tang/rang/quet-loi-hua.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên tám trường, chỉ có một điểm-case): E9 «lần lưu ở Căn hộ không gửi tám trường» chỉ gõ mặt tiền**
  Người dùng thấy gì: Mới chứng minh được một trong tám trường đất không bị gửi khi lưu căn hộ; bảy trường còn lại chưa được kiểm riêng.
  Căn cứ: Mã đã xử lý chung cho cả tám trường nên rủi ro thấp, và nếu sai thì chỉ gửi thừa giá trị ẩn, không làm mất dữ liệu.
  file: `tests/dat-va-duong-thap-tang-man.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp cột, chỉ có điểm-case): E8 hứa phủ «các cột mới của listings» nhưng đọc chéo một cột và ghi chéo một cột**
  Người dùng thấy gì: Bài kiểm cách ly giữa các sàn mới thử một vài cột mới thay vì cả mười sáu cột, nên không chứng minh từng cột một.
  Căn cứ: Cách ly áp theo dòng của cả bảng chứ không theo cột nên rủi ro thật rất thấp; thêm bài từng cột tốn công mà ít thêm bảo đảm.
  file: `tests/db/dat-va-duong-thap-tang.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Luật own-value-beats-catalog trong ontology vẫn ghi «five unit attributes», mã đã áp cho 13 trường và thêm bậc «đường của dãy» (r1 · tệp đã đổi)**
  Người dùng thấy gì: Tài liệu mô tả luật ưu tiên giá trị riêng còn nói năm thuộc tính, trong khi sản phẩm đã áp cho nhiều trường hơn. Người đọc tài liệu có thể hiểu sai phạm vi luật; người dùng cuối không thấy gì khác.
  Căn cứ: Chỉ là tài liệu cũ, không làm sai dữ liệu hay màn hình nào, và sửa sau rất rẻ.
  file: `ontology/entities/Listing.yaml`
  severity: medium
  Đề xuất: known-limits

- **Mô tả ListingEvent.change trái với mã: tám giá trị đất và đường được lưu cũ → mới, ontology nói chỉ lưu `{changed: true}` (r1 · tệp đã đổi)**
  Người dùng thấy gì: Tài liệu nói lịch sử chỉ ghi là có đổi, nhưng thực tế lịch sử ghi cả giá trị cũ và mới của các trường đất và đường. Người dùng không bị ảnh hưởng, chỉ tài liệu lệch.
  Căn cứ: Hậu quả chỉ là tài liệu sai, không mất hay lộ dữ liệu, sửa sau rất rẻ.
  file: `ontology/entities/ListingEvent.yaml`
  severity: low
  Đề xuất: known-limits

- **design/behaviors.md còn liệt kê `length` vào nhóm canh trái, trong khi mã canh phải (r1 · tệp đã đổi)**
  Người dùng thấy gì: Tài liệu thiết kế nói cột độ dài canh trái, còn màn hình thật canh phải. Người dùng thấy màn đúng; chỉ người dựng màn sau này có thể bị tài liệu dẫn sai.
  Căn cứ: Chỉ là tài liệu lệch, màn hình đã đúng, sửa sau rất rẻ.
  file: `design/behaviors.md`
  severity: low
  Đề xuất: known-limits

- **Diện tích gõ có dấu chấm hàng nghìn bị lưu sai 1000 lần mà không báo: «1.250 m²» thành 1,25 (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu Đầu chủ gõ diện tích lớn theo kiểu hiển thị như «1.250», hệ thống lưu thành 1,25 m² mà không báo lỗi. Căn biệt thự lớn có thể mang diện tích đất sai nghiêm trọng.
  Căn cứ: Dữ liệu sai nằm im, không có cảnh báo, và chỉ xảy ra với diện tích từ 1.000 m² trở lên nên người gõ khó tự nhận ra, nhưng người dùng sửa lại được sau khi thấy.
  file: `src/modules/listings/land-road.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 4 (âm tính một mình): E8 «company B cannot write» dùng người không có quyền sửa ở bất kỳ sàn nào (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm chứng minh sàn khác không ghi được vào dữ liệu của sàn này chưa đủ chặt, nên có thể không phát hiện nếu cách ly sàn bị lỏng. Hiện chưa có dấu hiệu dữ liệu bị lộ.
  Căn cứ: Là lỗ hổng của phép kiểm, không phải lỗi người dùng đang gặp; sản phẩm vẫn có các lớp chặn khác.
  file: `tests/db/dat-va-duong-thap-tang.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (số assert khác số phần tử): E1 ghim 11 ca nhưng tệp có 12, nên E1 thoát mã 3 ở HEAD (r1 · tệp đã đổi)**
  Người dùng thấy gì: Lệnh chạy phép đo cho hồ sơ căn báo lỗi vì đếm sai số bài kiểm, nên các bước đo sau nó bị bỏ qua khi chạy trọn. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ làm bộ nghiệm thu đỏ giả, không ảnh hưởng người dùng, và các bước bị bỏ chạy riêng vẫn khớp.
  file: `_acceptance/dat-va-duong-thap-tang/rang/chay.sh`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): E1 hứa ma trận 4 loại × 8 trường = 32 ô trên hồ sơ thật (r1)**
  Người dùng thấy gì: Bài kiểm hồ sơ không phủ hết mọi loại hình như đã hứa, nên một lỗi về dòng hiện ở biệt thự hay căn không rõ loại có thể lọt qua mà không bị bắt.
  Căn cứ: Chưa thấy lỗi thật nào, chỉ là lưới kiểm thưa; bổ sung sau không đụng người dùng.
  file: `tests/dat-va-duong-thap-tang-hang.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên ma trận, chỉ có điểm-case): E7 không đo «không để lại căn chờ khớp» và không đo cửa sửa qua HTTP (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa có bài kiểm chắc chắn rằng thêm căn bị từ chối thì không để lại căn chờ thừa, và chưa thử sửa qua cửa với giá trị sai. Một lỗi ở đó có thể lọt mà không ai biết.
  Căn cứ: Là chỗ kiểm còn thưa, chưa có lỗi thật; nếu xảy ra thì chỉ để lại căn chờ thừa, người dùng xoá được.
  file: `tests/db/dat-va-duong-thap-tang.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không có chiều đỏ thật): vế «giá trị sai ở trường đang ẩn không chặn lưu» chỉ được thử bằng giá trị đúng (r1)**
  Người dùng thấy gì: Chưa có bài kiểm xác nhận rằng giá trị sai ở trường đang bị ẩn thì không chặn việc lưu. Nếu có lỗi, người dùng có thể bị chặn lưu vì ô họ không nhìn thấy.
  Căn cứ: Chỉ là khoảng trống của phép kiểm, chưa thấy lỗi thật, và tình huống này hiếm.
  file: `tests/dat-va-duong-thap-tang-cua.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ một phần): E10 hứa bài cũ của 3h, 12, NT-G, DT-4, DT-7 xanh nhưng không chạy bộ nào trong số đó (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm hồi quy chưa chạy hết bài cũ của các hàng trước, nên một chức năng cũ có thể hỏng mà phép kiểm vẫn báo xanh.
  Căn cứ: Chưa có bài cũ nào đỏ, và bộ kiểm đầy đủ của kho vẫn chạy trước khi gộp.
  file: `_acceptance/dat-va-duong-thap-tang/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 và 5: E6 hứa «Diện tích» giữ vị trí ở mọi loại hình theo danh sách ghi trước, bài chỉ thử Nhà phố với một phép so «đứng trước» (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm chỉ chắc chắn dòng «Diện tích» còn đúng chỗ ở nhà phố; ở căn hộ hay biệt thự nó có thể bị dời chỗ mà không bị phát hiện.
  Căn cứ: Chỉ là độ phủ của phép kiểm, chưa thấy dòng nào dời chỗ thật, và nếu dời thì chỉ là thứ tự hiển thị.
  file: `tests/dat-va-duong-thap-tang-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): căn hộ «không có dòng nào» xanh cả khi phần căn không có dòng nào (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm «căn hộ không hiện dòng đất» sẽ vẫn xanh nếu hồ sơ căn hộ trống hoàn toàn, nên không chứng minh được hồ sơ đã vẽ đúng.
  Căn cứ: Là chỗ kiểm yếu, chưa có hồ sơ trống thật; các bài khác vẫn mở hồ sơ căn hộ.
  file: `tests/e2e-db/dat-va-duong-thap-tang.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5: ma trận E5 lấy ba trường thay cho tám, bỏ đúng ô «số mặt thoáng không lấy từ dãy» (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm thứ tự ưu tiên giá trị mới chỉ thử ba trong tám trường, nên nếu số mặt thoáng hay trường khác lấy nhầm giá trị của dãy thì chưa bị phát hiện.
  Căn cứ: Chỉ là độ phủ phép kiểm, chưa thấy giá trị nào lấy sai, và bổ sung sau rất rẻ.
  file: `tests/dat-va-duong-thap-tang.test.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
