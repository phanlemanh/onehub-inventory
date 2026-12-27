---
schema_version: 1
feature: Bốn chỗ gõ chữ rồi đóng là mất nay hỏi trước khi bỏ; máy tự báo chỗ gõ không hỏi, nút mờ không lý do, nút đầu màn và ngày viết khác kiểu chung
slug: canh-mot-khoi-mot-kieu
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui]
screens: []
status: signed-off
design_doc: _acceptance/canh-mot-khoi-mot-kieu/design.md
approved_by: Manh Phan
approved_at: 2026-12-24
---

# Acceptance Contract: canh-mot-khoi-mot-kieu

## Context

Hàng NQ-B của lộ trình, từ đợt soát nhất quán giao diện 19/12/2026; chủ kho trả lời báo cáo «Nhận cả ba». Bộ kiểm hôm nay
chỉ xét một danh sách nút viết tay, nên màn mới lệch kiểu mà vẫn xanh. Hàng này thay danh sách tay bằng phép quét cả kho, và
sửa bốn chỗ mất chữ mà lượt quét đầu tìm ra. Hạng T3 vì chạm `src/modules/sharing/**`.

Lượt kiểm lại ngày 24/12 bấm thử trên khối thật và tìm ra một lối mất chữ chung: đang gõ dở trong hồ sơ mà bấm một việc mở đè
lên nó («Thêm căn», «Gửi cho khách», «Ghi cuộc gọi») thì chữ mất, không hỏi. Năm nơi vốn đã biết hỏi khi đóng cũng mất như vậy.
Sửa một lần ở khung hồ sơ dùng chung, nằm trong AC-2 và AC-3.

Hàng này cũng trả một việc chủ kho đã quyết ngày 16/12 («Ngoài-4: mở hợp đồng mới», sổ của `sua-go-xoa-du-lieu`): đang sửa chủ
nhà mà rời hồ sơ, hay bấm «Sửa» ở chủ nhà khác, thì mất chữ. `xoa-du-lieu-khong-sot` còn ghi việc ấy là «chưa có hàng»; từ nay
AC-2 giữ nó.

Ngày 24/12 chủ kho bỏ khỏi hàng này phép so thiết lập của khối chung giữa các màn («Bỏ, chờ công cụ»). Design assembly đã có đặc tả
0038 cho đúng việc ấy, chủ kho duyệt ngày 20/12: phần kể chỗ dùng có từ bản 0.144.0, phần báo đỏ là lát 2, chưa dựng, chưa có ngày.
Số tiêu chí AC-8 và phép đo E8 bỏ trống, không đánh số lại, để sổ quyết định và bảng soi vẫn trỏ đúng. Theo đúng chữ, câu giao của
hàng («khối chung theo kiểu riêng mà không khai lý do») vì vậy chưa được trả hết ở đây; phần còn lại nằm ở hàng NQ-D.

Số trong hợp đồng đếm ngày 24/12/2026 ở `9c899d126`. PR 427 đang sửa vùng dữ liệu chung; sau khi nó vào nhánh chính thì đếm
lại trước khi viết mã, số đổi thì ghi vào sổ quyết định.

Source input: `opportunity.md` · hàng NQ-B trong `docs/plan/lo-trinh.json` · luật `leave-unsaved-asks` và
`submit-not-disabled` trong `design/decisions.yaml`

## Criteria

- AC-1: Given ngăn «Đổi giá» trên điện thoại đang mở và chữ trong ô khác lúc mở, When đóng bằng «Thôi», Esc hay chạm ra
  ngoài, Then hộp «Bỏ thay đổi?» hiện trên ngăn, ngăn vẫn mở, chưa có gì được lưu.
- AC-2: Given phần Chủ nhà của hồ sơ căn đang ghi chủ nhà mới (đã gõ tên hay số) hoặc đang sửa chủ nhà (tên hay số khác lúc
  mở), When bấm «Thôi», đóng hồ sơ (×, Esc), sang căn khác (nút trước/sau, chọn dòng khác), xem lần chào khác của căn, bấm «Sửa»
  ở một chủ nhà khác, hay bấm một việc mở đè lên hồ sơ («Ghi cuộc gọi» khi nó thay ruột hồ sơ, «Thêm căn» ở đầu màn, «Thêm căn
  khác» trong «…», dòng thêm ở cuối lưới, «Gửi cho khách»), Then hộp «Bỏ thay đổi?» hiện, chữ còn nguyên, chưa có gì được lưu,
  chưa lấy thêm số điện thoại nào; khi cùng lúc có phần khác của hồ sơ đang gõ dở thì cũng chỉ một hộp, và chọn «Bỏ thay đổi»
  thì bỏ cả hai. Năm nơi vốn đã hỏi khi đóng (sửa căn, trạng thái Gọi, bản nháp căn, sửa và nháp Liên hệ) cũng hỏi khi một việc
  mở đè lên; riêng «Mở hồ sơ» trong bản nháp căn đi thẳng như hôm nay, NQ-C xét.
- AC-3: Given ngăn «Gửi cho khách» đang mở và lời nhắn đã sửa khác câu mẫu mà chưa được chép bằng «Chép tất cả», When đóng
  ngăn (×, Esc), mở hồ sơ căn khác trên lưới, bấm «Thêm căn», dòng thêm ở cuối lưới, «Bỏ chọn», hay «Gửi cho khách» lần nữa,
  Then hộp «Bỏ thay đổi?» hiện và lời nhắn còn nguyên; chép hay gửi riêng từng căn không tính là đã giữ lời nhắn, vì chữ của
  từng căn không mang lời nhắn (Hỏi-4). Chọn «Bỏ thay đổi» thì lời nhắn về câu mẫu và lối kế tiếp không hỏi lại.
