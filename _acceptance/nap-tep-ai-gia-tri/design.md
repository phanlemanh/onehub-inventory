# NT-J `nap-tep-ai-gia-tri` — thiết kế

22/12/2026, đọc và đo trên main `aa56d4bde`. Thay nháp của dãy U. Mã thử đã gỡ; chưa gọi API thật lần nào.

## Đọc trước

1. **Hơn bốn phần mười câu hỏi giá trị chỉ vì từ điển chung thiếu từ.** 55 tệp, cột ghép đúng: hôm nay hỏi 247 nhóm chữ, 4,49 mỗi tệp. Thêm 46 từ ở ba cột
   Nội thất, Loại nhà, Hướng thì còn 141 nhóm, 2,56 mỗi tệp.
2. **Cái lợi nằm ở tệp đầu của mỗi sàn.** Người đã trả lời một chữ thì sàn nhớ, tệp sau không hỏi. Vì vậy chữ nào đọc sai thì đắt, như trạng thái và chữ viết tắt, thì để người trả lời một lần.
3. **Phần AI để lại.** Muốn AI đoán nghĩa phải nới luật gửi của quyết định 0082. Chỉ chữ viết tắt là đủ an toàn để gửi: 9 trong 247 nhóm. Phần này còn tốn tiền `make eval`.

## Số đo

Lệnh: `NODE_OPTIONS=--conditions=react-server npx tsx _acceptance/nap-tep-ai-gia-tri/do/dem-ntj.ts`. Kết quả từng lối ở `do/*.txt`.

| Lối | Nhóm còn hỏi | Mỗi tệp | Bài đã ký phải sửa |
|---|---|---|---|
| Hôm nay | 247 | 4,49 | 0 |
| **46 từ ở ba cột (khuyên)** | **141** | **2,56** | **3 ca, một tệp** |
| 52 từ: thêm trạng thái và phí | 114 | 2,07 | 10 ca, ba tệp |
| 52 từ và 7 chữ viết tắt loại nhà | 106 | 1,93 | 19 ca, năm tệp; đọc mã thấy thêm 8 ca Postgres và 1 bài trình duyệt |

- Số ca lấy từ lượt chạy bài thường (64 tệp). Bài Postgres và trình duyệt chưa chạy vì máy đang chấm hàng khác; đọc mã thì lối khuyên không chạm chúng.
- Cả bốn lối cho cùng một băm của bước ghép cột và lời gọi AI: `fbc0685d20ea0759`. Băm từng tệp ở mã gốc: `do/bam-goc.json`.
- Trong 141 nhóm còn lại, 42 là chữ đã giao dịch ở cột trạng thái, việc của NT-S.
- 54 trong 55 tệp là tệp giả, nên tỉ lệ này không phải tỉ lệ ngoài đời. Tệp theo dạng thật vẫn hỏi 6 câu, cả 6 là chữ viết tắt.

## Bảng từ

Không kể hoa thường, dấu tiếng Việt và dấu câu, đúng cách gộp chữ của NT-C2. Từ chỉ có nghĩa ở đúng cột của nó.

| Cột | Từ | Đọc thành |
|---|---|---|
| Nội thất (12) | Đầy đủ, Full, Fully, Fully furnished | Đầy đủ nội thất |
| | Partly, Part | Một phần nội thất |
| | Không, No, None, Bare, Unfurnished, Thô | Không nội thất |
| Loại nhà (12) | Villa, Twin villa, Biệt thự đơn lập, Biệt thự song lập | Biệt thự |
| | Townhouse, Nhà phố liền kề | Nhà phố |
| | Apartment, Apt, Penthouse, Studio | Căn hộ |
| | Land, Đất nền | Đất |
| Hướng (22) | South, North, East, West, South East, North East, South West, North West | hướng tương ứng |
| | SE, NE, SW, NW, E, W, S | hướng tương ứng |
| | ĐN, ĐB, TN, TB, Đ, T, B | hướng tương ứng |

Nguồn: câu hỏi mà 55 tệp thử còn để lại; riêng «South West» thêm cho đủ tám hướng.

