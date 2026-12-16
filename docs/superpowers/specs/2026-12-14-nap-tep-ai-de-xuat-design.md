# Thiết kế — NT-E: AI đề xuất nghĩa của cột khi nạp tệp

Hàng lộ trình NT-E (đợt `nap-tep-1`, mã AI1 phần cột, AI2, AI3; mốc «Gửi căn cho khách» 18/12). Hồ sơ:
`_acceptance/nap-tep-ai-de-xuat/`. Hạng T3 (lộ trình): lần đầu dữ liệu trong tệp của sàn đi ra một nhà cung cấp ngoài.

## 1. Vấn đề

Sau NT-B, bước Ghép cột có ba tầng đoán: mẫu nhập của sàn, nhãn và từ điển tên cột, đọc giá trị. Trên tệp dạng thật đầu
tiên ba tầng đã ghép 18/19 cột, còn một câu. Nhưng tệp lạ hơn (tên viết tắt, tiếng Anh, tên rỗng, cột ghi chú lẫn số) thì
ba tầng làm một trong ba việc mà người phải đoán thay: hỏi «cột này là X?» (hoà giữa hai trường, tên gần một trường), bỏ
cột vào nhóm «máy chưa biết», hay lặng lẽ tạo trường riêng tên đúng bằng tên cột dù cột ấy thật ra là một trường chuẩn.
Chủ kho muốn AI vào chỗ ấy để «hiểu đúng ngữ nghĩa chuẩn hóa và hỗ trợ người dùng lúc import» (13/12), theo năm điều kiện
đã chốt 09/12 (G-0912-37; `docs/tri-thuc/wiki/dot/nap-tep-1.md`).

## 2. Lối đã chọn

AI là tầng thứ tư, chỉ đề xuất. Một lời gọi cho mỗi tệp, từ máy chủ, sau lần xem trước đầu tiên. Đề xuất hiện trên đúng
dòng của cột ở bước Ghép cột, mang dấu «Máy đoán» và một câu lý do; người bấm «Đúng» thì đề xuất thành lựa chọn của người
và đi vào mẫu nhập khi Áp xong. Không bấm thì cột giữ kết cục của ba tầng.

### 2.1 Cột nào được hỏi AI

Đúng những cột ba tầng để lại câu hỏi hay tự quyết mà không chắc, và chỉ khi mẫu nhập không trả lời cột ấy:

| Kết cục của ba tầng (`ColumnMatch.why`)                                                                 | Gửi AI | Ghi chú                                     |
| ------------------------------------------------------------------------------------------------------- | ------ | ------------------------------------------- |
| `value-tie` (hoà hai trường), `header-hint` (tên gần một trường)                                        | có     | đang là câu hỏi                             |
| `unknown`, `target-retired` (máy chưa biết)                                                             | có     | đang là câu hỏi                             |
| `new-field`, `code-part` (sắp thành trường riêng), `field-overflow`                                     | có     | máy đã quyết, AI có thể chỉ ra trường chuẩn |
| `template`, `company-label`, `standard-label`, `header-dictionary`, `value-guess`, `composed`, `chosen` | không  | đã có nghĩa                                 |
| `owner-column`, `sequence`, `empty-column`                                                              | không  | cột chủ nhà không bao giờ rời máy           |

Lần nạp thứ hai cùng dạng: mẫu nhập trả lời mọi cột, không còn cột nào để gửi, nên không có lời gọi.

### 2.2 Một cửa

- `src/ai/column-meaning.ts` — lời gọi bậc «call» (ADR 0006) theo khuôn `feedback.ts`: `messages.parse` với khuôn zod,
  `checked()` của `src/ai/llm.ts` (đếm lượng dùng, ném `LLMRefusedError` khi dừng vì từ chối), `modelName()` đọc
  `CLAUDE_MODEL`; không gửi `temperature`, không ép `tool_choice`.
- `src/modules/imports/suggest.ts` (máy chủ) — tệp DUY NHẤT của `imports` được nhập `src/ai`. Nó chọn cột (2.1), dựng lời
  gọi đã che (2.3), gọi, kiểm đầu ra (2.4), ghi một dòng nhật ký (2.6).
