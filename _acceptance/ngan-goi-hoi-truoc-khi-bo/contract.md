---
schema_version: 1
feature: Đầu chủ đang ghi kết quả cuộc gọi mà lỡ đóng ngăn thì được hỏi trước khi mất chữ; bấm Lưu khi còn thiếu thì ngăn nói thiếu gì; ngày trong hồ sơ Liên hệ viết như trên lưới
slug: ngan-goi-hoi-truoc-khi-bo
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: signed-off
design_doc: _acceptance/ngan-goi-hoi-truoc-khi-bo/design.md
approved_by: Manh Phan
approved_at: 2026-12-19
---

# Acceptance Contract: ngan-goi-hoi-truoc-khi-bo

## Context

Hàng NQ-A, từ đợt soát nhất quán giao diện 19/12/2026 (chỗ 1, 2 và 12 của báo cáo). Cùng một việc «ghi kết quả cuộc gọi»,
trạng thái Gọi trong hồ sơ căn hỏi «Bỏ thay đổi?» trước khi bỏ chữ và nói còn thiếu gì; ngăn «Kết quả cuộc gọi» mở từ Hôm
nay (và từ đáy hồ sơ căn khi màn hẹp) thì đóng ngay, mất giá vừa gõ, và để nút «Lưu» mờ không lời. Hồ sơ Liên hệ viết
ngày «7/12/2026» trong khi lưới viết «07/12/2026».

Chủ kho trả lời báo cáo ngày 19/12 nguyên văn «Nhận cả ba»: nhận nguyên tắc «một khối, một kiểu», cho hàng này vào trước
21/12 nếu kịp, lấy kiểu ở dòng «Khuyên» làm chuẩn. Đó là lời chốt hướng; phạm vi dưới đây chờ chữ duyệt ở Cổng Phạm vi.

Source input: báo cáo soát nhất quán 19/12/2026, chỗ 1, 2, 12 · lời giao của giám sát đợt G-1912-84 · luật đã chốt
`leave-unsaved-asks` và `submit-not-disabled` trong `design/decisions.yaml`

## Criteria

- AC-1: Given ngăn «Kết quả cuộc gọi» đang mở và người dùng đã gõ giá mới, đã gõ giá chốt, hay đã đổi ngày chốt, When đóng
  ngăn bằng «Thôi», phím Esc hay bấm ra ngoài, Then hộp «Bỏ thay đổi?» hiện với đúng câu chữ của hồ sơ căn, ngăn vẫn mở
  và chưa có gì được lưu.
- AC-2: Given hộp «Bỏ thay đổi?» đang hiện, When chọn «Ở lại» hay bấm Esc, Then hộp đóng, ngăn còn nguyên lựa chọn và chữ
  đã gõ, con trỏ về ô vừa gõ; When chọn «Bỏ thay đổi», Then cả hộp và ngăn đóng, không có gì được lưu.
- AC-3: Given ngăn đang mở mà chưa gõ chữ nào (kể cả khi đã chọn một kết quả bằng chuột hay phím), hoặc đã gõ rồi xoá về
  như lúc mở, hoặc máy chủ vừa từ chối vì vai không được sửa, hoặc lần lưu đang chạy, When đóng ngăn bằng ba lối của
  AC-1, Then ngăn đóng ngay, không hỏi; lần lưu đang chạy vẫn đi tiếp và vẫn được báo như hôm nay.
- AC-4: Given người dùng đã gõ giá rồi chọn «Không nghe máy» (lựa chọn này đóng ngăn và không lưu gì), When bấm nút ấy hay
  phím K ngoài ô nhập, Then hộp «Bỏ thay đổi?» hiện trước; chọn «Bỏ thay đổi» thì ngăn đóng và báo căn còn ở danh sách như
  hôm nay, chọn «Ở lại» thì không có gì đổi. Chưa gõ gì thì «Không nghe máy» đóng ngay như hôm nay.
- AC-5: Given hộp «Bỏ thay đổi?» đang hiện, When bấm các phím H, G, B, K hay 1, 2, 3, Then lựa chọn ở ngăn bên dưới
  không đổi, và lối rời đang chờ không bị thay bằng «Không nghe máy».
- AC-6: Given ngăn đang mở, When xem nút «Lưu» và nút «Đúng, lưu giá này», Then hai nút luôn bấm được, chỉ khoá trong lúc
  đang lưu; bấm «Lưu» khi chưa chọn kết quả thì không gửi gì và ngăn nói «Chọn kết quả cuộc gọi (H, G, B hay K) rồi lưu.»;
  chọn «Đã cọc / bán» mà chưa chọn lối thì nói chọn một trong ba; ô giá mới, ô giá chốt hay ô ngày chốt để trống hoặc giá
  không đọc được thì nói cần gì ở ô ấy và con trỏ về ô ấy. Mọi ca thiếu đều không gửi gì, và bộ đọc màn hình đọc được câu.
