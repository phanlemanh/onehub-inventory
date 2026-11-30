# Review findings: lich-su-muc-thue-phi (round 1)

## Trong hợp đồng

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): E9 ranh-gioi-khach grep tên định danh trong mã nguồn, không dựng dữ liệu trang khách** — `tests/lich-su-muc-thue-phi-ranh-gioi.test.ts:312` · high · AC: AC-9
  Theo evals.yaml E9 (dòng 147ff), ca 'ranh-gioi-khach' phải 'dựng dữ liệu trang khách của một lần gửi có tin X và không thấy price_set_at, Về tay, mã khoản, tỉ lệ hay chữ «theo mức»', kèm 'ca đối chứng dương thấy Giá chào'. Test thực tế không làm hai việc ấy. firstInternal() chỉ readFileSync các tệp .ts/.tsx dưới src/app/s, src/modules/sharing/ui, sharing/index.ts rồi regex tên định danh (/priceSetAt|netToSeller|rateBasisPoints|theo mức/...). Nó không gọi hàm dựng dữ liệu nào, nên không đo được dữ liệu ra khỏi sàn. Một bản rải nguyên tin (`...listing`) vào dữ liệu gửi khách sẽ làm lộ price_set_at mà không có tên cấm nào trong văn bản, và test vẫn xanh. Ca đối chứng dương cũng chỉ quét văn bản bốn tệp nội bộ. Không có assert nào thấy Giá chào. Ca noi-hang-16 tự thừa nhận trang khách chưa có, nên lời hứa ghi trong eval đang được chấm bằng một phép quét chữ.
- **Hình dạng 4 (âm tính một mình, tự đúng): chuyen-doi-hang-doi so một hằng dựng tại chỗ với dữ liệu, không hề đổi hằng mặc định của lõi** — `tests/db/lich-su-muc-thue-phi.db.test.ts:237` · medium · AC: AC-7
  Theo E7, ca 'chuyen-doi-hang-doi' phải 'đổi hằng mặc định của lõi ở bản sao sau migration và Về tay của tin ở sàn mặc định giữ nguyên'. Test chỉ dựng `changedDefault = defaultFeeSchedule().map(i => ({...i, rateBasisPoints: 0}))` ngay trong test, rồi `expect(changedDefault).not.toEqual(versions[0]!.items)`. Assert này luôn đúng vì tỉ lệ 0 không bao giờ bằng dữ liệu thật, và nó không đo hành vi nào. Assert còn lại tính netToSeller từ feeVersionAt(versions, null), tức đọc thẳng mức trong cơ sở dữ liệu. Hằng của lõi không bị thay, và không có đường đọc nào của sản phẩm (withFees, inventory-read) được gọi để xem nó có rơi về hằng mặc định hay không. Ca này không thể phân biệt đúng với sai cho lời hứa 'không đọc hằng mặc định của lõi'.
- **Hình dạng 5 (tuyên phép đo không có ca): E5 nêu ca 'chu-tu-bang-nhan' nhưng không có test nào mang tên đó** — `_acceptance/lich-su-muc-thue-phi/evals.yaml:83` · medium · AC: AC-5
  Theo expected của E5, phải có "ca 'chu-tu-bang-nhan' không có chữ viết cứng ngoài bảng nhãn và tệp chữ", tức một lượt quét cả lớp chữ hiển thị. grep -r 'chu-tu-bang-nhan' trên tests/, src/, db/ không trả về tệp nào. Lệnh E5 trong rang/chay.sh chỉ chạy fee-versions-part.test.tsx và net-to-seller-line.test.tsx, và không tệp nào trong hai tệp này có ca quét chữ viết cứng. Phần 'quét cả lớp' đang được tuyên mà không có một assert nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New entity FeeScheduleVersion is not assigned to any module in architecture/modules.yaml**
  Người dùng thấy gì: Một khái niệm mới chưa được ghi là thuộc phần nào của hệ thống trong sổ kiến trúc. Người dùng không thấy gì khác; chỉ việc kiểm tra ranh giới giữa các phần sau này kém chặt.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ là sổ ghi thiếu một dòng, thêm sau rất rẻ.
  file: `architecture/modules.yaml`
  severity: medium
  Đề xuất: known-limits

