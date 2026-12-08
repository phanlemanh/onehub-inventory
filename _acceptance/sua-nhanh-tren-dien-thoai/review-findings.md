---
# Review findings: sua-nhanh-tren-dien-thoai (round 3)

## Trong hợp đồng

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): ma trận AC-8 khai 2 khổ × 2 trường = 4 ca nhưng bài chỉ đo trường giá** — `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts:311` · high · AC: AC-8
  evals.yaml E8 hứa ma trận viết sẵn 2 khổ × 2 trường (giá, trạng thái) = 4 ca, bài đếm đúng 4, và sau «Hoàn tác» cả hồ sơ lẫn thẻ về giá trị cũ. Spec chỉ có một test «AC-8 · the card reads the saved price…» (dòng 311-338): chỉ đổi giá, không có ca trạng thái nào, không có bộ đếm ca, và sau hoàn tác chỉ so thẻ (dòng 333 `cardOf(...).toHaveText(before)`), không so khối giá của hồ sơ. Với phép đo này, việc thẻ không vá huy hiệu trạng thái sau khi lưu từ hồ sơ vẫn ra xanh.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **rowOf builds a GridRow through a double cast (as unknown as GridRow), so a wrong key would still compile**
  Người dùng thấy gì: Hiện chưa có lỗi nào thấy được. Nếu sau này ai đó gõ sai tên một trường, máy sẽ không báo và hộp hỏi thêm của trạng thái có thể đọc ra trống.
  Căn cứ: Nhẹ: người dùng không gặp gì hôm nay, không mất dữ liệu, và sửa sau rất rẻ khi có người đụng tới đoạn này.
  file: `src/modules/listings/ui/record-parts/quick-edit.tsx`
  severity: low
  Đề xuất: known-limits

- **The E3 layout baseline was edited by hand: the 360/414 heights changed but its `sha` still names the old commit**
  Người dùng thấy gì: Người dùng không thấy gì. Chỉ là bản ghi mốc đo bố cục ghi sai là nó đo ở bản nào, nên người bảo trì có thể khó biết số đo từ đâu ra.
  Căn cứ: Nhẹ: không ảnh hưởng người dùng hay dữ liệu, chỉ gây nhầm cho người bảo trì và chụp lại mốc là xong.
  file: `tests/e2e/ho-so-can-khuon.moc.json`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (thiếu ma trận toàn phần có đếm): E1, E3, E9 hứa 'measured <n> of N cases' nhưng bài không đếm**
  Người dùng thấy gì: Hôm nay các ca vẫn được chạy. Nhưng nếu ai bớt một khổ hay một nấc khỏi bài đo thì bài vẫn xanh và không ai hay là độ phủ đã giảm.
  Căn cứ: Vừa phải: không gây lỗi cho người dùng ngay, chỉ làm độ phủ có thể teo đi âm thầm, và thêm bộ đếm sau này rất rẻ.
  file: `tests/sua-nhanh-tren-dien-thoai.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): các cặp 'không hỏi lại' của AC-2 chỉ đo là khối hỏi lại vắng mặt**
  Người dùng thấy gì: Nếu một ngày giá đổi nhỏ không còn được lưu mà cũng không hỏi gì, bài đo vẫn xanh, nên người dùng có thể bấm Lưu mà chẳng có gì xảy ra.
  Căn cứ: Vừa phải: lỗi nếu xảy ra sẽ rất khó chịu nhưng người dùng thấy ngay và thử lại được, còn thêm đối chứng vào bài đo thì rẻ.
  file: `tests/sua-nhanh-tren-dien-thoai.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, thiếu đối chứng dương): bộ đếm ghi `saves()` trả [] khi không có nhật ký, nhưng các bài AC-1 hủy và AC-5 chỉ assert rỗng**
  Người dùng thấy gì: Bài đo kiểm tra việc không lưu gì có thể xanh chỉ vì bộ ghi không chạy, nên nếu ngăn lỡ lưu khi bấm Thôi thì có thể không bị bắt.
  Căn cứ: Vừa phải: chỉ là độ tin cậy của bài đo, người dùng chưa gặp lỗi nào, và bổ sung một lần lưu đối chứng là việc nhỏ.
  file: `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert chuỗi có mặt trong khi lời hứa là quan hệ): e2e so câu bằng chuỗi viết tay, không so với hàm CELL_EDIT_COPY của kho**
  Người dùng thấy gì: Nếu câu chữ trong ngăn lệch khỏi câu chuẩn của hàng 4 ở phần đầu hay đuôi, bài đo vẫn có thể xanh và người dùng thấy chữ khác chỗ khác.
  Căn cứ: Nhẹ đến vừa: chỉ lệch chữ, không mất dữ liệu, người dùng vẫn làm được việc, và sửa chữ về sau rẻ.
  file: `tests/e2e/sua-nhanh-tren-dien-thoai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (chuỗi có mặt thay cho quan hệ): AC-4 chỉ tìm giá chốt và ngày ở bất kỳ đâu trong mọi tham số SQL**
  Người dùng thấy gì: Nếu giá chốt hay ngày bán bị ghi nhầm vào cột khác, bài đo vẫn xanh, và số liệu một căn đã bán có thể sai mà không ai thấy ngay.
  Căn cứ: Vừa phải: nếu xảy ra thì dữ liệu căn sai và khó thấy, nhưng hiện chưa có dấu hiệu lỗi và đường ghi đã dùng chung cửa lưu của hàng 4.
  file: `tests/sua-nhanh-tren-dien-thoai.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, đối chứng chỉ một điểm): máy dò 'câu tiếng Việt riêng' của E6 chỉ quét chuỗi có ngoặc, bỏ sót chữ trong JSX**
  Người dùng thấy gì: Một câu tiếng Việt riêng viết thẳng trong màn hình có thể lọt qua mà không bị bắt, làm chữ trong ngăn lệch khỏi chữ chuẩn của sản phẩm.
  Căn cứ: Nhẹ: chưa có chữ nào bị lọt, hậu quả chỉ là lệch câu chữ về sau, và người dùng không mất gì.
  file: `tests/sua-nhanh-tren-dien-thoai.test.tsx`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
