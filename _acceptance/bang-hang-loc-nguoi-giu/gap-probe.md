---
slug: bang-hang-loc-nguoi-giu
at: 2026-12-20T16:05:41Z
verdict: findings
p0: 0
p1: 4
p2: 1
---

Lượt phản biện này làm ngày 20/12, sau Cổng Phạm vi và sau hai lượt chấm, vì bản làm ngày 18/12 ở dãy U không theo sang lúc bàn giao.
Lưới trước khi gộp gọi tên chỗ thiếu. Tác tử mới chỉ đọc sáu tệp: ô cơ hội, thiết kế, hợp đồng, evals, sổ quyết định và bài học từ
các hàng trước; không đọc mã, không đọc trao đổi của phiên. Mọi chỗ sửa xong trước lượt chấm 3.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | evals | Không phép đo nào chạy các bài cũ có cơ sở dữ liệu của Bảng hàng; vế «căn mới do người dán giữ» của AC-9 không được đo | P dán một khối khi cột «Đầu chủ» đang hiện, cột sau Về tay rơi sai chỗ hoặc căn mới không do P giữ; E1, E7, E8 vẫn xanh | Chạy các bài dán, cột riêng, nhận và đổi người giữ; đỏ khi thiếu ca; thêm ca đọc người giữ của căn vừa dán | fixed: thêm E13, mười hai ca ở 1440 trên cơ sở dữ liệu thật, gồm ca mới `can-dan-do-nguoi-dan-giu` |
| P1 | evals | Ba vế về góc nhìn đã lưu không có phép đo: góc nhìn cũ thấy cột mới, ẩn hiện cột, địa chỉ chỉ mang view= khi góc nhìn đang mở | T mở góc nhìn lưu tuần trước mà không thấy cột, hoặc lọc trong góc nhìn làm địa chỉ mang cả view= lẫn filter=; E1, E3, E4, E10 vẫn xanh | Ca góc nhìn qua bộ ghi và bộ đọc thật | fixed: E3 thêm ba ca `goc-nhin-da-luu`; phá mã thì cả ba đỏ; E13 chạy lại bài lưu và mở góc nhìn trên cơ sở dữ liệu |
| P1 | contract | Thiếu ô «có người giữ mà không có tên»; dấu «—» do máy và giám sát chọn (sổ d-20261220T102337Z-9), hợp đồng không nói | Ô hiện lại mã người, hoặc P tưởng «—» là chưa ai giữ; E1, E2, E3 vẫn xanh | Ghi ô vào Coverage; ghim ô, danh sách lọc, chip, nhóm, bản chép; lọc «Chưa ai giữ» không gồm căn ấy | fixed: Coverage và E2 nay nói rõ. Phần lớn E2 đã đo ở `khong-lo-ma`; thêm ca lọc «Chưa ai giữ» không gồm căn không có tên. Dấu «—» nêu trên thẻ Cổng Bằng chứng |
| P1 | evals | paths của E1, E4, E5, E6, E10 thiếu tệp phép đo phụ thuộc: inventory-view.ts, src/components/candidate, dữ liệu mẫu [d-20261220T082910Z-60] | Sau lượt chấm, một lần gộp đổi lưới chung; E4, E5 và ảnh E10 vẫn được coi là còn mới | Thêm các tệp ấy vào paths | fixed: thêm đủ; E12 cũng thêm ba màn nó đo |
| P2 | contract | «Đường đo» dẫn một dòng sổ không tồn tại; AC-10 chưa nói ngoại lệ lề mã căn ở Liên hệ và Đã gửi | Chủ kho ký vì tin việc bỏ đường đo đã vào sổ và lưới Liên hệ không đổi gì | Bảng nối từng vế ngưỡng với phép đo; ngoại lệ có tên | fixed: «Đường đo» viết lại thành bảng; Notes thêm ngoại lệ của AC-10, nêu trên thẻ Cổng Bằng chứng |

## Soát thêm, không thành phát hiện

- Đối chứng dương của sàn khác ở E5: đã có trong bài đo, sàn B có một căn chưa ai giữ của riêng mình và thấy đúng căn ấy.
- E4 so địa chỉ với tên có dấu: bài đo đã giải mã địa chỉ trước khi so.
- E10 đòi chọn bằng bàn phím mà các bước không nói: đã thêm bước.
- Chưa đo riêng: lọc kết hợp với một dự án ở cột thứ hai (AC-3), nhánh đổi người giữ trên bảng đang lọc (AC-7), tên người rất dài (AC-1).
- Trang khách chưa có (hàng 17): E5 đo hộp «Gửi cho khách» thay, như Notes của hợp đồng đã nói.