- AC-4: Given bốn nơi trên, When chưa gõ gì, gõ rồi trả về như cũ, chỉ đổi một lựa chọn («Vai» của chủ nhà), lần lưu đang
  chạy, máy chủ vừa từ chối vì quyền, hoặc lời nhắn đã chép bằng «Chép tất cả», Then đóng ngay, không hỏi; When hộp đang
  hiện, Then «Ở lại» hay Esc giữ nguyên chữ và trả con trỏ về ô vừa gõ, «Bỏ thay đổi» đi tiếp đúng lối vừa bấm.
- AC-5: Given bộ kiểm quét từng ô gõ chữ của mọi tệp giao diện, When chữ của một ô không đi vào điều kiện «đã gõ» của phép
  hỏi, ô không nằm trong nơi giữ đã nối và không có dòng miễn kèm lý do, Then bộ kiểm đỏ, gọi tên tệp và ô, kể cả khi ô
  khác trong cùng tệp đã nối; ô trong một hộp thoại đã tắt câu hỏi tính là chưa nối; dòng miễn hay dòng «nơi giữ» trỏ sai thì
  cũng đỏ. When một chỗ trong mã mở, đóng hay thay ruột hồ sơ bên cạnh mà đi vòng qua lời hỏi và không có dòng lý do, Then cũng
  đỏ, gọi tên tệp và dòng.
- AC-6: Given bộ kiểm quét mọi nút của sản phẩm, When một nút bị khoá vì lý do khác «đang bận» mà không có dòng khai kèm lý
  do, Then bộ kiểm đỏ, gọi tên nút, tệp và điều kiện khoá; khoá lại nút «Lưu» vì thiếu dữ liệu thì đỏ dù nút ở màn nào.
- AC-7: Given sáu màn có nút ở đầu màn (Bảng hàng, Liên hệ, Đã gửi, Tuỳ chỉnh sàn, Thành viên, Thuế phí), When đăng nhập và mở ở 1440,
  Then bộ kiểm so chiều cao thật với mức chung 28 và đòi nút chỉ có chữ; nút lệch hay có biểu tượng mà không nằm trong danh
  sách nợ thì đỏ, gọi tên màn; một màn mới có nút đầu màn mà chưa vào phép đo thì cũng đỏ.
- AC-9: Given ngày hiện cho người đọc, When mã tự ghép ngày, tháng, hay cắt chuỗi ngày kiểu máy rồi hiện thẳng, thay vì dùng
  hàm viết ngày chung, và không có dòng khai, Then bộ kiểm đỏ, gọi tên tệp và dòng.
- AC-10: Given nguyên tắc «một khối, một kiểu», When đọc sổ thiết kế và lộ trình, Then nguyên tắc có một dòng trong sổ, trỏ
  tới các phép canh; mỗi dòng nợ mang mã hàng sẽ trả có thật trong lộ trình; dòng nợ đã hết lệch mà còn nằm đó, trỏ hàng đã
  xong (hồ sơ đã ký ở Cổng Bằng chứng, không phải mới duyệt phạm vi), hay dòng nợ thêm quá số đã duyệt đều làm bộ kiểm đỏ;
  NQ-C nhận đủ phần nợ ở mục «Nợ giao NQ-C»; lộ trình có một hàng nhận hai phép canh bỏ ra khỏi hàng này (so thiết lập khối chung,
  kê «Màn cùng khối») và một hàng giữ chữ khi hồ sơ bị dựng lại. Dòng của sổ nói rõ hai phép ấy chưa có máy giữ.
- AC-11: Given mười một dòng ở mục «Mười một dòng của câu 2», When làm lại đúng việc mỗi dòng tả, Then màn làm như cột «Nay» của dòng ấy:
  không chữ nào đang gõ mất mà không báo, không giá trị cũ nào đè giá trị vừa lưu, và ở dòng 10, 11 «Hoàn tác» về đúng giá trị ngay trước lần ấy.

## Nợ giao NQ-C

| Chỗ | Lệch gì | Phép canh |
| --- | --- | --- |
| Nút đầu màn Thành viên | cao 32 thay vì 28 | AC-7 |
| Nút đầu màn Thuế phí | cao 32 thay vì 28 | AC-7 |
| Ngày trong Nhật ký quản trị | tự ghép ngày; nhìn vẫn đúng kiểu | AC-9 |
| Ngày trong câu báo đã có yêu cầu xoá của Liên hệ | tự ghép ngày/tháng, thiếu năm | AC-9 |
| Ngày trong danh sách lần nạp gần đây của Nạp tệp | hiện thẳng kiểu máy «2026-12-24»; lấy theo giờ máy chủ nên nạp trước 7 giờ sáng có thể lùi một ngày | AC-9 |
| Trạng thái Gọi của hồ sơ căn | hỏi khi mới chỉ chọn một kết quả (Hỏi-1) | không có phép canh tự động; bài bấm thật của NQ-C |
| Bản nháp căn mới | gõ rồi xoá hết vẫn hỏi; «Mở hồ sơ» của căn đã có thì không hỏi, dù đã gõ cả giá | không có phép canh tự động; bài bấm thật của NQ-C |
| Bàn phím ở phần Chủ nhà | thiết kế đã ký của `so-chu-nha` ghi Enter là «Lưu», Esc là «Thôi»; mã chưa có, Esc đang đóng cả hồ sơ | không có phép canh tự động; bài bấm thật của NQ-C |