- **The «mức cũ» rule (is the version used still the one in force) sits in src/app instead of company-config**
  Người dùng thấy gì: Cách quyết định một căn có hiện nhãn «mức cũ» đang đặt ở lớp màn hình thay vì ở phần quản lý Thuế phí. Người dùng thấy kết quả đúng, nhưng sau này dễ có hai cách so khác nhau.
  Căn cứ: Hiện chưa làm sai điều người dùng thấy; rủi ro là lệch về sau, và dời chỗ có thể làm khi chạm vùng này lần tới.
  file: `src/app/(app)/inventory-fees.ts`
  severity: medium
  Đề xuất: known-limits

- **Glossary rows added after a blank line, outside the table**
  Người dùng thấy gì: Hai thuật ngữ mới trong bảng thuật ngữ có thể hiện như chữ rời thay vì dòng của bảng. Chỉ ảnh hưởng người đọc tài liệu nội bộ.
  Căn cứ: Nhẹ, không liên quan người dùng cuối, và sổ thuật ngữ được vẽ lại bằng công cụ nên tự sửa khi chạm lần sau.
  file: `ontology/glossary.md`
  severity: low
  Đề xuất: wont-fix

- **FeeScheduleVersion.yaml points to a test file that does not test it**
  Người dùng thấy gì: Mô tả khái niệm trỏ nhầm sang bài kiểm tra của khái niệm khác. Người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ là liên kết tài liệu sai, không mất dữ liệu, sửa một dòng bất cứ lúc nào.
  file: `ontology/entities/FeeScheduleVersion.yaml`
  severity: low
  Đề xuất: wont-fix

- **withFees never passes the row's transaction to netBasisOf, so the 'no line for a lease' rule is skipped**
  Người dùng thấy gì: Với căn cho thuê có giá và điều kiện phí, ngăn chi tiết có thể hiện dòng Về tay dù đáng ra phải để trống. Người dùng có thể thấy một con số không có ý nghĩa với căn cho thuê.
  Căn cứ: Hiện số sai nhưng chỉ ở dòng thông tin, không mất dữ liệu; người dùng tự hiểu được, và sửa sau rẻ.
  file: `src/app/(app)/inventory-fees.ts`
  severity: low
  Đề xuất: known-limits

- **readFeeItems is exported but only a test uses it**
  Người dùng thấy gì: Có một hàm đọc khoản phí chỉ bài kiểm tra dùng. Người dùng không thấy khác biệt nào.
  Căn cứ: Không ảnh hưởng người dùng, chỉ thừa mã; dọn lúc nào cũng được.
  file: `src/modules/company-config/fee-store.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (âm tính một mình): cặp phá thử pha-thu-bo-ep-old ghim vào ô nhap-lai, mà ô này không ghi gì xuống tin**
  Người dùng thấy gì: Phép thử cố ý phá để chứng minh «giữ nguyên lúc đặt giá» chưa thật sự bắt được lỗi ở một số lối ghi. Người dùng vẫn thấy hành vi đúng hiện nay, nhưng một lỗi tương lai có thể lọt.
  Căn cứ: Không có sai sót nhìn thấy hôm nay; chỉ làm lưới an toàn yếu hơn, và bổ sung phép thử sau không mất dữ liệu.
  file: `tests/db/lich-su-muc-thue-phi.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 1 (đo thứ thay thế thay vì đầu ra): E3 khuôn hồ sơ giờ đo bản trưng bày với mọi phần thay bằng `() => null`, không đo hồ sơ sản phẩm**
  Người dùng thấy gì: Phép kiểm tra «ngăn rỗng không để lại dấu» trên hồ sơ căn đang chạy trên bản trưng bày chứ không phải hồ sơ thật. Hồ sơ thật có thể đổi mà phép kiểm vẫn xanh.
  Căn cứ: Người dùng không thấy lỗi nào hôm nay; chỉ là lưới kiểm yếu ở một tính năng khác, sửa sau không ảnh hưởng dữ liệu.
  file: `tests/e2e/ho-so-can-khuon.spec.ts`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 6/11 lỗi rơi vào file không bộ đo nào phủ (architecture/modules.yaml, tests/lich-su-muc-thue-phi-ranh-gioi.test.ts, tests/db/lich-su-muc-thue-phi.db.test.ts, _acceptance/lich-su-muc-thue-phi/evals.yaml, tests/e2e/ho-so-can-khuon.spec.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
