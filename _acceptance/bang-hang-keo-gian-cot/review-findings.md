# Review findings: bang-hang-keo-gian-cot (round 4)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Danh sách tự chọn chosen-inventory-4 trỏ sai dòng mã ở ba trên bốn mục**
  Người dùng thấy gì: Người duyệt mở danh sách lựa chọn theo địa chỉ ghi sẵn sẽ thấy sai chỗ mã ở ba trong bốn mục. Bảng hàng hoạt động bình thường, chỉ việc tra cứu mất công hơn.
  Căn cứ: Không đụng người dùng hay dữ liệu. Hàng BH-7 mở lại đúng các tệp ấy nên ghi lại danh sách một lần ở đó, bằng lệnh của bộ thiết kế, rẻ hơn là để sai mãi.
  file: `design/waiting/chosen-inventory-4.json`
  severity: low
  Đề xuất: new-contract

- **Khi bề rộng tự tính đổi (nhóm theo Toà, đổi nơi, đổi trạng thái), `asLeft` vẫn dùng bề rộng cũ của các cột chưa kéo, nên bảng tràn ngang dù còn đủ chỗ**
  Người dùng thấy gì: Chỉ khi các cột đang vừa khít bảng (đã ẩn bớt cột, hoặc màn rộng) và đã kéo từ hai cột: bật nhóm theo Toà hay đổi dự án thì bảng có thể tràn ngang vài chục điểm ảnh (máy dựng lại trên màn thật: nhóm theo Toà thì tràn 30 điểm ảnh), cột cuối phải cuộn mới thấy hết. Kéo lại hoặc trả bề rộng là hết. Kéo một cột thì không bị.
  Căn cứ: Chỉ lệch hình, không mất dữ liệu, người dùng tự gỡ được. Sửa ngay thì phải chấm thêm một lượt; hàng BH-7 mở lại đúng phần này để bật cho bảy bảng còn lại, nên sửa ở đó.
  file: `src/components/candidate/column-sizes.ts`
  severity: low
  Đề xuất: new-contract

- **Hình 5 (tuyên quét lớp, số assert khác số phần tử): bài «every edge Tab reaches is in sight» đếm đủ 14 nhưng 3 mép không được đo**
  Người dùng thấy gì: Bài thử tự động báo đã kiểm hết các mép cột khi ghim cột bên phải, nhưng thật ra bỏ qua ba mép. Nếu mép cột ghim phải nằm ngoài khung nhìn thì bài vẫn xanh và lỗi lọt qua.
  Căn cứ: Cùng một lớp với Ngoài-3, Ngoài-4, Ngoài-5, Ngoài-6: bốn bài thử còn hở một góc, chưa che lỗi nào đang có. Hàng BH-7 bật kéo cột ở bảy bảng còn lại và phải mở lại đúng các bài này, nên thắt ở đó rẻ hơn.
  file: `tests/e2e/bang-hang-keo-gian-cot.spec.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình 4 (chiều đỏ không ghim thông điệp): `toThrow()` trống ở ca ít cột**
  Người dùng thấy gì: Một phép kiểm lỗi trong bài thử có thể xanh vì một lỗi khác chứ không phải lỗi định bắt. Người dùng không thấy ảnh hưởng gì.
  Căn cứ: Cùng một lớp với Ngoài-3, Ngoài-4, Ngoài-5, Ngoài-6: bốn bài thử còn hở một góc, chưa che lỗi nào đang có. Hàng BH-7 bật kéo cột ở bảy bảng còn lại và phải mở lại đúng các bài này, nên thắt ở đó rẻ hơn.
  file: `tests/e2e/bang-hang-keo-gian-cot.spec.ts`
  severity: low
  Đề xuất: new-contract

- **Hình 4 (chiều đỏ không ghim thông điệp): mẫu chỉ khớp phần đuôi «[seed …]» mà `walkAll` gắn vào mọi lỗi**
  Người dùng thấy gì: Bài thử ngẫu nhiên có thể xanh vì một sự cố khác chứ không phải đúng lỗi cần bắt. Người dùng không thấy gì khác đi.
  Căn cứ: Cùng một lớp với Ngoài-3, Ngoài-4, Ngoài-5, Ngoài-6: bốn bài thử còn hở một góc, chưa che lỗi nào đang có. Hàng BH-7 bật kéo cột ở bảy bảng còn lại và phải mở lại đúng các bài này, nên thắt ở đó rẻ hơn.
  file: `tests/column-resize-invariant.test.ts`
  severity: low
  Đề xuất: new-contract

- **Hình 4 (âm tính một mình, không đối chứng dương): bảng không khai tên «reads nobody's widths»**
  Người dùng thấy gì: Bài thử xác nhận bảng không khai tên không đọc bề rộng đã nhớ có thể vẫn xanh dù bảng ấy có đọc. Người dùng chưa thấy lỗi nào.
  Căn cứ: Cùng một lớp với Ngoài-3, Ngoài-4, Ngoài-5, Ngoài-6: bốn bài thử còn hở một góc, chưa che lỗi nào đang có. Hàng BH-7 bật kéo cột ở bảy bảng còn lại và phải mở lại đúng các bài này, nên thắt ở đó rẻ hơn.
  file: `tests/column-resize-shared.test.tsx`
  severity: low
  Đề xuất: new-contract

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
