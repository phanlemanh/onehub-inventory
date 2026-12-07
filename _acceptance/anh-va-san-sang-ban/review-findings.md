# Review findings: anh-va-san-sang-ban (round 2)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **vtdb's EXIT trap stays armed after the lock is released and later deletes a lock that another eval holds**
  Người dùng thấy gì: Khi nhiều bài kiểm chạy cùng lúc, hai lần chạy cơ sở dữ liệu có thể đè lên nhau và làm một bài kiểm đỏ giả. Người dùng thật không gặp gì, vì lỗi chỉ ở công cụ chấm.
  Căn cứ: Hậu quả chỉ là một lượt chấm đỏ giả, chạy lại là qua, không ảnh hưởng dữ liệu hay người dùng thật.
  file: `_acceptance/anh-va-san-sang-ban/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Comment and decision d-...-52 say the separate checkout is removed after the round, but nothing in the repo removes it**
  Người dùng thấy gì: Một bản chép tạm của kho mã còn sót lại trên máy sau mỗi lượt chấm, gây rối nhẹ cho người vận hành. Người dùng cuối không thấy gì.
  Căn cứ: Chỉ là rác trên máy chấm và một dòng ghi chú lệch, không mất dữ liệu, người vận hành tự dọn được bất cứ lúc nào.
  file: `_acceptance/anh-va-san-sang-ban/rang/chay.sh`
  severity: low
  Đề xuất: wont-fix

- **vtdb's EXIT trap outlives the lock and deletes the lock another eval now holds**
  Người dùng thấy gì: Hai lượt kiểm cơ sở dữ liệu có thể chạy đè nhau và làm bài kiểm đỏ giả theo kiểu lỗi cũ. Người dùng thật không bị ảnh hưởng.
  Căn cứ: Chỉ gây đỏ giả ở lượt chấm, không mất hay lộ dữ liệu, chạy lại bài kiểm là tự gỡ được.
  file: `_acceptance/anh-va-san-sang-ban/rang/chay.sh`
  severity: high
  Đề xuất: known-limits

- **Checkout lock has no stale-lock recovery, and a half-built checkout is reused without node_modules**
  Người dùng thấy gì: Nếu một lượt chấm bị ngắt giữa chừng, các lượt sau có thể chờ mãi hoặc chạy trên bản chép thiếu thành phần. Người dùng thật không bị ảnh hưởng.
  Căn cứ: Chỉ làm kẹt hoặc chấm sai ở máy chấm, người vận hành xoá thư mục tạm là chạy lại được, không động tới dữ liệu thật.
  file: `_acceptance/anh-va-san-sang-ban/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **purgeAllDue chạy truy vấn xuyên mọi sàn bằng vai chủ bảng (SP-1) mà không có dấu chủ kho duyệt (r1)**
  Người dùng thấy gì: Công việc dọn ảnh đã xoá lâu ngày chạy xuyên qua mọi sàn bằng quyền cao hơn bình thường, chưa có dấu chủ kho đồng ý ngoại lệ này. Người dùng không thấy gì khác, nhưng đây là điểm nằm ngoài luật tách biệt dữ liệu giữa các sàn.
  Căn cứ: Không lộ dữ liệu ra ngoài và người dùng không bị ảnh hưởng, nhưng cần chủ kho nhìn nhận một lần để ghi rõ đây là ngoại lệ có chủ ý.
  file: `src/modules/listings/photos-server.ts`
  severity: high
  Đề xuất: known-limits

- **Mô-đun listings đọc thẳng bảng company_members và app.permissions của identity (r1)**
  Người dùng thấy gì: Phần dọn ảnh tự tra danh sách thành viên và quyền của sàn thay vì hỏi qua cửa chính thức. Người dùng không thấy khác biệt, nhưng sau này đổi luật vai có thể phải sửa thêm một chỗ.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, chỉ làm bảo trì khó hơn; sửa sau vẫn rẻ.
  file: `src/modules/listings/photos-server.ts`
  severity: medium
  Đề xuất: known-limits