Năm dòng đầu là danh sách nợ mà máy giữ. Ba dòng cuối máy quét mã không phán được chắc, nên chỉ ghi việc vào NQ-C. Dòng một,
hai và sáu đã có sẵn trong phạm vi của NQ-C; năm dòng kia được thêm vào ghi chú của hàng ấy.

Không nút mờ nào là nợ. Cả 15 nút khoá vì lý do khác «đang bận» đều có lý do đúng và có một dòng khai. Ba nút dễ hiểu nhầm:

- «Lưu thay đổi» của góc nhìn chỉ hiện khi góc nhìn đang mở đã bị đổi, nên người dùng không bao giờ thấy nó mờ vì chưa có gì để lưu.
- «Chép tất cả» mờ khi ngăn không còn căn nào (ngăn ghi số căn là 0) hay quá 30 căn (ngăn có câu nói mức tối đa).
- «Gửi cho khách» mờ khi quá 30 căn (`gui-link` đã ký AC-7) hay khi không căn nào đã chọn gửi được; dải chọn ghi «k căn không gửi
  được» ngay cạnh nút.

Hai luật tách nhau: nút gửi, nút lưu theo luật chủ kho chốt 03/12 (chỉ khoá lúc đang lưu); nút khác chỉ phải khai lý do, hàng này
không coi chúng là lỗi.

## Hành vi đã ký bị đổi

| Hồ sơ đã ký | Câu đã ký | Đổi thành |
| --- | --- | --- |
| `sua-nhanh-tren-dien-thoai` AC-1 | đóng ngăn bằng «Thôi», Esc hay chạm nền thì không lưu gì | vẫn không lưu gì, nhưng giá đã đổi thì hỏi trước |
| `so-chu-nha`, thiết kế | «Thôi» bỏ ba ô | tên hay số đã gõ thì hỏi trước; chỉ đổi «Vai» thì bỏ ngay |
| `sua-go-xoa-du-lieu`, thiết kế | «Thôi» không gửi gì; bài đo của AC-6 giữ | vẫn không gửi gì, đã sửa thì hỏi trước |
| `chep-cho-khach` AC-6 | đóng ngăn không ghi gì | vẫn không ghi gì, lời nhắn đã sửa chưa chép thì hỏi trước |
| `khuon-tao-moi-va-luat-truong` AC-7 | liệt các lối rời phải hỏi, không kể «Thêm căn» và «Gửi cho khách» | hai lối ấy cũng hỏi |
| `ghi-cuoc-goi` AC-1 | bấm «Ghi cuộc gọi» thì vào trạng thái Gọi tại chỗ, không mở hộp thoại | đang gõ dở phần Chủ nhà thì hỏi trước; chưa gõ gì thì vào ngay như cũ |

Hỏi-1 nhận lối nào thì cũng có một điều đã ký phải đổi, và hàng này chưa đổi màn nào vì nó. Nhận lối khuyên thì `ghi-cuoc-goi` AC-1
(«khi đã nhập thì hỏi», duyệt 12/12) hiểu lại: mới chọn một kết quả chưa tính là đã nhập, NQ-C sửa màn. Nhận lối kia thì NQ-A AC-3
(«chưa gõ chữ nào … thì đóng ngay», duyệt 19/12) phải mở lại.

## Màn cùng khối

Hàng sửa một khối dùng chung: khung hồ sơ bên cạnh. Khung nhớ được nhiều phần đang gõ dở cùng lúc (hôm nay chỉ nhớ một), và mọi
việc mở đè lên hồ sơ đi qua lời hỏi (hôm nay đi vòng).

| Nơi dùng cùng khối | Đổi theo? | Lý do |
| --- | --- | --- |
| Hồ sơ căn đang sửa, trạng thái Gọi, bản nháp căn | đổi theo | các lối đang hỏi giữ nguyên; thêm hỏi khi một việc mở đè lên; có bài đo giữ cả hai |
| Hồ sơ Liên hệ, bản nháp Liên hệ | đổi theo | như trên («Thêm liên hệ») |
| Hồ sơ Đã gửi | giữ | không có ô gõ |
| Phần Chủ nhà trong hồ sơ căn | đổi theo | AC-2 |
| Ngăn «Gửi cho khách» | đổi theo | AC-3 |
| Ngăn kết quả cuộc gọi | giữ | tự hỏi trong ngăn từ NQ-A |

## Coverage

Quét theo ma trận kiểm thử, hai không gian:

- Trục nơi gõ rồi đóng được: ngăn đáy | hồ sơ bên cạnh | hộp thoại | phần trong hồ sơ | ngăn gửi khách — [SUY-TỪ-REPO: src/components/candidate/record-panel.tsx] [thước CE: đọc cây mã của 174 tệp giao diện; 56 ô gõ ở 28 tệp, hai cách đếm khớp nhau]
- Trục lối rời: «Thôi» | Esc | chạm ngoài | × | sang bản ghi khác | việc khác mở đè | hồ sơ bị dựng lại — [SUY-TỪ-REPO: src/components/candidate/record-panel.tsx] [thước CE: mọi lời gọi mở, đóng, thay ruột hồ sơ trong cả kho, mỗi lối bấm thử trên khối thật ngày 24/12]
- Trục thứ đã nhập: chưa gì | chỉ chọn | đã gõ | gõ rồi trả về | đang lưu | bị từ chối | đã chép — [SUY-TỪ-REPO: _acceptance/ngan-goi-hoi-truoc-khi-bo/contract.md] [thước CE: ma trận đã ký của NQ-A cộng ca chép]
- Trục loại lệch kiểu: mất chữ | nút mờ | nút đầu màn | thiết lập khối (chờ công cụ chung) | cách viết ngày — [SUY-TỪ-REPO: docs/plan/lo-trinh.json] [thước CE: báo cáo soát 19/12 và phạm vi tối thiểu của hàng]

