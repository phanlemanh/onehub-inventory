# Bấm quay lại giữ bộ lọc

## Người dùng thấy gì

| Màn | Trước hàng này | Sau |
| --- | --- | --- |
| Căn chờ khớp, đã chọn tình trạng | Mất bộ lọc, địa chỉ cũng bị xoá, tải lại không lấy lại được | Còn bộ lọc |
| Căn chờ khớp, đã bỏ lọc | Bộ lọc cũ hiện lại | Vẫn không lọc |
| Bảng hàng, đã chọn trạng thái | Hiện đủ 60 căn trong khi địa chỉ ghi đang lọc (đúng ra 8); tải lại thì đúng | Còn bộ lọc |
| Bảng hàng, đã bỏ lọc | Bộ lọc cũ hiện lại, còn 8 căn | Vẫn không lọc |
| Bảng hàng đang lọc, bấm mục «Bảng hàng» ở thanh điều hướng | Địa chỉ hết lọc mà danh sách vẫn 8 căn | Đủ 60 căn, khớp địa chỉ |

Bốn dòng đầu đã bấm thử ngày 27/12/2026 lúc 01:50 ở `ff012afb9`, khổ 1440; dòng cuối lúc 06:07 ở `3da7535b7`, khổ 360 và 1440.

## Bấm thử các đường ở lại Bảng hàng

Kho mẫu có 60 căn, 8 căn «Chưa đủ để rao». Lưới ở 1440 vẽ trước 30 dòng, nên bài đo phải đếm đủ căn chứ không đếm phần đã vẽ.

| Đường, rồi quay lại | Kết quả hôm nay | Vào tiêu chí |
| --- | --- | --- |
| Đã chọn lọc, tìm một căn ở ô tìm trên đầu | Địa chỉ ghi lọc, nút và danh sách không lọc. Lỗi ở 360 và 1440 | AC-6 |
| Đã bỏ lọc, tìm một căn | Địa chỉ không ghi lọc, danh sách còn 8 căn. Lỗi ở cả hai khổ | AC-6 |
| Đã chọn hoặc đã bỏ lọc, mở góc nhìn đã lưu | Như hai dòng trên. Lỗi ở cả hai khổ | AC-6 |
| Bấm «Tất cả hàng» ở cột thứ hai khi đang lọc trạng thái (1440) | Đúng; không thêm bước nào nên quay lại là rời màn | không |
| Bấm mục «Bảng hàng» ở thanh điều hướng | Địa chỉ hết lọc mà danh sách vẫn 8 căn. Lỗi ở cả hai khổ | AC-10 |
| Bấm mục «Bảng hàng», chọn trạng thái khác | Địa chỉ ghi bộ lọc trước, danh sách theo bộ lọc sau (24 căn thay vì 8). Lỗi ở cả hai khổ | AC-10 |

Ca cuối chạy cả trên `main` `5ef09a580`, khổ 1440: cũng lỗi. Lỗi có từ trước PR 438; NQ-B đo sót đường này.

Tìm một toà, và «Tất cả hàng» khi đang lọc theo nơi: lúc viết thiết kế chưa bấm thử được, sau đo trên mã cũ thì cũng lỗi, xem bảng dưới.

## Chiều đỏ trên mã trước hàng này

Đo ngày 27/12/2026 lúc 07:08 tới 07:15, mã sản phẩm của `3da7535b7`, bài của hàng này, chạy trong một bản sao riêng của kho.

| Tiêu chí | Số ca | Đỏ | Câu đỏ |
| --- | --- | --- | --- |
| AC-3, AC-4 | 8 | 8 | «Back: not what was left» |
| AC-6 | 13 | 13 | «Back: not what was left» |
| AC-10 | 6 | 6 | năm ca «list does not match the address», ca giữ chữ «typed note lost» |

Sáu ca ban đầu đỏ vì bài viết sai, không phải vì lỗi sản phẩm: bốn ca ở 360 bấm vào nút không hiện, hai ca lọc bằng chữ khớp mọi căn. Đã sửa
bài và chạy lại trước khi tính vào bảng. Nhóm Căn chờ khớp không chạy lại ở lượt này; chiều đỏ của nó nằm ở phép phá.

