---
schema_version: 1
feature: Số điện thoại cố định và số tài khoản ngắn trong tệp nạp không rời máy khi hỏi Claude cột này là gì
slug: nap-tep-che-so-ngan
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [backend, ontology]
screens: []
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-26
---

# Acceptance Contract: nap-tep-che-so-ngan

## Context

Khi nạp tệp, cột mà máy chưa hiểu được hỏi Claude kèm vài ô mẫu. Luật che hiện coi con số tới 8 chữ số là số thường và gửi nguyên. Số cố định không mã vùng dài
7 đến 8 chữ số, nhiều số tài khoản và số hộ chiếu cũng vậy. Đo 2026-12-26 trên mã của `9796466ff`, số dựng:

| Ô hay tên cột | Rời máy hôm nay |
| --- | --- |
| «38250012», «3825 0012», «19001234» | nguyên |
| «38.25.0012», «3825-00-12», «28.12.3825» | nguyên, vì luật tưởng là ngày |
| «DT 38250012», «Tầng 38250012» | nguyên, vì luật tưởng là diện tích hay tầng |
| «B1234567» (dạng số hộ chiếu), «O243825OO12», «O9I2345678» (chữ O, I thay số 0, 1) | nguyên, vì luật tưởng là mã |
| tên cột «Sđt 38250012», «LH 3825 0012» | nguyên |
| di động, cố định có mã vùng, tài khoản từ 9 chữ số | đã che |

Chưa sàn nào bị lộ qua đường này theo những gì đội biết: tính năng cần khoá AI ở bản chính thức, và khoá ấy chưa được đưa lên cho tới khi hàng này phát hành.
Giám sát xem ngày 2026-12-26: khoá không có trong khoá GitHub của cả hai môi trường. Biến đặt thẳng trên Vercel chưa xem được, nên phải kiểm lại trên bản đang chạy ngay trước khi phát hành.

**Hàng này đổi hai điều đã ký, duyệt thẻ này là duyệt cả hai:** (1) `nap-tep-ai-de-xuat` AC-2, «ô là số có hay không có đơn vị … gửi nguyên chữ»: ô có từ 7 chữ số từ nay chỉ đi khi thuộc
một dạng kê ở «Dạng được đi». (2) Bài `tests/nap-tep-ai-cho-qua.test.ts` (b3) đang dùng «12345678» làm ví dụ của ô phải đi nguyên; đúng giá trị ấy chuyển sang vế phải bị che, hai ví dụ còn lại giữ.

**Điểm khó.** «22000000» là tiền thuê, «38250012» là số máy: cùng độ dài, cùng dấu ngăn. Cách phân biệt nằm ở AC-4 và là câu hỏi cho chủ kho.

Luật chạm: không luật nào đổi. SP-1 và SP-3 giữ nguyên.

## Dạng được đi

Đếm chữ số của cả ô, coi mỗi chuỗi liền gồm chữ số và chữ O, I, hoa hay thường, cùng chữ l thường, là số (O là 0; I và l là 1), kể cả một nhóm chỉ toàn các chữ ấy đứng riêng («38 25 OO 12»), không đếm số 2 của «m2». Ô dưới 7 chữ số: theo luật hôm nay.
Ô có từ 7 chữ số mà không thuộc dạng nào dưới đây thì bị che, tức gửi «[chữ]».

| Dạng | Ví dụ đi nguyên | Ví dụ bị che |
| --- | --- | --- |
| D1. Ngày: năm 1900 đến 2099, tháng 1 đến 12, ngày 1 đến 31, một loại dấu chấm, gạch hay gạch chéo, ngày hay tháng đứng trước đều được | «09/10/2026», «2026.10.09», «12/28/2026» | «38.25.0012», «3825-00-12», «28.12.3825» |
| D2. Hai năm liền nhau | «2025-2026» | «3825-0012», «1500-2000» |
| D3. Một số kèm đơn vị tiền, có thể đứng sau từ chỉ giá | «22.000.000 đ», «USD 1,250,000», «Giá chào 22.000.000 đ» | «DT 38250012», «38250012 m2» |
| D4. Nhiều số, số nào cũng có đơn vị và dưới 7 chữ số | «120,5 m2 4,65 tỷ», «100.000 m2» | «3825 0012» |
| D5. Mã căn: một hay hai chữ cái đầu không phải O, I, rồi các nhóm tối đa hai chữ số, nhóm cuối tối đa bốn, tách bằng dấu; ba chữ liền trở lên trước con số thì không phải mã, và không chỗ nào trong ô có nhãn số máy ĐT, DT, DĐ, LH đứng ngay trước con số | «S1.01-0905», «SA5-12.08», «SH-S2.05-1208» | «B1234567», «O243825OO12», «1.12.0905», «S101-1205», «S1.010501», «ĐT38.25.0012», «LH38-25-0012», «SĐT38.25.0012», «S-ĐT38.25.0012», «TEL38.25.0012» |
| D6. Giá tròn nghìn theo AC-4 | «22000000», «25.000.000» | «3825 0000», «0825000» |

