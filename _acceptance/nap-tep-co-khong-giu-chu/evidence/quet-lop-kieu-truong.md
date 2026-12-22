# Quét cả lớp — các kiểu trường riêng (E5, AC-7)

Lệnh: `bash _acceptance/nap-tep-co-khong-giu-chu/rang/chay.sh E5` tại commit 66c72d116, sàn có sẵn trường ghi chú. Mỗi dòng: kiểu trường · dạng ô · ô → chữ thừa đi đâu.

```text
text · có dấu phân cách · «view sông, chủ đi vắng» → trường
text · không dấu phân cách · «view sông chủ đi vắng» → trường
number · có dấu phân cách · «85, chủ đi vắng» → câu hỏi
number · không dấu phân cách · «85 chủ đi vắng» → câu hỏi
date · có dấu phân cách · «12/11/2026, chủ đi vắng» → câu hỏi
date · không dấu phân cách · «12/11/2026 chủ đi vắng» → câu hỏi
single_select · có dấu phân cách · «Loại A, chủ đi vắng» → câu hỏi
single_select · không dấu phân cách · «Loại A chủ đi vắng» → câu hỏi
boolean · có dấu phân cách · «Có, chủ đi vắng» → ghi chú
boolean · không dấu phân cách · «Có chủ đi vắng» → ghi chú
không kiểu nào mất chữ
```

Đối chứng (phá thử b7): trả `cell-value.ts`, `column-facts.ts`, `split-cell.ts` về bản 8561483fc (trước khi sửa) → hai dòng có/không ra «mất», lệnh thoát 1:

```text
boolean · có dấu phân cách · «Có, chủ đi vắng» → mất
boolean · không dấu phân cách · «Có chủ đi vắng» → mất
mất chữ: 2 dòng
```

Kết luận: chỉ kiểu có/không từng làm mất chữ. Chữ, số, ngày và chọn một hoặc giữ nguyên cả ô ở trường (chữ), hoặc hỏi cả ô (số, ngày, chọn một), nên không phải sửa thêm kiểu nào trong hàng này.
