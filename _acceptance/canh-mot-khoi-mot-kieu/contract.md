---
schema_version: 1
feature: Máy tự báo khi một màn dùng khối chung theo kiểu riêng mà không khai lý do; bốn chỗ gõ chữ rồi đóng là mất nay hỏi trước khi bỏ
slug: canh-mot-khoi-mot-kieu
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui]
screens: []
status: draft
design_doc: _acceptance/canh-mot-khoi-mot-kieu/design.md
approved_by:
approved_at:
---

# Acceptance Contract: canh-mot-khoi-mot-kieu

## Context

Hàng NQ-B của lộ trình, từ đợt soát nhất quán giao diện 19/12/2026; chủ kho trả lời báo cáo «Nhận cả ba». Bộ kiểm hôm nay
chỉ xét một danh sách nút viết tay, nên màn mới lệch kiểu mà vẫn xanh. Hàng này thay danh sách tay bằng phép quét cả kho, và
sửa bốn chỗ mất chữ mà lượt quét đầu tìm ra. Hạng T3 vì chạm `src/modules/sharing/**`.

Số trong hợp đồng đếm ngày 24/12/2026 ở `9c899d126`. PR 427 đang sửa vùng dữ liệu chung; sau khi nó vào nhánh chính thì đếm
lại trước khi viết mã, số đổi thì ghi vào sổ quyết định.

Source input: `opportunity.md` · hàng NQ-B trong `docs/plan/lo-trinh.json` · luật `leave-unsaved-asks` và
`submit-not-disabled` trong `design/decisions.yaml`

## Criteria

- AC-1: Given ngăn «Đổi giá» trên điện thoại đang mở và giá trong ô khác lúc mở, When đóng bằng «Thôi», Esc hay chạm ra
  ngoài, Then hộp «Bỏ thay đổi?» hiện trên ngăn, ngăn vẫn mở, chưa có gì được lưu.
- AC-2: Given phần Chủ nhà của hồ sơ căn đang ghi chủ nhà mới (đã gõ tên hay số) hoặc đang sửa chủ nhà (tên hay số khác lúc
  mở), When bấm «Thôi», đóng hồ sơ (×, Esc), sang căn khác (nút trước/sau, chọn dòng khác), hay bấm «Sửa» hoặc «Ghi chủ nhà»
  ở chỗ khác trong phần này, Then hộp «Bỏ thay đổi?» hiện, chữ còn nguyên, chưa có gì được lưu; khi cùng lúc có phần khác của
  hồ sơ đang gõ dở thì cũng chỉ một hộp, và chọn «Bỏ thay đổi» thì bỏ cả hai.
- AC-3: Given ngăn «Gửi cho khách» đang mở và lời nhắn đã sửa khác câu mẫu mà chưa được chép bằng «Chép tất cả», When đóng
  ngăn (×, Esc), mở hồ sơ căn khác trên lưới, bấm «Bỏ chọn», hay bấm «Gửi cho khách» lần nữa, Then hộp «Bỏ thay đổi?» hiện và lời nhắn còn nguyên; chép
  hay gửi riêng từng căn không tính là đã giữ lời nhắn, vì chữ của từng căn không mang lời nhắn (Hỏi-4).
- AC-4: Given bốn nơi trên, When chưa gõ gì, gõ rồi trả về như cũ, chỉ đổi một lựa chọn («Vai» của chủ nhà), lần lưu đang
  chạy, máy chủ vừa từ chối vì quyền, hoặc lời nhắn đã chép bằng «Chép tất cả», Then đóng ngay, không hỏi; When hộp đang
  hiện, Then «Ở lại» hay Esc giữ nguyên chữ và trả con trỏ về ô vừa gõ, «Bỏ thay đổi» đóng đúng nơi người dùng muốn đóng.
