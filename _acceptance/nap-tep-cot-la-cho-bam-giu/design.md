# Thiết kế: cột lạ chờ bấm giữ

KÍN. Bản này nói mã nằm ở đâu và vì sao; tiêu chí ở `contract.md`.

## Đường đi của một cột lạ

1. `matchColumns` (`src/modules/imports/mark.ts`) thử mẫu nhập, từ điển và giá trị như trước. Cột không vào trường nào thì thành cột chờ: dấu `block`, không có đích, mang sẵn trường sẽ vào ở `proposed`.
2. Dấu `block` làm cả bảng chưa Áp được. Máy chủ từ chối mở lần nạp, không chỉ màn.
3. `held-columns.ts` xếp cột chờ thành hai nhóm: cột trông như của người hỏi từng cột, cột còn lại chung một nút.
4. Người nạp bấm giữ thì màn gửi đúng trường ghi trên dòng ấy. Máy chủ ghi dấu `pressed` vào cột trong `import_runs.columns`.
5. Đợt cuối tạo trường như trước. Lần nạp có trường mới mà thiếu dấu `pressed` là của mã cũ: các đợt sau bị từ chối `table-changed`.

## Vì sao làm thế

- **Dùng `block`, không dùng `ask`.** Cột `ask` vẫn Áp được và chữ gốc của nó được giữ ở `import_runs.kept`; tên chủ nhà chỉ chuyển chỗ chứ không ra ngoài.
- **Phép đoán «của người» chỉ xếp nhóm.** Đoán sai thì cột nằm nhầm nhóm, vẫn phải có người bấm. Vì vậy không cần đoán đúng hết.
- **Mỗi cột mang trường sẽ vào, tách khỏi tên cột.** Hàng thư viện trường sau này chỉ thay chỗ tính ra trường ấy.
- **Cột lấy khỏi trường chuẩn đi trong danh sách `returned`.** Gửi như đã bấm giữ thì máy chủ không phân biệt được người bấm với màn tự điền.
- **Một chỗ duy nhất cho chữ của ô được ghi** (`cell-out.ts`): ô giữ nguyên văn, ô vào trường riêng, ghi chú. NT-C4 cắm bộ dò số máy vào đó. Hàng này chưa đổi chữ nào đi qua chỗ ấy.
- **Không đổi bảng dữ liệu.** `import_runs.columns` là jsonb.

## Đặc tả UX

Không màn mới, không đổi lối đi. Khối «N cột chưa vào sàn» nằm dưới bảng ghép ở bước Ghép cột, chỉ hiện khi có cột chờ.

| Trạng thái | Màn nói |
| --- | --- |
| Còn cột chờ | Tên cột, trường sẽ vào, ví dụ; cột của người có lý do và hai nút riêng; nhóm còn lại một nút giữ, một nút bỏ |
| Vượt trần 20 | Còn chỗ cho mấy, phải bỏ ít nhất mấy; nút giữ cả nhóm chưa nhận; mỗi cột có nút giữ riêng |
| Đã trả lời hết | «Cột nào cũng đã có câu trả lời»; cột đã bỏ nằm ở một dòng, bấm để hỏi lại |
| Cột từng vào một trường riêng đã ngừng dùng | Nằm trong khối chờ, nói cột từng vào trường đã bỏ |
| Bấm Áp khi còn chờ | Câu báo gọi tên mọi cột còn chờ; cột trùng tên gọi một lần kèm số |

Trả lời xong một câu thì tiêu điểm bàn phím sang câu kế; hết câu thì ở lại khối. Bấm «hỏi lại» thì tiêu điểm tới dòng của cột vừa trở lại khối.