Chiều đỏ của cách nhớ địa chỉ: đếm lần ghi lệch nhịp với bộ định tuyến thì `tests/bam-quay-lai/typing.test.tsx` đỏ với câu «the box typed in was
drawn anew at z». Ca phá tương ứng có trong `rang/faults.py`, cả bản đơn vị lẫn bản trình duyệt. `useReducer` không còn là chỗ bài này canh: từ lúc
lần ghi cuối được nhớ cạnh lưới, không thứ tự nào ta biết phân biệt được nó với `useState`; nó ở lại vì là lối an toàn hơn.

Bảy đường rời hồ sơ khi có chữ chưa lưu, đo trên mã cũ: chỉ mục «Bảng hàng» ở thanh điều hướng còn giữ chữ. Sáu đường kia đã mất chữ từ trước,
là giới hạn đã ký ở `_acceptance/canh-mot-khoi-mot-kieu/`; hàng này không đổi chúng.

## Chạy phép đo trên máy này

- Bộ trình duyệt của hàng: một worker, không chạy cùng lúc với bộ khác. Trọn bộ 59 ca mất 6,6 phút (27/12/2026, 07:55 tới 08:02).
- `make check` chạy với `VITEST_MAX_WORKERS=6` và một vòng nền chỉ đọc `_acceptance/`, 30 giây một lượt, có hạn giờ, tắt trước `make e2e`. Hai bài chép
  hồ sơ trong `tools/proof_gate` quá hạn 20 giây khi hồ sơ không còn trong bộ đệm đĩa. Cách này không bỏ bài và không nới hạn. Phiên NQ-C đo
  ngày 27/12/2026: hai bài còn khoảng 3 giây, hai lượt liền xanh.

## Gốc lỗi

Màn ghi bộ lọc thẳng vào địa chỉ, không qua máy chủ. Khi quay lại, Next đưa lại bản trang đã đọc lần đầu, kèm bộ lọc của lần đầu.
Màn mở theo bản cũ ấy, không theo địa chỉ đang hiện.

Quét cả kho: mọi chỗ gọi `history.replaceState`, `history.pushState`, `pushAddress` giao với mọi trang đọc `searchParams`.

| Màn | Lúc mở đọc từ đâu | Dính? |
| --- | --- | --- |
| Căn chờ khớp | bản máy chủ đưa | có |
| Bảng hàng, bộ lọc | bản máy chủ đưa | có |
| Hồ sơ đang mở | địa chỉ đang hiện | không |
| Hộp thư | địa chỉ đang hiện | không |
| Liên hệ | bản máy chủ, nhưng đổi loại là đi theo liên kết | không |
| Đã gửi, Nhật ký, Đăng nhập | bản máy chủ, không ghi địa chỉ | không |

## Cách sửa

**Căn chờ khớp.** Một khối nhỏ phía trình duyệt đọc tình trạng từ địa chỉ đang hiện rồi đưa vào màn. Màn không đổi. Đã có bản nháp.

**Bảng hàng.** Cùng một cách: một khối phía trình duyệt, đứng trong `GridVisits` và bọc `InventoryGrid`.

- Mỗi lần lưới được dựng mới, khối đọc địa chỉ đang hiện một lần bằng `useSearchParams` (không đọc `window.location`: lúc đang chuyển
  trang nó còn là địa chỉ cũ), rồi tính bộ lọc mở lưới và các giá trị của ô lọc.
- Phép tính dùng lại ba hàm thuần trang đang dùng: `inventoryFiltersFrom`, `inventoryOpeningFor`, `geoFiltersFor`. Trang và khối gọi chung
  một hàm ghép, nên chỉ có một luật lọc.
- `GridVisits` vẫn nhận bộ lọc của máy chủ để quyết khi nào dựng lưới mới. Lần đọc đầu hỏng rồi đọc được thì `GridVisits` dựng lưới mới,
  nên khối đọc lại địa chỉ với cây dự án đã có (AC-8).
