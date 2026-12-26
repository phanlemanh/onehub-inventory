---
schema_version: 1
feature: "Nạp tệp giữ kín cột chủ nhà: tiêu đề viết dính hay lẫn ký tự vô hình cũng được nhận ra và bỏ, không thành trường riêng của sàn"
slug: nap-tep-giu-kin-chu-nha
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-24
design_doc: _acceptance/nap-tep-giu-kin-chu-nha/design.md
---

# Acceptance Contract: nap-tep-giu-kin-chu-nha

## Context

Khi nạp tệp, cột tên hay số điện thoại chủ nhà phải tự bị bỏ (AC-7 của `nap-tep-ghep-cot-theo-chuan`, đã ký). Máy nhận cột ấy bằng cách so
từng chữ trong tiêu đề, nên tiêu đề viết dính («Tên chủnhà», «SĐTchủnhà») hay lẫn một ký tự không nhìn thấy («Tên ch·ủ nhà») lọt qua. Cột lọt
qua thành trường riêng, và mọi người trong sàn đọc được tên cùng số điện thoại chủ nhà trên từng tin. Lệnh xoá dữ liệu cá nhân không tới được
chỗ này. Chưa thấy đường nào ra trang khách.

Hàng này siết phép nhận tiêu đề và giữ cho việc dán cả dòng vào bảng vẫn chạy. Nó không đổi chữ hay nút nào trên màn, không đổi cơ sở dữ liệu,
và không nới thứ gì đang bị giữ.

Source input: lời chủ kho «Mở ngay», 24/12/2026. Lỗi do phiên soát tìm và dựng lại trên main; số đo ở `design.md`.

Chữ dùng ở dưới: **phép cũ** là phép so tiêu đề đang ở main; **phép mới** là phép của hàng này; **bỏ** là cột không nhập, nằm ở dòng gập «cột
hồ sơ chủ nhà», không thành câu hỏi và không chặn Áp.

## Acceptance Criteria

- **AC-1** — Given một tiêu đề chỉ chủ nhà hay số liên hệ mà phép cũ giữ khi viết đúng, When bỏ bất kỳ khoảng trắng nào của nó, một hay nhiều chỗ,
  Then cột vẫn bị bỏ, dù ô là tên hay là số. Phép đo thử mọi cách bỏ khoảng trắng của 54 tiêu đề, cộng 19 cách phiên soát tìm ra và 12 cách viết
  lạ khác («S.Đ.T», «SĐT1», «Ðiện thoại» với chữ Đ của bảng mã khác…). Ngoại lệ duy nhất, nêu đích danh: nhóm tên cột viết
  không dấu trùng từng chữ với tên một chủ nhà viết dính («Ten chuong trinh», «So chua co», «Ghi chu nhap lieu», «DT chua VAT»…), liệt kê đủ ở bảng
  «Tên trùng chữ» ngay dưới các tiêu chí, vẫn vào sàn như cột thường. Tên cột thường của AC-4 thì theo AC-4. «Viết đúng» là đúng dấu và đủ khoảng
  trắng: tên gõ sai dấu mà lại dính chữ thì theo dòng «Gõ sai dấu» của `gioi-han.md`.
  Dưới một ô gộp, cột mang một trong 52 tên cột thường viết đúng dấu (giá, mã căn, diện tích, tầng, hướng…), có hay không kèm một đơn vị đo trong danh sách đóng của hàng, chỉ xét
  bằng phép cũ, dù ô gộp viết thế nào; câu này thắng các lời hứa khác. Tên từ hai chữ trở lên viết hoàn toàn không dấu cũng được tính, trừ
  «Hien trang», «Tinh trang», «Trang thai». Cột «DT», «ĐT», «TT» đứng trơn vẫn xét như trước.
- **AC-2** — Given một cụm chỉ chủ nhà viết đúng, When chèn một ký tự không nhìn thấy vào bất kỳ chỗ nào của nó, Then cột vẫn bị bỏ. Phép đo
  thử mọi vị trí của 14 cụm với 17 ký tự như vậy, và chữ toàn khổ, ký tự Excel ghi thành mã như `_x000D_`, `_x200B_`.