- `POST /api/v1/imports/suggest` — cùng hành động quyền với xem trước (`importListings`), cùng cửa `door` và `withCompany`
  để đọc lớp riêng của sàn; nhận đúng thân lời xem trước. Máy chủ tự tính lại cột nào được gửi, không tin danh sách từ màn.
- Màn gọi cửa này MỘT lần cho mỗi tệp đã chọn, khi bước Ghép cột mở lần đầu và lần xem trước có ít nhất một cột của 2.1.
  Đổi lựa chọn, đọc lại xem trước, đổi trang hay dòng tiêu đề của cùng tệp không gọi lại.
- Bài `tests/db/nhap-excel.db.test.ts` «the import path never reaches the llm layer» đổi thành «chỉ một cửa»: mọi tệp của
  `src/modules/imports` và `src/app/api/v1/imports` không nhập `src/ai`, `@anthropic-ai/*` hay `llm`, trừ `suggest.ts`,
  và `suggest.ts` chỉ nhập `src/ai/column-meaning.ts` và `src/ai/llm.ts`.

### 2.3 Thứ rời máy

Viết lại sau lượt chấm thứ tám (chủ kho duyệt ở Cổng Phạm vi, 16/12). Tám vòng đoán «chữ nào là tên người» vòng nào
cũng sót một dạng mới, nên ô nay đi theo chiều ngược: chỉ gửi thứ máy BIẾT, còn lại là «[chữ]».

Lời gọi là một đối tượng `{ columns: [...] }`; mỗi cột: chỉ số, tên cột, kết cục của ba tầng (lý do, trường ứng viên,
kiểu dữ liệu khi cột sắp thành trường riêng) và tối đa tám giá trị khác nhau đầu tiên, mỗi giá trị cắt ở 60 ký tự. Luật ở
một chỗ, `src/modules/imports/send-rule.ts`:

- **Ô** đi nguyên chữ chỉ khi CẢ ô là số kèm đơn vị, ngày, mã (tối đa hai chữ cái hoa liền nhau), trọn một cụm của từ điển
  giá trị, hay một từ chỉ trường số kèm số («Tầng 12», «DT 75m2»). Cụm một từ («Nam», «Có») còn cần cả cột chỉ gồm từ của
  một nhóm và có từ hai giá trị khác nhau. Ô chỉ có số điện thoại, số tài khoản hay thư → dấu che tương ứng. Mọi ô khác →
  «[chữ]». Đơn vị đọc có dấu và chỉ ngay sau số, vì bỏ dấu thì «Thắng 2» thành «tháng», «Tý 2» thành «tỷ».
- **Từ điển** (`known-words.ts`): mỗi từ có trong một nguồn sẵn có của kho (giá trị của ontology, nhãn, danh mục, từ mà bộ
  đọc giá trị đã nhận); bài `tests/nap-tep-ai-cho-qua.test.ts` đối chiếu từng từ.
- **Tên cột** trùng trọn một tên trường chuẩn → nguyên chữ; tên khác qua luật che có sẵn (`redact.ts`: số, thư, tên sau
  xưng hô hay họ) cộng vế xưng hô gõ không dấu («chi Mau», «ONG MAU»).
- **Cột** mà tên cột nói về người hay liên lạc (tên, khách, người, liên hệ, zalo, stk, tài khoản…) → chỉ gửi tên cột.
- **Dòng tiêu đề**: chỉ gọi khi chắc tệp có dòng tiêu đề (từ hai cột có tên là chữ và từ 80% ô bên dưới là dữ liệu, không
  tên cột nào trông như dữ liệu). Không chắc thì không gọi: dòng dữ liệu đầu tiên không được rời máy như tên cột.

Lời dặn hệ thống là chữ cố định, nói nghĩa của 17 trường chuẩn (`field-meanings.ts`); lần đo thật đầu tiên thiếu nó, AI
đọc tên dự án thành toà. Các giới hạn tên người vẫn rời máy nằm ở AC-2 của hợp đồng và mỗi giới hạn có một ca thử.

NT-J sau này thêm khoá `valueGroups` và `context` vào chính đối tượng này; lát này không gửi khoá nào khác.

### 2.4 Đầu ra và rào