- Bấm lại mục đang sáng: lưới mở lại theo địa chỉ của chính mục ấy, tức nơi đang chọn hoặc đủ căn (AC-7). Không lấy bộ lọc máy chủ đưa: đổi hay
  bỏ lọc tại chỗ không đọc lại trang, nên bản ấy có thể là bộ lọc người dùng đã bỏ. Người soát bản cuối tìm ra chỗ này ngày 27/12/2026.
  Khi chưa đổi lọc gì từ lúc lưới mở, hay từ lần đọc trang sau đó, lưới giữ nguyên cho tới lúc liên kết của mục ấy đưa địa chỉ mới tới. Nếu lưới ghi trước thì bước đang đứng
  mất bộ lọc, và Quay lại nhảy qua nó. Riêng mục dự án mang theo trạng thái trong liên kết, nên có lúc liên kết trỏ đúng địa chỉ đang đứng và không
  đưa gì mới tới: lưới mở dự án ấy ngay, trừ khi trang được đọc cho đúng địa chỉ này. Lượt đo trên trình duyệt ngày 28/12/2026 tìm ra chỗ này. Địa chỉ còn chữ gõ ở ô lọc cột cũng vậy: lưới mở mục ấy ngay, vì lúc mở lại nó không giữ chữ đã gõ và sẽ
  ghi địa chỉ còn sót trạng thái. Lượt rà mọi lối vào cùng ngày tìm ra chỗ này; trước hàng này nó đã có ở địa chỉ mở thẳng. Ở hai trường hợp mở ngay ấy, khối tự thêm
  bước lịch sử cho mục được bấm, nên Quay lại lần nữa vẫn về danh sách đang lọc như mã cũ. Bảng so ngày 28/12/2026 thấy bản trước làm mất bước này; bài
  trình duyệt không thấy vì nó đếm độ dài lịch sử, mà sau Quay lại thì bước mới thế chỗ bước tiến nên độ dài không đổi. Trang đọc cho đúng địa chỉ đang
  đứng thì không thêm bước, cũng như mã cũ.
- Câu báo căn không còn trên Bảng hàng chỉ hiện khi địa chỉ đang hiện ghi đúng căn ấy, cùng lý do. Lưới sắp nhường chỗ cho địa chỉ khác thì không
  nói, để mỗi lần tới chỉ báo một lần.
- Khối vẽ `InventoryGrid` với đúng các giá trị trang đưa, chỉ thay bộ lọc. Lúc dựng tôi bỏ cách «nhận lưới làm phần tử con»: trang chạy ở máy
  chủ, nên trình duyệt không chắc đọc được phần tử con để đưa bộ lọc vào. `tests/inventory-page.test.tsx` vì vậy tìm khối mới thay cho lưới; lời đòi
  của bài không đổi.
- Ngăn hồ sơ ghi địa chỉ mà bộ định tuyến không biết, nên nó báo mỗi lần ghi (`onRecordAddress` trong `record-panel.tsx`). Nhờ vậy «ở lại» trả về
  đủ địa chỉ, có cả hồ sơ đang mở.
- Người dùng sang một địa chỉ khác của Bảng hàng mà lưới không tự ghi (mục «Bảng hàng», hay nút quay lại) thì `GridVisits` dựng lưới mới, kể cả
  khi bộ lọc máy chủ đưa không đổi. Hôm nay nó chỉ xét bộ lọc máy chủ đưa, nên bỏ sót AC-10. Phép so địa chỉ phải tính cả ô lọc của cột.
  Trang đọc lại ở cùng địa chỉ thì vẫn giữ lưới cũ. Mục lọc tại chỗ ở cột thứ hai báo địa chỉ của nó cho `GridVisits` như một địa chỉ lưới tự
  ghi, nên cách sắp xếp không mất.
- Đang gõ dở trong hồ sơ thì việc dựng lưới mới ở AC-10 đi qua `leaveOpenRecord`, câu hỏi có sẵn của hồ sơ. Chọn ở lại thì lưới giữ nguyên và
  địa chỉ được ghi lại theo bộ lọc đang có.