- **AC-3** — Given mọi tiêu đề mà phép cũ đang giữ, When dùng phép mới, Then vẫn giữ, không sót cái nào, kể cả cột giá có chữ «chủ nhà».
- **AC-4** — Given 1.317 tiêu đề của bộ soát, 84 tên cột thường có toà, lô hay số («S1 · DT», «Lô số 1 · DT»…) và 151 tên cột thường khác («Chủ
  nhận», «Ghi chú», «Số chức năng», «Liền hẻm», «Chủ đầu tư»…), viết đúng và viết dính, When dùng phép mới, Then không tên nào trong 84 bị bỏ, trừ «S DT» viết
  dính thành «SDT» ở bốn tên «Dãy S DT…», và ở phần còn lại chỉ bị giữ thêm «ContactPhones», «SDT», «SDT sàn», «Automobile», «Tên 1», «Tên 2»; các tệp thử có đáp án của bước Ghép cột cho đúng
  kết quả như trước. Tiêu đề dính liền dài 200 ký tự được xét xong dưới 100 ms, và 500 cột như vậy dưới 2 giây.
- **AC-5** — Given tiêu đề hai tầng mà tầng trên đúng là «Chủ», «Chủ hộ» hay «Thông tin chủ», viết đúng hay viết dính, When máy ghép cột «Tên», «Họ»,
  «Họ tên», «Số», «ĐT», «Di động» hay «Số máy» ở dưới, Then cột bị bỏ; 16 tầng trên khác có chữ «chủ», «chú», «chu» («Ghi chú», «Chủ quyền», «Chủ
  đầu tư», «Chu kỳ»…) thì vẫn như hôm nay.
- **AC-6** — Given tệp có «Tên chủnhà», «Sốđiện thoại» và một dòng không nhập được, When người Áp qua cửa thật trên Postgres, Then không tên hay số
  nào của hai cột ấy nằm trong bất kỳ bảng nào của sàn, và sàn không có thêm trường riêng nào tên như vậy; lời gửi ép cột ấy vào một trường bị
  máy chủ từ chối ở cả lúc mở lẫn lúc ghi từng đợt. (cross-layer)
- **AC-7** — Given sàn đã nạp tệp như vậy trước bản sửa, nên mẫu nhập còn nhớ cột ấy là trường riêng và bảng có cột ấy, When nạp lại cùng dạng tệp,
  Then cột hiện một dòng chờ người với đúng một câu trả lời là bỏ cột, trả lời rồi thì nạp xong; When dán một khối vào dòng thêm mới, Then các
  dòng vẫn thêm được, mọi ô khác của dòng được ghi đủ, và hộp dán nêu tên cột bị bỏ như mọi cột bị bỏ khác. Cả hai lối, không giá trị nào của cột vào sàn. (cross-layer)
- **AC-8** — Given cột nói về người mà tên viết dính hay lẫn ký tự vô hình, When máy hỏi Claude nghĩa của cột, Then cột chủ nhà không được hỏi,
  còn cột người khác («Tênkhách», «Sốtàikhoản», «Emailkhách») chỉ gửi tên cột, không gửi giá trị nào. Mọi cột hôm nay không gửi giá trị thì vẫn
  không gửi.

### Tên trùng chữ (ngoại lệ của AC-1)

| Tên cột viết không dấu, đủ khoảng trắng, vẫn vào sàn | Tiêu đề chủ nhà viết dính ra đúng chữ ấy |
|---|---|
| «chuong» rồi: trinh, trai, nuoi, cua, muc, heo, lon, ga, vit, bo, trau, de, chim | «Ten», «So», «DT» đứng trước; tên chủ có xưng hô, viết không dấu và dính, tên đúng bằng chữ sau (chủ ông, chủ a, chủ Yến, chủ c) |
| «chua» rồi: ban, coc, co, vat, gom, lay, goi, xem, kiem, thue, bao gom, tinh thue, thanh toan, thanh ly, xac nhan, xac minh, nhan nha, nhan coc, nhan tien, giao dich, cho thue, hoan thien, dat coc, cap nhat, tra tien | «Ten», «So», «DT» đứng trước; tên chủ có xưng hô, viết không dấu và dính, tên đúng bằng chữ sau (chủ ông, chủ a, chủ Yến, chủ c) |
| «chuyen» rồi: nhuong, khoan, doi, giao, den, vien, muc, tien | «Ten», «So», «DT» đứng trước; tên chủ có xưng hô, viết không dấu và dính, tên đúng bằng chữ sau (chủ ông, chủ a, chủ Yến, chủ c) |
| «chuc» rồi: nang, vu, danh, nghiep | «Ten», «So», «DT» đứng trước; tên chủ có xưng hô, viết không dấu và dính, tên đúng bằng chữ sau (chủ ông, chủ a, chủ Yến, chủ c) |
| «chu nhap» rồi: lieu, hang, kho, tay, them, boi | «chủ nhà», một chữ cái, rồi tên đúng bằng phần còn lại, viết không dấu và dính: chủ nhà c Lài thành «Chu nhac Lai» |
| «chu nhan» rồi: ve, xet, biet, dang, coc, tien, ban | «chủ nhà», một chữ cái, rồi tên đúng bằng phần còn lại, viết không dấu và dính: chủ nhà c Lài thành «Chu nhac Lai» |
| «chu nhac» rồi: hen, no, nho, viec, lai | «chủ nhà», một chữ cái, rồi tên đúng bằng phần còn lại, viết không dấu và dính: chủ nhà c Lài thành «Chu nhac Lai» |