- **Luật Sẵn sàng bán (readyToList) do máy chủ ép mà không có trong ontology/entities/Listing.yaml (r1)**
  Người dùng thấy gì: Luật căn phải đủ mã căn, giá, pháp lý, hiện trạng mới lên Đang bán đã chạy đúng, nhưng chưa được ghi trong bản mô tả nghiệp vụ chung. Người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ là thiếu hồ sơ mô tả, hành vi người dùng thấy vẫn đúng; bổ sung sau rất rẻ.
  file: `src/modules/listings/ready.ts`
  severity: medium
  Đề xuất: known-limits

- **Phạm vi của luật Sẵn sàng bán (Incomplete/Hold → Active) viết lặp ở ba nơi, một nơi là tệp chữ của giao diện (r1)**
  Người dùng thấy gì: Điều kiện khi nào hiện nút Đưa lên Đang bán được viết ở ba chỗ. Nếu sau này một chỗ đổi mà chỗ khác không đổi, nút có thể hiện sai lúc.
  Căn cứ: Hiện cả ba chỗ đang khớp nên người dùng chưa gặp lỗi; rủi ro chỉ xảy ra khi sửa luật về sau.
  file: `src/modules/listings/listings-http.ts`
  severity: medium
  Đề xuất: known-limits

- **Tệp chữ ảnh và Sẵn sàng bán đọc LABELS.*.pref thẳng, bỏ qua nhãn riêng của sàn (r1)**
  Người dùng thấy gì: Sàn nào đã đổi tên gọi như Giá chào hay Pháp lý sẽ thấy dòng Còn thiếu và thông báo từ chối vẫn dùng tên mặc định, lệch với phần còn lại của hồ sơ.
  Căn cứ: Chỉ gây lệch chữ ở sàn có đổi tên, không mất dữ liệu, người dùng vẫn hiểu được; sửa sau rẻ.
  file: `src/modules/listings/ui/photos/copy.ts`
  severity: medium
  Đề xuất: known-limits

- **Kiểu ảnh viết tay dùng tên khác ontology thay vì kiểu sinh ListingPhoto (r1)**
  Người dùng thấy gì: Dữ liệu ảnh dùng tên trường riêng thay vì tên chuẩn của mô hình nghiệp vụ, kể cả ở giao diện lập trình công khai. Người dùng không thấy khác biệt.
  Căn cứ: Không ảnh hưởng người dùng; đổi tên càng muộn càng đắt vì đã lộ ra hợp đồng giao diện, nên nên ghi lại để quyết.
  file: `src/modules/listings/photos-server.ts`
  severity: medium
  Đề xuất: known-limits

- **Bản dựng thật thiếu biến kho ảnh vẫn khởi động và lặng lẽ ghi byte ảnh vào Postgres (r1)**
  Người dùng thấy gì: Nếu bản chạy thật bị thiếu cấu hình kho ảnh, ứng dụng vẫn chạy và lưu ảnh vào cơ sở dữ liệu chính mà không ai hay biết. Ảnh vẫn xem được nhưng nằm sai chỗ.
  Căn cứ: Ảnh không mất và người dùng vẫn dùng được, nhưng chuyển ảnh sang đúng kho về sau là việc khó; nên làm thành việc riêng.
  file: `src/modules/listings/photo-store.ts`
  severity: medium
  Đề xuất: new-contract

- **Chú thích trỏ sai số migration (023 thay vì 026) (r1)**
  Người dùng thấy gì: Một dòng chú thích trong mã ghi nhầm số tệp cơ sở dữ liệu. Người dùng không bị ảnh hưởng.
  Căn cứ: Không có hậu quả với người dùng, sửa một dòng bất cứ lúc nào, không đáng mở việc riêng.
  file: `src/modules/listings/photo-store.ts`
  severity: low
  Đề xuất: wont-fix