- Quay lại chỉ để đóng một hồ sơ thì không dựng lưới mới: bộ lọc vừa chọn không mất. Bước vừa tới được ghi bộ lọc đang có vào địa chỉ, nên
  danh sách và địa chỉ luôn là một.
- Bước nào «chỉ khác nhau ở hồ sơ đang mở» thì đọc từ dấu trên chính bước ấy (`gridStretch` trong trạng thái của bước lịch sử), không so chữ địa chỉ:
  hai bước khác nhau có thể cùng địa chỉ. Hồ sơ mở, đóng, hay sang căn khác thì chép dấu sang bước mới. Bước do bộ định tuyến tạo không có dấu nên mở
  đoạn mới. Ai tới một bước đã có dấu thì nhận dấu ấy, nên tải lại trang hay từ màn khác về vẫn đúng.
- Trang đọc lại sau khi lưu thì bộ định tuyến xoá dấu của bước đang đứng. Khối nhận ra vẫn là bước ấy nhờ khoá của bước (`navigation.currentEntry.key`);
  trình duyệt cũ không có khoá này thì khối tự đếm số lần cửa sổ sang bước khác.
- Mọi bộ lọc của Bảng hàng là một trang với Next. Proxy cất sáu chữ mà lưới tự đọc ra khỏi địa chỉ Next thấy, và đưa cho trang trong một tiêu đề của yêu
  cầu, nên lần đọc lại sau khi đổi lọc tại chỗ không làm Next có hai trang khác nhau. Địa chỉ tìm một căn (`unit`) đi nguyên vẹn,
  vì máy chủ phải mở hồ sơ của căn ấy mỗi lần được hỏi. Lỗi ấy có trên `main` từ trước hàng này. Lý do, các lối đã bỏ
  và giá ở `wiki/decisions/0111-bang-hang-di-qua-proxy.md`; chủ kho chọn lối này ngày 27/12/2026.
- Trang đưa địa chỉ đầy đủ thẳng cho lưới (`address`), nên lần vẽ đầu ở máy chủ đã lọc đúng.
- Bước do liên kết trong trang tạo (nhảy tới nội dung) không có trạng thái. Khi quay về bước ấy, khối cho nó trạng thái của bước đang đứng, vì với
  bộ định tuyến nó vẫn là một trang.
- Đang mở góc nhìn đã lưu, hoặc góc nhìn không còn: khối không tính gì, như trang hôm nay.
- Vào hoặc rời một góc nhìn đã lưu thì địa chỉ tới trước nội dung trang một nhịp. Trong nhịp ấy `GridVisits` chưa quyết gì; trang tới rồi mới
  dựng lưới. Bài trình duyệt tìm ra chỗ này: không đợi thì quay lại từ góc nhìn vẫn thấy đủ căn dù địa chỉ có lọc.
- Bộ định tuyến nghe `popstate` trước mọi mã của trang rồi vẽ ngay, kể cả khi trang đăng ký `capture` (đo trên Chromium 158, 27/12). Khung chung
  (`src/components/candidate/page-moves.ts`) nghe trước nó. Vì vậy `GridVisits` nghe Lùi, Tiến qua `hearMovesFirst`, vai `address`, và sửa địa chỉ của
  bước trước khi bộ định tuyến đọc. Mọi trình duyệt đi chung một đường; nhánh riêng cho trình duyệt không có Navigation API đã bỏ.
- Hồ sơ còn chữ gõ dở thì khung hỏi, không phải khối này. Trình duyệt đã sang bước kia, khung đưa về rồi mới hỏi. Trong lúc ấy `isAwayFromPage()` là
  thật và địa chỉ không phải của người dùng: khối không nghe bước ấy, không ghi dấu, không ghi bộ lọc. Khối chỉ còn tự hỏi khi hai bước cùng mở một hồ
  sơ mà danh sách khác nhau, vì với khung đó là cùng một thứ đang mở.