- AC-5: Given bộ kiểm quét từng ô gõ chữ của mọi tệp giao diện, When chữ của một ô không đi vào điều kiện «đã gõ» của phép
  hỏi, ô không nằm trong nơi giữ đã nối và không có dòng miễn kèm lý do, Then bộ kiểm đỏ, gọi tên tệp và ô, kể cả khi ô
  khác trong cùng tệp đã nối; dòng miễn hay dòng «nơi giữ» trỏ sai thì
  cũng đỏ.
- AC-6: Given bộ kiểm quét mọi nút của sản phẩm, When một nút bị khoá vì lý do khác «đang bận» mà không có dòng khai kèm lý
  do, Then bộ kiểm đỏ, gọi tên nút, tệp và điều kiện khoá; khoá lại nút «Lưu» vì thiếu dữ liệu thì đỏ dù nút ở màn nào.
- AC-7: Given sáu màn có nút ở đầu màn (Bảng hàng, Liên hệ, Đã gửi, Tuỳ chỉnh sàn, Thành viên, Thuế phí), When mở ở 1440,
  Then bộ kiểm so chiều cao thật với mức chung 28 và đòi nút chỉ có chữ; nút lệch hay có biểu tượng mà không nằm trong danh
  sách nợ thì đỏ, gọi tên màn; một màn mới có nút đầu màn mà chưa vào phép đo thì cũng đỏ.
- AC-8: Given một khối chung được từ hai tệp trở lên dùng, When chỉ một tệp dùng một thiết lập, hay chỉ một tệp thiếu thiết
  lập mà mọi tệp khác có, và không có dòng khai lý do, Then bộ kiểm đỏ, gọi tên khối, thiết lập và tệp; thiết lập truyền gộp
  mà máy không đọc được thì đỏ; dòng khai không còn khớp mã cũng đỏ.
- AC-9: Given ngày hiện cho người đọc, When mã tự ghép ngày, tháng thay vì dùng hàm viết ngày chung và không có dòng khai,
  Then bộ kiểm đỏ, gọi tên tệp và dòng.
- AC-10: Given nguyên tắc «một khối, một kiểu», When đọc sổ thiết kế và lộ trình, Then nguyên tắc có một dòng trong sổ, trỏ
  tới các phép canh; mỗi dòng nợ mang mã hàng sẽ trả có thật trong lộ trình; dòng nợ đã hết lệch mà còn nằm đó, trỏ hàng đã
  xong (hồ sơ đã ký ở Cổng Bằng chứng, không phải mới duyệt phạm vi), hay dòng nợ thêm quá số đã duyệt đều làm bộ kiểm đỏ; NQ-C nhận đủ phần nợ ở mục «Nợ giao NQ-C», và phép canh «Màn
  cùng khối» có hàng riêng trong lộ trình.

## Nợ giao NQ-C

| Chỗ | Lệch gì | Phép canh |
| --- | --- | --- |
| Nút đầu màn Thành viên | cao 32 thay vì 28 | AC-7 |
| Nút đầu màn Thuế phí | cao 32 thay vì 28 | AC-7 |
| «Lưu góc nhìn» trên lưới | mờ khi chưa có gì để lưu, không nói lý do | AC-6 |
| «Chép tất cả» trong ngăn gửi khách | mờ khi không còn căn nào hay quá số căn | AC-6 |
| Ngày trong Nhật ký quản trị | tự ghép ngày; nhìn vẫn đúng kiểu | AC-9 |
| Ngày trong câu báo đã có yêu cầu xoá của Liên hệ | tự ghép ngày/tháng, thiếu năm | AC-9 |
| Trạng thái Gọi của hồ sơ căn | hỏi khi mới chỉ chọn kết quả | không có phép canh tự động; bài bấm thật của NQ-C |
| Bản nháp căn mới | gõ rồi xoá hết vẫn hỏi | không có phép canh tự động; bài bấm thật của NQ-C |
| «Gửi cho khách» khi mọi căn đã chọn đều không gửi được | mờ; phần này chưa có lời ký | nút đã khai lý do vì trần 30 căn, nên máy không tách được phần này |

