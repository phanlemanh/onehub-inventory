---
schema_version: 1
feature: Đầu chủ nạp xong một tệp thì căn thấp tầng mà danh mục có đúng một căn cùng mã trong dự án đã chốt khớp danh mục luôn, không phải bấm nút khớp
slug: can-moi-nap-tu-khop
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [api]
screens: []
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-23
design_doc: _acceptance/can-moi-nap-tu-khop/design.md
---

# Acceptance Contract: can-moi-nap-tu-khop

## Context

Chủ kho duyệt 14/12 (hồ sơ `thap-tang-danh-muc-bang-hang`, Hỏi-3): «Dự án trên căn chờ + Gán dự án + tự khớp ở ba lúc, chỉ khi đúng một căn
trong dự án». Một trong ba lúc là lúc áp nhập. Tới NT-D, lúc ấy mới chạy cho căn đã chờ từ trước; căn thấp tầng do lần nạp tạo ra còn chờ một
lần bấm. Ngày 23/12 chủ kho chọn «Gộp, ghi hạn chế» cho NT-D, kèm một hàng riêng làm nốt việc này, xong trước khi nạp căn thấp tầng vào danh mục
ở bất kỳ môi trường nào.

Căn hộ cao tầng không nằm trong hàng này: mã của chúng gắn thẳng vào căn danh mục lúc nạp.

## Criteria

- **AC-1** (cross-layer) — nạp xong là khớp
  - Given: danh mục có đúng một căn thấp tầng cùng mã trong dự án người nạp đã chốt, và sàn chưa từng có mã ấy.
  - When: Đầu chủ nạp tệp có mã ấy.
  - Then: nạp xong căn đã khớp, không ai bấm gì; dòng tin, dòng Bảng hàng và hồ sơ căn giống hệt khi khớp bằng nút. Danh sách «Vừa học cho lần
    sau» kể đúng những căn còn chờ của cả tệp, kể cả tệp dài nhiều lượt.
- **AC-2** (cross-layer) — không đoán
  - Given: danh mục không có mã ấy, có hai căn cùng mã trong dự án, mã chỉ có ở dự án khác, dự án do sàn tự thêm, hoặc tệp không nói dự án.
  - When: nạp.
  - Then: căn chờ như hôm nay, ở cả năm ca.
- **AC-3** (cross-layer) — không bao giờ hai lần chào mở cho một căn
  - Given: căn danh mục ấy đang có lần chào mở của sàn, hoặc hai cách viết trong cùng tệp cùng chỉ một căn danh mục.
  - When: nạp.
  - Then: căn danh mục có đúng một lần chào mở; căn đến sau vẫn chờ và giữ dự án.
- **AC-4** (cross-layer) — hoàn tác về như chưa nạp
  - Given: một lần nạp đã tự khớp căn.
  - When: hoàn tác lần nạp ấy, ở ba ca: nó đứng một mình; một lần nạp khác cũng nói cùng dự án cho căn ấy; người đã sửa giá của tin nên tin ở lại.
  - Then: (một mình) sàn giống hệt khi lần nạp chưa từng chạy. (còn lần nạp khác) dù hoàn tác lần tạo ra căn hay lần sau, căn còn đó, giữ dự án và
    khớp, giống hệt khi chỉ có lần nạp còn lại. (tin đã sửa) tin và giá người sửa ở lại; căn về chờ và mất dự án mà chỉ tệp đã nói, như luật
    hoàn tác đang có.
- **AC-5** (cross-layer) — người sửa trước lúc khớp thì lời người còn nguyên
  - Given: căn còn chờ vì danh mục chưa có căn ấy lúc nạp.
  - When: người sửa giá, loại hình hay dự án, danh mục có thêm căn ấy, rồi căn được khớp ở lần nạp sau.
  - Then: giá, loại hình và dự án người đã sửa còn nguyên dù tệp sau và danh mục ghi khác; căn khớp trong dự án người chọn, không theo dự án tệp
    nói trước đó.
