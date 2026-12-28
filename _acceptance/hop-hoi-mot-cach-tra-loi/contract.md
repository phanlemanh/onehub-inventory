---
schema_version: 1
feature: Rời một hộp đang lưu mà lần lưu bị từ chối thì lấy lại được chữ đã gõ, và hộp xác nhận chỉ nhận câu trả lời của người đã thấy nó
slug: hop-hoi-mot-cach-tra-loi
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui]
screens: []
status: signed-off
design_doc: _acceptance/hop-hoi-mot-cach-tra-loi/design.md
approved_by: Manh Phan
approved_at: 2026-12-27
---

# Acceptance Contract: hop-hoi-mot-cach-tra-loi

## Context

Chủ kho cho mở hàng này khi ký thẻ của `don-mot-khoi-mot-kieu` ngày 27/12/2026: «mở ba hàng riêng trước khi phát hành», trong đó
có «chữ đã gõ không mất khi lần lưu bị từ chối». Phần hộp xác nhận tới từ mục 3 và sổ dòng 105 của `canh-mot-khoi-mot-kieu`: nút
không lấy lại được chờ 0,6 giây, còn hộp xác nhận chung để hàng riêng.

Mã đọc và đo trên `main` ở `7d4b0776e`. Hạng T3 vì chạm hộp ở Thành viên và Bàn giao, và hộp gộp, xoá liên hệ.

Hồ sơ này ở lại máy tới khi có bản sửa, và được đẩy cùng bản sửa.

Source input: `rhl-nhap-pham-vi.md` ở thư mục ghi chú của đợt · thẻ Cổng Bằng chứng của `don-mot-khoi-mot-kieu`, ô 1.3

## Criteria

Viết theo lời khuyên ở Hỏi-1 tới Hỏi-4. «13 hộp» kê ở mục «Hộp nào theo luật nào».

- AC-1: Given một trong 13 hộp đang lưu, When rời bằng «Thôi», Esc, × hay bấm ngoài rồi lần lưu không thành (dữ liệu bị từ chối, máy chủ
  lỗi, mất mạng), Then lời báo nêu tên thứ vừa lưu và có nút «Mở lại», đứng tới khi bấm, gạt đi hay rời màn. Bấm thì đúng hộp ấy mở ra với mọi thứ
  lúc bấm lưu, kèm câu lỗi, và lưu lần nữa gửi đúng nội dung lúc ấy, kể cả thứ không nằm trong ô nào (cách sắp lưới của góc nhìn, danh sách
  căn đã tích). Hộp mở từ hồ sơ mà hồ sơ đã đóng hay đã sang căn khác thì mở lại đúng hồ sơ ấy rồi tới hộp. Đóng hộp vừa mở lại mà chưa lưu
  thì hỏi «Bỏ thay đổi?»; riêng Gộp liên hệ vốn không hỏi thì giữ như vậy.
- AC-2: Given lần lưu bị từ chối vì thiếu quyền hay hết phiên, vì vai vừa bị người khác đổi, hoặc hộp «Xoá tên và số», When rời hộp lúc
  đang lưu, Then lời báo như hôm nay, không có «Mở lại».
- AC-3: Given rời hộp lúc đang lưu mà lần lưu thành, When mở hộp ấy lần nữa, Then là hộp mới, không còn chữ cũ, và lời báo không có «Mở lại».
  Given gán dự án cho nhiều căn mà rời khi mới gửi được một phần, Then lời báo nói đã gán mấy căn, còn mấy căn, và có «Mở lại»; lưu tiếp thì chỉ gửi
  đúng các căn còn lại của lần ấy, dù dấu tích trên lưới đã đổi.
- AC-4: Given đang gõ trong hồ sơ hay một ngăn không che trang, When bấm «Mở lại» ở lời báo góc màn, Then hỏi «Bỏ thay đổi?» trước; «Ở lại» giữ nguyên chữ
  đang gõ và lời báo vẫn còn nút. Given một hộp đang mở, Then lời báo ấy ẩn và hiện lại khi hộp đóng (AC-12). Hộp không bao giờ tự bật lại.