- **Đợt lên bản qua GitHub sẽ dừng đỏ: quy trình Deploy không truyền SUPABASE_URL và PHOTO_STORE_KEY cho bước kiểm cấu hình (r1)**
  Người dùng thấy gì: Sau khi gộp, mỗi lần đưa bản mới lên môi trường thử hoặc thật sẽ dừng báo đỏ vì thiếu hai thiết lập của kho ảnh, nên tính năng ảnh chưa tới được người dùng cho đến khi bổ sung.
  Căn cứ: Không mất dữ liệu nhưng chặn hoàn toàn việc phát hành; người dùng không tự gỡ được, và sửa tuy nhỏ nhưng phải đi qua duyệt của chủ mã.
  file: `tools/deploy/len-ban.mjs`
  severity: high
  Đề xuất: new-contract

- **Lỗi khi dọn byte ảnh cũ trên kho tệp làm hỏng lần ghi ảnh của người dùng (r1)**
  Người dùng thấy gì: Khi kho lưu ảnh gặp sự cố lúc xoá ảnh đã gỡ lâu ngày, các thao tác thường ngày như đặt bìa, chuyển ngăn, gỡ ảnh của cả sàn có thể báo lỗi dù không liên quan.
  Căn cứ: Chỉ xảy ra khi kho lưu trữ có sự cố, người dùng thử lại sau khi sự cố hết là được, nhưng khi xảy ra thì cả sàn bị ảnh hưởng nên đáng làm riêng.
  file: `src/modules/listings/photos-server.ts`
  severity: medium
  Đề xuất: new-contract

- **Lỗi xoá byte trên kho tệp khi thêm ảnh hỏng bị nuốt im lặng, để lại tệp mồ côi không bao giờ được dọn (r1)**
  Người dùng thấy gì: Hiếm khi một lần tải ảnh hỏng, tệp tạm có thể nằm lại trong kho mà không ai biết. Người dùng không thấy gì nhưng dung lượng bị chiếm dần.
  Căn cứ: Chỉ tốn chỗ lưu, không lộ hay mất dữ liệu của người dùng và rất hiếm gặp.
  file: `src/modules/listings/photos-server.ts`
  severity: low
  Đề xuất: known-limits