Đi theo dạng không có nghĩa là nới: ô nào hôm nay đã bị che thì vẫn bị che (AC-7).

## Criteria

- AC-1: Given một cột được hỏi, When máy chủ dựng lời gọi, Then ô có từ 7 chữ số chỉ đi nguyên khi thuộc một trong sáu dạng trên; mọi ô khác bị che. Gồm số cố định, số 1800 và 1900,
  số tài khoản, số hộ chiếu, viết liền hay tách bằng dấu bất kỳ, và số đứng sau từ chỉ trường («DT 38250012»).
- AC-2: Given ô viết như ngày, When dựng lời gọi, Then chỉ ngày theo D1 và hai năm liền nhau theo D2 đi nguyên.
- AC-3: Given ô viết như mã, When dựng lời gọi, Then chỉ mã căn theo D5 đi nguyên; số máy gõ chữ O, I thay 0, 1 bị che, kể cả khi hai chữ đứng liền nhau («38250OO») hay thành nhóm riêng («OO-382512»); số đứng ngay sau ĐT, DT, DĐ, LH cũng bị che (chủ kho chọn ngày 2026-12-26).
- AC-4: Given ô chỉ gồm một số không bắt đầu bằng 0, viết liền hay chia nhóm ba chữ số bằng dấu chấm, phẩy hoặc cách, không đơn vị, When MỌI ô có từ 7 chữ số trong cột, kể cả ô đã che, đều viết như thế,
  đều tận cùng bằng 000, và có ít nhất ba giá trị khác nhau, Then các ô ấy đi nguyên như hôm nay. Ô đã thuộc D1 đến D5 được xét riêng theo dạng của nó, không tính vào điều kiện của cột: một ô
  «22.000.000 đ» hay một ô ngày không làm mất các giá còn lại.
- AC-5: Given cột không đủ điều kiện của AC-4, When dựng lời gọi, Then mọi ô kiểu ấy của cột đều bị che: cột giá lẫn một số máy hay một số di động, viết kiểu nào, có chữ đi kèm hay không, ở bất kỳ dòng nào; một số tổng
  đài tròn nghìn lặp ở mọi dòng; số chia nhóm bốn chữ số; hai giá trị; một giá trị viết ba cách («22000000», «22.000.000», «22 000 000»).
- AC-6: Given tên cột có một chuỗi từ 7 chữ số, đếm như trên, các nhóm nối nhau bằng bất kỳ dấu nào không phải chữ hay số, không theo D1 hay D2, When dựng lời gọi, Then chuỗi ấy đi là «[STK]», phần chữ còn lại theo luật đang có («Sđt O9I2345678», «Sđt 090O00O012»,
  «LH 3825oo12», «Sđt 3825 / 0012» cũng vậy). Số nằm ngang chỗ cắt 60 ký tự bị che cả chuỗi, và không chữ nào trước đây bị cắt mà nay lộ ra. Tệp mà máy không chắc có dòng tiêu đề thì không gọi, như hôm nay.
- AC-7: Given một ô, một cột hay một tên cột bất kỳ, When so luật mới với luật cũ, Then thứ gửi đi hoặc giống hệt, hoặc che nhiều hơn; không gì đang được che mà thành gửi. Bài đã ký giữ nguyên kỳ vọng,
  trừ đúng một giá trị kê ở Context.
- AC-8: Given 141 tệp mẫu của kho, When dựng lời gọi bằng luật cũ rồi luật mới, Then đúng những cột ấy được hỏi, và chỉ hai cột đổi ô mẫu, đúng danh sách viết sẵn:
  «Giá · Đơn giá» mất hết ô số, «Giá thuê/tháng» mất hai ô ghi đủ số không.

## Coverage

Kê tay: ở đâu × viết thế nào × là gì × cột quanh nó.

- Ở đâu: ô → AC-1 đến AC-5; tên cột → AC-6.
- Viết thế nào: liền, tách nhóm, sau từ chỉ trường, kèm đơn vị → AC-1; như ngày → AC-2; dính chữ, chữ thay số → AC-3.
- Là gì: số cố định, tổng đài, tài khoản, hộ chiếu → AC-1; ngày, năm → AC-2; mã căn → AC-3; giá → AC-4.
- Cột quanh nó: toàn giá, lẫn một số máy, một số lặp, một hai dòng → AC-4, AC-5.
- Cái giá của việc che thêm → AC-7, AC-8.

