# Gói đợt studio

Đợt Điều phối – Thợ chạy trên Mac Studio, song song với đợt `macbook` của MacBook Pro (quyết định
`wiki/decisions/0067-hai-may-hai-dot.md`). Mac Studio giữ các việc chạm module Bảng hàng (`src/modules/listings/**`) và
cơ sở dữ liệu. Chủ kho duyệt hàng, Cổng Đáng của từng hàng và quyền tự merge ở thẻ khởi tạo của
`/dispatch:open studio`, không phải ở đây.

Hai máy chỉ gặp nhau qua GitHub: PR nháp cho tệp đang chạm, một bảng trạng thái mỗi máy (Mac Studio: issue #198),
phiếu hỏi cho xung đột. Luật đầy đủ ở `LUAT-rieng.md`, luật 17–27.

## Điều kiện trước khi mở

1. Gói này đã vào `main` trên GitHub.
2. Docker đang chạy, và không còn đợt nào khác đang chạy trên máy này.
3. Phiên cũ của hàng `13` (PR #187) đã dừng: dãy C sẽ nhận nhánh của PR ấy. Ngay sau khi mở, phiên giám sát chuyển
   worktree của dãy C sang nhánh ấy (luật 26), nếu không bộ phát lịch giữ hàng `13` vì chính PR của nó.
4. Ba nhãn `hoi:mac-studio`, `hoi:macbook`, `can-chu-kho` và issue «Bảng máy: Mac Studio» đã có trên kho.
5. Mở từ một phiên mới ở checkout chính, để nạp gói `dispatch`. Phiên ấy là phiên giám sát của Mac Studio.

## Dãy

| Dãy                     | Hàng lúc mở                 | Hàng thêm sau (luật 22) | Vì sao chung dãy                                    |
| ----------------------- | --------------------------- | ----------------------- | --------------------------------------------------- |
| C · chủ nhà và giữ tươi | 13 → 14                     | 18a, 18b                | Cùng chạm liên hệ của căn; 14 đứng trên 13          |
| A · ảnh và thêm căn     | 15 → 12 → 12b               | —                       | Đưa hàng vào và làm cho căn sẵn sàng bán            |
| L · lịch sử và mức phí  | 19b → 3c                    | 14a → 14b               | Bảng lịch sử chỉ thêm, đều có migration             |
| U · chuẩn Bảng hàng     | VP11-3 → VP10-3 → 3d → IA-3 | —                       | Lưới, bộ lọc, khung và cột thứ hai, không thêm bảng |

Ba hàng đứng đầu dãy C, A và L là ba hàng MacBook Pro đang chờ (luật 27). Năm hàng `13`, `15`, `12`, `19b`, `3c` nối
tiếp từ nhánh dở có sẵn (luật 26).

Lúc mở, thẻ khởi tạo sẽ in bốn dòng «hàng … của lộ trình chưa có phần thi công (dãy) trong gói — bỏ qua», cho `14a`,
`14b`, `18a`, `18b`. Đó là đúng ý: các hàng ấy được thêm từng hàng theo luật 22.

## Vùng tệp

Bộ phát lịch chỉ giao một hàng khi vùng tệp của nó không trùng với hàng đang dở ở dãy khác. Vùng mặc định của lộ trình
cho mọi hàng ở đây là cả `src/modules/listings/**`, tức là bốn dãy sẽ chạy lần lượt từng hàng. Vì vậy `hang-viec.json`
khai `ranh_gioi` hẹp cho từng hàng: khe của hàng trong hồ sơ căn, thư mục và cửa API nó tự thêm. Các tệp mọi hàng đều
phải thêm dòng (tệp trục) không nằm trong vùng nào và theo luật «chỉ thêm» ở luật 25.

Vùng của năm hàng có nhánh dở lấy từ chính các tệp nhánh ấy đã sửa; đo bằng bộ so tệp của kit ngày 2026-12-06 thì năm
nhánh không lấn vùng của nhau, chỉ nhánh của `15` chạm một tệp trong vùng của `3d`. Vùng của sáu hàng còn lại là ước
lượng, sửa ở Cổng Phạm vi của từng hàng.

Hàng `19b` chạm `src/modules/company-config/fee-*` và `src/modules/company-config/ui/fee-*`, cùng thư mục với hàng
`IA-1` của MacBook Pro. PR nháp của `19b` mở ngay khi dãy L nhận hàng, để bộ phát lịch bên MacBook Pro thấy.