Không phải ngoại lệ, ghi để người đọc biết: các tên dưới đây cũng vào sàn. Chúng là từ thường, chỉ trùng chữ khi ghép với phần không chỉ chủ nhà nào.

- Tên cột thường của AC-4 («HSĐT», «TSĐT», «CSĐT», «CĐT», «KĐT», «SDTXD», «Hotel», «Telegram»), và ba tên đầu khi đứng trước «chủ đầu tư», «chủ trì»,
  «chủ trương», «chủ quyền», «chủ động».
- Từ thường có chữ «tel» bên trong, danh sách đóng, chỉ khi là trọn một từ:
  hotel, hotels, hôtel, hotelier, hoteliers, hotelroom, hotelrooms, motel, motels, hostel, hostels, condotel, condotels, officetel,
  officetels, aparthotel, aparthotels, apartotel, apartotels, apartel, apartels, floatel, floatels, resortel, resortels, residentel,
  residentels, dormitel, dormitels, minihotel, minihotels, swissotel, swissôtel, eurotel, vinhotel, skyhotel, ecohotel, beachhotel,
  boutiquehotel, seahotel, cityhotel, grandhotel, parkhotel, novotel, sofitel, stella, stellas, stellar, interstellar, estella, castella,
  castellana, castellar, castell, castello, castellated, castel, castels, intela, artelia, costello, martell, martel, martello, pastello,
  vitello, kartell, kartel, cartella, nutella, patella, tarantella, tagliatelle, bagatelle, immortelle, constellation, constellations,
  satellite, satellites, satelite, atelier, ateliers, chatelet, chatelaine, clientele, intel, mattel, mantel, mantels, mantelpiece,
  mantelpieces, cartel, cartels, pastel, pastels, antelope, antelopes, telling, teller, tellers, foretell, retell, storyteller,
  storytellers, storytelling, fortuneteller, intelligent, intelligently, intelligence, intelligible, unintelligible, intellect,
  intellectual, intellectually, intellectuals, telescope, telescopes, telescopic, telemetry, telepathy, telepathic, teleconference,
  telethon, telephoto, telegraph, telugu, platelet, platelets, philatelist, philately, tutelage, whitelist, whitelists, whitelisted,
  whitelisting, wasteland, wastelands, dateline, stateless, statelessness, tasteless, dateless, absolutely, accurately, acutely, adequately,
  affectionately, alternately, appropriately, approximately, astutely, collegiately, completely, concretely, considerately, cutely,
  definitely, deliberately, delicately, desperately, discretely, disproportionately, elaborately, exquisitely, finitely, fortunately,
  illegitimately, immaculately, immediately, impolitely, inaccurately, inadequately, inappropriately, indefinitely, infinitely, innately,
  intimately, intricately, irately, lately, legitimately, minutely, moderately, ornately, passionately, politely, privately,
  proportionately, remotely, resolutely, sedately, separately, stately, ultimately, unfortunately.
- «Hometel», «Shoptel», «Villatel», «Studiotel», «Boatel» và số nhiều của chúng, chỉ khi viết đúng hoa thường như vậy. «HOMETEL», «hometel» đọc được
  là «home tel» nên vẫn bị bỏ; bốn tên kia cũng thế.
- Từ thường có chữ «phone» bên trong, danh sách đóng, chỉ khi là trọn một từ:
  interphone, interphones, videophone, videophones, microphone, microphones, headphone, headphones, earphone, earphones, megaphone,
  megaphones, saxophone, saxophones, gramophone, gramophones, xylophone, xylophones, vibraphone, vibraphones, dictaphone, dictaphones,
  francophone, francophones, homophone, homophones, phonetic, phonetics, persephone.