## Vai × Màn

Không áp: hàng này chỉ đổi thứ máy chủ gửi cho Claude khi hỏi nghĩa của cột, không dựng hay đổi màn nào và không đổi ai vào
màn nào. Người nạp tệp thấy cùng các bước như hôm nay, ở mọi vai.

## Còn hở

1. Cột có từ ba số máy viết liền khác nhau, số nào cũng tận cùng bằng 000, và không có số máy nào khác; hoặc một số như thế lẫn trong cột giá tròn nghìn: vẫn đi nguyên. Ở Hỏi-1.
2. Số máy hay số tài khoản có đơn vị tiền ngay trước hay ngay sau («38250012 VND», «VND 38250012»).
3. Số trùng đúng dạng ngày hay hai năm liền nhau («1900-12-12», «20.10.2012», «2025-2026»).
4. Số có một hai chữ cái dính trước và tách đúng dạng mã căn («T38.25.0012»), trừ ĐT, DT, DĐ, LH. Gồm hai loại dễ là số máy:
   - nhãn có dấu ở giữa: «Đ.T38.25.0012», «L.H38.25.0012», «ĐT-A38.25.0012»;
   - nhãn khác: «CĐ38.25.0012» (cố định), «NR38.25.0012» (nhà riêng), «CQ38.25.0012» (cơ quan), «VP38.25.0012» (văn phòng), «MB38.25.0012». Viết cách ra, như «CĐ 38250012», thì vẫn bị che.
     Có thêm «CĐ» vào danh sách nhãn hay không là câu hỏi cho chủ kho ở Cổng Bằng chứng, vì chủ kho đã chọn bốn nhãn kia.
5. Chữ khác O, I, l thay chữ số («3B25S012»), số viết bằng chữ, và một số máy tách ra hai ô hay tách bằng đơn vị («3825k 0012k»).
6. Ở tên cột, số tài khoản hay giấy tờ đủ cả ba điều: mở đầu bằng 1, các chữ số 1 đầu gõ thành nhóm chữ I (hay l) đứng riêng, và phần sau tối đa sáu chữ số («STK I 382501»). Nhóm ấy không được đếm vì «Quý I, II 2026» là quý. Chủ kho nhận ngày 2026-12-26.
   763.596 cách viết số điện thoại đã thử, chỉ dùng chữ số, chữ O, I và dấu ngăn, thì không cách nào lọt.
7. Ở tên cột, con số bị một chữ khác chen giữa: «SĐT 3825 hoặc 0012», «LH 0900 A 000 B 012» đi nguyên, như luật cũ.

Che thêm mà có ích cho Claude: khoảng số không đơn vị («1500-2000», cùng hình với «3825-0012»), khoảng diện tích («75.50-80.25»), mã căn không có chữ cái đầu («1.12.0905»),
có nhóm ba chữ số («S101-1205»), hay có nhãn số máy ở giữa («S1.DT05-1208»), và tên cột có số đứng ngay trước tháng («Giá T1 10/2026»),
có khoảng thời gian («Giá 10-12/2026») hay khoảng diện tích («DT 75.5-80.25»): khoảng ấy đi là «[STK]».
Các ô ấy, cùng ô mã ba chữ như «SHS2.05-1208», ô «DT 75.5-80.25» và ô giá theo tháng thiếu đơn vị tiền «28.000.000/tháng» (ba loại sau vốn đã bị che), nằm trong cột giá thì cả cột giá không gửi giá nào. Một cột giá tròn nghìn
có lẫn một ô ghi chú kiểu «Đợt II 10/2026» thì không gửi giá nào làm ví dụ, vì chữ số La Mã được đếm là số 1; một ô giá lẻ như
«22000000.5» cũng vậy. Ô như «Block I tầng 12 căn 05 08» và tên cột như «Lô O 12.05.08» đếm đủ bảy chữ số nên bị che. Tệp mẫu không có ô hay tên cột nào như vậy: 0 trên 1.307 tên cột đổi.

## Out of scope

- OOS-1 — Số từ 6 chữ số trở xuống («1080», số nội bộ): không che. Che cả loại này thì tệp mẫu mất thêm cột giá tính bằng USD.
- OOS-2 — Ngày sinh viết đúng dạng ngày vẫn đi nguyên, như câu đã ký ở `nap-tep-ai-de-xuat`; che ngày là một quyết định khác.
- OOS-3 — Không đổi lời nhắc gửi Claude, không thêm dấu che mới, không gọi API thật để đo. Lời hỏi không đổi thì đáp án không kém đi; ở hai cột có đổi thì chưa biết.
- OOS-4 — Không bật khoá AI: đó là việc riêng của chủ kho, sau khi hàng này phát hành.

