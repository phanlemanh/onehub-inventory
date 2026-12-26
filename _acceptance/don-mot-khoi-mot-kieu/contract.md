---
schema_version: 1
feature: Cùng một việc ở màn nào cũng cùng kiểu nút chọn, nút đầu màn, bề rộng trang, dòng nhãn và giá trị, câu hỏi khi bỏ chữ, cách viết ngày
slug: don-mot-khoi-mot-kieu
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui]
screens: []
status: signed-off
design_doc: _acceptance/don-mot-khoi-mot-kieu/design.md
approved_by: Manh Phan
approved_at: 2026-12-24
---

# Acceptance Contract: don-mot-khoi-mot-kieu

## Context

Hàng NQ-C của lộ trình, từ đợt soát nhất quán giao diện 19/12/2026. Chủ kho trả lời báo cáo «Nhận cả ba», tức nhận các kiểu ở
dòng «Khuyên» làm chuẩn; hợp đồng này không hỏi lại chúng. Từng mục đã được kiểm lại bằng mã ở `09a07a378` ngày 24/12: mục nào
trong phạm vi cũng còn đúng (bảng ở `design.md`).

Lộ trình ghi hạng T2. Hạng thật là T3, vì hàng chạm `src/modules/sharing/**` (màn Đã gửi) và `src/modules/identity/**` (ngày
trong Nhật ký). Dựng mã sau khi NQ-B vào nhánh chính.

Bốn mục về Liên hệ và Chủ nhà đề nghị tách sang một hàng mới, làm sau ZL-4 (Hỏi-1). Giữ lại thì hợp đồng có 15 tiêu chí, quá mức 12.

Source input: `opportunity.md` · hàng NQ-C trong `docs/plan/lo-trinh.json` · mục «Nợ giao NQ-C» của `canh-mot-khoi-mot-kieu`

## Criteria

- AC-1: Given một nhóm nút trả lời chỉ chọn được một, When một mục đang được chọn, Then mục ấy có nền nhạt và dấu ✓, không mục nào
  mang màu của nút lưu; phím tắt, cách bỏ chọn và chỗ đứng của nút giữ như trước. Chín chỗ dùng cùng một khối: kết quả cuộc gọi và
  nhánh «Chốt, cọc» ở hồ sơ căn; ba nhóm ở ngăn kết quả cuộc gọi; chi tiết còn thiếu; lý do ngừng bán; bao phí hay chưa; câu trả
  lời ở Nạp tệp.
- AC-2: Given màn Thành viên và Thuế phí ở 1440, When nhìn đầu màn, Then nút cao 28 như bốn màn kia và chỉ có chữ; ở 360 vùng
  chạm không nhỏ hơn trước.
- AC-3: Given sáu trang Cài đặt (Hồ sơ của tôi, Các sàn của tôi, Giao diện, Bảng quyền, Nhật ký, Zalo của sàn), When mở ở 1440, 1024 và
  360, Then nội dung rộng hết vùng làm việc, mép trái thẳng với tên trang, không trang nào cuộn ngang.
- AC-4: Given hồ sơ một link ở Đã gửi, When mở, Then sáu dòng nhãn và giá trị dùng đúng khối của hồ sơ căn, đủ sáu nhãn và giá trị
  như trước; Given Đã gửi chưa có link nào, When mở, Then dưới câu «Bạn chưa gửi link nào cho khách.» có câu «Chọn căn rồi bấm «Gửi cho khách» ở Bảng hàng.» với «Bảng
  hàng» là liên kết, không còn nút.
- AC-5: Given Căn chờ khớp có cả căn chờ và căn đã khớp, When mở, Then thanh công cụ có nút «Tình trạng» lọc nhanh như nút «Trạng
  thái» của Bảng hàng (chọn, đếm, bỏ lọc, giữ trong địa chỉ), và tình trạng hiện bằng nhãn màu: chờ khớp màu chờ, đã khớp màu xong (Hỏi-2).
- AC-6: Given trạng thái Gọi của hồ sơ căn, When mới chọn kết quả (kể cả một nhánh của «Chốt, cọc») rồi rời bằng «Thôi», Esc, × hay
  sang căn khác, Then rời ngay, không hỏi; When đã gõ ghi chú, giá, giá chốt, ngày chốt, giá sàn hay trả lời một chi tiết còn thiếu, Then vẫn hỏi.
- AC-7: Given bản nháp căn mới, When gõ rồi xoá hết và đóng, Then đóng ngay, không hỏi; When đã gõ thứ khác ngoài mã căn mà bấm «Mở hồ
  sơ» của căn đã có, Then hỏi trước, «Ở lại» giữ nguyên chữ; When mới gõ mã căn mà bấm «Mở hồ sơ», Then đi thẳng.
- AC-8: Given Nhật ký, câu báo yêu cầu xoá ở Liên hệ và danh sách lần nạp gần đây ở Nạp tệp, When có ngày, Then viết «24/12/2026» theo giờ
  Việt Nam, bằng hàm chung; năm dòng nợ của NQ-B được gỡ và bộ canh của NQ-B xanh.