- AC-7: Given điện thoại 360, mở ngăn từ Hôm nay và mở ngăn từ đáy hồ sơ căn, When gõ giá rồi đóng bằng «Thôi» hay chạm ra
  ngoài, Then hộp hỏi nằm trên ngăn, bấm được cả hai nút, «Ở lại» giữ ngăn, «Bỏ thay đổi» đóng ngăn mà hồ sơ căn bên dưới
  vẫn mở; ở 1440 từ Hôm nay cũng vậy.
- AC-8: Given một liên hệ tạo lúc 18:30 UTC ngày 07/12/2026, When mở hồ sơ Liên hệ, Then «Ngày tạo» đọc «08/12/2026»: hai
  chữ số, theo giờ Việt Nam, đúng từng ký tự với ô ngày của lưới Liên hệ, dù máy người dùng đặt múi giờ khác.
- AC-9: Given kho sau hàng này, When chạy bộ kiểm, Then bài canh «nút gửi chỉ khoá lúc đang gửi» canh thêm hai nút của ngăn
  này và đỏ khi nút bị khoá lại theo lựa chọn; lộ trình có ba hàng NQ-A, NQ-B, NQ-C đúng phần việc của báo cáo, NQ-B dựa
  trên NQ-A, NQ-C dựa trên NQ-B.

## Màn cùng khối

Hàng sửa trong phần riêng của ngăn kết quả cuộc gọi và của hồ sơ Liên hệ, không sửa khối dùng chung nào. Khung ngăn kéo
(`BottomSheet`) và hộp hỏi được dùng nguyên.

| Nơi dùng cùng khối | Đổi theo? | Lý do |
| --- | --- | --- |
| Ngăn kết quả cuộc gọi mở từ Hôm nay | đổi theo | chỗ 1 và 2 của báo cáo |
| Ngăn kết quả cuộc gọi mở từ đáy hồ sơ căn, màn hẹp | đổi theo | cùng một thành phần |
| Trạng thái Gọi trong hồ sơ căn | để sau, hàng NQ-C | là mẫu của hộp hỏi và câu báo. Lệch một điểm: mới chọn kết quả, chưa gõ chữ nào mà bên ấy đã hỏi «Chữ bạn vừa gõ chưa được lưu», câu ấy sai; luật `leave-unsaved-asks` chỉ hỏi khi có chữ đã gõ |
| Ngăn sửa nhanh giá trên điện thoại | để sau, hàng NQ-B | cùng lỗi mất chữ: gõ giá rồi «Thôi» thì mất, không hỏi. Tìm ra lúc viết hồ sơ này, ngoài ba chỗ đã nhận. Câu Hỏi-1 |
| Ngăn sửa nhanh trạng thái trên điện thoại | giữ | chọn là lưu ngay, không có chữ gõ |
| Ngày ở các màn khác | giữ | lưới và hồ sơ căn đã dùng hàm viết ngày chung |

Bổ sung lúc thi công, sau Cổng Phạm vi, **chủ kho chưa duyệt** (sổ quyết định, các dòng S3): câu «không sửa khối dùng chung nào»
ở trên không còn đúng. Hàng chạm ba chỗ dùng chung:

| Chỗ dùng chung | Đổi gì | Ai đổi theo |
| --- | --- | --- |
| Vùng dữ liệu (`data-region`) | thêm một dòng xuất hộp hỏi, hành vi không đổi | không nơi nào khác |
| Khung hồ sơ trên điện thoại (`record-panel`) | ngăn mở từ đáy hồ sơ có lớp nền mờ và nhận chạm ra ngoài | mọi ngăn mở từ đáy hồ sơ, căn và liên hệ |
| Chữ của nút đỏ và của mục đỏ trong «…» (`globals.css`) | đỏ #df2622 thành đỏ đậm #a61e1a ở nền sáng; nền tối thành #ffb7ad | «Bỏ thay đổi» của hộp hỏi ở biểu mẫu và ở hồ sơ; hộp xác nhận nếu sau này bật kiểu đỏ; mục xoá trong «…» của lưới, hồ sơ, ảnh, biểu phí và bộ lọc |

## Coverage

Quét bốn trục (skill `morphological-scan`, kiểu ma trận kiểm thử):