Sáu dòng đầu là danh sách nợ mà máy giữ. Ba dòng cuối máy quét mã không phán được chắc, nên chỉ ghi việc vào
NQ-C. Dòng thứ bảy đã có sẵn trong NQ-C; tám dòng còn lại được thêm vào ghi chú của hàng ấy.

«Gửi cho khách» khoá khi quá 30 căn không phải nợ: hồ sơ `gui-link` đã ký AC-7 là khoá kèm câu «Một link tối đa 30 căn». Nút ấy có một dòng khai lý do.

Hai luật tách nhau: nút gửi, nút lưu theo luật chủ kho chốt 03/12 (chỉ khoá lúc đang lưu); nút khác chỉ phải khai lý do, hàng này
không coi chúng là lỗi. «Lưu góc nhìn» là nút lưu. «Chép tất cả» vào nợ vì nó mờ mà không nói lý do.

## Hành vi đã ký bị đổi

| Hồ sơ đã ký | Câu đã ký | Đổi thành |
| --- | --- | --- |
| `sua-nhanh-tren-dien-thoai` AC-1 | đóng ngăn bằng «Thôi», Esc hay chạm nền thì không lưu gì | vẫn không lưu gì, nhưng giá đã đổi thì hỏi trước |
| `so-chu-nha`, thiết kế | «Thôi» bỏ ba ô | tên hay số đã gõ thì hỏi trước; chỉ đổi «Vai» thì bỏ ngay |
| `sua-go-xoa-du-lieu` AC-6 | hợp đồng không nói «Thôi» làm gì; bài đo đòi không gửi gì | vẫn không gửi gì, đã sửa thì hỏi trước |
| `chep-cho-khach` AC-6 | đóng ngăn không ghi gì | vẫn không ghi gì, lời nhắn đã sửa chưa chép thì hỏi trước |

## Màn cùng khối

Hàng sửa một khối dùng chung: khung hồ sơ bên cạnh, để nó nhớ được nhiều phần đang gõ dở cùng lúc (hôm nay chỉ nhớ một).

| Nơi dùng cùng khối | Đổi theo? | Lý do |
| --- | --- | --- |
| Hồ sơ căn đang sửa, trạng thái Gọi, bản nháp căn | giữ | vẫn hỏi đúng như hôm nay; có bài đo giữ |
| Hồ sơ Liên hệ, bản nháp Liên hệ | giữ | như trên |
| Hồ sơ Đã gửi | giữ | không có ô gõ |
| Phần Chủ nhà trong hồ sơ căn | đổi theo | AC-2 |
| Ngăn «Gửi cho khách» | đổi theo | AC-3 |
| Ngăn kết quả cuộc gọi | giữ | tự hỏi trong ngăn từ NQ-A |

## Coverage

Quét theo ma trận kiểm thử, hai không gian:

- Trục nơi gõ rồi đóng được: ngăn đáy | hồ sơ bên cạnh | hộp thoại | phần trong hồ sơ | ngăn gửi khách — [SUY-TỪ-REPO: src/components/candidate/record-panel.tsx] [thước CE: đọc cây mã của 174 tệp giao diện, 30 tệp có ô gõ]
- Trục lối rời: «Thôi» | Esc | chạm ngoài | × | sang bản ghi khác | việc khác thay chỗ — [SUY-TỪ-REPO: src/modules/contacts/ui/owner-part.tsx] [thước CE: mọi chỗ đặt lại chữ đang gõ trong bốn tệp]
- Trục thứ đã nhập: chưa gì | chỉ chọn | đã gõ | gõ rồi trả về | đang lưu | bị từ chối | đã chép — [SUY-TỪ-REPO: _acceptance/ngan-goi-hoi-truoc-khi-bo/contract.md] [thước CE: ma trận đã ký của NQ-A cộng ca chép]
- Trục loại lệch kiểu: mất chữ | nút mờ | nút đầu màn | thiết lập khối | cách viết ngày — [SUY-TỪ-REPO: docs/plan/lo-trinh.json] [thước CE: báo cáo soát 19/12 và phạm vi tối thiểu của hàng]