Core: AC-1 tới AC-7, AC-9, AC-10, AC-11 (thêm ngày 26/12 theo câu 2 của thẻ). Later: so thiết lập khối chung, phép canh «Màn cùng khối», giữ chữ khi hồ sơ bị dựng lại, hỏi khi rời trang, chỗ đặt nút ngoài đầu
màn. Never: ô sửa trên lưới, vì luật 03/12 cho bấm ra ngoài là lưu, Esc là bỏ.

## Đường đo

- Thước: nguyên tắc «một khối, một kiểu» nằm trong sổ thiết kế · số từ: dòng của sổ · bảo đảm bởi: AC-10
- Thước: cổng minh chứng đỏ khi thiếu «Màn cùng khối» · số từ: hàng NQ-D (Hỏi-3) · bảo đảm bởi: AC-10 (chỉ bảo đảm có hàng, chưa bảo đảm phép canh)
- Thước: so nút giữa các màn · số từ: chiều cao đo trên sáu màn · bảo đảm bởi: AC-7
- Thước: so hai chiều thiết lập khối chung · số từ: hàng NQ-D, khi design assembly có phần báo đỏ · bảo đảm bởi: AC-10 (chỉ bảo đảm có hàng, chưa bảo đảm phép canh)
- Thước: quét cả kho cho hai luật hỏi trước khi bỏ chữ và nút gửi không mờ · số từ: số tệp và số nút đã xét, bài in ra · bảo đảm bởi: AC-5, AC-6
- Thước: ngăn sửa nhanh giá thôi mất chữ · số từ: ca bấm thật · bảo đảm bởi: AC-1

## Out of scope

- Dọn các màn đang lệch kiểu (NQ-C).
- Phép canh «Màn cùng khối» ở cổng minh chứng: hàng NQ-D, chờ công cụ chung (Hỏi-3). Ô cơ hội kể phép này và phép so thiết lập khối chung là phần tối thiểu, hạn 27/12; cả hai chưa có thì theo đúng chữ, ngưỡng của ô chưa đạt.
- Hỏi khi đi sang nơi khác lúc đang gõ dở: bấm menu, một mục ở cột thứ hai, ô tìm ở thanh trên, tải lại trang, nút Lùi của trình duyệt; kể cả hai trang có ô gõ là Thuế phí và Nạp tệp.
- Giữ chữ khi hồ sơ đang mở bị dựng lại: hôm nay đổi trạng thái lọc của Bảng hàng, hay xoay ngang điện thoại, thì hồ sơ vẫn mở mà chữ đang gõ mất. Người dùng không định rời nên phải giữ chữ chứ không hỏi. Sau khi duyệt thì ghi thành hàng riêng NQ-E trong lộ trình.
- Phép canh dòng công cụ và bề rộng cột của lưới (đã có ở BH-5, BH-7).
- Chỗ đặt và chiều cao của nút ngoài đầu màn.
- Enter là «Lưu», Esc là «Thôi» ở phần Chủ nhà: lệch có từ trước hàng này, ghi vào NQ-C.
- Máy tự phán câu hỏi hiện đúng lúc hay không ở nơi mới: máy chỉ biết đã nối hay chưa, còn đúng lúc thì bài bấm thật của màn ấy giữ.
- So thiết lập của khối chung giữa các màn: chờ lát 2 của đặc tả 0038 ở design assembly, nhận về ở NQ-D. Tới lúc ấy một màn dùng khối chung theo kiểu riêng vẫn lọt. Đặc tả ấy chỉ soi khối mà trang loại màn nêu tên, hẹp hơn 19 khối hàng này từng định soi.
- Danh sách đọc lại hỏng thì hộp đang mở đóng theo, mất chữ đang gõ: có sẵn trên `main`, chuyển hàng riêng
  `doc-lai-loi-giu-dong-cu`, chủ kho định tuyến.
- Căn đang gõ dở bị đồng nghiệp gỡ khỏi kho: trang đọc lại thì hồ sơ biến mất, chữ mất, không hỏi và không có lời báo. Có sẵn
  trên `main` (theo mã), chưa thử ở Liên hệ; cùng hàng `doc-lai-loi-giu-dong-cu`, chủ kho định tuyến.
- Cú thứ hai của lần bấm đúp ở hộp xác nhận chung và ở hộp chuyển sang Đã bán, Đã cho thuê: có sẵn trên `main`, hàng riêng sau khi các hàng
  Zalo vào, chủ kho định tuyến.

## Known limits

Thêm ngày 25/12/2026, sau khi duyệt phạm vi, theo lượt soát ở máy thứ hai. Tiêu chí giữ nguyên chữ.

