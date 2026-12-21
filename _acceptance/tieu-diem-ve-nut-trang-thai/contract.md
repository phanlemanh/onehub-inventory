---
schema_version: 1
feature: Chọn trạng thái trên Bảng hàng bằng bàn phím xong thì bàn phím đứng ở nút trạng thái của lưới mới, kể cả khi máy chậm; và bài đối chứng của bộ lọc cột đầu thôi đỏ oan trên máy chậm
slug: tieu-diem-ve-nut-trang-thai
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: implemented
approved_by:
approved_at:
veto_state: mo
veto_opened_at: 2026-12-20T10:01:29Z
---

# Acceptance Contract: tieu-diem-ve-nut-trang-thai

## Context

Hồ sơ này gồm hai việc, theo lời chủ kho ngày 20/12: «gộp loc-dau-cot vào hồ sơ tiêu điểm».

Việc một là lỗi sản phẩm. Trên Bảng hàng, chọn một trạng thái thì lưới dựng lại và nút trạng thái cũ đi cùng lưới cũ. BH-4 (AC-9, đã
ký) hứa bàn phím về lại nút trạng thái. Bộ kiểm trình duyệt của nhánh chính (lượt 50583638872, bản 8b421ff0) thấy nó không về. Gốc: mã cũ
đưa tiêu điểm theo khung hình; máy chậm thì khung hình tới trước khi lưới mới gắn vào, tiêu điểm trúng nút cũ rồi mất theo nút ấy, và
người dùng bàn phím phải Tab lại từ đầu trang. Bản sửa đưa tiêu điểm sau khi lưới mới đã đứng trong trang.

Việc hai chỉ là bài kiểm. Ca đối chứng «ẩn bằng display none» của bộ lọc cột đầu đỏ ở 3 trong 5 lượt đầy đủ trên GitHub dù sản phẩm
không hỏng: 90 giây của nó tính cả lúc mở trang chậm và lúc đọc một lượt danh sách chưa lọc. Nay ca ấy tự lọc, tự cuộn, và chỉ làm chậm
phần cần đo.

Bản sửa có trước hợp đồng này: giám sát đợt giao tìm gốc và sửa tại máy trước (G-1912-174), rồi mới mở hồ sơ.

## Criteria

- AC-1: Given Bảng hàng ở khổ rộng và một khung hình tới trước khi lưới vẽ lại, When người dùng chọn một trạng thái bằng bàn phím, Then
  bàn phím đứng ở nút trạng thái của lưới MỚI và phím Enter mở lại được danh sách; với cách đưa tiêu điểm cũ thì cả bài đơn vị lẫn bài
  trình duyệt đỏ.
- AC-2: Given người dùng chọn một nơi (dự án, phân khu hay toà) ở cột thứ hai bằng bàn phím, When lưới dựng lại vì nơi ấy, Then bàn phím
  ở nguyên mục đó, nút trạng thái không giành lấy; và các bài đã có của nút trạng thái, của hàng công cụ BH-4 và của lối chọn trạng thái
  bằng bàn phím (E1, E3) vẫn xanh.
- AC-3: Given ca đối chứng «ẩn bằng display none» của bộ lọc cột đầu chạy trên nhân chậm của máy, When chạy 10 lượt liền, Then xanh đủ 10;
  bỏ cách ẩn cũ ra khỏi ca thì ca đỏ với đúng lời của nó; mức chậm 8 lần, hai ngưỡng và bốn ca của tệp giữ nguyên, không chỗ nào chờ lâu
  hơn trước.

## Vai × Màn

Không màn nào đổi bố cục, chữ hay quyền (`screens: []`). Mọi vai mở được Bảng hàng đều có nút trạng thái, và cùng một cách xử lý.

## Coverage

Kê tay (dòng `descope` trong sổ) theo khoá dựng lại của lưới, gồm ba phần: lượt chọn tại chỗ — nút trạng thái → AC-1, nơi ở cột thứ hai →
AC-2; góc nhìn đang mở, và lần mở lại mục đang sáng → OOS-4. Khung hình tới khi nào: sớm → AC-1, lúc thường → AC-2 (bài đã ký của BH-4).
Tốc độ máy ở ca đối chứng: nhân chậm → AC-3.

Đã quét cả lớp «đưa tiêu điểm theo khung hình» bằng đọc mã: chỉ nút trạng thái vừa dựng lại trọn khung vừa đưa tiêu điểm theo khung hình.

## Out of scope

- OOS-1 — Những chỗ khác đưa tiêu điểm một lần sau lượt gọi máy chủ (thêm hay sửa chủ nhà, lưu căn nháp, gỡ ảnh): không dựng lại trọn
  khung, chưa thấy lỗi.
- OOS-2 — Ca xanh của cùng tệp bộ lọc («chi con khung dau»): vẫn mở trang dưới mức chậm, 1,1–1,6 phút trên GitHub với trần 2 phút; chưa đỏ
  ở lượt nào đã đọc.
- OOS-3 — Khổ điện thoại: tiêu điểm sau khi chọn trạng thái ở khổ này không đo, ở đây lẫn ở BH-4.
- OOS-4 — Mở hay lưu một góc nhìn bằng nút «Góc nhìn», và bấm lại mục đang sáng: lưới cũng dựng lại. Theo mã, nút «Góc nhìn» đi cùng lưới
  cũ và chưa có gì đưa bàn phím về nút mới; chưa chạy thử. Có từ trước bản sửa này, không nằm trong lời hứa của BH-4.

## Notes

- Bài trình duyệt ép khung hình tới sớm thay vì làm chậm máy: làm chậm 20 lần chỉ mất tiêu điểm 2 trên 5 lượt ở mã cũ.
- Hai dòng sổ (`design/escapes.md`, `design/decisions.yaml`) do máy đọc ra từ bản sửa, ghi rõ chưa ai xác nhận; chờ chủ kho.
- Ngoài — mở hay lưu một góc nhìn bằng bàn phím thì bàn phím nhiều khả năng mất chỗ (đọc mã, chưa chạy thử; OOS-4). Chưa sửa ở đây, theo
  giám sát đợt 20/12 (G-1912-193); cần một hàng riêng.