- «USDT» (một loại tiền) đứng trọn từ, đúng dấu; «USĐT», «ĐSĐT», «DSĐT», «DSDT» thì bị bỏ.
- Mọi từ ở bốn nhóm ngay trên đây (từ thường có chữ «tel», năm tên kiểu «Hometel», từ thường có chữ «phone», «USDT») bị bỏ khi tên cột có chữ chỉ chủ (chủ, owner, landlord, lessor, seller, vendor) ở bất cứ đâu: «Hotel chính chủ», «Chủ mới
  Stella», «Estella Heights · Chủ»; hoặc khi đứng sát một chữ chỉ người khác: khách, khách hàng, khách mua, khách thuê, khách cọc, buyer, client,
  customer, guest, tenant, contact, LH, Mr, Mrs, Ms, anh, chị, ông, bà, vợ, đại diện, «người» hay «bên» kèm bán, mua, nhà, thuê, cho thuê, sở hữu, đại
  diện, đứng tên, và «bên A», «bên B». Không tính là người, và chỉ khi trọn từ: «chủ đầu tư», «chủ quyền», «chủ trì», «chủ trương», «chủ động», «chủ đề», «chủ yếu», «chủ thể»,
  «chu kỳ», «chu vi», «chu trình», «khách sạn», «phòng khách», «nhà khách», «ghi chú», và địa danh Chu Lai, Chu Văn An, Chu Mạnh Trinh, Chu Huy Mân, Bà Nà, Bà Rịa, Bà Triệu, Bà
  Huyện, Bà Điểm, Bà Chiểu, Ông Ích, Ông Đốc, Ông Lãnh. «chủ Triều», «chủ Trung», «khách Sanh» là tên người nên bị bỏ.
  Chữ chỉ người viết dính vào chữ khác cũng bị bỏ như khi viết rời. Lời hứa này và lời hứa AC-1 (bỏ khoảng trắng nào cũng vẫn chặn) trừ các cách viết kê trong danh sách giới hạn.
  Danh sách giới hạn là `gioi-han.md`, khoá từ lúc chủ kho chọn vòng 4, sha256 `890f3e6745aa39bc1c2e1bae53ccf67b9de13a8a236d563500b3758d1fc09d56`; thêm hay sửa một dòng thì hỏi lại chủ kho. Đây là ngoại lệ thứ hai của AC-1, bên cạnh bảng «Tên trùng chữ». Sau vòng 4 chủ kho thêm năm dòng vào danh sách; khi chọn vòng 5 chủ kho sửa dòng về tên riêng có «tel».
  Lời hứa bỏ cột khi từ thường đi cùng chữ chỉ người, và lời hứa AC-2 về ký tự không nhìn thấy, cũng trừ các cách viết kê trong danh sách giới hạn.
  Lời hứa AC-8 cũng trừ các cách viết ấy («chủteLan», «sốteLan», «bênaở», «choanh», «chịuỷ quyền», «S ĐT», «c hủ nhà», «Z alo»…): máy không nhận ra cột là của chủ nhà nên khi hỏi Claude thì gửi kèm vài ô mẫu,
  đi qua phép che của hàng `nap-tep-ai-de-xuat` (AC-2) như mọi cột khác. Phép che ấy che tên người, chữ, số di động, e-mail và dãy từ 9 chữ số. **Nó CHƯA che con số từ 8 chữ số trở xuống**: số điện thoại cố định
  không kèm mã vùng và số tài khoản 8 chữ số rời máy nguyên vẹn. Lỗ này có ở mọi cột từ trước hàng này; sửa ở một hàng riêng, và AI chưa bật cho tới khi hàng ấy xong.
- Khi hai lời hứa của hợp đồng trái nhau về một tên cột thì bỏ cột ấy, trừ các cách viết kê trong danh sách giới hạn.
- Tên dự án ở ô gộp không làm đổi kết quả của cột về khách: «Stella · Khách» đi đúng như «Khách» đứng một mình. Cột có chữ chỉ chủ
  («Stella · Chủ») thì vẫn bị bỏ, và cột nào đứng một mình bị bỏ thì ở dưới tên dự án cũng bị bỏ.