## Notes

- Tệp sản phẩm: `src/modules/imports/send-rule.ts`, và một câu ở `ontology/entities/ImportRun.yaml` (luật `ai-send-allow-list`), rồi `make gen`. Không migration, không đổi màn, không đổi API.
- Đổi trong `valuesToSend` và `headerToSend`. Không đổi `isPlain` và `redactText`: đoạn nhận dòng tiêu đề dùng chung `isPlain`, và một bài đã ký đòi `redactCell("12345678")` giữ nguyên.
- Ô bị che gộp thành một «[chữ]», nên chỗ trống trong tám giá trị có thể nhường cho giá trị sau của cột. Giá trị ấy tự nó đã qua luật; vì thế AC-7 so từng ô, không so danh sách.
- «Giá trị khác nhau» đếm theo dãy chữ số, không theo cách viết.
- Tên cột: che số SAU luật tên người và TRƯỚC khi cắt 60 ký tự; làm trước thì «Ghi chu 38250012» thành tên người. Phần chữ gửi đi không dài quá phần mà luật cũ gửi.
- Vì sao ba giá trị, tính với các số độc lập; vế 2% là giả định cho sàn chuộng số đẹp, không phải số đo:

  | Số giá trị khác nhau | Số ngẫu nhiên (1/1.000 tròn nghìn) | Giả định 2% số đẹp | Cột mẫu đổi |
  | --- | --- | --- | --- |
  | 1 | 1/1.000 | 1/50 | 1 |
  | 2 | 1/1.000.000 | 1/2.500 | 1 |
  | **3** | 1/1.000.000.000 | 1/125.000 | 2 |

- Đo 2026-12-26, luật nháp, khách giả, 141 tệp mẫu, 547 cột được hỏi, 221 cột gửi ô có chữ số: luật này đổi 2 cột; che mọi số 7 đến 8 chữ số đổi 5 cột (thêm «Giá · Giá thuê», «Price»,
  «Price/m2 (VND)»); đòi hai giá trị thì đổi 1 cột, đòi bảy thì 4. Bài đo và kết quả ở `do/`. Tệp mẫu do kho dựng, không phải tệp thật của sàn.
- Trùng tệp với `nap-tep-giu-kin-chu-nha`: chỉ `ImportRun.yaml`, hai đoạn liền nhau. `send-rule.ts` không trùng. Hàng nào gộp sau thì gộp tay đoạn ấy.
- Hồ sơ đã ký bị chạm: `nap-tep-ai-siet-bai-canh` (có `send-rule.ts` trong `paths`); và ba hồ sơ có bài `nap-tep-ai-cho-qua.test.ts` trong `paths`: `nap-tep-ai-de-xuat`, `nap-tep-ai-siet-bai-canh`,
  `nap-tep-co-khong-giu-chu` (E7 của nó ghi «không sửa kỳ vọng», nên ngoại lệ một giá trị phải được duyệt ở thẻ này). Chạy `cu-khi-ghep.py` trước khi gộp để biết có phải ghim lại.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-26:
  - Ngoài-1: danh sách tệp mà E3, E6 và E9 theo dõi còn thiếu tệp mẫu và tệp bài đo, nên bằng chứng cũ có thể được coi là còn đúng khi các tệp ấy đổi.
  - Ngoài-2: mô tả luật che số trong bộ khái niệm chưa chỉ tới `short-numbers.ts`, nơi luật thật sự nằm.
  - Ngoài-3: phần đọc tệp mẫu của bài kiểm có hai bản, đổi tệp mẫu phải sửa cả hai.
  - Ngoài-4: bài đo của tệp thiếu dòng tiêu đề không báo nếu luật ấy bị bỏ; bài đã ký khác vẫn canh.
  - Ngoài-5: E9 chỉ tìm chữ trong câu mô tả luật, không kiểm được câu ấy nêu đúng ngưỡng.
  - Ngoài-6: E1 không tự kiểm ví dụ mới của giá tròn nghìn; bốn ví dụ hiện có được đo ở bài khác.
  - Ngoài-7: phép so «không gửi nhiều hơn luật cũ» bỏ qua các ví dụ được ghép từ nhiều phần.
  - AC-5: cột giá lẫn một số máy gõ bằng chữ số Ả Rập hay Ba Tư thì cột ấy không bị giữ lại; số tận cùng 000 trong cột vẫn được gửi. Chính ô chữ số lạ vẫn bị che.
  - CĐ: số cố định gõ dính sau «CĐ» vẫn được gửi. Chủ kho để việc thêm nhãn này lại sau.