- **AC-6** — nạp không chậm quá mức đã báo
  - Given: một lượt 200 dòng thấp tầng đúng khuôn dãy-số; hôm nay lượt ấy tốn khoảng 1.850 câu lệnh.
  - When: nạp ba kiểu, mỗi kiểu so với cùng tệp và cùng danh mục trên bản không có bước tự khớp: dự án chưa có căn thấp tầng nào trong danh mục;
    danh mục có cả 200 căn; dự án có căn thấp tầng nhưng không có mã nào của tệp.
  - Then: thêm không quá 5, 450 và 650 câu lệnh theo thứ tự ấy. Thời gian được in ra để người đọc, không dùng để chấm.
- **AC-7** (cross-layer) — hai người nạp cùng lúc
  - Given: hai người của một sàn nạp hai tệp có chung mã.
  - When: hai lần nạp chạy đồng thời.
  - Then: cả hai lần nạp xong, không khoá chéo; mỗi căn danh mục của các mã chung đã khớp và có đúng một lần chào mở.
- **AC-8** (cross-layer) — sàn khác không đổi
  - Given: một sàn khác có căn chờ cùng mã, cùng dự án.
  - When: sàn này nạp và khớp.
  - Then: không dòng nào của sàn kia đổi.

## Vai × Màn

Hàng này không có màn mới, không đổi vai nào vào màn nào. Căn khớp lúc nạp hiện đúng như căn khớp bằng nút hôm nay (AC-1), với mọi vai đang
được thấy căn ấy.

## Coverage

- Căn: danh mục có đúng một · không có · có hai · ở dự án khác · đã có lần chào mở [CE: các nhánh của `findInCatalog` và `heldBack`]
- Dự án: của danh mục · sàn tự thêm · tệp không nói · người đổi sau [CE: các nguồn dự án của căn chờ, wiki/entities/pending-unit.md]
- Danh mục của dự án: chưa có căn thấp tầng · có nhưng thiếu mã · có đủ [CE: ba kiểu của AC-6]
- Lúc: trong lần nạp · hoàn tác · nạp lần sau · hai người cùng lúc [CE: các bước ghi của `imports/store.ts`]
- Ranh giới sàn: sàn này · sàn khác [CE: SP-1]

## Out of scope

- Câu ở bước «Giá trị và mã» trước khi nạp: vẫn nói mã mới sẽ thành căn chờ khớp, kể cả khi lát nữa nó khớp (Hỏi-1).
- Hai giới hạn hoàn tác vừa tìm ra ở NT-D: căn chưa khớp bị rút cùng lần nạp đã tạo ra nó, và căn mang tên gọi riêng (Hỏi-2).
- Phân khu của danh mục khi sàn chưa có căn khớp nào trong toà.
- Tra mã cả lượt bằng một câu lệnh.

## Notes

