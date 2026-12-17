---
type: decision
title: Bốn luật chấm bài đo
links:
  [
    _acceptance/luat-cham-va-bai-do-hong/contract.md,
    _acceptance/nhap-excel/decisions.jsonl,
    _acceptance/dat-khoa-cau-hoi-hien/decisions.jsonl,
  ]
sources:
  [
    _acceptance/luat-cham-va-bai-do-hong/design.md,
    _acceptance/luat-cham-va-bai-do-hong/goi-28-11.md,
  ]
---

# 0056 Bốn luật chấm bài đo

## Status

Accepted, 2026-11-29. Ba luật đầu là A2–A4 của gói đề xuất sửa 28/11, chủ kho «Duyệt gói». Luật thứ tư nằm ngoài gói; chủ kho
chọn đưa vào ở Cổng Phạm vi của hàng `luat-cham-va-bai-do-hong` (câu «luật thứ tư»).

## Context

Hàng 11 (Nhập Excel) tốn 33 giờ 20 phút. Phần lớn số giờ thừa không do mã mà do bài đo và cách chấm: tiêu chí đếm dòng thay vì
so giá trị, một lỗi mất dữ liệu được ghi «giới hạn đã biết» rồi mang qua nhiều vòng, một dáng lỗi được sửa từng chỗ thay vì cả
lớp. Ba luật ấy đã có hiệu lực trong đợt `nen` từ 28/11 nhưng chỉ nằm trong luật đợt, nên phiên ngoài đợt và đợt sau không
thấy. Ngày 28/11, bài đo của #134 còn chép môi trường thật của máy chấm (có khoá thật) ra tệp trên đĩa.

## Decision

Người chấm và người viết bài đo của mọi hàng áp bốn luật sau.

### L1 xem-truoc-ghi — hàng «xem trước rồi ghi» so giá trị từng ô

- Gốc: hàng 11 (`nhap-excel`), dòng sổ `d-20261128T080422Z-107`: sau sáu vòng chấm đạt vẫn còn năm chỗ màn xem trước nhận một
  ô hay một dòng rồi bước ghi bỏ mất mà không báo.
- Giá: sáu vòng thừa, khoảng 3 giờ.
- Cách áp: hàng có bước xem trước rồi ghi phải có tiêu chí so GIÁ TRỊ của từng ô được ghi với ô đã xem, kèm bảng viết trước ở
  Cổng Phạm vi (mỗi cột, mỗi kiểu dòng). Chỉ đếm số dòng là không đủ; người chấm trả bài thiếu tiêu chí ấy về Cổng Phạm vi.

### L2 chan-vong — lỗi mất dữ liệu, sai quyền, lộ dữ liệu cá nhân chặn vòng

- Gốc: hàng 11, vòng 1 và 2 đã nêu một lỗi mất dữ liệu; lỗi ấy bị ghi ngoài hợp đồng rồi mang qua chín vòng.
- Giá: một vòng chấm mỗi lần bỏ qua.
- Cách áp: phát hiện ngoài hợp đồng thuộc loại mất dữ liệu, sai quyền hay lộ dữ liệu cá nhân thì vòng không đạt. Nó không được
  ghi «Known limits» hay «giới hạn đã biết» để đi tiếp; sửa trong vòng, hoặc chủ kho quyết ở cổng.

### L3 quet-ca-lop — một dáng lỗi gặp lần hai thì quét cả lớp

- Gốc: hàng 11, vòng 7–10: cùng một dáng lỗi được sửa từng chỗ năm lần rồi mới quét cả lớp.
- Giá: khoảng 3 giờ.
- Cách áp: dáng lỗi gặp lần thứ hai thì trước vòng kế phải có một bảng viết trước cho cả lớp ấy: mọi chỗ cùng dáng, có số đếm,
  có lệnh quét tìm lại được. Sửa từng điểm là không đủ. Lớp nào không quét được bằng máy thì nói thẳng là chỉ sửa điểm.

### L4 thuoc-khong-chep-env — bài đo không chép môi trường thật của máy ra đĩa

- Gốc: #134 (`dat-khoa-cau-hoi-hien`), dòng sổ `d-20261128T124325Z-17`: phép đo chép môi trường của máy chấm, có khoá thật của
  các dịch vụ, vào tệp kế hoạch trên đĩa.
- Giá: khoá thật nằm trong 77 tệp tạm cho tới khi được xoá, cộng một vòng sửa và một lượt chấm.
- Cách áp: bài đo và bản phá không ghi biến môi trường thật của máy ra tệp. Bản phá dùng môi trường giả chỉ có biến mồi, đi qua
  đúng đường mã thật ghi ra, và dọn trong `finally`.

## Consequences

- `AGENTS.md` có một dòng trỏ trang này; mọi phiên đọc `AGENTS.md` đều thấy bốn luật.
- Một hàng không đạt một luật thì trả về đúng cổng nó thiếu: L1 về Cổng Phạm vi, L2 và L3 ở lượt chấm, L4 ở lượt chấm.
- Muốn bỏ hay đổi một luật: một PR sửa trang này, chủ kho gộp (trang đi cùng dòng `AGENTS.md`, mức high).
