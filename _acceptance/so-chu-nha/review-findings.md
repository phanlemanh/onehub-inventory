# Review findings: so-chu-nha (round 4)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Rule one-number-one-contact points implemented_in at the phone formatter, not where the rule is enforced (r3)**
  Người dùng thấy gì: Một ghi chú trong mô hình chỉ sai tệp, người đọc tài liệu có thể tìm nhầm chỗ. Người dùng cuối không thấy gì khác.
  Căn cứ: Chỉ là chỉ dẫn cho người làm kỹ thuật, không mất dữ liệu, sửa lúc nào cũng rẻ.
  file: `ontology/entities/Contact.yaml`
  severity: low
  Đề xuất: known-limits

- **New glossary row sits after a blank line, outside the Markdown table (r3)**
  Người dùng thấy gì: Thuật ngữ «dấu mở số» hiện như một dòng rời trong bảng thuật ngữ. Người dùng không thấy gì, chỉ người đọc tài liệu.
  Căn cứ: Chỉ lỗi trình bày tài liệu, không ảnh hưởng dữ liệu hay màn hình của người dùng, sửa rẻ.
  file: `ontology/glossary.md`
  severity: low
  Đề xuất: known-limits

- **Hoàn tác sau khi ghi chủ nhà bỏ qua kết quả gỡ: thất bại không báo gì (r3)**
  Người dùng thấy gì: Khi bấm Hoàn tác mà việc gỡ bị từ chối (mất mạng, hết phiên), không có thông báo nào và chủ nhà ghi nhầm vẫn nằm trên căn. Người dùng tưởng đã hoàn tác xong.
  Căn cứ: Chỉ xảy ra khi gặp lỗi mạng hay quyền, nhưng người dùng bị đánh lừa là đã gỡ; tự khắc phục được bằng cách gỡ lại từ menu, sửa khá rẻ.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 2 (bên ghi viết tay, không đi vòng qua bên ghi thật): bài trên Postgres đo bản chép câu lệnh của chính bài, không đo lệnh chủ nhà của sản phẩm (r3)**
  Người dùng thấy gì: Bài kiểm tra cơ sở dữ liệu chạy trên bản chép câu lệnh chứ không phải lệnh thật, nên nếu sản phẩm đổi câu lệnh thì bài vẫn xanh. Người dùng chưa gặp lỗi gì, nhưng một lỗi sau này có thể lọt.
  Căn cứ: Không gây mất dữ liệu hôm nay, chỉ làm lưới an toàn yếu đi; sửa tốn công vừa phải và có thể làm sau.
  file: `tests/db/so-chu-nha.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 2 (dữ liệu vào viết tay sẵn ở dạng bên đọc cần): ca «một người một liên hệ» nói ghi «+84 900 000 012» nhưng truyền thẳng chuỗi đã chuẩn hoá (r3)**
  Người dùng thấy gì: Bài kiểm tra không thử đúng cách gõ «+84 900 000 012» ở tầng cơ sở dữ liệu, nên một lỗi chuẩn hoá số có thể lọt qua. Người dùng có thể bị tạo hai liên hệ cho cùng một người nếu lỗi đó xảy ra.
  Căn cứ: Lưới kiểm yếu chứ chưa có lỗi thật; nếu lỗi xảy ra thì chỉ sinh liên hệ trùng, không mất dữ liệu; sửa rẻ.
  file: `tests/db/so-chu-nha.db.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 3 (chỉ xác nhận chuỗi có mặt, trong khi lời hứa là quan hệ giữa các giá trị): «số sai» không ghim tên trường đi với từng ca sai (r3)**
  Người dùng thấy gì: Bài kiểm tra không chốt lỗi trả về chỉ đúng ô bị sai, nên máy chủ có thể chỉ nhầm ô mà bài vẫn xanh. Người dùng có thể thấy lỗi hiện nhầm chỗ.
  Căn cứ: Chỉ làm bài kiểm yếu, người dùng tự sửa lại ô và thử lại được; sửa rẻ.
  file: `src/modules/contacts/owners-http.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (chỉ kiểm phía vắng, không đối chứng): «căn người khác giữ ... no owner door is asked» chỉ kiểm phần vắng và không đọc lời gọi nào (r3)**
  Người dùng thấy gì: Bài kiểm tra chưa chứng minh rằng với căn người khác giữ thì phần chủ nhà không bị hỏi đến. Nếu sau này phần này lộ ra, bài có thể không bắt được.
  Căn cứ: Rủi ro lộ số chủ nhà cho người không được xem, nhưng lớp quyền ở máy chủ vẫn chặn; sửa bài rẻ.
  file: `tests/e2e/so-chu-nha.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (chỉ kiểm phía vắng, không đối chứng): mở lại hồ sơ ở e2e-db chỉ kiểm không còn liên kết gọi (r3)**
  Người dùng thấy gì: Bài kiểm tra mở lại hồ sơ chưa chắc chắn số đã được che lại, vì số hiện bằng chữ thường vẫn qua. Có thể một lỗi lộ số lọt qua mà không ai biết.
  Căn cứ: Số là dữ liệu cá nhân nên đáng lưu ý, nhưng chưa có lỗi thật và sửa bài rẻ.
  file: `tests/e2e-db/so-chu-nha.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (chỉ xác nhận chuỗi có mặt, trong khi lời hứa là hiển thị đúng dạng che): mở lại hồ sơ ở trang mẫu chỉ kiểm có ba số cuối (r3)**
  Người dùng thấy gì: Bài kiểm tra trang mẫu không phân biệt được số đủ với số đã che, nên lỗi để lộ số đủ sau khi mở lại hồ sơ có thể không bị bắt.
  Căn cứ: Chỉ làm bài kiểm yếu, chưa có lỗi thật, sửa rẻ.
  file: `tests/e2e/so-chu-nha.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên bố quét cả lớp nhưng chỉ kiểm một điểm): «bốn khổ» dựng cả dãy thứ tự phần nhưng chỉ kiểm một cặp liền kề (r3)**
  Người dùng thấy gì: Bài kiểm tra thứ tự các phần trên hồ sơ căn chỉ xét một cặp, nên nếu hai phần khác bị đảo chỗ thì bài vẫn xanh. Người dùng có thể thấy hồ sơ sắp sai thứ tự.
  Căn cứ: Chỉ là sai thứ tự hiển thị nếu xảy ra, không mất dữ liệu, tự nhìn thấy và sửa rẻ.
  file: `tests/e2e/so-chu-nha.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (chỉ kiểm phía vắng, không thể đỏ): ca «số được che» ở bài đơn vị dùng cổng giả vốn không bao giờ đưa số đủ (r3)**
  Người dùng thấy gì: Một bài đơn vị về việc che số không thể đỏ vì dữ liệu giả không có số đủ. Người dùng không bị ảnh hưởng, các bài khác vẫn kiểm việc che số.
  Căn cứ: Mức thấp, đã có bài khác kiểm cùng việc, sửa không đáng công.
  file: `src/modules/contacts/ui/owner-part.test.tsx`
  severity: low
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