### Để ngoài, và vì sao

- **«Còn», «Còn hàng», «Available», «Active» ở cột trạng thái (25 nhóm).** Dòng có «Còn» mà ô khác ghi «đã bán» hôm nay bị hỏi. Thêm từ này vào bảng thì căn tự lên Đang bán, và dòng dán vào không còn
  bị giữ lại. Một bài đã ký của NT-C3 đang ghim đúng chỗ ấy.
- **LK, LK góc, LK-XK, NP, SH, SL, TL (8 nhóm).** Có lẽ là liền kề, liền kề góc, liền kề xẻ khe, nhà phố, shophouse, song lập, tứ lập, nhưng hai kho không có nguồn viết nào. Thêm vào thì phép
  đo đã ký của NT-C2 («lần đầu hỏi 6, lần hai hỏi 0») mất ý nghĩa.
- **«Đã gồm», «Chưa gồm» (2 nhóm).** Trong ba tệp có chúng, chữ này nói về phí quản lý toà nhà, không phải thuế phí của giá chào. Đọc sai thì số «Về tay» sai.
- «N» (Nam hay North), «Cơ bản», «Basic», «CB», «Cao cấp», «House», «Nhà hẻm», «Biệt thự mini», «Phòng trọ»: mỗi sàn một nghĩa.

## Cách làm

- Một tệp mới `src/modules/imports/shared-words.ts` giữ bảng; `closedValue` ở `cell-value.ts` đọc nó.
- **Không thêm vào `VALUE_DICTIONARY`:** bảng ấy còn giúp đoán nghĩa cột (`guess.ts`) và cho từ được rời máy (`known-words.ts`), tức là đổi luật gửi và phải chạy lại `make eval`.
- **Thứ tự đọc:** nhãn chuẩn, từ chung đang có, từ của sàn, bảng mới, câu người vừa chọn. Từ của bảng không bao giờ thành câu hỏi, nên không có câu trả lời nào trái với nó.
- **Ô nhiều phần:** từ của bảng được đọc như chữ chuẩn, theo đúng luật tách của NT-C3. «Full, view hồ» tách như «Đầy đủ nội thất, view hồ» hôm nay; «ĐN/TN» có hai phần cùng đọc được nên vẫn hỏi.
- **Đọc lại lần nạp cũ** (`reread.ts`) không dùng bảng: luật ở đó là ô từng phải hỏi thì để nguyên, không đoán. Một cờ trong ngữ cảnh đọc là đủ.

## Bài đã ký phải sửa (Hỏi-3)

Ba ca ở `tests/nhap-excel-gia-tri.test.ts` dùng «ĐN» làm chữ máy chưa biết. Ca «37 ô ĐN và đn thành một câu hỏi» và ca phá của nó đổi chữ ví dụ sang một chữ hướng vẫn chưa biết, giữ nguyên số ô và
điều khẳng định. Ca bảng 44 giá trị: dòng «ĐN phải hỏi» đổi thành «ĐN là Đông Nam», thêm một dòng «N phải hỏi». Không bài nào khác được đổi.

## Kịp 25/12 không

- Một tệp mới, vài dòng ở `cell-value.ts` và `reread.ts`, bài thử. Không migration, không màn mới, không API. Kịp nếu mã bắt đầu chậm nhất ngày 23/12.
- **Phần chung với NT-D:** chỉ `src/modules/imports/cell-value.ts`, nơi `closedValue` đọc thêm bảng từ; NT-D có thể chuyển hàm ấy sang `cell-readers.ts`. Riêng của hàng này: `shared-words.ts`,
  `reread.ts`, bài thử.
- Giám sát xếp lượt ngày 22/12: chủ kho duyệt phạm vi xong thì viết mã ngay trên nhánh PR nháp của NT-D, không trên main. Vòng chấm và gộp chờ NT-D vào main; số nền và băm từng tệp đo lại lúc ấy.
- Đổi ngày 23/12: hàng đứng thẳng trên main, vào sau NT-S, không chờ NT-D. Đếm lại số ca và băm gốc khi NT-S đã vào main.
- Phần AI không kịp 25/12.