- AC-5, phép quét lối mở đè: máy nhận ra một địa chỉ hồ sơ khi địa chỉ viết ngay trong lời gọi hay trong đường dẫn, nằm trong một
  hằng số, hoặc do hàm của khung hồ sơ dựng. Các cách viết vòng hơn vẫn lọt, đã thử trên bản chép ngày 25/12: địa chỉ do một hàm
  riêng của màn dựng, đi qua tham số hay thuộc tính, qua biến gán lại, viết thành đối tượng `query`, hoặc gửi qua
  `location.assign`, gán vào `location.href`; lùi trang qua một tham số không tên là router.
  Màn mới viết theo các cách ấy mà quên hỏi thì bộ kiểm vẫn xanh. Hôm nay không lối mở nào được biết là viết như thế.
- Ba phép quét còn lại đọc chữ của mã, nên không giữ được «mọi nút, mọi ô, mọi ngày». Ngày 25/12 đã vá các cách viết máy thứ hai
  tìm ra, rồi thử tiếp trên bản chép: những cách dưới đây vẫn lọt, bộ kiểm vẫn xanh.
  - Nút khoá (AC-6): đặt trạng thái bận theo một điều kiện (`setSaving(!name)`); tên bận do một hàm riêng tính; khoá nằm trong
    thuộc tính nhận từ ngoài (`{...p}`); khoá giao cho khối khác dưới một tên khác (`locked`); nút tắt bằng kiểu dáng
    (`pointer-events-none`).
  - Ô gõ (AC-5): câu hỏi của hộp tắt theo điều kiện lúc chạy; câu hỏi của hồ sơ đặt ở một trang không có hồ sơ (đặt trong ngăn
    hay hộp khác thì đỏ); ô dựng bằng `createElement`; ô chọn từ danh sách, vì không phải ô gõ chữ.
  - Ngày (AC-9): hiện thẳng giá trị máy chủ (`{row.createdAt}`); ngày cắt rồi truyền qua thuộc tính, hay cắt trong tệp câu chữ;
    `replace` với một hàm; chỉ ghi ngày mà không có tháng; thư viện ngày chưa có tên trong danh sách khai.
- Một chỗ mất chữ có từ trước hàng này, tìm ra và sửa ngày 25/12 theo lời chủ kho («Sửa ở đây»): ở Liên hệ, khi số vừa gõ đã là
  của người khác, nút «Mở [người ấy]» nay hỏi trước, cả lúc thêm mới lẫn lúc sửa.
- Cũng ở nút ấy: người đang giữ số vừa được đồng nghiệp thêm sau khi trang của tôi mở. Bấm «Mở [người ấy]», chọn «Bỏ thay đổi»
  thì hồ sơ đóng lại, không hồ sơ nào mở ra và không có lời báo, vì trang chỉ mở được liên hệ đã nạp; tải lại trang thì thấy
  người ấy. Có từ trước hàng này, đọc mã mà thấy, chưa bấm thử. Khuyến nghị: ghi giới hạn, không sửa ở hàng này.
- Ngăn «Gửi cho khách»: sửa lời nhắn, trả về câu mẫu, rồi chọn thêm căn thì đóng vẫn hỏi, và ô còn ghi số căn cũ.
- Lời nhắn chỉ khác câu mẫu ở dấu cách thì đóng cũng hỏi.

Thêm ngày 26/12/2026, sau lượt chấm thứ hai. Tiêu chí giữ nguyên chữ.

- Ở 1440, hồ sơ căn đang mở che nút «Thêm căn», hồ sơ liên hệ che nút «Thêm liên hệ»; ở 1440 và 1920, ngăn gửi che «Bỏ chọn» và
  «Gửi cho khách». Đóng ngăn bằng × hoặc đi bằng bàn phím thì tới được, không mất chữ. Có từ trước hàng này; khổ khác chưa đo.
- Bấm «Ghi cuộc gọi» ở khổ hẹp khi đang ghi chủ nhà, và việc khoá ô lúc đang lưu: giữ bằng bài trên trang dựng trong máy (E2), chưa
  có bài trên trình duyệt thật.
- Ba chỗ có thể báo nhầm «người khác vừa sửa» dù chính người ấy vừa sửa. Không chỗ nào ghi đè hay làm mất dữ liệu đã lưu.
  - Sửa căn rồi ghi kết quả cuộc gọi ở màn hẹp ngay. Có từ trước hàng này, đã chạy.
  - Căn bị đứt mạng lúc lưu mà lần lưu ấy thật ra đã xong, rồi lưu lại. Đọc mã mà thấy.
  - Sửa chủ nhà, đóng hẳn hồ sơ lúc đang lưu, mở lại rồi sửa tiếp. Có từ trước hàng này, đọc mã mà thấy.
- AC-11, dòng 2: phép canh mới đọc mọi hộp dựng bằng hộp nhập dùng chung; một nơi lưu nằm ngoài hộp ấy thì chỉ các bài bấm thật giữ. Hộp «Đổi
  vai» của một thành viên vẫn đổi được lựa chọn lúc đang lưu: hàng khác đang sửa hộp ấy, ở đây chỉ có một dòng miễn trừ.
- AC-11, dòng 7: vừa tạo dự án mới bằng tên cho căn mà trang chưa đọc lại, đổi tiếp sang dự án khác thì chưa có phép so với đồng nghiệp, vì
  trang chưa biết mã của dự án vừa tạo.
- «Giữ bản của tôi» ở Liên hệ ghi trọn bản ghi như đang hiện trên màn, nên phần người kia vừa sửa mà mình không chạm cũng về giá trị trên màn.
  Đó là nghĩa của nút từ hàng 13a; hàng này không đổi.
