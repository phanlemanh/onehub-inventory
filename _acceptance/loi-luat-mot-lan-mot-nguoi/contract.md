---
schema_version: 1
feature: Luật «Người luôn là người bấm gửi» thêm «mỗi lần bấm tới đúng một người, không gửi hàng loạt», và phần tự dò nhận ra lệnh gửi của Zalo
slug: loi-luat-mot-lan-mot-nguoi
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-24
design_doc: docs/superpowers/specs/2026-12-24-loi-luat-mot-lan-mot-nguoi-design.md
---

# Acceptance Contract: loi-luat-mot-lan-mot-nguoi

## Context

Hộp thư Zalo (ZL-2) có lệnh gửi tin thật đầu tiên, và hàng sau nó (ZL-4) có lệnh mời kết bạn. Luật SP-3 cấm tự trả lời và đăng nhóm,
nhưng chưa nói gì về gửi hàng loạt, và phần tự dò chưa nhận ra lệnh gửi của thư viện Zalo. Chủ kho đã duyệt câu thêm vào ở Cổng Phạm vi
của ZL-2, câu Hỏi-6, ngày 24/12/2026 lúc 11:07:41 (giờ của tin trong nhật ký phiên), nguyên văn «Duyệt trang mới». Hồ sơ này chỉ đưa đúng câu ấy và phần dấu hiệu
đi cùng nó vào tệp luật.

Source input: Hỏi-6 của hồ sơ `hop-thu-doc-va-tra-loi` (nhánh ZL-2); tiền lệ `loi-luat-zalo-cua-san` (22/12).

## Criteria

- AC-1: Given nhánh ở HEAD, When so `PRODUCT-INVARIANTS.md` với bản trước vòng, Then chỉ dòng «Dấu hiệu» và dòng «Vì sao» của SP-3
  khác; câu thêm vào đúng từng chữ trang chủ kho đã duyệt, và dấu hiệu thêm đúng ba lệnh chủ kho đã nhận («Nhận cả ba», 24/12/2026).
- AC-2: Given ba lệnh gửi của thư viện Zalo (gửi tin, mời kết bạn, chuyển tiếp tin) mà dấu hiệu cũ bỏ lọt, When dò bằng dấu hiệu mới,
  Then cả ba bị bắt; và không dòng nào trong phạm vi của luật trên bản chính trước vòng bị bắt oan.
- AC-3: Given lịch sử của nhánh, When tìm commit mang bản luật đã duyệt vào, Then commit ấy không đổi tệp nào khác và lời commit trích
  nguyên văn lời chủ kho.
- AC-4: Given mỗi phép đo của AC-1, AC-2, AC-3, When chạy trên cây đang chấm rồi trên một bản sao bị phá đúng một chỗ, Then cây đang
  chấm xanh và bản phá đỏ với đúng thông điệp ghim.
- AC-5: Given nhánh ở HEAD, When chạy hai bài kiểm đang đọc luật SP-3 rồi `make check`, Then cả hai thoát 0.

## Coverage

| Trục | Giá trị | Tiêu chí |
| --- | --- | --- |
| Lời luật | câu thêm vào; mọi chữ khác của tệp giữ nguyên | AC-1 |
| Lệnh gửi của thư viện | gửi tin, mời kết bạn, chuyển tiếp tin | AC-2 |
| Mã không phải lệnh gửi | mã trên bản chính, hàm cùng tên của sản phẩm | AC-2 |
| Đường vào của luật | commit đứng riêng, có lời chủ kho | AC-3 |

Thước CE: tên các lệnh gửi trong khai báo của thư viện `zca-js` 2.4.0; lời đề nghị ở `design.md` của ZL-2.

## Phép đo cũ → tiêu chí mới

Hai hồ sơ đã ký giữ nguyên từng chữ, làm lịch sử. Câu luật hiện hành đo ở hồ sơ này:

| Phép đo cũ | Tiêu chí mới |
| --- | --- |
| `loi-luat-zalo-cua-san/E1` lời luật | AC-1 |
| `loi-luat-zalo-cua-san/E3` commit đứng riêng | AC-3 |
| `loi-luat-zalo-cua-san/E5` phép đo biết đỏ | AC-4 |

## Out of scope

- Mã gửi tin, mời kết bạn, Hộp thư: ở ZL-2 và ZL-4.
- Hướng dẫn cho máy ở `AGENTS.md`, bất biến 2: chưa có vế «không gửi hàng loạt». Trang chủ kho duyệt chỉ nói tệp luật. Máy vẫn đọc
  được vế ấy, vì `CLAUDE.md` trỏ thẳng tới tệp luật.
- Trang quyết định riêng: kế hoạch của ZL-2 (việc 4) ghi câu này vào trang 0101 và nói nó thay phần nào của trang 0096. Từ lúc PR này vào tới
  lúc ấy, trang 0096 còn nói luật chưa cấm gửi hàng loạt.
- Tên luật, mức, chủ luật, «Giữ bằng», phạm vi của SP-3; toàn bộ SP-1 và SP-4.
- Bộ xếp hạng của kho coi tệp luật là hạng thấp, tức tự gộp được khi xanh: giám sát đã nhận việc này.

## Notes

- Known limits (khai trước): dấu hiệu bắt chỗ gọi thẳng thư viện, không bắt hàm của sản phẩm bọc bên ngoài. Bài
  `tests/zalo-khong-gui.test.ts` giữ phần ấy, và ZL-2 đổi nó thành «chỉ bảng việc được gọi hàm gửi».
- Known limits (khai trước): thư viện 2.4.0 còn những lệnh gửi khác mà dấu hiệu không bắt: ảnh dán, giọng nói, video, liên kết, danh thiếp,
  thẻ ngân hàng. Cũng bài kiểm ấy cấm mọi tên ngoài danh sách.
- Known limits (khai trước): sau khi gộp, phép đo lời luật của `loi-luat-zalo-cua-san` đỏ, vì nó đòi đúng bản 22/12; của
  `sp-3-viet-lai` đã đỏ từ 22/12. Lưới trên PR không báo hai hồ sơ này.
- Known limits (khai trước): E1 và E4 đòi đúng cả tệp luật của vòng này, nên lần sửa luật sau sẽ làm chúng đỏ, như hai hồ sơ trên.
- PR để nháp, không bật tự gộp. Chỉ chủ kho gộp, hạn là trước Cổng Bằng chứng của ZL-2.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-25:
  - AC-1: Phép đo so ba lệnh của phần tự dò với một dòng sổ cũ đã được đính chính, không đọc dòng chủ kho trả lời «Nhận cả ba»; xoá
    hay đổi dòng ấy thì phép đo vẫn xanh.
  - Ngoài-1: Nhật ký của kho chưa có mục nói luật «người bấm gửi» đã thêm vế không gửi hàng loạt.