Khuôn zod: với mỗi cột, `meaning` là `{ standard: <một trường chuẩn của STANDARD_TARGETS> }`,
`{ custom: { name, kind ∈ năm kiểu, options? } }` hay `{ none: true }`, kèm `reason` (một câu tiếng Việt). Sau khi đọc, máy
bỏ đề xuất của cột khi: chỉ số không thuộc cột đã gửi; trường chuẩn không có trong danh sách, là mã căn hay đã có cột khác
giữ; trường riêng phạm rào ADR-0018 của lớp riêng (`checkFieldDraft`: năm kiểu, tối đa 30 lựa chọn, trần 20 trường, tên
trùng); lý do rỗng. Đề xuất trùng kết cục ba tầng (cùng trường riêng, cùng kiểu, cùng tên) không hiện. Không đường nào
áp đề xuất mà không có cú bấm của người.

### 2.5 Hỏng thì màn vẫn chạy

Lời gọi có hạn 20 giây. Từ chối, lỗi mạng, lỗi API, hết giờ, đầu ra sai khuôn, thiếu khoá API: cửa trả 200 với danh sách
rỗng; màn không hiện gì thêm — không dải báo, không bước xin đồng ý, không cảnh báo. Áp đi như ba tầng.

Chỗ cho câu trả lời tăng theo số cột được hỏi: 150 token mỗi cột, không dưới 2048, không quá 8192. Số lấy từ 234 lời gọi
thật ngày 16/12/2026: trung bình 69 token mỗi cột, tệp nhiều nhất 135, không tệp nào quá 13 cột. Một lời gọi mất khoảng 2,3 giây cộng
0,4 giây mỗi cột, nên từ khoảng 46 cột để ngỏ thì hạn 20 giây chặn trước: tệp ấy không có đề xuất và màn chạy bằng ba tầng.

### 2.6 Nhật ký

Một dòng mỗi lời gọi: kết cục (`ok`, `refused`, `timeout`, `error`, `invalid` khi câu trả lời
sai khuôn, `cut` khi câu trả lời bị cắt vì hết token), số cột gửi, số đề xuất giữ lại, token vào
và ra, mili giây. Không tên cột, không giá trị, không lý do.

### 2.7 Chữ trong tệp là dữ liệu

Lời dặn hệ thống nói rõ mọi chữ trong `columns` là dữ liệu của bảng tính. Giá trị đi trong JSON, không ghép vào câu lệnh.
Đầu ra bị khuôn zod và rào 2.4 giới hạn vào danh sách đóng, nên một ô viết kiểu lệnh tệ nhất chỉ làm một cột nhận đề xuất
sai — và đề xuất ấy vẫn chờ người bấm.

### 2.8 Mẫu nhập

Không đổi cách học: lựa chọn của người (kể cả lựa chọn đến từ đề xuất) đã đi vào `ImportTemplate` khi Áp xong (store.ts,
`learnFromImport`). Bài mới chứng: cột đã bấm «Đúng» có trong mẫu nhập, lần nạp lại cùng dạng 0 lời gọi, 0 câu cho cột ấy.

### 2.9 Cột số: cả tên phải nói (AC-10)

Tầng đọc giá trị từng gọi một cột số là giá hay diện tích chỉ vì độ lớn của số: mặt tiền 5 m trông như giá 5 tỷ. Trường giá
bị giữ nhầm thì rào AC-4 bỏ luôn đề xuất đúng của AI cho cột giá thật.

Nay cột có tên chỉ tự nhận khi mọi từ của tên nằm trong danh sách đóng của trường ấy (`guess.ts`, `MEASURE_WORDS`). Từ thiếu
trong danh sách tốn một câu hỏi, không tạo một trường sai; làm ngược lại (cấm từng từ như «cọc», «gốc») thì mỗi từ sót là
một trường sai lặng lẽ. Tên nói cả giá lẫn mét vuông là đơn giá. Đơn vị tiền trong ô không đủ, vì tiền cọc và phí cũng ghi
«tỷ», «triệu». Cột có tên chắc đầu tiên của mỗi trường đi trước các câu hỏi (`mark.ts`, `guessUnknown`). Cột tên hỏng chỉ có
số để dựa vào nên giữ luật của NT-B.

## 3. Lựa chọn bị loại

- Gọi AI bên trong lời xem trước: xem trước chạy lại sau mỗi lựa chọn và máy chủ không giữ bản sao tệp, nên «một lần mỗi
  tệp» không giữ được. Loại.