- «Đổi giá» khi giá lệch nhiều, trên điện thoại, chưa chặn cú thứ hai của lần chạm đúp: hàng `cham-hai-lan-khong-doi-gia` sửa. Bốn hộp hỏi khác,
  hộp xoá dữ liệu cá nhân và gỡ thành viên đã chặn, xem `o-go-dang-luu.md`.
- Cú bấm nhanh ngay sau khi chọn một mục danh sách, hay sau khi gõ chữ, trong nháp căn và ô dự án: bốn bài `du-an-cho-khop`, `danh-muc-du-an-vnre`,
  `dat-va-duong-thap-tang`, `them-can-theo-vi-tri` (`tests/e2e-db/`) do CI giữ; không lệnh nào của hồ sơ này chạy chúng.
- Trình nạp tệp chưa được bảng quét của hàng này kết luận: lỗi cùng dáng ở đó thuộc một hàng khác.
- Khối Zalo của chủ nhà: đóng hồ sơ lúc đang lưu rồi mở lại thì bài chỉ đo tới chỗ khối được vẽ lại; việc khối tự hỏi máy chủ do bài của
  hàng Mời kết bạn Zalo giữ.

## Mười một dòng của câu 2

Chủ kho trả lời câu 2 của thẻ Cổng Bằng chứng ngày 26/12/2026 lúc 06:54:34: «Sửa luôn». Thẻ kê mười hai dòng; AC-11 giữ
mười một dòng dưới đây, không rộng hơn. Dòng 12 đứng riêng ở dưới bảng. Cột «Giữ bởi» là tệp bài trong `tests/mot-khoi-mot-kieu/`.

| # | Người dùng gặp gì, trước khi sửa | Ở đâu | Nay | Giữ bởi |
| --- | --- | --- | --- | --- |
| 1 | Bấm lưu rồi gõ thêm: lưu xong thì phần gõ thêm mất, không có lời báo | 15 ô: mời thành viên (2), hộp thêm và đổi tên ở Tuỳ chỉnh sàn (5), Thuế phí (2), hộp xoá thông tin liên hệ (1), hộp «Đổi trạng thái» (2), tên góc nhìn (1), nối dự án (1), gán dự án (1) | ô khoá suốt lúc đang lưu, con trỏ ở nguyên chỗ | `saving` |
| 2 | Bấm lưu rồi đổi lựa chọn: màn hiện lựa chọn mới, thứ được lưu là lựa chọn cũ | 5 nơi: người nhận bàn giao, vai khi mời thành viên, Thuế phí, Tuỳ chỉnh sàn, lý do ở hộp «Đổi trạng thái» | lựa chọn khoá suốt lúc đang lưu | `saving` |
| 3 | Bấm lưu, đóng hộp, mở lại và gõ: câu trả lời cũ về thì đóng luôn hộp đang gõ | mời thành viên, tên góc nhìn, thêm và đổi tên ở Tuỳ chỉnh sàn, «Gắn sang căn khác» | câu trả lời chỉ đóng đúng hộp đã gửi nó; hỏng thì báo một lời | `saving` |
| 4 | Mở lại hộp đổi tên khi lần lưu trước chưa xong: hộp hiện chữ cũ, bấm «Lưu» là chữ cũ đè chữ vừa lưu | tên góc nhìn; đổi tên ở Tuỳ chỉnh sàn | hộp mở ở chữ vừa gửi; lần lưu sau đi sau lần trước | `saving` |
| 5 | Lưu bị từ chối vì quyền hai lần liền: phần Chủ nhà biến mất cùng chữ đang gõ | hồ sơ căn | chữ tự gõ ở lại, chỉ đọc; tên và số của chủ nhà đọc từ máy chủ rời màn | `owner` |
| 6 | Sửa cùng một giá ở hồ sơ rồi ở ô trên Bảng hàng khi lần lưu trước chưa xong: giá cũ có thể đè giá mới | giá của căn; tên ở Liên hệ | hai nơi dùng chung một sổ thứ đã gửi, nơi mở sau bắt đầu từ giá trị gửi sau cùng | `undo`, `contacts`, `cells` |
| 7 | Căn có hai tin rao: đồng nghiệp đổi dự án qua tin kia, mình đổi sang dự án khác khi trang chưa đọc lại thì đè lên | ô Dự án của căn | trang gửi kèm dự án người sửa đã thấy; máy chủ thấy đã khác thì từ chối và báo, trang đọc lại | `page`; `tests/db/du-an-cho-khop.db.test.ts` |
| 8 | Sửa căn: lần lưu đầu hỏng, lần sau lưu được thì ô chưa được gửi mất khi phần sửa đóng | sửa căn | ô hiện gì lúc bấm «Lưu» thì được lưu; cả hai lần hỏng thì chữ còn đủ | `page` |
| 9 | Bấm «Hoàn tác» rồi bấm «Sửa» trước khi có câu trả lời: ô mở ở giá trị đang bị hoàn tác | sửa căn | mở ở giá trị đang được trả về | `undo` |
| 10 | «Hoàn tác» lùi quá một bước | nút lấy lại giá trị danh mục, bấm lúc đang lưu | về đúng giá trị ngay trước lần ấy | `undo` |
| 11 | Lần đổi thứ hai không có nút «Hoàn tác»: máy xét đường về trạng thái đầu tiên, không phải trạng thái của lần thứ nhất. Ví dụ «Chưa đủ để rao» → «Đang bán» → «Tạm ngừng» | đổi trạng thái hai lần liền trên điện thoại, lần đầu chưa lưu xong | có nút, bấm thì về trạng thái của lần thứ nhất | `undo` |

