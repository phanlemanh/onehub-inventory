---
schema_version: 1
feature: Hộp «Đổi người giữ» chỉ mở một lần ở Hộp thư, và dòng «Đã ghi» của căn đã xoá nói đúng
slug: mot-hop-doi-nguoi-giu
risk_tier: T2
surfaces: [ui]
screens: []
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-30
design_doc: _acceptance/mot-hop-doi-nguoi-giu/design.md
owner: Phan Le Manh
---
# Acceptance Contract: mot-hop-doi-nguoi-giu

> Hồ sơ này chỉ dùng khi chủ kho chọn (a) ở câu 1 của thẻ `tra-loi-thanh-ket-qua-goi`. Chọn (b) thì bỏ cả hồ sơ lẫn nhánh.
> Hàng vào `main` sau cùng, sau mọi hàng đang chờ gộp; không hứa kịp 31/12.

## Context

Hai lỗi nhỏ ở cạnh khối gợi ý của Hộp thư, đều tìm ra sau khi `tra-loi-thanh-ket-qua-goi` đã chấm đạt.

1. **Hộp «Đổi người giữ» vẽ hai lần.** Ở Hộp thư, khi hồ sơ căn mở cạnh cuộc trò chuyện, hộp ấy có hai nơi vẽ: hồ sơ và khối dưới tin của chủ nhà.
   Mắt thấy một hộp, vì hai hộp chồng khít. Nhưng mỗi hộp giấu hộp kia khỏi trình đọc màn hình, nên người dùng trình đọc không gặp hộp nào.
2. **Dòng «Đã ghi» của căn đã xoá.** Căn xoá rồi thì không còn mã, nên dòng đọc thành «Đã ghi cho : …», và chỗ của mã là một đường dẫn trống trỏ tới
   hồ sơ không ai mở được. Câu mới «Đã ghi cho một căn đã xoá: …» là câu chủ kho duyệt lúc 21:07 ngày 29/12, theo lời giám sát chuyển lại.

Đo trên trình duyệt thật, Postgres, dữ liệu mẫu, đêm 30/12:

| Chỗ | Trước khi sửa | Sau khi sửa |
| --- | --- | --- |
| Hộp thư, mở từ hồ sơ căn, 1440 · 1024 · 768 | hai hộp ở cả ba khổ | một hộp, trình đọc tìm được |
| Hộp thư, nút dưới tin, không có hồ sơ nào mở | một hộp | một hộp |
| Bảng hàng, 1440 · 1024 · 768 | một hộp | một hộp |

3. **Câu báo sau khi sang công ty khác.** Lỗi này do chính bản sửa số 1 sinh ra, thấy trước khi hồ sơ được duyệt: hộp nay do hồ sơ vẽ, mà hồ sơ không biết
   người ấy vừa sang công ty khác ở thẻ khác, nên câu «Đã đổi người giữ…» của công ty trước vẫn hiện. Ở bản ZL-6, hộp của Hộp thư có lớp chặn ấy.

Ba chỗ sửa: nơi tới sau cùng thì vẽ hộp (`box-target.ts`); dòng «Đã ghi» bỏ đường dẫn và đổi câu khi căn không còn mã (`copy.ts`, `reply-block.tsx`);
hộp do hồ sơ vẽ cạnh cuộc trò chuyện báo qua lớp chặn của Hộp thư (`keeper-change.tsx`).
Không đổi quyền, dữ liệu hay cửa máy chủ nào.

## Criteria

- AC-1: Given một người vừa là Đầu chủ vừa là Trưởng nhóm đang mở hồ sơ một căn mình giữ cạnh cuộc trò chuyện ở Hộp thư, khổ 1440, 1024 hay 768, When chọn «Đổi người giữ» trong «…» của hồ sơ, Then có
  đúng một hộp; tìm theo vai hộp thoại thì thấy hộp ấy, trong đó có ô chọn người và nút «Thôi»; bấm «Thôi» thì hộp đóng và không tự mở lại; chọn người rồi
  lưu, kể cả bấm đúp, thì căn đổi người giữ đúng một lần.
- AC-2: Given một người là Trưởng nhóm mà không là Đầu chủ đang xem một tin có nút «Đổi người giữ» ở dưới, không có hồ sơ nào mở bên cạnh, When bấm nút, Then vẫn có đúng một hộp như AC-1, của đúng căn dưới tin.
- AC-3: Given Bảng hàng ở 1440, 1024, 768 hay Hôm nay ở 1440, 1024, When mở «Đổi người giữ» từ hồ sơ căn, Then như hôm nay: một hộp, đổi đúng một lần; các
  câu báo trong hộp giữ nguyên.
- AC-4: Given kết quả đã ghi từ một tin và căn ấy sau đó bị xoá, When mở lại cuộc trò chuyện, Then dòng đọc «Đã ghi cho một căn đã xoá: <kết quả> · <người>,
  <giờ>» và không có đường dẫn nào; căn còn đó thì dòng vẫn nêu mã và mã vẫn mở hồ sơ.
- AC-5: Given người như ở AC-1 đang lưu «Đổi người giữ» ở Hộp thư với hồ sơ căn mở cạnh, When người ấy sang công ty khác ở một thẻ trình duyệt khác trước khi có trả lời,
  Then không câu báo nào nêu căn của công ty trước; ở lại công ty cũ thì câu báo hiện đúng một lần.

