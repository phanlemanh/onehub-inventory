---
schema_version: 1
feature: Chữ máy dựng cho khách không mang số điện thoại, dãy số dài hay email; người gửi được báo ô nào bị bỏ trước khi gửi
slug: chep-1-o-gui-khach
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui]
screens: [inventory, inbox]
status: signed-off
design_doc: _acceptance/chep-1-o-gui-khach/design.md
approved_by: Phan Le Manh
approved_at: 2027-01-01
---

# Acceptance Contract: chep-1-o-gui-khach

## Context

Máy lấy nguyên ô Toà và tên dự án làm chữ gửi khách, nên số điện thoại ai đó gõ vào đó đi ra cùng «Chép cho khách» và thẻ căn
trong Hộp thư. Diện tích hay phòng ngủ gõ nhầm thành số điện thoại cũng ra. Đo trên `main` `f06082e15`, qua cửa thêm căn, sửa căn, gán
căn chờ khớp và nạp tệp.

Hàng này chặn ở chỗ dựng chữ, bỏ cả ô và nói cho người gửi biết ô nào. Dữ liệu lưu trong sàn không đổi, không có migration.

## Lời đã ký mà hàng này thay

| Hồ sơ | Chỗ hứa | Sau hàng này |
| --- | --- | --- |
| `chep-cho-khach` | AC-1: trường trong danh sách công khai được ra ngoài | trường ấy vẫn bị bỏ khi mang số điện thoại, dãy từ 9 chữ số hay email |

## Criteria

- AC-1 (cross-layer): Given ô Toà của một căn có số điện thoại, email hay dãy từ 9 chữ số, When máy dựng «Chép cho khách», chữ chia
  sẻ từ điện thoại hay thẻ căn, Then không có gì của ô ấy trong chữ, và các dòng khác giữ nguyên.
- AC-2 (cross-layer): Given tên dự án như vậy, tạo lúc thêm căn, sửa căn, gán căn chờ khớp hay nạp tệp, When máy dựng chữ cho khách,
  Then không có gì của tên ấy trong chữ.
- AC-3 (cross-layer): Given diện tích hay phòng ngủ từ 9 chữ số trở lên, của tin rao hay của danh mục, When máy dựng chữ cho khách,
  Then con số ấy không ra; giá thì vẫn ra dù có 9 chữ số.
- AC-4: Given một căn có ô bị bỏ, When người gửi mở ngăn «Gửi cho khách», kèm căn vào tin trong Hộp thư hay gửi nhiều căn qua Zalo,
  Then ngay dưới đoạn chữ, trước nút Chép và Gửi, có câu «Không gửi Toà của căn này: ô ấy có số điện thoại, email hoặc dãy số dài.»;
  ô khác thì thay tên ô, hai ô thì gọi cả hai tên, diện tích và phòng ngủ thì «số quá lớn».
- AC-5 (cross-layer): Given một căn có ô bị bỏ, When trang nhận dữ liệu của phần gửi khách, Then dữ liệu ấy chỉ có tên ô, không có chữ
  đã bị bỏ.
- AC-6: Given căn không có ô nào như vậy, When máy dựng chữ cho khách, Then đoạn chữ giống hệt trước hàng này, từng ký tự.
- AC-7: Given tên toà và tên dự án thật, kể cả tên giống họ người hay có nhiều số ngắn, When máy dựng chữ cho khách, Then tên vẫn ra
  đủ.
- AC-8: Given luật nhận số của sản phẩm, When hàng này xong, Then không có bản sao thứ hai của luật, tệp luật giữ nguyên từng byte, và
  số dính liền tên người vẫn bị nhận ra.
- AC-9: Given mọi chữ máy dựng từ dữ liệu căn cho khách, When một đường mới đi vòng chỗ chặn, Then bài kiểm đỏ và gọi tên tệp.
- AC-10 (cross-layer): Given thẻ căn hay tin nhiều căn đã soạn bằng chữ cũ, When người gửi bấm gửi hay «Gửi lại» sau khi chữ đổi, Then
  máy không gửi và đưa chữ mới cho xem lại.

## Các đường ra khách đã đếm

Đọc mã ngày 1/1/2027, trên commit ký của ZL-8. Chữ của căn chỉ được viết ở `customerCopies`; bài kiểm của AC-9 giữ danh sách này.