- `isAwayFromPage()` là `false` chỉ nói khung không còn đưa ai về, không nói họ đã về. Danh sách đọc thêm địa chỉ: còn ở
  bước của người khác thì bộ lọc vừa chọn vẫn nợ lại, và ghi ở lần đầu cửa sổ đứng đúng bước của danh sách. Không thao tác
  nào chờ lời báo ấy. Câu hỏi của danh sách, câu trả lời đến muộn và lời báo của khung hồ sơ cũng theo luật này.
- Bấm một mục thì danh sách đổi ngay, còn địa chỉ đổi khi trang của mục tới. Quay lại trong khoảng ấy thì danh sách dùng địa chỉ có trước khi
  bấm (`before` ở `grid-visit.tsx`) và mở lại theo bước về: đổi ý sớm hay muộn đều thấy bộ lọc cũ.
- Khung quên việc «đang đưa về» khi khung hồ sơ được dựng lại, mà chọn một bộ lọc lúc ấy có thể dựng lại hồ sơ trước khi trình duyệt về tới nơi. Vì
  vậy khối tự nhớ tới bước kế (`isTakenBack` ở `grid-visit.tsx`): không thì bộ lọc vừa chọn ghi đè lên bước kia.
- Đổi bộ lọc đúng lúc khung đang đưa về thì `use-filter-address.ts` hoãn lần ghi và ghi bù khi đã về. Khung không báo «đã về»; khối nghe thêm ở vai
  `step`, vai được gọi trước cả câu hỏi, rồi đợi mọi người nghe xong mới đọc lại. Chỉ ghi bù khi đủ ba điều: đã có một lần ghi bị hoãn, khung nói
  người dùng không còn ở bước khác, và địa chỉ đúng là địa chỉ lưới ghi sau cùng. Thiếu điều thứ ba là người dùng đã đi tiếp: lần ghi bị bỏ.
  Bảng hàng rời màn thì thôi nghe, lần ghi bị bỏ theo. Không việc nào khác chờ khung nói «đã về»: danh sách đổi ngay khi chọn.
- Bấm Quay lại lần nữa khi câu hỏi đã hiện thì khung thả cho đi, chữ gõ dở mất. Khối không hỏi thêm: bước nào rời hồ sơ đang mở thì khung đã hỏi,
  hoặc không có gì để hỏi. Nếu bước ấy vẫn mở đúng hồ sơ ấy trên một danh sách khác thì khung tưởng người dùng đã về và giữ bước lại, không báo ai.
  Khối so địa chỉ với danh sách đang hiện; lệch thì báo lại bước ấy cho mọi người nghe, kể cả bộ định tuyến, rồi tự hỏi như ở bước cùng hồ sơ.
- Trình duyệt không cho biết đang ở bước nào (Safari trước 26.2) thì khung coi mọi bước là một lần Lùi. Còn chữ gõ dở mà bấm Tiến, hoặc lùi nhiều bước
  một lần, thì khung có thể đưa về sai bước; Bảng hàng có thể thôi ghi bộ lọc vào địa chỉ tới lần Lùi, Tiến hay tải lại kế tiếp. Đây là giới hạn khung
  đã khai, hàng này nhận cùng giới hạn (giám sát phán ngày 29/12/2026).
- `GridVisits` giữ trạng thái bằng `useReducer`, không bằng `useState`. React vẽ thử trang ở địa chỉ mới rồi có thể bỏ bản vẽ ấy khi người dùng bấm
  phím kế tiếp; `useState` tính sẵn lần đổi kế từ bản vẽ đã bỏ, nên địa chỉ lưới tự ghi bị coi là người dùng sang nơi khác và ô đang gõ mất.
  `make e2e` ngày 27/12/2026 tìm ra chỗ này ở `tests/e2e/sheet.spec.ts` (360, 414, 1024). `tests/bam-quay-lai/typing.test.tsx` tái hiện nó.

Hai hướng đã bỏ:

- Ghi địa chỉ qua máy chủ: mỗi phím gõ ở ô lọc là một lần đọc lại trang, chậm, và đảo quyết định đã có.
- Đọc lại trang mỗi lần quay lại: màn hiện sai trước rồi mới đúng, và mất chữ đang gõ trong hồ sơ.

## So hai bản trên trình duyệt