- AC-5: Given đổi người giữ, gắn sang căn khác, gộp liên hệ, đổi vai hay danh sách lựa chọn của Trường riêng, và bản ghi đã bị người khác sửa trong
  lúc ấy, When mở lại rồi lưu, Then hiện lời «người khác vừa sửa» sẵn có, không ghi đè; Given bản ghi không còn, ở hộp nào cũng vậy, When bấm «Mở lại»,
  Then nói rõ là không còn, không mở hộp trống.
- AC-6: Given có chữ đang giữ, When rời màn, tải lại, đăng xuất hay đổi sàn, Then chữ mất hẳn; không kho lưu nào của trình duyệt từng có chữ ấy.
- AC-7: Given một hộp xác nhận vừa hiện ra, When nút làm nhận một cú bấm trong 0,6 giây đầu (chuột, ngón tay, Enter, dấu cách, giữ phím),
  dù lệch chỗ cú trước bao nhiêu, Then việc không được làm và hộp vẫn mở. Con trỏ lúc mở vẫn ở «Thôi», nên Enter lần hai chỉ đóng hộp.
- AC-8: Given hộp ấy đã hiện đủ 0,6 giây, When bấm một lần, Then việc làm đúng một lần. «Thôi» nhận ngay từ đầu; hộp nhập thường nhận «Lưu» ngay.
- AC-9: Given một hộp mới thêm vào sản phẩm, When nó quên khai cách giữ chữ hay cách nhận câu trả lời, Then bộ kiểm đỏ và gọi tên tệp; khai miễn thì phải có lý do.
- AC-11: Given máy chạy bài chậm 6 lần, When chạy ba ca bấm hai lần ở `tests/e2e/mot-khoi-mot-kieu.spec.ts`, Then chúng xanh khi sản phẩm đúng và đỏ ở
  đủ năm bản phá; Given máy khựng tới 300 ms ngay trước hay 350 ms ngay sau lúc vẽ, When chạy `call-press.test.tsx` và bốn bài dùng chung đồng hồ bấm,
  Then xanh khi sản phẩm đúng và vẫn đỏ khi khoá 0,6 giây mất hay không mở. Không đổi 600 ms, 24 px hay điều nào các bài đang canh.
- AC-12: Given lời báo có «Mở lại» đang đứng ở khổ 360, When nhìn và chạm, Then nó nằm trọn trên thanh dưới, bốn mục của thanh đều bấm được, và có dấu × nhìn
  thấy, vùng chạm 44 × 44, bấm là gạt đi và bỏ chữ. Given có nhiều lời báo như vậy, Then xếp chồng, mỗi cái đủ chữ và nút, mới nhất ở dưới; hiện tối đa hai, cái cũ
  hơn chờ và hiện ra khi bớt một. Given một hộp mở ra, Then chúng ẩn hết, không che nút nào của hộp; lần lưu hỏng đúng lúc ấy vẫn báo ngay bằng một lời báo thường.
  Given một lời báo thường tới, Then nó ở chỗ cũ, tự tắt như cũ và không chồng lên chúng.

## Câu chờ chủ kho

- **Hỏi-1.** Đóng hộp lúc đang lưu. Khuyên: đóng ngay, bị từ chối thì lời báo có «Mở lại». Lối khác: giữ hộp mở tới khi lưu xong (mạng treo thì kẹt); hỏi
  «Bỏ thay đổi?» cả khi đang lưu (câu hỏi có thể sai vì đã lưu xong). Trả lời (chủ kho duyệt 27/12): theo khuyên.
