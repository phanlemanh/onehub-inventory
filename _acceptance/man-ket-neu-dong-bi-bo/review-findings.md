# Review findings: man-ket-neu-dong-bi-bo (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Finish screen mounts its role="status" region together with its words, the pattern this same change says is not read out**
  Người dùng thấy gì: Người dùng trình đọc màn hình có thể không nghe được câu báo đã thêm bao nhiêu và có dòng bị bỏ khi màn kết hiện ra. Chữ vẫn nằm trên màn và đọc được khi họ tự duyệt tới.
  Căn cứ: Chỉ ảnh hưởng người dùng trình đọc màn hình, không mất hay lộ dữ liệu, họ vẫn tự tìm đọc được, nên ghi thành hạn chế đã biết.
  file: `src/modules/imports/ui/import-wizard.tsx:929`
  severity: medium
  Đề xuất: known-limits

- **New SQL straight on the tables of listings, catalog and company-config, outside their public doors**
  Người dùng thấy gì: Hôm nay người dùng chưa thấy gì khác. Nếu sau này quy tắc xác định căn đã có tin được sửa ở một chỗ mà quên chỗ kia, lý do nêu cho dòng bị bỏ có thể lệch với việc máy đã làm.
  Căn cứ: Chưa có hậu quả với người dùng và không lộ dữ liệu; khoản nợ cùng loại đã được ghi là sẽ dọn ở một hàng riêng.
  file: `src/modules/imports/left-out.ts:162`
  severity: medium
  Đề xuất: known-limits

- **New business rule of ImportRun is in code and wiki but not in ontology**
  Người dùng thấy gì: Người dùng không thấy khác gì. Bản mô tả nghiệp vụ của lần nạp thiếu quy tắc nêu dòng bị bỏ và không nói của ai đang giữ tin, nên người làm sau dễ bỏ sót.
  Căn cứ: Không ảnh hưởng màn hình hay dữ liệu, quy tắc đã được ghi ở trang wiki và bổ sung sau thì rẻ.
  file: `src/modules/imports/left-out.ts:1`
  severity: low
  Đề xuất: known-limits

- **Labels of Building and Subdivision are hard-coded in the new reason sentences**
  Người dùng thấy gì: Hôm nay câu lý do hiện đúng chữ. Nếu sau này đổi tên gọi của Toà hay Dự án, hai câu này vẫn giữ chữ cũ.
  Căn cứ: Chỉ lộ ra khi đổi nhãn, không ảnh hưởng dữ liệu, sửa sau rẻ và tệp này vốn đã có vài câu cùng kiểu.
  file: `src/modules/imports/ui/copy.ts:64`
  severity: low
  Đề xuất: known-limits

- **import-wizard.tsx grows from 1173 to 1298 lines with components that another file shares**
  Người dùng thấy gì: Người dùng không gặp gì. Chỉ người bảo trì thấy màn nạp tệp ngày càng dài và khó đọc.
  Căn cứ: Không có hậu quả với người dùng hay dữ liệu, tệp đã quá dài từ trước hàng này, tách lúc này không đáng mở thêm việc.
  file: `src/modules/imports/ui/import-wizard.tsx:883`
  severity: low
  Đề xuất: wont-fix

- **Hình 5 (kèm hình 3) - tuyên đo «gọi đúng số của dòng đã lấy căn» nhưng mọi ca chỉ có một điểm: takenBy = 0**
  Người dùng thấy gì: Chưa thấy lỗi trên màn, nhưng bài kiểm chỉ thử trường hợp căn đã bị dòng đầu tệp lấy. Nếu máy gọi sai số dòng ở trường hợp khác, người nạp sẽ dò nhầm dòng trong tệp mà bài kiểm không báo.
  Căn cứ: Không mất hay lộ dữ liệu nhưng lời hứa gọi đúng số dòng chưa được chứng minh, người duyệt có thể chọn đòi thêm ca đo vì chi phí thêm không lớn.
  file: `tests/db/man-ket-neu-dong-bi-bo.db.test.ts:431`
  severity: medium
  Đề xuất: known-limits

- **Hình 2 - fixture viết tay đúng khuôn bên đọc: gói xem trước giả `previewOf` không rút từ markTable và không mang kiểu MarkedTable**
  Người dùng thấy gì: Chưa thấy lỗi trên màn, nhưng bài kiểm màn dùng dữ liệu xem trước dựng tay. Nếu máy chủ đổi cách gửi dữ liệu, danh sách dòng bị bỏ hay mã ghép có thể hiện sai mà bài kiểm vẫn báo đạt.
  Căn cứ: Rủi ro chỉ xảy ra khi có thay đổi sau này, không mất hay lộ dữ liệu, và có thể siết bài kiểm sau.
  file: `tests/man-ket-neu-dong-bi-bo.test.tsx:104`
  severity: low
  Đề xuất: known-limits

- **E2 does not catch a «Thử lại» that forgets an earlier list could not be read (found by the independent reviewer of the batch)**
  Người dùng thấy gì: Hôm nay màn đúng. Nếu sau này có người sửa nút «Thử lại» làm mất dấu «chưa đọc được danh sách», màn kết sẽ không nói là danh sách còn thiếu mà bài kiểm vẫn báo đạt.
  Căn cứ: Mã đang đúng, chỉ thiếu một ca đo; ca ấy đã viết ở nhánh thử, chi phí thêm vào nhỏ.
  file: `tests/man-ket-neu-dong-bi-bo.test.tsx:328`
  severity: low
  Đề xuất: known-limits

- **The `paths` of E1, E3, E4, E6 and E7 leave out shared test files those measures read (found by the independent reviewer of the batch)**
  Người dùng thấy gì: Người dùng không thấy gì. Khi một tệp dùng chung của bài kiểm đổi, hồ sơ này không bị coi là cũ nên máy không tự nhắc chạy lại phép đo.
  Căn cứ: Không ảnh hưởng sản phẩm; hàng còn phải ghép nhánh chính và ghim lại toàn bộ, lúc ấy bổ sung được.
  file: `_acceptance/man-ket-neu-dong-bi-bo/evals.yaml:11`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