Ngày 28/12/2026, 32 tình huống, mỗi ca ba lần ở mỗi bản: bản trước hàng này và bản sửa, cùng nền, cùng dựng bằng `next build`, Chromium, 1440.
30 tình huống so được trọn; hai tình huống còn lại chỉ bản sửa chạy hết, vì bản trước không có câu hỏi «Ở lại» hay «Bỏ» của AC-10.

- Sang màn khác rồi quay lại: bản trước mất bộ lọc ngay lúc tới (60 căn, địa chỉ vẫn ghi lọc), bản sửa giữ 8 căn.
- Mở hồ sơ, đổi bộ lọc, tải lại trang, rồi Quay lại: bản trước về 60 căn, bản sửa giữ 8. Không tải lại thì cả hai giữ.
- Trang đọc lại dữ liệu mà không tải lại: cả hai giữ danh sách; ở bản trước địa chỉ mất bộ lọc. Ca này gọi thẳng `router.refresh()` từ bài đo,
  không qua một nút của màn, nên không đưa lên trang trình chủ kho.
- Vừa chọn trạng thái rồi bấm lại dự án đang sáng: bản sửa giữ dự án và bỏ trạng thái (36 căn), bản trước bỏ cả hai (60 căn).

Mô hình trong `tests/bam-quay-lai/` không thay được trình duyệt khi nói về bản trước: nó từng báo rằng trang đọc lại dữ liệu cũng làm bản
trước mất bộ lọc, và trình duyệt bác điều ấy. Hồ sơ đang mở hay đã đóng cũng chỉ tin trình duyệt.

## Chỗ nào đang gõ mà ô có thể bị dựng lại

Quét ngày 27/12/2026. Trong `src/`, chỉ `GridVisits` dựng lại một phần màn khi địa chỉ đổi, và chỉ Bảng hàng dùng nó.

| Đang gõ ở đâu | Có ghi địa chỉ khi gõ | Phép đo |
| --- | --- | --- |
| Ô lọc cột chữ, cột toà, cột giá ở lưới | có, từng phím | trình duyệt, 1440: bản sửa xanh; bản trước khi sửa: ô căn và ô toà đỏ 2/2 lượt, ô giá đỏ 1/2 lượt |
| Ô lọc trong ngăn lọc ở 360 | có, từng phím | trình duyệt, 360: bản sửa xanh; bản trước khi sửa đỏ 2/2 lượt |
| Ô tìm trên đầu, mở ngay sau khi gõ ô lọc | không, chỉ khi chọn | đọc mã; một ca trình duyệt xanh ở cả hai bản nên không tính là bằng chứng, đã bỏ |
| Ô đang sửa trên lưới, mở ngay sau khi gõ ô lọc | không | đọc mã; một ca trình duyệt xanh ở cả hai bản nên không tính là bằng chứng, đã bỏ |
| Căn chờ khớp | có, nhưng lọc bằng nút, không có ô gõ | đọc mã |
| Danh bạ, Hộp thư | không dựng lại theo địa chỉ | đọc mã |

Ca trình duyệt phụ thuộc nhịp gõ: chữ không khớp căn nào, mỗi phím 15 tới 40 ms, máy không bị làm chậm. Làm chậm máy bốn lần thì bản trước khi
sửa cũng xanh, nên đừng thêm việc làm chậm vào ca này. Bằng chứng không phụ thuộc nhịp là `tests/bam-quay-lai/typing.test.tsx`. Trên mã có
lỗi, chín lượt chạy cả bốn ca ngày 27/12/2026 cho số ca đỏ 2, 3, 2, 2, 2, 1 (mỗi ca gõ một vòng), rồi 3, 1, 2 (mỗi ca gõ hai vòng): lượt nào
cũng có ca đỏ, nhưng từng ca chỉ bắt được khoảng một nửa. Vì vậy phép phá chạy cả bốn ca, mỗi ca hai lần. Trên bản sửa,
ca `tests/e2e/sheet.spec.ts` từng đỏ chạy lặp 40/40 xanh (bốn khổ, mỗi khổ mười lượt) cùng lúc với bộ trình duyệt của hàng, 11:12 ngày 27/12/2026.

