# Thiết kế: chữ gốc của lần nạp tệp có hạn

Quyết định: `wiki/decisions/0116-chu-goc-cua-lan-nap-co-han.md`.

## Một luật, bốn lối gọi

`db/migrations/093_bo_chu_goc_cua_lan_nap.sql` giữ trọn luật. Mã nạp tệp (`store.ts`) không đổi dòng nào.

| Lối | Chạy khi | Quyền | Phạm vi |
|---|---|---|---|
| trigger `import_runs_drops_text` | có dấu `text_dropped_at`, hay `status` là `undone` | người đang ghi; chỉ sửa chính dòng ấy | đúng lần ấy |
| trigger `import_text_follows_erase` | `contacts.erased_at` từ trống sang có | người gọi, luôn là vai danh tính (049) | mọi lần nạp của sàn ở dòng liên hệ |
| trigger `import_text_expires` | có lần nạp mới | vai danh tính | lần quá 30 ngày của chính sàn ấy |
| lệnh `make don-chu-goc … XOA=1`, ghi dấu | chủ kho gõ | người của sàn có quyền hoàn tác cả sàn (`undoImport`), qua tường ngăn giữa các sàn | những lần quá 30 ngày đã đếm, của chính sàn ở phiên |

Ba lối sau chỉ **ghi dấu** `text_dropped_at`. Chữ thì trigger đầu cắt, ngay trên dòng đang ghi.

## Sáu hàm, ai gọi, làm được gì

| Hàm | Ai gọi | Làm được gì |
|---|---|---|
| `import_text_expires` | máy, khi có lần nạp mới | ghi dấu cho lần quá 30 ngày của chính sàn ấy |
| `import_text_follows_erase` | máy, khi xoá dữ liệu một người | ghi dấu cho mọi lần nạp của sàn ấy |
| `forget_import_text` | hai hàm trên | ghi dấu cho những lần được nêu |
| `import_text_due` | hàm trên, và lệnh dọn lúc đếm | kê lần nạp chưa có dấu; chỉ đọc, không nhìn vào chữ |
| `import_text_keep` | các hàm trên, và lệnh dọn lúc đếm | nói hạn là 30 ngày |
| `import_runs_drop_text` | máy, khi có dấu hay khi hoàn tác | cắt chữ khỏi chính dòng đang ghi; người của sàn thì chỉ ghi được dấu khi hoàn tác được cả sàn và lần nạp đã quá hạn |

Một hàm đặc quyền, thuộc vai danh tính, khoá `search_path`: `import_text_expires`; lý do ghi ngay ở tệp migration. Vai API không gọi được hàm nào. Vai danh tính đọc năm cột không có chữ của lần nạp và sửa đúng một cột, là dấu.

## Kê chỗ được giữ

Trigger dựng lại `kept` và `columns` từ những khoá kê tên, và bỏ trọn `contexts` vì ghi xong không ai đọc lại. `columns` giữ đủ để lượt cuối gửi lại trả lời y như trước. Hai lớp canh:

- `tests/nap-tep-xoa-chu-goc-cho-chu.test.ts`: mỗi khoá của các kiểu ghi vào lần nạp phải được khai ở lại hay mất, và khớp với khoá mà 093 giữ. Khoá mới chưa khai thì không qua kiểm kiểu.
- `tests/db/nap-tep-xoa-chu-goc.db.test.ts`: nạp một tệp đủ loại cột, bỏ chữ, rồi kê mọi chỗ còn chữ.

## Lần nạp dở

Lượt ghi sau đọc `contexts[].text` để biết dòng thuộc dự án nào. Bỏ `text` mà để ghi tiếp thì dòng vào mà mất dự án. Lần dở vì vậy mất trọn `columns`; `writeBatch` thấy `columns` trống thì trả
`table-changed`, màn hiện câu mời mở lại tệp. Lối này có từ migration 036.

## Chờ nhau

- Xoá người chờ lượt đang ghi của mọi lần nạp trong sàn, rồi mới bỏ: không lượt nào lọt.
- Quá hạn thì bỏ qua dòng có người đang giữ. Mở lần nạp giữ khoá chung của việc nạp rồi mới tới dòng cũ, còn hoàn tác giữ dòng cũ rồi mới tới khoá ấy; chờ nhau ở đây thì hai bên kẹt vòng.

## Đã cân nhắc và bỏ

- **Tìm chữ bằng đường dẫn trong `jsonb`, không thêm trường:** bản đầu làm vậy. Vai danh tính phải đọc ba cột có chữ, mà vai ấy không bị tường ngăn giữa các sàn chặn; và nó cần ba hàm quyền cao thay vì một.
- **Kê khoá phải bỏ:** bản đầu làm vậy và đã sót danh sách lựa chọn của trường mới.
- **Một sàn nạp tệp thì dọn hộ mọi sàn:** trái SP-1.
- **Xoá cả phần tử của `kept`:** số ô trên màn sai.
- **Một thao tác mới, «Xoá chữ gốc cũ», cho lệnh dọn:** không màn nào có nút, mà sổ cấu trúc màn đòi mỗi thao tác mới một chỗ trên màn. Quyền hoàn tác cả sàn nói đúng cùng những người ấy.
- **Một hàm cho lệnh dọn gọi:** bảng quyền đòi mỗi cửa mở đúng bằng mức của thao tác, nên hàm từ chối Đầu chủ phải xin miễn. Cửa sửa lần nạp thì đã có, và đã có tường ngăn giữa các sàn.
