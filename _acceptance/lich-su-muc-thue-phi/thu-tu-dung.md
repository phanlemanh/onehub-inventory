# Thứ tự dựng — lich-su-muc-thue-phi (hàng 19b)

Ghi theo lời giám sát, áp khi dựng sau Cổng Phạm vi. Không đổi thẻ đang chờ ký.

- G-2911-42 (chủ kho, nguyên văn «Chuẩn hoá đi trước»): sau khi G báo PR #137 (3h) vào main và đã gộp main —
  1. phần không màn: bảng `company_fee_schedule_versions`, migration `023_lich_su_muc_thue_phi.sql`, cột và trigger
     `listings.price_set_at`, lõi `feeVersionAt`, lưu mức, bài cách ly;
  2. khung «Các mức đã áp» ở màn cài đặt, theo họ danh sách khung đã có (không chờ gì thêm).
- Dòng «Về tay tính theo mức nào» trên hồ sơ căn (AC-5) chờ G báo VP10 lát 2 `khung-luoi-va-ngan-chi-tiet-2` (khuôn hồ sơ
  căn, dãy K) vào main; cắm vào khe của khuôn ấy. Khuôn và ảnh gộp do VP10 lát 2 làm chủ.
- G-2911-39: nếu chủ kho chọn dòng thời gian cho «Các mức đã áp» thì dùng lại khối dòng thời gian của 3c sau khi 3c gộp,
  không cài riêng (gỡ `src/components/reui/timeline.tsx` cài cho bản mẫu); hai khung thẻ trần của bản mẫu không vào mã
  thật — dùng khối của kho.
- Đường nền: chờ G báo «máy rảnh cho đường nền», đo trước lượt chấm.

- G-2911-63: khi G báo «máy rảnh cho đường nền», `make setup` là bước đầu của lượt (worktree thiếu gói `read-excel-file`), rồi mới chạy đường nền. Không chạy trước lời báo ấy.

- G-2911-65: #137 vào main (f74843ab), đã gộp main sạch. Đường nền: KHÔNG tự đo — dẫn lượt chung của dãy K trên f74843ab khi G báo số; kit không nhận lối dẫn thì báo G. Sau ký: dựng ngay phần không màn + khung «Các mức đã áp» (ngoại lệ ghi sổ, trang quyết định 0058); dòng Về tay chờ VP10 lát 2. Báo G nguyên văn lời ký.

- G-2911-76: số nền dẫn ghi ở `_acceptance/lich-su-muc-thue-phi/duong-nen-dan.md`, không giả `duong-nen.md`; thẻ giữ cờ «chưa có số liệu nền». Đường nền thật: chạy `duong-nen.mjs` của kit một lần khi bắt đầu dựng sau chữ ký, lúc G báo máy rảnh (sau `make setup`).

## Bàn giao 30/11 (bg-20261130T034320Z)

- Câu thu phạm vi AC-9/E9 ĐANG CHỜ chủ kho tại phiên dãy V; dòng trả lời «thu phạm vi AC-9 lich-su-muc-thue-phi: ___».
  Chủ kho chưa trả lời lúc bàn giao. Lời đề nghị: AC-9 giữ phần quyền theo vai; phần trang khách thành «các tệp thuộc
  phạm vi SP-4 không chứa Về tay, mã khoản, tỉ lệ, «theo mức», lúc đặt giá»; vế «dựng dữ liệu một lần gửi có tin X» sang
  Known limits, nối hàng 16; giữ bài ranh-gioi-khach (quét tệp) và bài canh noi-hang-16.
- Việc kế: có lời chủ kho → sửa contract/evals theo lời ấy (ghi dòng DEC-LAT-GATE1), make test, đẩy, xin s4 (sau H),
  sinh s4-args, chạy vòng 2 (round 2, `--carry-anchor` hoặc `--no-carry`).
- Vòng 1: REJECT (do CSDL tạm trùng tên giữa các lượt song song — đã sửa) — report, findings, run-log đã commit.
- Tám mục ngoài hợp đồng cho Cổng Bằng chứng (review-findings.md); mục t5 «căn cho thuê hiện dòng Về tay» đã sửa
  (sửa ngoài hợp đồng, dòng sổ -56); bảy mục còn lại mỗi mục một dòng khuyến nghị ở thẻ.
- Chuẩn bị thẻ: cong-bang-chung-chuan-bi.md.
- Đầu nhánh lúc bàn giao: xem `git log -1` sau commit này.
