# Review findings: ci-e2e-db-muoi-lam-phan — round 1

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **make bai-do báo «khong co bai do», thoát 0, khi mất cả bốn báo cáo bai-db; bước đếm trên cùng thư mục lại đỏ**
  Người dùng thấy gì: Khi cả bốn phần bài cơ sở dữ liệu chết trước lúc ghi báo cáo, người xem danh sách bài đỏ được trả lời là không có bài nào đỏ. Bước đếm trên cùng bộ báo cáo thì vẫn báo thiếu.
  Căn cứ: Chỉ người phát triển gặp, không mất hay lộ dữ liệu, CI vẫn đỏ nên không lọt vào bản chính; lỗ đã có từ trước và nên được ghi lại để người xem biết đừng tin riêng câu trả lời ấy.
  file: `db/scripts/bai-do.sh`
  severity: medium
  Đề xuất: known-limits

- **Phép đo AC-8 bỏ qua một bài đỏ nếu cùng khoá có một lần đạt ở báo cáo khác hay ở bài trùng tên**
  Người dùng thấy gì: Nếu sau này đo lại trên một lượt khác, một bài đỏ có bài trùng tên đạt có thể không được báo ra.
  Căn cứ: Kết quả đang lưu vẫn đúng vì không có bài đỏ nào, người dùng sản phẩm không bị gì, và phép đo này chỉ phục vụ việc nghiệm thu lần này.
  file: `_acceptance/ci-e2e-db-muoi-lam-phan/rang/bao-cao.mjs`
  severity: low
  Đề xuất: known-limits

- **E8 bỏ lọt bài đỏ mới khi nhiều bài trùng khoá: một bài đỏ bị bài trùng tên xanh che, luot-ci vẫn báo ok**
  Người dùng thấy gì: Một lượt kiểm tự động có bài đỏ mới vẫn có thể được nhận là đạt, nếu bài ấy trùng tên với một bài khác đang xanh.
  Căn cứ: Lượt đang dùng làm bằng chứng không có bài đỏ nên kết luận hiện tại vẫn đúng, không chạm dữ liệu người dùng; người ký nên biết phép đo không đáng tin cho bài trùng tên nếu dùng lại.
  file: `_acceptance/ci-e2e-db-muoi-lam-phan/rang/bao-cao.mjs`
  severity: medium
  Đề xuất: known-limits

- **E8 tính báo cáo bài có ảnh (co-phien-1440-9) thay cho phần thường của khổ 1440, nên mất bài ở riêng 1440 vẫn xanh**
  Người dùng thấy gì: Một bài của nhóm có ảnh biến mất khỏi lượt thường ở màn rộng nhất có thể không bị phát hiện, vì lượt chạy riêng bài ảnh vẫn có nó.
  Căn cứ: Hậu quả nhẹ vì bài ấy vẫn được chạy thật ở lượt có ảnh, không chạm người dùng hay dữ liệu.
  file: `_acceptance/ci-e2e-db-muoi-lam-phan/rang/luot-ci.mjs`
  severity: low
  Đề xuất: known-limits

- **lay-luot-ci.mjs không dọn do/luot-ci/bao-cao trước khi ghi, nên báo cáo của lượt cũ có thể đứng thay báo cáo bị mất của lượt mới**
  Người dùng thấy gì: Nếu tải lại báo cáo của một lượt kiểm khác, báo cáo cũ có thể nằm lẫn và che một báo cáo bị mất.
  Căn cứ: Chỉ xảy ra khi đo lại, không ảnh hưởng người dùng, và người đo tự tránh được bằng cách xoá bộ cũ trước khi tải.
  file: `_acceptance/ci-e2e-db-muoi-lam-phan/rang/lay-luot-ci.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, thiếu ma trận toàn phần): E8 tuyên so đủ mọi bài của kho nhưng bỏ hẳn lượt khong-phien**
  Người dùng thấy gì: Nếu một số bài chạy không đăng nhập biến mất khỏi lượt kiểm tự động, việc nghiệm thu vẫn báo đủ bài.
  Căn cứ: Không chạm người dùng hay dữ liệu và chưa thấy bài nào mất, nhưng lời hứa đủ mọi bài chưa được đo cho nhóm này nên người ký cần biết rõ trước khi nhận.
  file: `_acceptance/ci-e2e-db-muoi-lam-phan/rang/luot-ci.mjs`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ đếm tên): E9 tuyên «số ca của từng khối không giảm» nhưng chỉ dò tên ca, mất hàng it.each vẫn xanh**
  Người dùng thấy gì: Nếu ai đó bớt vài trường hợp thử trong một bài kiểm dùng chung một tên, việc nghiệm thu không nhận ra.
  Căn cứ: Chưa thấy trường hợp nào bị bớt, không ảnh hưởng người dùng, và người duyệt vẫn đọc được thay đổi của các bài kiểm trong yêu cầu gộp.
  file: `_acceptance/ci-e2e-db-muoi-lam-phan/rang/khong-noi.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính không có đối chứng chạy kèm): chiều đỏ «a cancelled part passes» khai ở E3 không hề chạy trong lệnh của E3**
  Người dùng thấy gì: Một bước nghiệm thu khai là đã thử tình huống phần bị cắt mà coi như xanh, nhưng lệnh của bước ấy không chạy lần thử đó.
  Căn cứ: Lần thử ấy vẫn có sẵn trong bộ bài kiểm chung, không chạm người dùng hay dữ liệu, sửa lại chỉ làm đẹp hồ sơ.
  file: `_acceptance/ci-e2e-db-muoi-lam-phan/evals.yaml`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 4 (không ghim thông điệp): ca phá «always calls part 4 missing» thực ra báo thiếu cả bốn phần, và assert không phân biệt được**
  Người dùng thấy gì: Một bài kiểm không thử đúng lỗi mà tên nó nói, nên lỗi báo nhầm riêng phần thứ tư chưa từng được thử.
  Căn cứ: Hậu quả rất nhẹ, chỉ trong bộ bài kiểm, không người dùng nào gặp và không có dữ liệu bị ảnh hưởng.
  file: `tests/bai-do.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 3 (assert một dấu hiệu trong khi lời hứa là quan hệ): «the photo report beside every part changes nothing» chỉ xét mã thoát**
  Người dùng thấy gì: Một bài kiểm nói rằng báo cáo bài có ảnh không làm đổi kết quả đếm, nhưng chỉ xác nhận bước đếm vẫn đạt, còn con số có thể khác.
  Căn cứ: Chỉ là tên bài kiểm nói quá, không người dùng nào gặp, không mất hay lộ dữ liệu.
  file: `tests/dem-giao-nhan.test.ts`
  severity: low
  Đề xuất: wont-fix

⚠ Cụm ngoài vùng phủ: 7/10 lỗi rơi vào file không bộ đo nào phủ (_acceptance/ci-e2e-db-muoi-lam-phan/rang/bao-cao.mjs, _acceptance/ci-e2e-db-muoi-lam-phan/rang/luot-ci.mjs, _acceptance/ci-e2e-db-muoi-lam-phan/rang/lay-luot-ci.mjs, _acceptance/ci-e2e-db-muoi-lam-phan/rang/khong-noi.mjs, _acceptance/ci-e2e-db-muoi-lam-phan/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