- **Hỏi-2.** Lời báo có «Mở lại» đứng bao lâu. Khuyên: tới khi bấm, gạt hay rời màn, nằm trên thanh dưới ở điện thoại. Lối khác: tự tắt sau vài giây. Trả lời (chủ kho duyệt 27/12): theo khuyên.
- **Hỏi-3.** Hộp xác nhận nào chờ 0,6 giây. Khuyên: mọi hộp, chỉ nút làm. Lối khác: ba hộp mở từ nút trên trang. Trả lời (chủ kho duyệt 27/12): theo khuyên.
- **Hỏi-4.** Chỗ ghi ngay trong hồ sơ (sửa chi tiết căn, thêm và sửa liên hệ, chủ nhà) cũng mất chữ như vậy nhưng không dùng hộp chung. Khuyên: một hàng riêng ngay
  sau hàng này, dùng lại cách đã duyệt. Lối khác: làm cùng, hàng thành khoảng 15 tiêu chí và ra chậm hơn. Trả lời (chủ kho duyệt 27/12): theo khuyên.

## Hộp nào theo luật nào

| Hộp | Rời lúc đang lưu | Cú bấm vừa mở nó |
| --- | --- | --- |
| Mời thành viên | mở lại được | hộp nhập, nhận ngay |
| Nhãn riêng · Trường riêng · Cách viết khác · Đổi tên mẫu nhập | mở lại được | như trên |
| Nối dự án · Gán dự án cho nhiều căn | mở lại được; gán nhiều căn chỉ gửi phần còn thiếu | như trên |
| Tên góc nhìn · Gắn sang căn khác | mở lại được | như trên |
| Đổi người giữ căn · Bàn giao · Gộp liên hệ | mở lại được, người dùng tự bấm lại | như trên |
| Đổi vai | mở lại được, nút nằm ở dải đầu màn; vai vừa bị người khác đổi thì không | như trên |
| Đã bán, Đã cho thuê, Rút | hàng nối (chủ kho tách 27/12) | hàng «chạm hai lần không đổi giá» |
| Xoá liên hệ, gỡ căn, gỡ chủ nhà, xoá góc nhìn, ngừng dùng một mục, ngắt Zalo | không có ô nhập | chờ 0,6 giây |
| Khoá, Hoàn tác bàn giao, Bỏ nối dự án | không có ô nhập | chờ 0,6 giây |
| Gỡ thành viên · Xoá tên và số | miễn: luật đóng riêng đã ký | đã chờ 0,6 giây từ NQ-B |
| Ngăn «Đổi giá», ngăn ghi cuộc gọi | hàng «chạm hai lần không đổi giá» giữ hai tệp này; phần mất chữ theo Hỏi-4 | hàng ấy |
| Sửa chi tiết căn, thêm và sửa liên hệ, chủ nhà | Hỏi-4: hàng sau | không phải hộp xác nhận |
| Báo sai thông tin căn · hai hộp xem trước khi dán | miễn: không gửi máy chủ, hoặc không gõ gì | không phải hộp xác nhận |

## Đổi vai: nút «Mở lại» ở dải đầu màn sống tới lúc nào

Dải nằm trên màn, không có dấu ×, và mọi màn dùng chung một dải. Hôm nay lời của Đổi vai mất khi hộp của đúng người ấy mở ra hay khi rời màn.

| Lúc | Dải | Nút «Mở lại» và vai đã chọn |
| --- | --- | --- |
| Chưa ai bấm gì | đứng yên, không tự tắt | còn bấm được |
| Bấm «Mở lại», hoặc mở Đổi vai của đúng người ấy từ danh sách | mất | hộp hiện vai đã chọn; bỏ bằng «Bỏ thay đổi?» là bỏ hẳn |
| Hộp khác đang mở | bị nền che, bấm vào là bấm ngoài hộp ấy | không bấm được; đóng hộp ấy thì bấm được lại |
| Mở Đổi vai của người khác | đứng yên | còn |
| Một lần lưu khác trên màn xong | đứng yên; hôm nay thì bị gỡ nhầm | còn |
| Lời khác cần dải (mất mạng, việc khác chưa lưu được) | nhường dải | câu và nút xuống lời báo góc màn, đứng tới khi bấm, gạt hay rời màn |
| Lần đổi vai hỏng vì mất mạng | «Mất kết nối mạng», tự mất khi có mạng lại | nút ở lời báo góc màn ngay từ đầu, nên có mạng lại vẫn còn |
| Rời màn Thành viên, tải lại, đăng xuất, đổi sàn | mất | mất cả nút lẫn lựa chọn |

