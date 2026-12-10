# Review findings: nap-tep-khai-niem-moi (round 1)

## Trong hợp đồng

- **The glossary definitions of ImportContext and CompanyWorkArea run several sentences and carry roadmap row codes** — `ontology/glossary.md:60` · low · AC: AC-10
  The file itself says (line 67) 'Keep definitions to one sentence.', and contract AC-10 also requires 'mỗi định nghĩa một câu'. The ImportContext definition has four sentences, including 'Danh sách `contexts` của `ImportRun` đến cùng cột của nó ở NT-D.', which is an implementation/roadmap note, not business meaning. CompanyWorkArea (line 59) also ends with 'bảng và cửa ghi do NT-D dựng'. AttributeSource was extended the same way ('Từ hàng NT-F thêm Supplemented…, bảng nhận nó từ NT-D'). These row-progress notes belong in the entity YAML (`later:`) or the wiki page, not in the glossary definition. They also go stale after NT-D.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The generated source type now allows Supplemented, but the hand-written AttributeSource in listings still says Typed|File and a cast hides the gap**
  Người dùng thấy gì: Hiện chưa có chỗ nào ghi giá trị nguồn bổ sung nên người dùng chưa thấy gì sai. Khi hàng sau bắt đầu ghi nguồn này, màn hình có thể thiếu chữ hiển thị và thứ hạng nguồn tính sai nếu không ai nhớ sửa.
  Căn cứ: Chưa ảnh hưởng người dùng vì chưa có dữ liệu nào mang nguồn này, và sửa đúng lúc hàng sau làm thì rẻ.
  file: `src/modules/listings/unit-attributes.ts`
  severity: medium
  Đề xuất: known-limits

- **The rule low-rise-type-sub-type invents a 'pairs:' key that no tool reads and has no implemented_in**
  Người dùng thấy gì: Bảng ghép loại hình thấp tầng với loại bất động sản hiện nằm trong mô tả, và sau này có thể bị viết lại ở chỗ khác. Người dùng chưa gặp hậu quả gì ngay.
  Căn cứ: Chỉ là rủi ro lệch nhau về sau, không mất dữ liệu, và có thể xử lý khi hàng nạp danh mục dùng đến.
  file: `ontology/entities/Unit.yaml`
  severity: low
  Đề xuất: known-limits

- **purchaseContractPrice allows 0 (min: 0), unlike the other prices of Listing**
  Người dùng thấy gì: Giá gốc hợp đồng bằng 0 có thể được chấp nhận khi nhập sai một ô, thay vì bị từ chối. Người dùng có thể sửa lại giá sau đó.
  Căn cứ: Hậu quả nhẹ, chỉ là một giá trị vô nghĩa lọt vào, người dùng tự sửa được và chưa có cửa ghi nào dùng ràng buộc này.
  file: `ontology/entities/Listing.yaml`
  severity: low
  Đề xuất: known-limits

- **The entity's reso: summary line was not updated for the new RESO fields Stories and ListingContractDate**
  Người dùng thấy gì: Dòng tóm tắt các trường RESO của thực thể thiếu hai trường mới, nên người đọc tài liệu thấy danh sách chưa đầy đủ. Người dùng cuối không bị ảnh hưởng.
  Căn cứ: Chỉ là tài liệu nội bộ lệch chút, không ảnh hưởng dữ liệu hay màn hình, sửa sau rất rẻ.
  file: `ontology/entities/Listing.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (quét LỚP nhưng chỉ phủ một phần ma trận): on2 tuyên «mọi thuộc tính mới không bắt buộc» nhưng chỉ kiểm required trên 10 trong 14 thuộc tính mới**
  Người dùng thấy gì: Phép kiểm tự động chưa bắt được trường hợp ai đó đặt bốn thuộc tính nguồn mới thành bắt buộc. Hiện tại chúng đang không bắt buộc nên người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ là lưới an toàn hơi thưa, chưa có lỗi thật nào xảy ra với người dùng.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (quét LỚP nhưng chỉ phủ một phần ma trận): on3 tuyên «0 khái niệm mới mang tên RESO cấm» nhưng bỏ qua thuộc tính nguồn mới và cả thực thể CompanyWorkArea**
  Người dùng thấy gì: Phép kiểm tên RESO chưa soi hết các khái niệm mới, nên một tên RESO gắn nhầm vào đó có thể lọt qua. Hiện chưa thấy tên nào bị gắn nhầm.
  Căn cứ: Rủi ro chỉ tiềm ẩn trong công cụ kiểm, không có dữ liệu sai nào đến tay người dùng.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên cả lớp, chỉ kiểm một điểm): «không thực thể dãy riêng» chỉ kiểm sự có mặt của tệp Row.yaml**
  Người dùng thấy gì: Phép kiểm chỉ chặn một tên thực thể dãy cụ thể, nên một thực thể dãy đặt tên khác sẽ không bị bắt. Hiện không có thực thể nào như vậy.
  Căn cứ: Chỉ là kẽ hở của công cụ kiểm, không ảnh hưởng người dùng, và người rà soát thay đổi có thể thấy được.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (phép kiểm phủ định đứng một mình): «ImportRun chưa có contexts» không có ca phá trong E11 và không có thông điệp được ghim**
  Người dùng thấy gì: Chưa có bằng chứng rằng phép kiểm này sẽ báo đỏ khi cột bối cảnh xuất hiện sớm, nhưng người dùng không bị ảnh hưởng gì.
  Căn cứ: Chỉ ảnh hưởng độ tin cậy của công cụ kiểm nội bộ, không có hậu quả với người dùng.
  file: `_acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