- AC-9: Given ba chỗ chữ, When đọc, Then câu xoá góc nhìn nói «mất khỏi danh sách góc nhìn» thay cho «cột thứ hai»; câu hỏi ở Nạp tệp chỉ trả lời bằng nút thì nói
  «Chọn…», câu trả lời bằng ô gõ vẫn nói «gõ»; ba nhãn đang chờ ở Đăng nhập và Mời người có dấu «…».
- AC-10: Given Nhật ký tải lỗi, When mở, Then có nút «Thử lại» và bấm thì tải lại được; Given Thành viên và Thuế phí tải lâu hơn một giây,
  When chờ, Then khung chờ là danh sách khung với các dòng chờ, tên và mép trên của khung đứng đúng chỗ khi dữ liệu tới; tải nhanh hơn thì
  không chớp khung.
- AC-11: Given menu «…» của một khoản Thuế phí, When mở, Then dùng khối hành động dòng như các danh sách khác, đủ các mục cũ, mục xoá màu
  nguy hiểm, đóng thì con trỏ về chỗ cũ, vùng chạm ở 360 không nhỏ hơn trước; Given hộp «Đổi vai», When mở, Then tên hộp có tên người đang đổi.

## Nợ của NQ-B trả ở đây

| Chỗ | Trả ở | Ai canh |
| --- | --- | --- |
| Nút đầu màn Thành viên | AC-2 | bộ canh của NQ-B, sau khi gỡ dòng nợ |
| Nút đầu màn Thuế phí | AC-2 | như trên |
| Ngày trong Nhật ký | AC-8 | như trên |
| Ngày trong câu báo yêu cầu xoá | AC-8 | như trên |
| Ngày lần nạp gần đây | AC-8 | như trên |
| Trạng thái Gọi hỏi khi mới chọn | AC-6 | bài bấm thật của hàng này |
| Bản nháp căn: xoá hết vẫn hỏi; «Mở hồ sơ» không hỏi | AC-7 | bài bấm thật của hàng này |
| Bàn phím phần Chủ nhà | hàng mới NQ-F (Hỏi-1) | bài của NQ-F; chữ trong ghi chú NQ-C giữ, thêm «chuyển sang NQ-F» |

## Hành vi đã ký bị đổi

| Hồ sơ đã ký | Câu đã ký | Đổi thành | Căn cứ |
| --- | --- | --- | --- |
| `ghi-cuoc-goi` AC-1 | khi đã nhập thì hỏi | mới chọn một kết quả chưa tính là đã nhập | Hỏi-1 của NQ-B, đã duyệt 24/12 |
| `khuon-tao-moi-va-luat-truong` AC-4 | đã gõ thì hỏi | gõ rồi xoá hết tính là chưa gõ | nợ NQ-B trả ở đây |
| `dang-nhap-chon-tu-reui` AC-4 | chữ màn đăng nhập giữ nguyên từng chữ | «Đang gửi», «Đang vào» thêm «…» | báo cáo soát, chỗ nhỏ |
| `nap-tep-trang-thai-da-giao-dich`, bài đo | cột khác cột trạng thái giữ câu «gõ cách viết đúng» | chỉ giữ khi câu ấy trả lời bằng ô gõ | giám sát giao 24/12 |
| `gui-link`, bài đo E5, E8 | màn trống của Đã gửi có nút «Gửi căn» | liên kết trong câu | báo cáo soát, chỗ 11 |

## Màn cùng khối

| Khối | Nơi dùng | Đổi theo? |
| --- | --- | --- |
| Nhóm trả lời chọn một | chín chỗ ở AC-1 | đổi theo |
| Lọc và sắp xếp trên điện thoại | ngăn lọc của lưới | giữ: chỉnh cách xem, đã nền nhạt; đứng cạnh nhóm lọc chọn nhiều cùng kiểu |
| Chế độ màu | trang Giao diện, menu tài khoản | giữ: đã nền nhạt, mỗi mục có biểu tượng riêng, hồ sơ cũ đã ký hình này |
| Lọc loại việc | Nhật ký | giữ: chỉnh cách xem, không phải câu trả lời |
| Chọn trang của tệp | Nạp tệp | giữ: gộp được nhiều trang nên là chọn nhiều |
| Nút ghim, toàn màn hình | hồ sơ, lưới | giữ: bật tắt |
| Dòng nhãn và giá trị của hồ sơ | Đã gửi | đổi theo; hồ sơ căn và Liên hệ không đổi |
| Danh sách khung | Thành viên, Thuế phí | chỉ dùng khung chờ khối đã có |
| Nút lọc nhanh theo trạng thái | Bảng hàng, Căn chờ khớp | rút phần chung; Bảng hàng không đổi một điểm ảnh |
| Hành động dòng | Thuế phí | đổi theo; khối mở rộng để nhiều mục cùng một quyền, nơi đang dùng không đổi |

## Coverage

Quét theo ma trận kiểm thử:

- Trục việc người dùng làm: chọn một | bấm nút đầu màn | đọc một bản ghi | lọc theo tình trạng | rời khi đang gõ | chờ, trống, lỗi | đọc ngày và chữ [SUY-TỪ-REPO: docs/plan/lo-trinh.json] [thước CE: 12 chỗ và 6 chỗ nhỏ của báo cáo 19/12, 8 nợ của NQ-B, 3 chỗ của BH-7, 2 chỗ chữ; mỗi mục ở đúng một dòng của bảng trong design.md]
- Trục màn: Bảng hàng | Đã gửi | Liên hệ | Nạp tệp | Cài đặt | Đăng nhập [SUY-TỪ-REPO: design/screens] [thước CE: tìm mọi nút đổi kiểu theo điều kiện trong src ngày 24/12, cộng nhóm chọn một không dùng nút; mỗi chỗ xếp vào bảng «Màn cùng khối»]
- Trục khổ: 1440 | 1024 | 360 [SUY-TỪ-REPO: design/screen-sizes.json] [thước CE: ba khổ của sổ màn]

Core: AC-1 tới AC-11. Later: bốn mục của NQ-F. Never: gọi lại tên nút «Gập cột thứ hai», vì chủ kho dùng đúng chữ ấy và BH-1 đã ký.

## Đường đo

- Thước: các chỗ lệch của báo cáo hết lệch · số từ: bảng «còn đúng hôm nay» trong design.md, mỗi dòng trỏ một AC · bảo đảm bởi: AC-1 tới AC-5, AC-9, AC-10, AC-11; chỗ 5, 6, 9 chờ NQ-F
- Thước: ba chỗ BH-7 để lại · số từ: bài đo trên màn thật · bảo đảm bởi: AC-2, AC-4, AC-5
- Thước: trạng thái Gọi thôi hỏi khi mới chọn · số từ: ca bấm thật · bảo đảm bởi: AC-6

## Out of scope

- Bốn mục Liên hệ và Chủ nhà: đáy bản nháp Liên hệ một nút; chỗ lưu chủ nhà ở đầu phần; Enter và Esc ở Chủ nhà; số điện thoại xanh, gạch chân. Sang NQ-F, sau ZL-4 (Hỏi-1).
- Chỗ 8 của báo cáo (gọi tên căn): thuộc hàng «thông báo gọi căn bằng mã trọn».
- Chỗ 1, 2 và 12: NQ-A đã làm.
- Nhãn «Gập cột thứ hai», «Mở cột thứ hai» ở nút gập.
- So thiết lập khối chung bằng máy (NQ-D) và giữ chữ khi hồ sơ bị dựng lại (NQ-E).
- Đổi quyền, đổi dữ liệu lưu, đổi cửa API: không có.

## Vai × Màn

Không đổi quyền hay đường vào của vai nào.

## Notes

- Nhận Hỏi-1 thì vế «cùng chỗ lưu» của câu giao và chỗ 5, 6, 9 của `bat_khi` do NQ-F trả; NQ-C một mình chưa đạt trọn ngưỡng của ô cơ hội. Lộ trình sửa theo sau khi duyệt.
- Hỏi-1 trả lời khác khuyến nghị thì thêm bốn tiêu chí, hợp đồng thành 15 và cần một dòng giữ cỡ; hàng phải đợi ZL-4 gộp.
- Hỏi-2 trả lời khác thì AC-5 bỏ vế nhãn màu, giữ nút lọc.
- Hồ sơ đã ký phải đo lại, thứ tự với các hàng khác: mục «Thứ tự và đo lại» của design.md.
- Hàng mới NQ-F chỉ ghi vào lộ trình sau khi chủ kho duyệt. Bộ canh của NQ-B đòi ghi chú NQ-C nêu đủ 8 chỗ nợ, nên chữ về bàn phím Chủ nhà vẫn ở lại.
- Đường nền đo sau khi 3i và NQ-B vào nhánh chính, trước khi viết mã (giám sát xếp 24/12).
- Known limits — chọn ở Cổng Bằng chứng 2026-12-27:
  - AC-5: Ở Căn chờ khớp, bấm nút quay lại của trình duyệt thì mất bộ lọc «Tình trạng», tải lại trang cũng không lấy lại được; không mất dữ liệu.
  - Ngoài-1: Trang quy ước cho người dựng màn chưa ghi nút chọn một và nút lọc theo tình trạng là kiểu chung.
  - Ngoài-2: Phép so bố cục báo đạt mà không đo tệp nào của Nạp tệp; bố cục màn ấy lệch thì phép này không báo.
  - Ngoài-3: Ca «chế độ gọi» ở khổ 1440 không thể thấy một lần lưu ngoài ý muốn.
  - Ngoài-4: Tìm căn, chọn toà, lọc trạng thái và mở góc nhìn đã lưu chưa được đo riêng trên trang thật về việc giữ chữ đang nhập.
  - Ngoài-5: Phép canh «không có gì bị lưu khi rời màn» chưa có ca chứng minh nó thấy được một lần lưu thật.
