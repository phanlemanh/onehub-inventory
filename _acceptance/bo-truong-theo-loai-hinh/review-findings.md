# Review findings: bo-truong-theo-loai-hinh (round 6)

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The new ontology rule says 'stack' (Stack, «Trục») but the code groups by building (Building, «Toà/Dãy»)**
  Người dùng thấy gì: Người dùng vẫn thấy loại hình được điền đúng theo dãy. Chỉ có lời mô tả luật trong mô hình nghiệp vụ gọi nhầm là «Trục», nên người đọc mô hình sau này có thể hiểu sai căn cứ của việc đoán.
  Căn cứ: Không ảnh hưởng gì tới màn hình hay dữ liệu của người dùng, chỉ làm người đọc tài liệu hiểu nhầm, và sửa tên sau này vẫn rẻ.
  file: `ontology/entities/Unit.yaml`
  severity: medium
  Đề xuất: known-limits

- **A rule declared on Unit (owned by catalog) is implemented in the listings module**
  Người dùng thấy gì: Người dùng không thấy khác biệt: loại hình vẫn được điền như hợp đồng nói. Luật chỉ nằm ở chỗ khác với nơi quản lý căn trong mã nguồn, nên sau này người sửa có thể khó tìm.
  Căn cứ: Hậu quả chỉ là khó bảo trì, không mất dữ liệu hay sai kết quả cho người dùng, và dời luật đi là việc lớn hơn lợi ích trước mắt.
  file: `src/modules/listings/field-set.ts`
  severity: medium
  Đề xuất: known-limits

- **The building-name fold copies `fold` that company-config already exports**
  Người dùng thấy gì: Hiện nay hai nơi so tên dãy cho kết quả giống nhau nên người dùng không thấy lỗi. Nếu sau này một nơi đổi cách so mà nơi kia không đổi, máy có thể đoán loại hình không khớp với việc khớp căn chờ.
  Căn cứ: Chưa gây sai lệch nào cho người dùng, chỉ là rủi ro lệch về sau, và nếu có lệch thì người dùng tự chọn lại loại hình được.
  file: `src/modules/listings/field-set.ts`
  severity: low
  Đề xuất: known-limits

- **Two separate field-to-label-concept maps for the same unit fields**
  Người dùng thấy gì: Hôm nay chữ trên nhãn «Còn thiếu» và chữ ở phần căn đang giống nhau. Khi thêm trường mới sau này, hai nơi có thể gọi cùng một trường bằng hai từ khác nhau.
  Căn cứ: Hiện chưa có chỗ nào hiện sai chữ, chỉ là nguy cơ khi thêm trường mới, và người dùng chỉ thấy lệch chữ chứ không mất dữ liệu.
  file: `src/modules/listings/record.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): E1 nhóm (d) «propertyType theo Loại hình» chỉ đọc lại giá trị mà chính bài viết vào fixture**
  Người dùng thấy gì: Một căn có loại hình riêng là Đất nhưng vẫn mang kiểu bất động sản Nhà ở có thể lọt qua bài kiểm mà không bị báo. Người dùng có thể thấy giá trị lệch nhau ở nơi khác dùng kiểu này.
  Căn cứ: Chỉ là lỗ hổng của bài kiểm chứ chưa thấy dữ liệu sai thật, và nếu xảy ra thì sửa lại loại hình của căn được.
  file: `tests/bo-truong-theo-loai-hinh-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): E8 «tồn kho đọc dòng ấy với loại hình null» qua được cả khi không đọc ra căn**
  Người dùng thấy gì: Nếu Bảng hàng của sàn không hiện căn chưa rõ loại hình, bài kiểm vẫn có thể báo xanh. Người dùng khi đó sẽ không thấy dòng của căn vừa thêm.
  Căn cứ: Chỉ là bài kiểm chưa chặt ở một vế, các bài khác đã kiểm dòng của căn trên Bảng hàng, và nếu lỗi thật xảy ra thì người dùng tải lại hay báo được ngay.
  file: `tests/db/bo-truong-theo-loai-hinh.db.test.ts`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