**Dòng 12, giữ theo lời chủ kho, không thuộc AC-11.** Bấm «Hoàn tác» của một lần lưu cũ khi lần sau đã lưu thì căn về giá trị trước lần
lưu cũ ấy, không có lời báo riêng; giá trị mới hiện ngay trên màn. Chủ kho trả lời ngày 26/12/2026 lúc 08:34:36: «Giữ như hiện nay».
`bang-hang-du-cot` AC-10 cũng ghi «Hoàn tác chỉ về một giá trị đã từng lưu». Ba ca có sẵn ở `page` canh cách làm này.

Nhận thêm ngoài bảng, không thuộc AC-11: câu báo lỗi trong hộp nhập dùng chung mất đi lúc bấm «Thử lại» thì hộp co lại và «Thôi»
chạy vào chỗ ngón tay. Nay hộp giữ chỗ của câu báo tới khi đóng.

Ba chỗ nữa nhận thêm sau lượt soát ngày 26/12, cùng dáng với các dòng trên, ca giữ ở `saving`, `contacts`, `undo`:

- Lựa chọn của một trường riêng: đang có câu báo «Người khác vừa sửa», bấm «Lưu» lần nữa rồi bấm «Dùng bản mới» trước khi có câu trả lời
  thì chữ cũ của mình hiện lại, và lần lưu sau xoá lựa chọn của người kia. Nay bản mới ở lại.
- Sửa liên hệ: đổi tên ở ô, sửa hồ sơ rồi bấm «Lưu», «Thôi», mở lại và gõ ngay thì chữ vừa gõ mất khi tới lượt lần lưu trước. Nay chữ ở lại.
- Bảng hàng: dán lại giá trị cũ khi giá trị mới còn đang lưu thì máy nói «không đổi» và bỏ qua. Nay khung xem trước hiện đó là một thay đổi.

Lượt soát thứ ba, chiều sâu hơn: việc khối cha làm khi hộp con báo đã xong. Lần quét trước không thấy lớp này; bảng đủ ở `o-go-dang-luu.md`.

| Trước đây | Nay | Giữ bởi |
| --- | --- | --- |
| Lưu góc nhìn mới, đóng hộp rồi mở một căn và gõ: lưu xong thì trang chuyển đi, chữ mất | trang ở lại, có lời báo đã lưu | `page` |
| Đang gõ hồ sơ căn mà lưu góc nhìn mới, hay xoá góc nhìn đang mở: trang chuyển đi, chữ mất, không được hỏi | hỏi «Bỏ thay đổi?» trước khi chuyển | `page` |
| Xoá góc nhìn đang mở: trang đọc lại xong thì câu hỏi biến mất cùng chữ, dù chưa ai bấm gì | câu hỏi và chữ ở nguyên; «Ở lại» rồi trang đọc lại vì việc khác, chữ vẫn còn | `page` |
| Góc nhìn đã xoá mà lưới còn giữ cách lọc của nó: câu báo nói «Bạn đang xem mọi căn» | câu báo chỉ nói góc nhìn không còn | `page` |
| Đang lọc Bảng hàng theo trạng thái hay dự án, mở một căn và gõ: trang đọc lại (ghi xong một cuộc gọi, thêm ảnh) thì lưới dựng lại, chữ mất, không được hỏi, danh sách về đầu. Có sẵn trên `main` | chữ, bộ lọc và chỗ đang xem ở nguyên; đi sang địa chỉ khác thì lưới vẫn mở lại như địa chỉ ấy nói | `page`; E4 trên trình duyệt |
| Hôm nay: lưu một cuộc gọi, đóng phiếu, lưu cuộc khác: căn đã gọi xong hiện lại, con trỏ nhảy chỗ | danh sách giữ đúng việc đã làm; con trỏ ở nguyên chỗ | `today` |
| Gộp liên hệ, đóng hộp rồi mở hộp gộp khác: hộp sau bị đóng; gộp hỏng thì không ai báo | hộp sau ở lại; hỏng thì báo kèm tên liên hệ | `contacts` |
| Trường riêng: đã lưu một tên, người khác đổi lại, mình gõ lại đúng tên cũ sau một lần hỏng: màn báo «đã lưu» mà không gửi | được gửi đi | `saving` |
| Gán dự án cho căn chờ: dấu tích đặt thêm lúc đang gửi mất theo | chỉ bỏ dấu của căn đã gửi | `saving` |
| «Hoàn tác bàn giao», khoá, gỡ hay đổi vai thành viên, đổi người giữ căn: rời hộp mà hỏng thì không ai báo; ba hộp sau còn đóng luôn hộp mở sau | báo kèm tên; hộp mở sau ở lại | `saving` |

## Còn mất chữ, đã có lối đi

- Tải lại trang, bấm menu sang màn khác, nút Lùi hay đóng thẻ trình duyệt lúc đang gõ thì mất chữ, không được hỏi. Ba lối đầu nằm ngoài
  phạm vi chủ kho duyệt 24/12; đóng thẻ trình duyệt thì lời duyệt không nhắc.
- Đổi bộ lọc trạng thái hay xoay ngang điện thoại khi hồ sơ đang gõ dở: hàng NQ-E.
- Đổi sàn lúc đang gõ: hàng riêng của Mac Studio, trước phát hành.

## Vai × Màn