## Lưới mới dựng lên thì cái gì phải còn

Bấm «Bảng hàng» lúc đang lọc tại chỗ thì trang không được đọc lại, và danh sách phải mở theo địa chỉ mới. Trước hàng này lưới ở nguyên
(danh sách sai), nên những gì lưới giữ cũng ở nguyên. Soát ngày 28/12/2026, mỗi dòng đo bằng cùng một bài trên hai mã, trừ dòng ghi «đọc mã»:

| Thứ đang có trong lưới | Trước hàng này | Sau hàng này |
| --- | --- | --- |
| Mã gõ dở ở dòng thêm căn | còn | còn; nay còn cả khi bấm «Tất cả hàng» hay một dự án |
| Ô đang sửa mà còn hỏi: giá không hiểu được, giá đổi nhiều chờ xác nhận | còn | còn; danh sách chờ, như khi bấm thẻ loại hình |
| Giá vừa lưu, hoặc đang trên đường lưu | hiện đúng | hiện đúng: vẫn là lưới ấy |
| Ô lọc đầu cột | chữ gõ là bộ lọc | bỏ cùng bộ lọc, đúng yêu cầu |
| Nhiều dòng đang dán, các căn đang chọn để gửi khách | còn (đọc mã) | còn: nằm ngoài lưới (đọc mã) |

Ô trong danh sách đang hỏi mà bấm Quay lại thì người dùng được đưa về đúng bước đang đứng, nên bước kia giữ nguyên bộ lọc. Trình duyệt không
cho biết vị trí của bước thì bước kia bị ghi đè. Hồ sơ cũng có chữ gõ dở thì khung hỏi trước; chọn «Bỏ» là chữ trong hồ sơ mất, còn danh sách vẫn
đứng yên tới khi ô ấy được trả lời.

Bấm «Bảng hàng» xong, những gì danh sách đang có ra sao (đọc mã; chưa đo trên trình duyệt):

| | Trước hàng này | Sau hàng này |
| --- | --- | --- |
| Các căn đã chọn để gửi khách | còn | còn |
| Chỗ cuộn, ô đang chọn, cách sắp xếp, nhóm | còn, vì danh sách không đổi | về đầu: danh sách mở lại như mới vào |
| Cột ẩn, hiện | còn | về như lúc mới mở |
| Hồ sơ đang mở, không có chữ chưa lưu | còn mở, địa chỉ không ghi hồ sơ | đóng; Quay lại thì mở lại |

Cách chọn: **trang không đọc lại thì lưới ở nguyên, chỉ phần danh sách mở lại theo địa chỉ**, như khi bấm lại mục đang sáng. Trang đọc
lại thì dựng lưới mới, như trước hàng này. Nhờ vậy đường lưu của ô không đổi dòng nào. Mã gõ dở ở dòng thêm căn do phần bọc lưới giữ;
dòng ấy tìm căn theo mã trong cả danh bạ, không theo dự án đang mở, nên chữ còn lại không tạo căn ở nhầm dự án (có bài).

Cách đã bỏ: dựng lưới mới rồi mang những gì đã lưu sang lưới ấy. Người soát mới thấy cách này có thể để người dùng ghi đè giá người
khác vừa đổi mà không được báo, vì số phiên bản mang sang đi trước con số đang hiện.

## Tệp chạm

