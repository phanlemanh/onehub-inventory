# Review findings: lich-su-muc-thue-phi (round 2)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **SP-1 / audit integrity: who-changed of a fee schedule version is not bound to the session at the database**
  Người dùng thấy gì: Trong cùng một sàn, người có quyền sửa Thuế phí về lý thuyết có thể làm lịch sử ghi mức đổi dưới tên người khác. Hiện chỉ có đường Lưu của màn Thuế phí ghi lịch sử và nó ghi đúng tên người bấm, nên người dùng chưa gặp lỗi này. Sàn khác vẫn không can thiệp được.
  Căn cứ: Hậu quả nhẹ và chỉ xảy ra khi sau này có thêm một đường ghi khác sai tên. Không mất hay lộ dữ liệu giữa các sàn, và sửa sau vẫn rẻ vì chỉ cần thêm một bước kiểm.
  file: `db/migrations/023_lich_su_muc_thue_phi.sql`
  severity: low
  Đề xuất: known-limits

- **Scope: new server export used only by a test**
  Người dùng thấy gì: Không ảnh hưởng gì đến người dùng: màn hình và số liệu vẫn đúng. Chỉ là trong mã có một hàm đọc khoản mà mới chỉ có bài kiểm tra gọi tới.
  Căn cứ: Người dùng không thấy gì khác đi và không có dữ liệu nào bị mất hay lộ. Dọn lại tốn công mà lợi ích rất nhỏ.
  file: `src/modules/company-config/fee-store.ts`
  severity: low
  Đề xuất: wont-fix

- **New entity FeeScheduleVersion is not assigned to any module in architecture/modules.yaml (r1)**
  Người dùng thấy gì: Một khái niệm mới chưa được ghi là thuộc phần nào của hệ thống trong sổ kiến trúc. Người dùng không thấy gì khác; chỉ việc kiểm tra ranh giới giữa các phần sau này kém chặt.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ là sổ ghi thiếu một dòng, thêm sau rất rẻ.
  file: `architecture/modules.yaml`
  severity: medium
  Đề xuất: known-limits

- **The «mức cũ» rule (is the version used still the one in force) sits in src/app instead of company-config (r1 · tệp đã đổi)**
  Người dùng thấy gì: Cách quyết định một căn có hiện nhãn «mức cũ» đang đặt ở lớp màn hình thay vì ở phần quản lý Thuế phí. Người dùng thấy kết quả đúng, nhưng sau này dễ có hai cách so khác nhau.
  Căn cứ: Hiện chưa làm sai điều người dùng thấy; rủi ro là lệch về sau, và dời chỗ có thể làm khi chạm vùng này lần tới.
  file: `src/app/(app)/inventory-fees.ts`
  severity: medium
  Đề xuất: known-limits

- **Glossary rows added after a blank line, outside the table (r1)**
  Người dùng thấy gì: Hai thuật ngữ mới trong bảng thuật ngữ có thể hiện như chữ rời thay vì dòng của bảng. Chỉ ảnh hưởng người đọc tài liệu nội bộ.
  Căn cứ: Nhẹ, không liên quan người dùng cuối, và sổ thuật ngữ được vẽ lại bằng công cụ nên tự sửa khi chạm lần sau.
  file: `ontology/glossary.md`
  severity: low
  Đề xuất: wont-fix

- **FeeScheduleVersion.yaml points to a test file that does not test it (r1)**
  Người dùng thấy gì: Mô tả khái niệm trỏ nhầm sang bài kiểm tra của khái niệm khác. Người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ là liên kết tài liệu sai, không mất dữ liệu, sửa một dòng bất cứ lúc nào.
  file: `ontology/entities/FeeScheduleVersion.yaml`
  severity: low
  Đề xuất: wont-fix

- **withFees never passes the row's transaction to netBasisOf, so the 'no line for a lease' rule is skipped (r1 · tệp đã đổi)**
  Người dùng thấy gì: Với căn cho thuê có giá và điều kiện phí, ngăn chi tiết có thể hiện dòng Về tay dù đáng ra phải để trống. Người dùng có thể thấy một con số không có ý nghĩa với căn cho thuê.
  Căn cứ: Hiện số sai nhưng chỉ ở dòng thông tin, không mất dữ liệu; người dùng tự hiểu được, và sửa sau rẻ.
  file: `src/app/(app)/inventory-fees.ts`
  severity: low
  Đề xuất: known-limits

- **readFeeItems is exported but only a test uses it (r1)**
  Người dùng thấy gì: Có một hàm đọc khoản phí chỉ bài kiểm tra dùng. Người dùng không thấy khác biệt nào.
  Căn cứ: Không ảnh hưởng người dùng, chỉ thừa mã; dọn lúc nào cũng được.
  file: `src/modules/company-config/fee-store.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (âm tính một mình): cặp phá thử pha-thu-bo-ep-old ghim vào ô nhap-lai, mà ô này không ghi gì xuống tin (r1 · tệp đã đổi)**
  Người dùng thấy gì: Phép thử cố ý phá để chứng minh «giữ nguyên lúc đặt giá» chưa thật sự bắt được lỗi ở một số lối ghi. Người dùng vẫn thấy hành vi đúng hiện nay, nhưng một lỗi tương lai có thể lọt.
  Căn cứ: Không có sai sót nhìn thấy hôm nay; chỉ làm lưới an toàn yếu hơn, và bổ sung phép thử sau không mất dữ liệu.
  file: `tests/db/lich-su-muc-thue-phi.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 1 (đo thứ thay thế thay vì đầu ra): E3 khuôn hồ sơ giờ đo bản trưng bày với mọi phần thay bằng `() => null`, không đo hồ sơ sản phẩm (r1)**
  Người dùng thấy gì: Phép kiểm tra «ngăn rỗng không để lại dấu» trên hồ sơ căn đang chạy trên bản trưng bày chứ không phải hồ sơ thật. Hồ sơ thật có thể đổi mà phép kiểm vẫn xanh.
  Căn cứ: Người dùng không thấy lỗi nào hôm nay; chỉ là lưới kiểm yếu ở một tính năng khác, sửa sau không ảnh hưởng dữ liệu.
  file: `tests/e2e/ho-so-can-khuon.spec.ts`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Không có.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