## Hành vi đã ký bị đổi

| Hồ sơ đã ký | Câu đã ký | Đổi thành | Căn cứ |
| --- | --- | --- | --- |
| `canh-mot-khoi-mot-kieu`, sổ dòng 60 và 99 | rời nơi đang lưu mà hỏng thì có lời báo | lời báo có thêm «Mở lại» | Hỏi-1 |
| `doi-vai-khong-de-len-nhau`, giới hạn đã nhận | mạng rớt ngay sau thì dải «Mất kết nối mạng» thay lời từ chối, có mạng lại lời ấy không trở về | lời và nút xuống góc màn, không mất | AC-1 |
| `doi-vai-khong-de-len-nhau` AC-2 | mất mạng thì chỉ có dải «Mất kết nối mạng» | thêm lời báo góc màn có «Mở lại» | Hỏi-1 |
| `ngan-goi-hoi-truoc-khi-bo`, ngoài phạm vi | lưu hỏng sau khi tự đóng ngăn: «như mọi hộp nhập khác» | hộp nhập khác có «Mở lại», ngăn gọi thì chưa | Hỏi-4 |
| `canh-mot-khoi-mot-kieu`, sổ dòng 105 và mục ngoài phạm vi | hộp xác nhận chung để hàng riêng | chờ 0,6 giây như nút không lấy lại được | Hỏi-3 |

Giữ nguyên: rời lúc đang lưu thì đóng ngay, không hỏi; câu trả lời muộn chỉ chạm đúng lần mở đã gửi nó; đóng hộp có chữ chưa lưu thì
hỏi; thiếu quyền thì đóng ngay; lời báo của Đổi vai ở dải đầu màn khi máy chủ từ chối.

## Màn cùng khối

| Khối | Nơi dùng | Đổi theo? |
| --- | --- | --- |
| Hộp nhập chung (`FormDialog`, `LayerForm`) | 16 nơi dùng thẳng, 7 nơi qua `LayerForm`, một bản mẫu | mọi nơi có dòng ở bảng trên |
| Hộp xác nhận chung (`useChange`) | ba nơi gọi thẳng, và mọi việc gỡ truyền vào | đổi ở một chỗ, mọi nơi theo |
| Lời báo kết quả | mọi màn | giữ; chỉ lời báo có «Mở lại» đứng lâu |
| Lời báo góc màn | mọi màn | thêm loại đứng lâu, có chỗ riêng; lời báo thường không đổi chỗ, không đổi giờ tắt |
| Dải báo đầu màn | mọi màn | thêm chỗ cho một nút; dải không có nút ấy không đổi |

## Coverage

- Trục hộp: 13 hộp trả lại chữ | hộp Đã bán | hộp miễn | hộp xác nhận [SUY-TỪ-REPO: src/components/candidate/form-dialog.tsx] [thước CE: lệnh quét ở design.md, chạy lại 27/12 trên main mới; mỗi kết quả có một dòng ở bảng trên]
- Trục cách rời: «Thôi» | Esc | × | bấm ngoài [SUY-TỪ-REPO: src/components/candidate/form-dialog.tsx] [thước CE: mọi lối đóng đi qua một hàm]
- Trục kết cục: thành | dữ liệu bị từ chối | máy chủ lỗi | mất mạng | thiếu quyền | hết phiên | người khác vừa sửa | bản ghi không còn [SUY-TỪ-REPO: src/lib/write-failure.ts] [thước CE: đủ mọi kết cục của một lần ghi]
- Trục cú bấm lần hai: nơi mở (menu, nút) × nhịp × khoảng lệch × chuột, ngón tay, phím [SUY-TỪ-REPO: src/components/candidate/second-press.ts] [thước CE: hai ngưỡng 0,6 giây và 24 px của luật đang chạy, đo ở hai phía]