| Đường | Ai hỏi `customerCopies` | Người gửi thấy câu báo ở |
| --- | --- | --- |
| «Chép chữ», «Chép tất cả», chia sẻ từ điện thoại | `src/app/(app)/inventory-send-input.ts` | dưới đoạn chữ của từng căn |
| Tin nhiều căn qua Zalo của sàn, «Gửi lại» tin ấy | `src/modules/messaging/send-units.ts` | dưới tin, kèm mã căn khi có từ hai căn |
| Thẻ căn trong Hộp thư, «Gửi lại» thẻ ấy | `src/modules/sharing/unit-card.ts` | dưới chữ của thẻ |
| Trang «Đã gửi» của sàn mẫu | `src/app/(app)/sent/page.tsx` | không gửi đi đâu, không báo |

Chữ đã lưu không đi ra thêm lần nào mà không dựng lại:

- **Thẻ căn** (`card-store.ts`): trình duyệt chỉ gửi dấu của chữ nó đã hiện. Máy chủ dựng lại chữ lúc bấm, khác dấu thì từ chối và đưa thẻ mới. «Gửi lại» so chữ đã lưu với chữ vừa dựng; khác thì không gửi.
- **Tin nhiều căn** (`send-units.ts`): cũng dựng lại và so dấu lúc bấm, kể cả khi gửi lại.
- **Còn lại một khe:** tin đã bấm gửi bằng bản cũ, còn nằm chờ dịch vụ Zalo đúng lúc bản mới lên, thì vẫn đi với chữ cũ. Bản thật chưa nối Zalo nên hôm nay chưa có tin nào như vậy. Dịch vụ chỉ hỏi căn có đổi không, không dựng lại chữ.

## Vai × Màn

Không đổi quyền. Người đã gửi được thì nay thấy thêm câu báo.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — chép hay chia sẻ, thấy câu báo (AC-4) | được — chép và gửi qua Zalo của sàn, thấy câu báo (AC-4) | được — chép và gửi qua Zalo của sàn, thấy câu báo (AC-4) | được — xem Bảng hàng, không gửi cho khách, như trước hàng này |
| inbox | được — kèm thẻ căn mình giữ, thấy câu báo trên thẻ (AC-4) | được — như trước hàng này, không kèm thẻ | được — như trước hàng này, không kèm thẻ | được — như trước hàng này, không kèm thẻ |

## Coverage

Trục: đường số vào (thêm căn, sửa căn, gán căn chờ khớp, nạp tệp) × ô (Toà, dự án, hướng, diện tích, phòng ngủ) × đường chữ ra (chép,
chép tất cả, chia sẻ điện thoại, thẻ căn, tin nhiều căn) × cách viết số (23 cách, 300 cách dính với tên).
[CE chưa kiểm chứng]: cách người dùng thật viết số trong ô Toà thì chưa có dữ liệu; câu đếm trên bản thật do chủ kho chạy.

## Out of scope

- Tên người đứng một mình trong ô Toà hay tên dự án, không kèm số: vẫn ra tới khách.
- Số viết bằng chữ, số thay 0 bằng chữ O, dãy 8 chữ số, «mau (at) example.com», email có dấu cách quanh «@» hay viết bằng chữ toàn góc.
- Số có chữ Latin thay chữ số hay chen giữa (như «l» thay 1, «0900x000x012»), số viết bằng chữ Hán, và email có dấu cách sau dấu chấm
  hoặc dùng ký hiệu khác thay «@», dấu chấm.
- Câu người gửi tự gõ kèm, và số nằm trong ảnh.
- Tin đã gửi, tin đang đợi gửi lúc lên bản, và «Chép» ở trang mở từ trước mà chưa tải lại.
- Số vẫn nằm trong sàn và người trong sàn vẫn thấy ở Bảng hàng. Chỗ sửa ô Toà đã lưu là việc khác.

## Notes

- Bỏ cả ô, không cắt riêng số: tên chủ nhà hay đứng cạnh số.
- Ô hướng nhà cũng được xét, vì cột ấy là chữ. Chưa thấy đường nào đưa số vào đó.
- Bỏ nhầm có thể gặp: tên có dãy từ 9 chữ số liền, kể cả cách nhau bằng dấu, như «S2.05 (2024-2025)»; chữ «[SĐT]» gõ sẵn trong tên. Vì vậy
  AC-7 chỉ đúng với tên có dưới 9 chữ số đứng liền nhau: «Toà 24-26-28-30-32» hay «Lô 10,11,12,13,14» bị bỏ. Người soát thử 2.092 tên trong
  danh mục và dữ liệu mẫu của kho thì không tên nào bị bỏ.
