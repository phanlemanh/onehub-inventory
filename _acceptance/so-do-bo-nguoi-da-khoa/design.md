# Thiết kế: mẫu số thành viên của lệnh số đo bỏ người đã khoá (hàng 20b)

## Vì sao

Cổng Bằng chứng của hàng 20 (17/12, PR #339) để lại hai mục cùng một lỗi, chủ kho chọn «mở hợp đồng mới» cho cả hai
(Ngoài-1, Ngoài-3 trong `_acceptance/so-do-dot-bo-sheet/decisions.jsonl`): tỉ lệ «Người có việc ≥ 3 ngày ở tuần hai»
của `make so-do` (`tools/so-do/so-do.mjs`) lấy mẫu số là mọi dòng `company_members` tạo trước khi hết kỳ, kể cả người
Quản trị sàn đã khoá vì nghỉ việc (hàng 18a, migration 038). Ở sàn từng khoá người, tỉ lệ đọc thấp hơn thực tế.

Phần còn lại của kho coi người đã khoá là không còn là thành viên của sàn: `app.current_company_id()` trả trống cho họ,
`app.session_companies()` và số sàn trong phiên chỉ đếm dòng `locked_at is null` (038).

## Đổi gì

Một điều kiện «là thành viên lúc hết kỳ», dùng chung cho mẫu số (câu `SQL_MEMBERS`) và cho phép nối thành viên của tử
số (câu `SQL_ACTIVE`):

```
created_at < hết kỳ  and  (locked_at is null or locked_at >= hết kỳ)
```

«Hết kỳ» là đầu ngày sau `DEN` theo giờ Việt Nam (`endBefore`, như hàng 20 đang dùng).

- Kỳ kết thúc hôm nay (mặc định): `locked_at >= hết kỳ` không xảy ra, điều kiện bằng đúng `locked_at is null` của phần
  còn lại của kho.
- Kỳ trong quá khứ (`DEN` trước hôm nay): người bị khoá TRƯỚC khi kỳ hết bị bỏ. Người bị khoá SAU khi kỳ hết là
  **Hỏi-1** cho chủ kho, vì hai nguồn nghiêng hai phía: hàng 20 duyệt «mẫu số là thành viên của sàn lúc hết kỳ»
  (`so-do-dot-bo-sheet#d-20261217T014301Z-6`) khi chưa xét chuyện khoá; câu giao 20b nói «theo đúng định nghĩa thành
  viên đang dùng ở phần khác của kho» — `locked_at is null` lúc này.
  - Lối A (khuyên): thành viên lúc hết kỳ — điều kiện như trên; số của một kỳ đã qua không đổi khi chạy lại sau này.
  - Lối B: thành viên lúc chạy lệnh — chỉ `locked_at is null`; giống từng chữ định nghĩa của kho, nhưng khoá thêm
    người hôm nay làm số của kỳ cũ đổi.
- Tử số dùng cùng điều kiện: người đã khoá có việc ≥ 3 ngày trước khi bị khoá không vào tử số. Không lọc tử số thì tử số
  có thể lớn hơn mẫu số (tỉ lệ trên 100 %).

Không đổi gì khác: cùng giao dịch chỉ đọc, cùng quyền đọc (Hỏi-1 của hàng 20, đã duyệt), cùng khuôn chữ in, cùng JSON.
Không migration, không chạm `src/`.

## Giới hạn biết trước

Bảng `company_members` chỉ giữ dấu khoá hiện tại (`locked_at`); mở khoá xoá dấu (`app.member_unlock`). Người bị khoá
trong một kỳ rồi được mở khoá sau đó đọc là thành viên của kỳ ấy; người bị khoá, mở, khoá lại đọc theo lần khoá cuối.
Lịch sử khoá nằm ở nhật ký quản trị (`admin_events`) nhưng đọc lại lịch sử ấy là việc lớn hơn câu giao của hàng.

## Kiểm

Bài mới `tests/db/so-do-bo-nguoi-da-khoa.db.test.ts`, chạy trên Postgres của dãy, thế giới mẫu riêng (`bang-quyen-world`):

- Sàn A: năm thành viên (LA, BA, TL, CA, X). LA và BA mỗi người có việc 3 ngày ở tuần hai. CA khoá BA qua chính hàm của
  sản phẩm (`app.member_lock`, cửa `withCompany`). Đáp án: `1 / 4 (25 %)`; bỏ điều kiện lọc thì `2 / 5 (40 %)`. Mở khoá
  BA qua `app.member_unlock` → lệnh in `2 / 5 (40 %)`; khoá lại → `1 / 4 (25 %)`: cùng dữ liệu, chỉ dấu khoá đổi.
- BA cũng là thành viên chưa khoá của sàn B, có việc 3 ngày ở B: sàn B đếm BA (`1 / 3`), sàn A không — dấu khoá
  theo dòng thành viên của từng sàn, không theo người.
- Đáp án «khi bỏ lọc» đếm thẳng từ dữ liệu mẫu, không viết tay; mẫu số kỳ hôm nay của mỗi sàn so với số dòng thành
  viên chưa khoá của sàn ấy (định nghĩa của 038).
- Sàn E (kỳ quá khứ, `DEN` = 10 ngày trước): X có việc 3 ngày ở tuần hai của kỳ, CA khoá X qua `app.member_lock`, rồi
  mốc khoá của X lùi về trước khi kỳ hết. Kỳ ấy in `0 / 1 (0 %)`, khi bỏ lọc là `1 / 2`.
- Sàn D (kỳ quá khứ): Y có việc 3 ngày trước `DEN`; CA khoá Y hôm nay. Kỳ ấy in `1 / 2 (50 %)` theo lối A
  (`0 / 1` theo lối B); kỳ hôm nay in `0 / 1 (0 %)`.
- Chỉ đọc và chỉ số tổng hợp: băm mọi bảng trước và sau lệnh bằng nhau; đầu ra không chứa tên hay email của người mẫu.
- Bài của hàng 20 (`tests/db/so-do-dot-bo-sheet.db.test.ts`, `tools/so-do/so-do.test.ts`) chạy nguyên, không sửa.