Core: AC-1 tới AC-9, AC-11 và AC-12; số AC-10 bỏ trống vì đã tách. Later và Never: mục «Out of scope».

## Out of scope

- Hộp Đã bán, Đã cho thuê, Rút (AC-10 cũ): hàng nối, làm khi hàng «chạm hai lần không đổi giá» vào nhánh chính. Chủ kho chọn tách 27/12, sau khi đã duyệt phạm vi.
- Nút quay lại của trình duyệt, tải lại trang, sang màn khác bằng menu lúc đang gõ: NQ-B đã tuyên ngoài phạm vi (sổ dòng 13).
- Bấm lưu lại sau khi mất mạng mà lần đầu thật ra đã vào thì có thể thành hai dòng, giống hộp đang mở hôm nay: hàng «một lần lưu không thành hai dòng».
- Chỗ ghi ngay trong hồ sơ, không qua hộp chung: Hỏi-4.
- Nhãn riêng, Cách viết khác, tên mẫu nhập, tên trường: hai người cùng sửa thì người lưu sau thắng, như hộp đang mở hôm nay; muốn so phải đổi cửa API.
- Bấm đúp ở hộp Đã bán, đổi giá, kết quả cuộc gọi, sửa ô trên lưới: hàng «chạm hai lần không đổi giá».
- Danh sách đọc lại hỏng làm hộp đang mở biến mất: hàng `doc-lai-loi-giu-dong-cu`.
- Giữ chữ qua lần mở trình duyệt sau: không, chữ có thể là dữ liệu cá nhân (AC-6).
- Đổi quyền, dữ liệu lưu hay cửa API: không có.

## Vai × Màn

Không đổi quyền hay đường vào của vai nào.

## Notes

- Hỏi-1 trả lời khác thì AC-1 tới AC-6 và AC-10 viết lại; Hỏi-2 khác thì câu cuối của AC-1 đổi và bỏ AC-12; Hỏi-3 khác thì AC-7 và AC-8 thu về ba hộp; Hỏi-4 khác thì thêm khoảng bốn tiêu chí và cần một dòng giữ cỡ.
- AC-10 và phép đo E11 đã ra khỏi hồ sơ này: hàng kia chưa vào nhánh chính, chủ kho trả lời «Tách ra» ngày 27/12. Các tiêu chí khác giữ nguyên chữ đã duyệt.
- Bốn ca bấm thật trước cổng: xem mục «Đã đo» của design.md.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-28:
  - Ngoài-1: Một phép kiểm đã ký của hàng «chạm hai lần không đổi giá» báo đỏ nếu chạy lại, vì còn đòi hai bài cũ không đổi; lưới trước khi gộp không đòi chạy lại nó.
  - Ngoài-2: Cùng chuyện với Ngoài-1.
  - Ngoài-3: Ba ca kiểm việc che số máy gõ lẫn chữ chưa chứng minh được là chúng thấy số lọt; hôm nay số vẫn được che đúng.
  - Ngoài-4: Ca «căn không còn ai giữ» dùng câu trả lời gõ tay, không lấy từ máy chủ.
  - Ngoài-6: Danh sách tệp canh thiếu hai tệp giữ luật «không ghi đè người khác» của hộp Gắn sang căn khác.
  - Ngoài-7: Ca kiểm việc dọn dải báo của Đổi vai khi đổi phiên chưa chứng minh được là nó đỏ được.
  - Ngoài-8: Phép dò «không địa chỉ nào có chữ đã gõ» chỉ có đối chứng ở một nơi.
  - Ngoài-9: Bài canh nhịp bấm hai lần chưa xét cách bấm đúp dựng sẵn và các thư mục con.
  - Ngoài-10: Cách xếp chồng lời báo mới đo trên khung dựng tay, chưa đo trên thư viện thật.
  - Ngoài-11: Hai ca «bản ghi không còn» dùng mã trả lời khác mã máy chủ thật gửi.