- Sau chữ «TK», «STK», «tài khoản», «acc» thì dãy từ 6 chữ số đã bị coi là số tài khoản, theo luật che số có sẵn của sản phẩm: «Toà TK
  24-26-28» bị bỏ cả ô. Hàng này không đổi ngưỡng ấy.
- Lên bản xong phải dặn mọi người tải lại trang.
- Cách lùi: lùi đúng PR này; số lại ra như trước, nên phải dặn lại người dùng ngay.
- Hai phần, chặn và báo, chung một hồ sơ, một vòng chấm, một bản.
- Nhãn căn trong ngăn gửi có tên toà. Ô Toà bị bỏ thì nhãn chỉ còn mã căn.
- Tin có từ hai căn thì câu báo đứng sau mã căn, để biết căn nào: «0703. Không gửi Toà của căn này: …». Phần mã là máy thêm vào câu đã duyệt.
- Giới hạn biết trước: nếu chỉ danh sách ô bị bỏ đổi mà đoạn chữ vẫn y nguyên, tin vẫn đi và câu báo không được làm mới. Không có số nào ra.
- Ở ngăn gửi, câu báo nằm trong phần cuộn cùng đoạn chữ. Tin dài trên điện thoại thì người gửi phải cuộn xuống mới thấy cả đoạn cuối lẫn câu
  báo; nút gửi ở chân ngăn vẫn bấm được trước đó. Trên thẻ căn thì câu báo đứng ngoài phần cuộn.
- «Gửi lại» một thẻ căn cũ không đi được thì màn bảo kèm lại căn; kèm lại mới thấy chữ mới và câu báo. Tin nhiều căn thì chữ mới hiện ngay.
- Hàng này mang theo bản vá bài kiểm của ZL-8: 8 tệp đổi chỗ chờ và cách tìm tên, không đổi câu kiểm nào. Không có nó thì máy chậm làm
  bài đỏ oan. Nguồn: dãy L, giám sát đã đọc.
- AC-9 giữ bằng danh sách: tệp nào nhắc hàm dựng chữ của căn, hay chép, chia sẻ, đưa chữ cho dịch vụ Zalo mà chưa có tên trong bài thì đỏ.
  Một tệp đã có tên mà tự ghép tên toà vào chữ thì bài không thấy.
- Known limits — chọn ở Cổng Bằng chứng 2027-01-01:
  - Ngoài-1: bài kiểm số phòng ngủ gõ lúc thêm căn tìm nhầm con số khác, nên chưa canh được ô ấy. Thử tay trên bản đã chấm thì số không ra.
  - Ngoài-2: email gõ bằng chữ toàn góc nay đã bị chặn, trong khi phần ngoài phạm vi vẫn ghi là còn ra.
  - Ngoài-3: tài liệu nội bộ chưa ghi luật bỏ ô có dãy từ sáu chữ số đứng sau chữ «tài khoản» hay «TK».
  - Ngoài-4: cùng chỗ hở với Ngoài-1, ở câu kiểm «số không ra chữ cho khách».
  - Ngoài-5: cùng chỗ hở với Ngoài-1; lời «đo đủ mọi trường hợp» còn thiếu phòng ngủ lúc thêm căn.
  - Ngoài-6: một tên hàm bị dùng hai nghĩa trong tệp dựng chữ, người sửa sau dễ làm mất câu báo.
  - Ngoài-7: sổ thiết kế của hai màn thiếu trạng thái «có ô bị bỏ»; đã chữa trước vòng hai.
  - Ngoài-8: một bài kiểm không thấy khi diện tích quá lớn lọt vào phần gửi khách; đã chữa trước vòng hai.
  - Ngoài-9: bài kiểm «Chép tất cả» vẫn xanh khi chữ không có căn nào; đã chữa trước vòng hai.
  - Ngoài-10: bài kiểm số lấy từ danh mục vẫn xanh khi danh mục không được đọc; đã chữa trước vòng hai.
  - Ngoài-11: bài trên Postgres chưa quét đủ bốn ô và bốn đường vào; đã chữa trước vòng hai, trừ ô phòng ngủ ở Ngoài-1.