- **Tải ảnh thành công mà đọc lại danh sách hỏng thì ô chờ biến mất, ảnh không hiện, không báo lỗi (r1)**
  Người dùng thấy gì: Hiếm khi ảnh đã lưu xong mà đọc lại danh sách bị lỗi mạng, ảnh vừa thêm biến mất khỏi màn mà không báo lỗi; người dùng có thể tải lại ảnh và tạo ảnh trùng.
  Căn cứ: Người dùng tự gỡ được bằng cách tải lại trang, ảnh không mất; chỉ có thể trùng ảnh và rất hiếm gặp.
  file: `src/modules/listings/ui/photos/use-photos.ts`
  severity: low
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình 4): «bảng từ chối ảnh bìa Nội bộ» chỉ đo `not.toBeNull()`, không ghim tên ràng buộc, mà ca dựng ra vi phạm cùng lúc hai ràng buộc (r1)**
  Người dùng thấy gì: Một bài kiểm có thể vẫn xanh dù luật ảnh Nội bộ không được làm bìa bị gỡ, vì có một luật khác cùng chặn. Người dùng không bị ảnh hưởng.
  Căn cứ: Bài kiểm khác đã đo đúng điều này nên rủi ro thấp, không đáng mất công sửa.
  file: `tests/e2e-db/anh-can.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Assertion âm-tính-một-mình (hình 4): «không dòng hay byte nào của lần tải hỏng» không thể đỏ, vì lần hỏng bị chặn ngay trong trình duyệt (r1)**
  Người dùng thấy gì: Bài kiểm việc dọn sạch sau lần tải ảnh hỏng không thật sự thử được phía máy chủ, nên chưa có bằng chứng máy chủ không để lại tệp thừa.
  Căn cứ: Không phải lỗi người dùng đang gặp mà là chỗ chưa được kiểm; nên ghi lại để lần sau bổ sung.
  file: `tests/e2e-db/anh-can.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Tuyên quét LỚP nhưng chỉ có điểm-case (hình 5): bộ quét «không lưu trên máy» lấy kim từ DOM sau khi đã gỡ, nên bỏ sót đúng ảnh vừa thêm rồi xoá (r1)**
  Người dùng thấy gì: Bài kiểm ảnh không bị lưu trên máy người dùng bỏ sót trường hợp ảnh vừa thêm rồi xoá, nên chưa chắc chắn hoàn toàn ảnh ấy không để lại dấu vết trong trình duyệt.
  Căn cứ: Chưa có dấu hiệu ảnh bị lưu thật; đây là lỗ hổng trong việc kiểm và bổ sung sau khá rẻ.
  file: `tests/e2e/anh-can.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Tuyên ranh giới nhưng chỉ có điểm-case (hình 5/4): trần máy chủ «4 MB + 1 byte» không được đo đúng ranh, cũng không có ca 4 MB được nhận (r1)**
  Người dùng thấy gì: Giới hạn dung lượng ảnh phía máy chủ chưa được kiểm đúng sát ranh, nên lệch vài trăm byte cũng không bị phát hiện.
  Căn cứ: Lệch vài trăm byte không ảnh hưởng người dùng, không đáng sửa.
  file: `tests/db/anh-can.db.test.ts`
  severity: medium
  Đề xuất: wont-fix

- **Assert «chuỗi có mặt» thay cho quan hệ thứ tự (hình 3): E12 hứa «ảnh bìa đứng đầu, còn lại theo lúc thêm» nhưng chỉ kiểm ô đầu có data-cover (r1)**
  Người dùng thấy gì: Bài kiểm chỉ xác nhận ảnh bìa đứng đầu, không kiểm các ảnh còn lại có xếp theo lúc thêm hay không, nên thứ tự sai sẽ không bị phát hiện.
  Căn cứ: Người dùng chưa gặp lỗi nào; chỉ là chỗ chưa được kiểm và bổ sung sau rẻ.
  file: `tests/e2e/anh-can.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm-tính / câu đỏ không ghim (hình 4): evals.yaml khai các câu báo đỏ mà bài kiểm không bao giờ in ra (r1)**
  Người dùng thấy gì: Một số câu báo lỗi ghi trong bản mô tả bài chấm không giống thứ bài kiểm thật in ra, nên người chấm có thể không thấy đúng câu đó khi có lỗi.
  Căn cứ: Chỉ làm người chấm khó đối chiếu, không ảnh hưởng người dùng.
  file: `_acceptance/anh-va-san-sang-ban/evals.yaml`
  severity: medium
  Đề xuất: wont-fix

- **Assert «chuỗi có mặt» thay cho câu ghim (hình 3): ma trận tệp phía trình duyệt hứa «mỗi ca một câu lỗi ghim» nhưng chỉ ghim mã lý do, còn câu chữ thì đo bằng toContain từng mảnh (r1)**
  Người dùng thấy gì: Bài kiểm câu báo lỗi khi chọn tệp sai chỉ kiểm có vài từ khoá, nên câu báo bị lẫn giữa hai lý do vẫn có thể lọt qua.
  Căn cứ: Rủi ro chỉ là chữ báo lỗi lệch nhẹ, người dùng vẫn hiểu và thử lại được.
  file: `tests/anh-can-gioi-han.test.ts`
  severity: low
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

⚠ Cụm ngoài vùng phủ: 4/4 lỗi rơi vào file không bộ đo nào phủ (_acceptance/anh-va-san-sang-ban/rang/chay.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