- Từ bắt đầu bằng «Telegram», «Telesale», «Televis», «Telecom», «Telemark», «Teleport», «Telework».
- «chủng» sau «Tên», «Số», «ĐT»; «chung» sau «Ten», «So», «DT»; «DT CNQSD», «DT CNQSDĐ».

### 52 tên cột thường (câu cuối của AC-1)

Danh sách đóng, viết đủ dấu, không phân biệt hoa thường; bài E4 so từng tên với danh sách trong mã.

  mã, mã căn, mã căn hộ, căn, căn số, block, toà, tòa, toà nhà, tòa nhà, tầng, hướng, phân khu, loại căn, loại hình, pn, số pn, phòng ngủ,
  số phòng ngủ, diện tích, diện tích đất, diện tích tim tường, dt tim tường, diện tích thông thuỷ, diện tích thông thủy, dt thông thuỷ, dt
  thông thủy, giá, giá bán, giá chào, giá chốt, giá thuê, tổng giá, đơn giá, giá/m2, giá kbp, giá bp, phí, điều kiện phí, tình trạng,
  trạng thái, hiện trạng, nội thất, pháp lý, tài chính, lý do ngừng, ngày bán, ngày check, cập nhật, ngày cập nhật, ngày xác nhận, xác
  nhận lúc.

Đơn vị đo, danh sách đóng: tỷ (viết cả «tỉ»), triệu, trđ, tr.đ, tr, nghìn, ngàn, đồng, đô, đ, VNĐ, VND, USD, USDT, %, m2; đứng sau có thể có đồng, đ, VNĐ, VND
(«tỷ đ», «ngàn đồng»); chia theo m2, căn, tháng, năm. Nhiều nhất hai đơn vị; tên riêng dài quá 80 ký tự thì không tính. Trong ngoặc thì đọc sau mọi tên ở trên, nhận thêm «ty», «trieu», «dong» không dấu, và «ĐVT:» hay «Đơn vị:» đứng trước; không có ngoặc
(«Giá bán/m2», «Giá bán: tỷ») thì chỉ đọc sau giá, phí, diện tích và phải đúng dấu. «DT (m2)», «DT m2», «DT/m2» là diện tích.

## Coverage

Không quét bằng skill (sổ: «bỏ coverage-scan»); không gian kê thẳng, bốn trục:

| Trục | Giá trị | AC |
|---|---|---|
| Kiểu viết làm phép cũ sót | thiếu một hay nhiều khoảng trắng · dính số · chữ rời có chấm · chữ Đ khác mã, toàn khổ, `_x000D_` · ký tự vô hình · hai tầng | AC-1 · AC-1 · AC-1 · AC-1, AC-2 · AC-2 · AC-5 |
| Cột phải còn nguyên | đang bị giữ · đang được nhập, viết đúng hay viết dính | AC-3 · AC-4 |
| Đường vào sàn | máy tự ghép · lời gửi ép · dòng không nhập được · mẫu nhập cũ còn nhớ · dán cả dòng vào bảng | AC-1, AC-6 · AC-6 · AC-6 · AC-7 · AC-7 |
| Đường ra khỏi máy | hỏi Claude | AC-8 |

## Out of scope

- OOS-1: tiêu đề viết đúng nhưng không nêu chủ nhà («Chủ», «Người bán», «Hotline», «Di động», «Email», «CCCD»), hay tầng trên ghi «Bên bán»,
  «Người bán»: vẫn thành trường riêng như hôm nay (Hỏi-1).
- OOS-2: nhận cột bằng giá trị trong ô (Hỏi-1). Vì vậy ba đường sau chưa được che: cột không có tên hay tên chỉ là số, thường gặp khi «Chủ nhà»
  viết trên hai cột mà không gộp ô; khối dán vào một cột khác của bảng; tên hay số nằm trong cột khác như «Ghi chú».
- OOS-3: cho nạp cột giá có chữ «chủ nhà» (Hỏi-2), hay cột thường mà phép cũ đã bỏ oan («Ghi chú nhà», «Số chủ quyền»…).
- OOS-4: dọn tên và số đã lỡ vào trường riêng từ trước. Giám sát đếm trên bản thử trong việc riêng.
- OOS-5: kiểm tên trường riêng do người đặt, ở Cài đặt hay ngay lúc nạp, và tên do Claude gợi ý.
- OOS-6: lần nhập đã mở trước lúc đưa bản sửa lên thì các đợt còn lại ghi theo cột đã ghim. Khoảng ấy ngắn, và chưa sàn nào nạp tệp thật.