Core: AC-1 tới AC-10. Later: phép canh «Màn cùng khối», chỗ đặt nút ngoài đầu màn. Never: ô sửa trên lưới, vì luật 03/12 cho
bấm ra ngoài là lưu, Esc là bỏ.

## Đường đo

- Thước: nguyên tắc «một khối, một kiểu» nằm trong sổ thiết kế · số từ: dòng của sổ · bảo đảm bởi: AC-10
- Thước: cổng minh chứng đỏ khi thiếu «Màn cùng khối» · số từ: hàng riêng NQ-D nếu chủ kho đồng ý tách · bảo đảm bởi: AC-10 (chỉ bảo đảm có hàng, chưa bảo đảm phép canh)
- Thước: so nút giữa các màn · số từ: chiều cao đo trên sáu màn · bảo đảm bởi: AC-7
- Thước: so hai chiều thiết lập khối chung · số từ: số dòng khai, hôm nay 20 · bảo đảm bởi: AC-8
- Thước: quét cả kho cho hai luật hỏi trước khi bỏ chữ và nút gửi không mờ · số từ: số tệp và số nút đã xét, bài in ra · bảo đảm bởi: AC-5, AC-6
- Thước: ngăn sửa nhanh giá thôi mất chữ · số từ: ca bấm thật · bảo đảm bởi: AC-1

## Out of scope

- Dọn các màn đang lệch kiểu (NQ-C).
- Phép canh «Màn cùng khối» ở cổng minh chứng: đề nghị hàng riêng NQ-D (Hỏi-3). Ô cơ hội kể phép này là phần tối thiểu, hạn 27/12: tách mà NQ-D chưa xong tới hạn ấy thì theo đúng chữ, ngưỡng của ô chưa đạt.
- Hỏi khi rời một trang đang gõ dở (Thuế phí, Nạp tệp), tải lại trang hay bấm Lùi của trình duyệt.
- Phép canh dòng công cụ và bề rộng cột của lưới (đã có ở BH-5, BH-7).
- Chỗ đặt và chiều cao của nút ngoài đầu màn.
- Máy tự phán câu hỏi hiện đúng lúc hay không ở nơi mới: máy chỉ biết đã nối hay chưa, còn đúng lúc thì bài bấm thật của màn ấy giữ.

## Vai × Màn

Không đổi quyền hay đường vào của vai nào.

## Notes

- Câu trả lời Hỏi-1 khác khuyến nghị thì đổi AC-4 và dòng thứ bảy của bảng nợ, và phải mở lại NQ-A AC-3. Hỏi-4 chọn lối kia thì hai ca «chỉ chép một căn»,
  «chỉ gửi một căn» của E3 chuyển sang không hỏi: 10 ô hỏi, 25 ô đi ngay.
- Bài cũ phải viết lại theo hành vi mới, không bỏ ca nào: xem mục «Bài cũ đổi theo» của `design.md`.
- Số hồ sơ phải đo lại chưa biết: lấy từ lưới trước gộp khi có lượt máy. Ước cũ trong lộ trình là khoảng 6.
- Thứ tự với hàng khác (giám sát xếp 24/12): 3i vào bản chính, rồi NQ-B dựng, rồi phần màn của ZL-4 (PR 431), vì ZL-4 cũng sửa
  `src/modules/contacts/ui/owner-part.tsx` để đặt khối Zalo và ô lời chào.
- Hai ô gõ mới sẽ vào sau: ô viết của Hộp thư (ZL-2) và ô lời chào (ZL-4). Phép quét AC-5 sẽ đỏ ở hai ô ấy cho tới khi chúng nối
  phép hỏi hay khai lý do. Hàng này không miễn trước cho chúng.
- Đường nền đo sau khi duyệt phạm vi, trước khi viết mã.