- Gọi AI từ trình duyệt: khoá API không được ra trình duyệt. Loại.
- Gửi mọi cột cho AI: trái điều kiện «chỉ cột ba tầng để lại câu hỏi» và gửi dư dữ liệu. Loại.
- Dùng `redactPII` sinh từ ontology: nó che trường của bản ghi có cấu trúc, không đọc được chữ tự do trong ô. Luật che của
  nạp tệp là luật mới, một chỗ, có bộ kiểm rò rỉ.

## 4. Rủi ro

- Tên cột vẫn qua luật đoán tên người, nên vẫn có dạng sót (khai ở AC-2). Ô thì không: thứ không biết là «[chữ]». Giá của
  lối này là AI mất ví dụ chữ tự do; hai lần đo thật ngày 16/12 cho 85% cột đọc đúng, ngang luật cũ.
- Chi phí: một lời gọi mỗi tệp lạ, nỗ lực thấp; `make eval` mới gọi API thật, `make check` không.
- Vùng tệp trùng PR #310 (`column-mapping.tsx`, `import-wizard.tsx`, `copy.ts`, `mark.ts`): mã bắt đầu sau khi #310 vào
  `main`.

### Mô hình đe doạ của luật che số

Từ 16/12 luật này còn quyết định dấu che của ô chỉ có số, và che số trong tên cột; ô lẫn số với chữ là «[chữ]» trọn ô.

Thêm sau lượt chấm thứ tư (S4-r4): cùng lớp «số lọt qua luật che» xuất hiện bốn vòng, mỗi vòng một biến thể. Mục này nói
luật che bắt «số» nào, để vòng sau biết một biến thể mới là lỗi hay là câu hỏi cho chủ kho.

**Trong phạm vi.** Luật che (`src/modules/imports/redact.ts`) bắt:

- mọi ký tự có giá trị một chữ số 0–9 theo Unicode: chữ số ASCII, toàn khổ, chữ số mũ và chữ số dưới, chữ số toán học
  (in đậm, gạch đôi…), chữ số trong vòng tròn, chữ số thập phân của mọi hệ chữ (`\p{Nd}`), và mọi dạng NFKC đưa về một
  chữ số. Tập này lấy theo thuộc tính Numeric_Value của Unicode, không theo danh sách tay: mọi ký tự `\p{N}` có giá trị
  là một số nguyên 0–9 (1271 ký tự ở Unicode 17, gồm cả ❶ ➀ ➊ ⓵ ⓿ ⑴ ⒈ 🄁 mà S4-r5 tìm thấy còn lọt);
- mọi ký tự số khác: không ký tự `\p{N}` nào là dấu ngăn. Giá trị nguyên nhiều chữ số được viết ra thành số đó
  (⑩ → 10, ⒛ → 20, Ⅻ → 12; 519 ký tự); giá trị không nguyên (½, ¾, nửa chữ số Tây Tạng; 124 ký tự) được đọc là chữ số
  0, nên một số bị chen bởi ký tự ấy vẫn được đọc trọn và che;
- mọi chuỗi ký tự không phải chữ cái hay chữ số nằm giữa các chữ số, dài bao nhiêu cũng được: khoảng trắng, xuống dòng
  trong một ô, dấu chấm, gạch, ngoặc, emoji, ký tự vô hình.

Luật đọc trọn dãy từ chữ số đầu tới chữ số cuối, bỏ mọi thứ ở giữa, rồi mới xếp loại điện thoại hay số tài khoản. Bài
sinh có hạt cố định trong `tests/nap-tep-ai-de-xuat.test.ts` chứng đúng phần này, và chỉ phần này.

**Ngoài phạm vi.** Luật che không bắt, và bài sinh không thử:

- chữ cái giả số: «O» thay «0», «l» hay «I» thay «1»;
- số đánh vần bằng chữ, như «không chín không không…», cách người Việt hay dùng để lách bộ lọc;
- một số tách qua nhiều ô hay nhiều dòng của tệp.

Một biến thể ngoài phạm vi không làm trượt lượt chấm; nó là câu hỏi cho chủ kho ở Cổng Bằng chứng.

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->

### 1. Luồng