## Notes

- Giới hạn đã biết, chủ kho đọc trên thẻ:
  - «S ĐT» (có khoảng trắng) vẫn lọt, vì viết không dấu nó trùng với «S DT», cách ghi diện tích. Ngược lại, «S DT» viết dính thành «SDT» thì trùng chữ
    với «SĐT» không dấu nên bị bỏ, kể cả trong tên cột có toà («Dãy SDT»); 84 tên cột ấy viết dính mọi cách chỉ mất đúng kiểu này.
  - Cột chỉ ghi «ĐT» bị đọc thành Diện tích. Ô viết liền «0900000011» thành một diện tích, và số ấy vẫn nằm trong bản ghi lần nạp tệp. Hôm nay đã vậy.
  - Tên trường mới đặt ngay lúc nạp, do người gõ hay do Claude gợi ý, chưa ai kiểm: cột không tên chứa số điện thoại vẫn thành trường «Số điện
    thoại chủ nhà» được.
  - Ô gộp phía trên có thêm chữ ngoài tên chủ, như «Chủ đất (cũ)»: cột «Tên», «ĐT» ở dưới vẫn thành trường riêng. Cột «SĐT» ở dưới thì được giữ.
  - Ô gộp «Chính chủ», «Của chủ», «Bên chủ»: cột «Tên», «ĐT» ở dưới vẫn thành trường riêng. «Chính chủ» thường là loại nguồn hàng, dưới nó hay có «DT».
  - «Thông tin chủ» trên «Email», «CCCD», «Địa chỉ»: các cột ấy vẫn thành trường riêng.
  - Chữ tắt và lỗi gõ («TênCN», «Đthoại», «SĐTNR», «S0ĐT»), chữ cái của bảng chữ khác trông giống chữ Việt.
- Cột giá có chữ «chủ nhà» viết dính («Giáchủnhà») hôm nay vào sàn thành trường riêng; sau hàng này nó bị bỏ như «Giá chủ nhà» viết đúng (Hỏi-2).
- Phép cũ đã bỏ oan vài cột thường và hàng này giữ nguyên: «Ghi chú nhà», «Ghi chú căn», «Hồ sơ ĐT», «Số chủ quyền», «DT CN», «Tên chủ đầu tư». Người dùng không chọn
  lại được trên màn, cùng loại với Hỏi-2. Phép mới giữ thêm ba tên: «Tên 1», «Tên 2» vì là tên người, và «Automobile».
- Dữ liệu đã lọt thành trường riêng thì lệnh xoá dữ liệu cá nhân không tới được. Đó là lý do chặn ở cửa vào.
- Tập 1.317 tiêu đề gồm nhãn của kho và tên cột phiên soát viết để thử. Không phải tệp thật của sàn nào.
- T3, nên có thêm Cổng Kế hoạch. Không đường dẫn nào của hàng khớp nguyên chữ `risk_tiers.t3_paths`, nhưng dòng `src/modules/imports/ai/**` ở đó
  có lý do «che số chủ nhà trước khi gửi mô hình», thư mục ấy không tồn tại, và `redact.ts` là tệp làm đúng việc đó.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-26:
  - Ngoài-1: Tài liệu luật nói cột như «HSĐT của chủ» bị bỏ, nhưng cột ấy vẫn vào sàn và người trong sàn đọc được. Hàng cột lạ sẽ chữa.
  - Ngoài-2: Tài liệu luật chưa kể rằng tên cột thường viết không dấu dưới ô gộp cũng được vào.
  - Ngoài-3: Bài kiểm chỉ đo 10 trên 35 tên cột thường viết không dấu; hôm nay cả 35 đều vào đúng.
  - Ngoài-4: Bài kiểm không báo khi có người thêm đơn vị lạ vào danh sách đơn vị đo; hôm nay danh sách đúng như hợp đồng.
  - Ngoài-6: Lượt quét chữ chỉ người viết không dấu lấy chính luật làm đáp án, nên không báo khi luật thôi nhận một chữ.
  - Ngoài-7: Bài kiểm không so nhóm thứ ba của các tên đuôi «tel» được cho qua, nên không báo khi có người thêm tên.
  - Ngoài-9: Một ca kiểm không nhận ra cách viết không dấu của cột số điện thoại; hôm nay các cột ấy vẫn bị bỏ đúng.