- Mã viết trên nhánh chính `fc61af886`, không chờ NT-S (#417): hai hàng cùng sửa `src/modules/imports/store.ts` nhưng ghép thử không xung đột, hàng
  nào xong sau thì ghép lại. Trước vòng chấm đầu: ghép thử với #418, DT-6 (#423) và NT-H.
- Trước khi đẩy: chạy trọn `tests/db`.
- Vòng chấm đầu chạy trên gốc thử chung `81435d3cd` (nhánh chính `d39afba9c`, #418, #399, NT-H, NT-J và DT-6), vì các hàng ấy đứng trước mà chưa
  vào nhánh chính. Gốc này là tạm: khi chúng vào, ghép nhánh chính một lần và chạy lại phần cổng đòi.
- Hồ sơ `do-hoan-tac-lon-het-may-rui` ghim lại một lần khi #399 đã ở nhánh chính.
- Ngoại lệ của AC-1, chủ kho nhận ngày 24/12, nguyên văn: «Nhận cả ba» (sổ, dòng 48 và 60): một lần nạp của người khác cùng sàn còn dở thì giữ căn
  danh mục mà dòng chưa ghi của nó cần, không hạn giờ, tới khi ghi xong hoặc hoàn tác. Mã viết khác cho đúng căn ấy phải chờ, hoặc
  chờ người bấm «Khớp với danh mục». Hoàn tác lần nạp ấy thì căn đã chờ vì chỗ được giữ thì được khớp luôn (sổ, dòng 47). Căn đã chờ vì
  nhà đang có tin của lần nạp ấy thì vẫn chờ sau hoàn tác, như trước hàng này (sổ, dòng 33): người bấm khớp.
  Từ bản sửa sau vòng 4, chỗ được giữ gồm cả mã mà sàn chưa có căn lúc mở tệp; phần nhớ ấy cũng ở lại không hạn. Căn mà lần nạp bỏ dở còn
  dòng cho nó, nay được một tệp khác ghi là ngừng chào, thì chờ khi nhà đang có tin; hoàn tác xong người bấm khớp.
- Ngoại lệ của AC-3, chủ kho nhận ngày 24/12, nguyên văn: «Nhận hạn chế». Một dòng đã hứa không có tin khi đủ cả bốn điều: tệp trên
  200 dòng; tệp ghi một nhà bằng hai mã ở hai lô; lô đầu đã lấy nhà ấy; và giữa hai lô một người chỉ có vai Quản trị sàn gán dự án cho
  căn thứ hai, vốn đang chờ. Số tin màn kết báo vẫn đúng nhưng màn không nêu dòng bị bỏ. Đi kèm là một hàng riêng để màn kết nêu dòng
  bị bỏ cùng lý do. Mất một dòng cho mỗi căn được gán: một lần bấm gán hai căn như vậy thì mất hai dòng, E3 ghim đúng hai. Câu chủ kho đã
  nhận chỉ nói một căn; phần rộng hơn này chủ kho nhận ngày 25/12 ở Cổng Bằng chứng (sổ, dòng 92).
  Cảnh này do chính hàng này gây ra khi mã đầu là mã mới: nhánh chính ghi đủ, vì ở đó căn của tệp chưa khớp giữa chừng
  (`evidence/mat-dong-lo-sau.md`, bảng năm cửa).
- Giới hạn của AC-3 ngoài cảnh trên, chủ kho nhận ngày 24/12, nguyên văn: «Nhận cả ba» (sổ, dòng 55 và 60): ngoài lần nạp, máy không giữ chỗ cho dòng sắp ghi. Tệp trên
  200 dòng thì dòng ở lô sau có thể không có tin, khi sàn có hai mã cho nhà ấy (mã kia ở lô trước của tệp, hay từ một tệp nạp trước) và
  giữa hai lô có người làm một trong hai việc:
  - bấm «Khớp với danh mục», hoặc nạp danh mục, sau khi lô đầu đã lấy nhà ấy;
  - làm khớp một căn khác vào nhà ấy trước khi dòng cần nó được ghi, qua bất kỳ cửa nào trong năm cửa: gán dự án, hoàn tác lần nạp khác,
    nối dự án, bấm khớp, nạp danh mục.
  Thêm tin bằng tay và sửa dự án trong hồ sơ tin cũng là cửa của việc thứ hai khi nhà ấy còn trống.
  Đo ở `evidence/mat-dong-lo-sau.md` và `evidence/ban-sua-sau-vong-4.md`: 200 trên 201 tin, bằng nhánh chính ở mọi cửa của hai việc vừa
  kể, nên hai việc này không phải do hàng này; cảnh Quản trị sàn ở gạch trên thì do hàng này. E3 ghim đúng một dòng mất ở năm cửa trên; mất dòng thứ hai là đỏ.
  Các số ấy là của cảnh có một nhà. Một lần bấm khớp hay nạp danh mục xét mọi căn đang chờ, nên tệp có nhiều nhà như vậy có thể mất một
  dòng cho mỗi nhà: suy từ mã, chưa đo. Phần rộng hơn này chủ kho nhận ngày 25/12 cùng câu Quản trị sàn (sổ, dòng 92).
- Hạn chế nhận cùng lối ra vòng 5, chủ kho chọn ngày 24/12, nguyên văn: «Lối 1» (sổ, dòng 68): một mã chỉ có một tin mở. Khi một tệp khác
  cũng chào đúng một mã mà tệp đang nạp còn dòng cho nó, dòng ghi sau không có tin, dù bản xem trước đã hứa. Đo ở
  `evidence/ban-sua-sau-vong-4.md`: có cảnh bản sửa hứa hơn nhánh chính một tin rồi không ghi được tin ấy; số tin trong sàn không ít hơn
  nhánh chính.
- Gán dự án bằng tay có đổi, chủ kho nhận ngày 24/12, nguyên văn: «Nhận cả ba» (sổ, dòng 53 và 60): căn mà một lần nạp đang mở còn dòng thì gán xong vẫn chờ khi nhà đang
  có tin. Thẻ «Lối ra» trước vòng 4 nói việc gán bằng tay không bị ảnh hưởng; dòng này đính chính câu ấy.
- E6 so với bản bỏ bước khớp nhưng còn hai câu đọc của hàng này: đọc các dòng còn chờ của lần nạp đang mở, và đọc lại căn còn chờ khi xong.
  Phần thêm so với nhánh chính nằm ở `evidence/toc-do-tep-lon.md`.
- Một lần nạp có thể còn nhớ một danh sách rỗng (`left`) khi căn chờ chỉ vì dòng của chính tệp ấy. Không căn nào khớp khác đi và không màn
  nào đọc nó.
- Nền của vòng 4: nhánh DT-11 ở `76135b024`, đã chứa nhánh chính `9c899d126` (NT-J và NT-S) và hàng gỡ Postgres (#429).
- Nền của vòng 5: nhánh chính `09a07a378` (đã có DT-11) và hàng `bang-hang-du-cot` ở `f5540d765`, vì hàng ấy đứng trước và sửa cùng vùng
  `company-config`. Hàng này chỉ đẩy lên khi hàng ấy đã vào nhánh chính.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-25:
  - Ngoài-1: Luật tìm căn chờ theo mã nằm ở hai chỗ trong mã; sửa một chỗ mà quên chỗ kia thì lần nạp có thể giữ nhầm căn và bỏ một dòng.
  - Ngoài-2: Hai tệp nạp dở cùng cần một nhà rồi lần lượt bị hoàn tác: căn viết bằng mã khác vẫn chờ, người bấm «Khớp với danh mục» là xong.
  - Ngoài-3: Bài kiểm bước tìm các dòng sắp ghi chỉ đếm số dòng đọc, chưa chứng minh bước ấy tìm đúng.
  - Ngoài-4: Chưa thử cảnh nối dự án cho căn có từ trước lúc mở tệp, dù mô tả phép đo nói đã thử đủ.
  - Ngoài-5: Phần nạp tệp đọc thẳng bảng của danh mục và của căn chờ, chưa đi qua cửa chung của hai phần ấy.
  - Ngoài-6: Chú thích trong mã về lúc nào một căn phải chờ đã cũ với việc gán dự án và hoàn tác.
  - Ngoài-7: Cùng lỗi với Ngoài-2, do hai lượt soát tìm ra.
  - Ngoài-8: Lưới «mọi câu đỏ đều có phép phá» bỏ qua 15 trên 27 câu mà không báo.
  - Ngoài-9: Một ca hoàn tác không kiểm rằng lần nạp thứ ba đã đăng tin, nên có thể đạt dù cảnh ấy không xảy ra.
  - Ngoài-10: Cảnh tệp có cột dự án cùng một nguồn dự án khác được kiểm bằng ngữ cảnh mà màn nạp không gửi.
  - Ngoài-11: Ca «khớp lúc xem trước vẫn giữ sau hoàn tác» chạy một lần hoàn tác không cầm căn đang xét.
  - Mất dòng khi Quản trị sàn gán dự án giữa lúc tệp trên 200 dòng đang ghi: một dòng cho mỗi căn được gán, do hàng này gây ra khi mã đầu là
    mã mới.
  - Mất dòng khi có người bấm «Khớp với danh mục», nạp danh mục hay đi qua cửa cùng loại giữa lúc ghi: có thể một dòng cho mỗi nhà, như bản
    trước hàng này.