Không đổi quyền hay đường vào của vai nào.

## Notes

- Câu trả lời Hỏi-1 khác khuyến nghị thì đổi AC-4 và dòng thứ sáu của bảng nợ, và phải mở lại NQ-A AC-3. Hỏi-4 chọn lối kia thì
  hai ca «chỉ chép một căn», «chỉ gửi một căn» của E3 chuyển sang không hỏi: 14 ô hỏi, 35 ô đi ngay.
- Lượt kiểm lại thêm năm tệp vào vùng của hàng, đều dưới `src/modules/listings/ui/`: `listing-record-edit.tsx`,
  `record-parts/call-footer.tsx`, `record-parts/draft-state.ts`, `record-parts/draft-open-unit.tsx`, `record-parts/call-mode.tsx`.
  Ngày 24/12 không PR nào đang mở chạm tệp mã nào của hàng. Ba tệp chung có PR khác đang sửa: `design/behaviors.md` (PR 427),
  `design/decisions.yaml` (PR 304), `docs/plan/lo-trinh.json` (PR 386, 408). Giám sát cần biết trước khi xếp lượt.
- Ba ca cũ gõ rồi rời phải thêm bước hỏi, không bỏ ca nào: xem mục «Bài cũ đổi theo» của `design.md`.
- Số hồ sơ phải đo lại chưa biết: lấy từ lưới trước gộp khi có lượt máy. Ước cũ trong lộ trình là khoảng 6.
- Thứ tự với hàng khác (giám sát xếp 24/12): 3i vào bản chính, rồi NQ-B dựng, rồi phần màn của ZL-4 (PR 431), vì ZL-4 cũng sửa
  `src/modules/contacts/ui/owner-part.tsx` để đặt khối Zalo và ô lời chào.
- Hai ô gõ mới sẽ vào sau: ô viết của Hộp thư (ZL-2) và ô lời chào (ZL-4). Phép quét AC-5 sẽ đỏ ở hai ô ấy cho tới khi chúng nối
  phép hỏi hay khai lý do. Hàng này không miễn trước cho chúng.
- Mọi dòng lý do và dòng miễn do máy soạn. Cổng Bằng chứng in trọn danh sách để chủ kho xem, không chỉ in số đếm.
- Tên khối, tên hàm riêng của kho nằm trong tệp dữ liệu khai, tách khỏi phần đọc mã, để sau này đưa phần đọc mã lên design assembly.
- NQ-D nêu được cả hai phép: khi công cụ có bản mới thì nâng bản, khai trang loại màn, rồi thử trên kho này.
- Đường nền đo sau khi duyệt phạm vi, trước khi viết mã.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-27:
  - Ngoài-2: ở Thuế phí và Tuỳ chỉnh sàn, một cú bấm giữ lâu ở câu hỏi «Người khác vừa sửa» có thể lọt qua khoảng chặn và bỏ mất chữ đang gõ.
  - Ngoài-3: cùng một câu báo lỗi nằm ở bốn tệp chữ; sửa một chỗ thì các màn có thể nói lệch nhau.
  - Ngoài-4: hai tệp giao diện dài quá mức quy ước, lần sửa sau khó soát hơn.
  - Ngoài-5: bấm đúp lúc hộp xoá sang người kế, bài trong kho chỉ đo ở 80 phần nghìn giây; mức 157 và 250 đo ngoài kho một lần, thêm vào kho sau 31/12.
  - Ngoài-6: một phần các phép thử phá không đòi đỏ đúng câu, nên bằng chứng ở đó yếu hơn.
  - Ngoài-7: sau này câu báo gộp hỏng gọi nhầm tên liên hệ hay nói sai lý do thì bài kiểm có thể không bắt được.
  - Ngoài-8: sau này ô tên mở ra trống hay chỉ còn một phần tên thì bài kiểm có thể không bắt được.
  - Ngoài-9: sau này nút «Thôi» ở hộp xoá dữ liệu cá nhân hay gỡ thành viên bị khoá trong chốc lát thì bài kiểm có thể không bắt được.
  - Ngoài-11: đã bỏ bản nháp căn mà lần lưu về muộn báo mục đã chọn không còn, lời báo vẫn bảo tìm lại trong bản nháp không còn nữa.
  - Ngoài-12: tài liệu hành vi còn nói quy tắc đóng ô chưa gõ chỉ có ở Bảng hàng, trong khi Liên hệ và lớp riêng của sàn cũng vậy.
  - Ngoài-13: hai tệp bài kiểm dài quá mức quy ước.
  - Ngoài-17: sau này sửa liên hệ hỏng mà ô tên bị trắng hay cụt thì bài kiểm có thể không bắt được.
  - Ngoài-18: phép giữ bài kiểm cũ chỉ đếm tổng, nên một câu kiểm cũ bị bỏ vẫn có thể được báo đạt.
  - Ngoài-19: một ô được miễn hỏi vẫn được nhận dù bài làm chứng cho lý do miễn đã bị tắt.
  - Ngoài-20: chỉ một trong bốn thư viện ngày có ca thử đỏ.
  - Ngoài-21: một ca chỉ xác nhận không hiện hộp hỏi, không xác nhận việc vừa bấm đã chạy.
- Năm phát hiện đã sửa, không phải giới hạn: Ngoài-10, 14, 15 ở `001bfa123`; Ngoài-16 ở `d468beb6d`; Ngoài-1 ở `f21d13c10`, riêng trang wiki
  còn tả cách cũ, sửa sau 31/12.