## Vai × Màn

Hợp đồng không khai màn sản phẩm (`screens: []`): không ai có thêm hay mất một màn, một nút hay một quyền. Vai nào đổi được người giữ hôm nay thì vẫn đổi được
như vậy.

## Coverage

Kê tay: nơi vẽ hộp × nơi mở × khổ.

- Nơi vẽ hộp, đọc từ mã: hồ sơ căn và khối dưới tin. Cả hai cùng đứng → AC-1; chỉ khối dưới tin → AC-2; chỉ hồ sơ → AC-3.
- Ai gặp hai hộp: chỉ người kiêm hai vai Đầu chủ và Trưởng nhóm, ở căn chính mình giữ. Gợi ý và «Sửa» chỉ dành cho Đầu chủ giữ căn (`readOwnerReply`,
  `recordOwnerCall`: `ListAgent: own`), «Đổi người giữ» chỉ dành cho Trưởng nhóm (`changeListAgent`). Một người giữ nhiều vai là hợp lệ (`ontology/roles.yaml`).
- Nút dưới tin và hồ sơ đang mở không cùng có ở một người: ở Hộp thư hồ sơ chỉ mở để ghi cuộc gọi, việc của Đầu chủ giữ căn; ai có vai Đầu chủ thì dưới tin
  thấy «Nhận căn» thay cho «Đổi người giữ» (`src/modules/listings/reply-units.ts`). E1 vẫn canh cách vẽ hộp nếu một ngày hai thứ cùng đứng.
- Ngăn nhắn của Hôm nay cũng có khối dưới tin. Đọc mã và chạy thử: hồ sơ đứng trước ngăn ấy không có «…» (`src/components/candidate/list-record.tsx`,
  `beforeIt`), nên không có lối mở hộp từ hồ sơ và không có hai nơi vẽ cùng lúc → OOS-4.
- Khổ: 1440, 1024, 768 → AC-1, AC-3 ở Bảng hàng; 1440, 1024 → AC-3 ở Hôm nay; các khổ còn lại → OOS-2.
- Lúc có trả lời: vẫn ở công ty cũ hay đã sang công ty khác → AC-5; Bảng hàng và Hôm nay → OOS-6.
- Căn của dòng «Đã ghi»: còn đó hay đã xoá → AC-4.

## Out of scope

- OOS-1 — Nghe thử bằng trình đọc màn hình thật (VoiceOver): bài đo tìm hộp theo vai trong trình duyệt, chưa ai nghe thử.
- OOS-2 — 360 và 414 ở Hộp thư: hồ sơ không đứng cạnh cuộc trò chuyện, không có hai nơi vẽ cùng lúc. Chưa có ca riêng ở hai khổ này.
  Bảng hàng ở 360, 414 và Hôm nay ở 768, 414, 360 cũng không đo thêm: ở đó chỉ một nơi vẽ.
- OOS-3 — Hộp «Gắn sang căn khác» dùng chung cách mở với hộp này, nhưng chỉ có một nơi vẽ. Không đổi, không đo thêm.
- OOS-4 — Mở «Đổi người giữ» từ ngăn nhắn của Hôm nay: hôm nay chỉ một nơi vẽ. Không có cảnh trình duyệt riêng; luật «một nơi vẽ» của AC-1 cũng canh chỗ này.
- OOS-5 — Dòng vừa ghi trong cuộc trò chuyện còn để mở: nếu người khác xoá căn đúng lúc ấy, dòng vẫn nêu mã và đường dẫn cũ tới khi mở lại trang.
- OOS-6 — Các câu báo khác sau khi sang công ty khác ở thẻ khác: «Đổi người giữ» ở Bảng hàng và Hôm nay, và những nút khác của hồ sơ căn, vẫn báo như hôm
  nay. Bản sửa này không đụng tới; đọc mã thấy chúng không có lớp chặn, chưa chạy thử. Lưu cuộc gọi từ «Sửa» ở Hộp thư đã thử riêng: không câu nào hiện muộn.

## Notes

- Bỏ đo giá trị: ba chỗ sửa lỗi, không có ngưỡng nào để đọc sau khi lên bản.
- Sửa `box-target.ts`, `keeper-change.tsx`, `copy.ts` và `reply-block.tsx` làm phép đo của các hàng dùng chung tệp ấy thành cũ. Vì vậy hàng này vào sau cùng, và lưới gộp khô chạy lại
  lúc xếp cuối.
- `make e2e` không là phép riêng: bước chấm chung của kho đã chạy nó.
- Không khai màn ở `screens` theo lệ của `cham-hai-lan-khong-doi-gia`.
- Ngoài-1 (máy định tuyến 2026-12-30, đề xuất S4 known-limits): Hôm nay người dùng không thấy gì khác: các câu báo trong hộp «Đổi người giữ» vẫn như cũ. Nhưng nếu sau này có ai lỡ sửa chữ của một số câu ấy, bộ kiểm tra có thể không phát hiện. — `_acceptance/mot-hop-doi-nguoi-giu/evals.yaml`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-31:
  - Ngoài-1: bảy câu báo của hộp «Đổi người giữ» chưa có bài kiểm canh từng chữ; ai lỡ sửa chữ của chúng thì bộ kiểm có thể không phát hiện.