| Tệp | Việc |
| --- | --- |
| `src/app/(app)/inventory/page.tsx` | bọc lưới bằng khối mới |
| một tệp mới trong `src/modules/listings/ui/`, và `index.tsx` | khối đọc địa chỉ |
| `src/modules/listings/ui/grid-visit.tsx` | dựng lưới mới khi địa chỉ đổi mà không do lưới ghi; dấu của từng bước lịch sử |
| `src/modules/listings/ui/inventory-grid.tsx`, `addressed-grid.tsx`, `use-filter-address.ts` | lưới ở nguyên đọc lại bộ lọc của địa chỉ mới; giám sát cho phép sửa `inventory-grid.tsx` ngày 28/12/2026; hàng khác đang sửa cùng tệp, ở những dòng khác |
| `src/modules/listings/ui/add-row.tsx`, `src/components/templates/app-shell/place-change.tsx` | chữ gõ dở sống qua lần mở lại; phần bọc báo cho danh sách mở lại |
| `visit`, `orders`, `pace`, `typing`, `history` trong `tests/bam-quay-lai/` | lưới giả nhận cả việc mở lại tại chỗ. 17 ca của bốn tệp đầu đổi lời đòi, từ «lưới mới» sang «danh sách mở lại, vẫn lưới cũ»; 10 ca `history` giữ nguyên |
| `src/proxy.ts`, `src/modules/listings/inventory-address.ts` (mới) | cất sáu chữ khỏi địa chỉ Next thấy, đưa cho trang |
| `src/components/candidate/record-panel.tsx`, `src/modules/listings/ui/use-filter-address.ts` | báo địa chỉ hồ sơ; không ghi đè khi lưới sắp thay |
| `src/components/candidate/data-region.tsx` | một dòng xuất tín hiệu ấy qua cửa chung, không đổi hành vi; giám sát cho phép ngày 27/12/2026 |
| `src/modules/listings/ui/use-geo-place.ts` | báo địa chỉ của mục lọc tại chỗ; sau khi bấm một mục khác, được ghi địa chỉ lại ngay khi trang rời địa chỉ lúc bấm |
| `src/app/(app)/settings/company-layer/page.tsx` | dùng khối mới |
| một tệp mới trong `src/modules/company-config/ui/`, và `index.ts` | khối đọc địa chỉ |
| mười một bài cũ có dựng trang Bảng hàng, gồm `tests/hop-hoi/boxes.tsx` của PR 460 | thêm bản giả của `next/headers`; lời đòi giữ nguyên |
| `tests/mot-khoi-mot-kieu/declared.ts` | khai năm chỗ ghi địa chỉ của hàng, mỗi chỗ một lý do |
| `tests/e2e-db/bam-quay-lai.spec.ts` (mới), `tests/bam-quay-lai/**` (mới) | bài của AC-1 tới AC-8 và AC-10 |
| `tests/e2e-db/don-mot-kieu.spec.ts`, `tests/e2e/nut-luu-dung-cho.spec.ts`, `tests/don-mot-kieu/call-memory.test.tsx`, `tests/don-mot-kieu/pending-address.test.ts`, `tests/company-layer-route.test.ts` | ba bài siết, và hai bài cũ theo tên khối mới |

Bài cũ đổi lời đòi: `pending-address.test.ts` hôm nay đòi màn mở theo bản máy chủ, tức đòi đúng cách gây lỗi. Bài đổi sang đòi màn mở theo
địa chỉ đang hiện. `company-layer-route.test.ts` chỉ đổi tên khối.

## Vì sao bài cũ không thấy lỗi này

- Bài cũ mở màn bằng địa chỉ mới hoặc tải lại; cả hai đều để máy chủ đọc lại nên hai bên luôn khớp.
- Các ca trình duyệt có bấm quay lại đều không đổi bộ lọc trước đó.
- Bài đơn vị tự đưa bộ lọc đúng vào màn.

Luật cho bài mới: ca nào cũng so ba thứ với nhau (địa chỉ, chữ trên nút, số dòng), và ca lỗi phải đỏ trên mã trước hàng này.

## Hai bài của hàng khác đổi tên

Tên đổi vì đòi hỏi của bài đổi theo sản phẩm. Hồ sơ nào so tên bài với một commit trước hàng này sẽ thấy hai tên cũ mất.

| Tệp | Tên cũ | Tên mới |
| --- | --- | --- |
| `tests/don-mot-kieu/call-memory.test.tsx` | `$from · the person $turn: look first, nothing sent` | `$from · the person $turn: look first, nothing kept twice` |
| `tests/don-mot-kieu/pending-address.test.ts` | `the page hands the word to the screen, the first of a repeated one` | `the screen opens with the word of the address on show, the first of a repeated one` |
