---
schema_version: 1
feature: Bước kiểm mở menu «Hiển thị» và nút trạng thái hết chập chờn, để bộ kiểm trình duyệt của nhánh chính không đỏ oan trước bản phát hành 21/12
slug: menu-hien-thi-buoc-chap-chon
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ci]
status: machine-cleared
approved_by:
approved_at:
veto_state: mo
veto_opened_at: 2026-12-19T17:16:05Z
---

# Acceptance Contract: menu-hien-thi-buoc-chap-chon

## Context

Bộ kiểm trình duyệt của nhánh chính (lượt 50499129399, bản bc32c803) đỏ 1 bài trong 2.418: `tests/e2e/dan-tu-excel.spec.ts:515`
ở 1440, hết 30 giây vì chờ một dòng của menu «Hiển thị» mà menu không mở. Bài vừa bấm Escape xong là mở lại menu ngay.

Bước kiểm dùng chung (`tests/e2e/bang-hang-mot-dong-cong-cu-buoc.ts`, hàng BH-4) hỏi trang hai câu rời nhau: «dòng còn hiện không»,
rồi «có menu nào đang đóng không». Menu tắt hẳn giữa hai câu thì bước kiểm tưởng menu đang mở và không bấm mở nữa. 19 tệp kiểm dùng
chung bước này. Sản phẩm không đổi: người dùng không gặp lỗi nào.

Source input: lời giao G-1912-99 của giám sát đợt.

## Criteria

- AC-1: Given menu vừa bị Escape và đang tắt, và câu hỏi của bước kiểm tới trang muộn 900 ms, When bước kiểm mở lại menu «Hiển thị»
  hay danh sách trạng thái, Then bước cũ đỏ cả hai menu, bước mới mở lại được và xanh cả hai. Câu
  hỏi tới lúc menu còn đang tắt thì bước mới chờ menu tắt hẳn rồi mở lại.
- AC-2: Given bài đã đỏ trên nhánh chính và các bài của chính BH-4, When chạy với bước mới, Then bài ấy xanh 10 trên 10 lượt ở 1440 và
  các bài của BH-4 xanh ở 360 và 1440.
- AC-3: Given thay đổi của hàng này, When so với nhánh chính, Then trong các bài kiểm chỉ đổi một tệp bước kiểm; không chỗ nào chờ lâu
  hơn, không thêm thử lại, không bài nào bị bỏ hay nới.

## Coverage

Kê tay (dòng `descope` trong sổ): hai menu dùng chung hàm ấy — «Hiển thị», trạng thái → AC-1; ba lúc của menu — đang mở, đang tắt, đã
tắt → AC-1 (đang tắt, đã tắt), AC-2 (đang mở: các bài của BH-4 tích nhiều cột liền nhau).

Đã soát mọi bước trong `tests/e2e` rẽ nhánh theo một câu hỏi tức thời (66 dòng, tìm bằng mẫu câu hỏi hiện/ẩn và đếm): chỉ `standsOpen` ghép hai câu rời để quyết mở hay
không mở một lớp nổi. Các chỗ còn lại đọc một lần, ném lỗi ngay, hoặc chờ lớp nổi đóng hẳn rồi mới đi tiếp.

## Out of scope

- OOS-1 — Các bước của `tests/e2e-db` hỏi «danh sách Góc nhìn còn hiện không» bằng một câu: khác dạng lỗi, chưa thấy đỏ, và người gọi
  đều đóng hẳn danh sách trước.
- OOS-2 — Mã sản phẩm của menu «Hiển thị».

## Notes

- Bản sửa bỏ khe giữa hai câu hỏi. Nếu trang chưa kịp ghi dấu «đang tắt» khi câu hỏi tới thì bước mới vẫn đọc là đang mở, như bước cũ;
  chưa thấy xảy ra. «10 trên 10» ở AC-2 chỉ là kiểm khói với một lỗi gặp 1 lần trong 2.418 bài; bằng chứng chính là AC-1.
- Bước cũ giữ nguyên văn ở `rang/buoc-cu.txt` để phép đo còn chiều đỏ sau khi gộp; E1 so nó với lịch sử khi máy có lịch sử.
- Ngoài-1 (máy định tuyến 2026-12-19, đề xuất S4 known-limits): Sau khi gộp, nếu hàng khác sửa tệp bước kiểm dùng chung thì phép đo của hàng này có thể báo đỏ oan. Người dùng sản phẩm không bị ảnh hưởng. — `_acceptance/menu-hien-thi-buoc-chap-chon/rang/chay.sh`
- Ngoài-3 (máy định tuyến 2026-12-19, đề xuất S4 known-limits): Phép đo khẳng định chỉ một tệp kiểm đổi, nhưng nếu về sau có ai đổi thêm bài kiểm thì phép đo vẫn báo xanh. Hiện tại khẳng định vẫn đúng và người dùng không bị ảnh hưởng. — `_acceptance/menu-hien-thi-buoc-chap-chon/rang/chay.sh`
- Ngoài-4 (máy định tuyến 2026-12-19, đề xuất S4 known-limits): Phép đo có thể bỏ sót vài cách kéo dài thời gian chờ nếu sau này ai đó thêm vào. Hiện chưa có chỗ nào như vậy. — `_acceptance/menu-hien-thi-buoc-chap-chon/rang/chay.sh`
- Ngoài-5 (máy định tuyến 2026-12-19, đề xuất S4 known-limits): Phép đo về việc chỉ một tệp kiểm đổi không thể đỏ được nữa, nên thay đổi sau này có thể lọt. Hiện trạng vẫn đúng và người dùng không thấy khác biệt. — `_acceptance/menu-hien-thi-buoc-chap-chon/rang/chay.sh`
- Ngoài-6 (máy định tuyến 2026-12-19, đề xuất S4 known-limits): Phép đo "không nới chờ, không thử lại" chưa bắt hết các cách viết khác nhau. Hiện chưa có chỗ nào nới chờ thật. — `_acceptance/menu-hien-thi-buoc-chap-chon/rang/chay.sh`
- Ngoài-7 (máy định tuyến 2026-12-19, đề xuất S4 known-limits): Phép thử chưa chạy riêng ca menu trạng thái đang tắt, nên độ phủ thiếu một ô. Menu ấy dùng chung cách xử lý với menu còn lại. — `_acceptance/menu-hien-thi-buoc-chap-chon/rang/hai-cau-hoi.pw.ts`