- Suôn sẻ: Nạp tệp → chọn tệp → bước Ghép cột mở như hôm nay; vài giây sau, cột ba tầng chưa chắc nhận dấu «Máy đoán» kèm
  một câu lý do → bấm «Đúng» (hay «Không phải») → Áp → Xong; mẫu nhập nhớ lựa chọn (điểm ra: màn Xong).
- Biên: tệp mà ba tầng ghép hết → không gọi, màn y như hôm nay; lần nạp lại cùng dạng → không gọi, không câu; AI trả lời
  sau khi người đã tự chọn cột ấy → đề xuất của cột ấy không hiện.
- Lỗi & quay lại: AI từ chối, lỗi hay quá 20 giây → không dấu nào hiện, bước Ghép cột giữ câu của ba tầng, người đi tiếp như
  hôm nay; bấm «Đúng» nhầm → chọn lại ở ô «Lấy từ cột» hay bấm «Bỏ cột» như mọi lựa chọn.

### 2. Kiểm kê màn

| Màn                     | MỘT việc của màn                                   | Vào từ / ra tới                           |
| ----------------------- | -------------------------------------------------- | ----------------------------------------- |
| ImportScreen (nhap-tep) | Đưa tệp của sàn vào Bảng hàng, mỗi cột về đúng chỗ | Thanh bên «Nạp tệp» / màn Xong, Bảng hàng |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                | Màn      | Hiển thị gì                                                                                                                                                             | Người làm gì tiếp                                                 |
| ------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| ST-nhap-tep-da-doc        | nhap-tep | Bước Ghép cột như hôm nay; cột đang chờ AI không có dấu gì thêm                                                                                                         | Trả lời câu của ba tầng, hay chờ vài giây                         |
| ST-nhap-tep-may-doan      | nhap-tep | Dòng của cột mang dấu «Máy đoán» + một câu lý do + nút «Đúng», «Không phải»; dòng hoà giữ lời của tầng đọc giá trị, nút nêu tên trường khi máy đoán trường khác (Hỏi-3) | Bấm «Đúng» hay «Không phải», hay bỏ qua — cột giữ kết cục ba tầng |
| ST-nhap-tep-may-doan-hong | nhap-tep | Y như ST-nhap-tep-da-doc: không dải báo, không cảnh báo                                                                                                                 | Đi tiếp bằng câu của ba tầng                                      |
| ST-nhap-tep-o-loi         | nhap-tep | Như hôm nay                                                                                                                                                             | Như hôm nay                                                       |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Đề xuất đến muộn không dời chỗ các dòng đã hiện (không nhảy trang); chỉ thêm dấu, câu và hai nút vào dòng của cột.
- «Đúng» nhận Enter và Space; tiêu điểm ở lại dòng sau khi bấm; đếm «Còn N câu» giảm khi đề xuất trả lời một câu của ba
  tầng.
- 1024 và 1440, sáng và tối; điện thoại vẫn «Màn này dùng trên máy tính».

### 5. Xuất xứ component

| Component                                      | Nấc     | Vì sao                                              |
| ---------------------------------------------- | ------- | --------------------------------------------------- |
| Dòng vàng «Cần người» của bước Ghép cột (NT-B) | dùng    | đề xuất là thêm một nguồn cho cùng câu hỏi một chạm |
| Huy hiệu nguồn («nguồn: đọc giá trị»)          | mở rộng | thêm nguồn «Máy đoán»                               |
| Dòng của nhóm «trường riêng của sàn»           | mở rộng | thêm tên, kiểu đề xuất và hai nút                   |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: wizard
Căn cứ: bước Ghép cột là một bước của wizard Nạp tệp đã có; hàng này chỉ thêm một nguồn đề xuất vào bước ấy, không đổi luồng.

### 7. Thẻ việc

| Trường     | Giá trị                                                      |
| ---------- | ------------------------------------------------------------ |
| Ai dùng    | Đầu chủ (và Trưởng nhóm nạp hộ)                              |
| Việc chính | Nạp tệp hàng của sàn mà không phải tự đoán nghĩa từng cột lạ |
| Tần suất   | mỗi tuần                                                     |
| Số bản ghi | hàng trăm trở lên                                            |
| Thiết bị   | máy tính                                                     |

<!-- UX-SPEC-TEMPLATE>>> -->