- Lối rời ngăn: «Thôi» | Esc | bấm ra ngoài | «Không nghe máy» — [SUY-TỪ-REPO: src/modules/listings/ui/record-parts/call-result.tsx]
  [thước CE: mọi lời gọi `onClose` trong tệp]. Ngăn này không có nút × và không có cử chỉ vuốt, nên hai lối ấy của lời giao
  không có gì để đo.
- Thứ đã nhập: chưa gì | chỉ chọn kết quả | giá mới | giá chốt | ngày chốt | gõ rồi xoá về như cũ — [SUY-TỪ-REPO: cùng tệp]
  [thước CE: ba ô nhập của ngăn]
- Chỗ mở: Hôm nay máy tính | Hôm nay điện thoại | đáy hồ sơ căn điện thoại — [SUY-TỪ-REPO: hai nơi dùng `CallResultPanel`]
  [thước CE: tìm mọi nơi gọi trong `src`]
- Trả lời hộp hỏi: Ở lại | Esc | Bỏ thay đổi — [SUY-TỪ-REPO: src/components/candidate/record-panel.tsx]

Core: AC-1 tới AC-9. Later: ngăn sửa nhanh giá (NQ-B). Never: hỏi khi mới chỉ chọn kết quả, vì
`leave-unsaved-asks` chỉ hỏi khi có chữ đã gõ.

## Out of scope

- Ngăn sửa nhanh giá trên điện thoại (Hỏi-1; ghi tên trong hàng NQ-B).
- Phép canh quét cả kho thay danh sách cứng, và phép so nút giữa các màn (NQ-B).
- Trạng thái Gọi của hồ sơ căn hỏi cả khi mới chỉ chọn kết quả (NQ-C).
- Kiểu nút «chọn một» tô nhạt, đáy bản nháp Liên hệ và các chỗ khác kiểu còn lại của báo cáo (NQ-C).
- Lưu hỏng sau khi người dùng đã tự đóng ngăn lúc đang lưu: như hôm nay và như mọi hộp nhập khác.
- Tải lại trang hay bấm Lùi của trình duyệt khi ngăn đang mở: không hỏi, như hồ sơ căn hôm nay.
- Đổi câu chữ đang có. Chỉ thêm câu báo thiếu ngày chốt.

## Vai × Màn

Không đổi quyền hay đường vào của vai nào. Ngăn vẫn chỉ mở cho Đầu chủ đang giữ căn.

## Notes

- Hỏi-1 trả lời «làm luôn» thì thêm một tiêu chí: ngăn sửa nhanh giá hỏi «Bỏ thay đổi?» khi giá trong ô khác lúc mở; bài
  trình duyệt của hàng sửa nhanh hiện đòi ngăn đóng ngay sau khi gõ, phải đổi theo.
- Hôm nay xoá trống ngày chốt rồi bấm «Lưu» thì ngăn im lặng; câu «Cần ngày chốt để ghi.» theo đúng khuôn câu của giá chốt
  là câu duy nhất chưa có sẵn trên sản phẩm.
- Số hồ sơ phải đo lại, đo ngày 19/12 bằng lưới trước gộp trên bản chép có đủ tệp của hàng: 0. Lưới coi hồ sơ ngoài phần
  thay đổi của PR là sử liệu.
- Ngoài-1 (máy định tuyến 2026-12-19, đề xuất S4 known-limits): Khi bấm Lưu mà thiếu giá hay ngày, ngăn vẫn nói thiếu gì và đưa con trỏ về ô thiếu, nhưng ô đó không viền đỏ. Khi có hai ô cạnh nhau thì chỉ nhìn con trỏ mới biết ô nào sai. — `src/modules/listings/ui/record-parts/call-result.tsx`
- Ngoài-3 (máy định tuyến 2026-12-19, đề xuất S4 known-limits): Nếu người dùng rời ngăn căn A lúc đang lưu, mở căn B rồi đóng B trước khi A lưu xong, con trỏ nhảy sang một dòng khác. Người dùng bàn phím hay bộ đọc màn hình bấm Enter tiếp có thể mở nhầm căn để ghi cuộc gọi. — `src/modules/listings/ui/record-parts/call-result.tsx`
- Ngoài-4 (máy định tuyến 2026-12-19, đề xuất S4 known-limits): Màu chữ nút đỏ hiện đúng, nhưng phép kiểm tự động không bắt được trường hợp ai đó lỡ nới luật màu cho cả các nút khác. Nếu xảy ra, nút thường có thể đổi màu mà không có gì báo đỏ. — `tests/nut-do-du-tuong-phan.test.ts`
