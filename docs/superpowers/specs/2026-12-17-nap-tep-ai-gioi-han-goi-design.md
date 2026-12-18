# Giới hạn gọi AI khi nạp tệp (hàng NT-K) — thiết kế

Ngày 17/12/2026 · hồ sơ `_acceptance/nap-tep-ai-gioi-han-goi/` · dựng trên NT-E (quyết định 0082).

## Vì sao

Cửa `POST /api/v1/imports/suggest` gọi Claude mỗi khi bước Ghép cột mở lần đầu với một tệp. Cửa chưa giới hạn số lần gọi,
chưa giới hạn số cột gửi đi, và khoá AI chưa có đường vào bản thử hay bản chính thức. Rào kết quả còn đếm một cột hai lần
vào trần 20 trường riêng. Bốn chỗ này phải xong trước khi bật AI cho công ty khách thật.

## Cách làm

### 1. Giới hạn số lần gọi của một sàn (GA1)

- Bảng mới `import_ai_call_days (company_id, day, calls)`, khoá chính `(company_id, day)`. `day` là ngày theo giờ Việt Nam.
  Bảng có `company_id`, luật theo dòng ép buộc, và chỉ người có quyền `importListings` trong sàn mới ghi được.
- Trước khi gọi Claude, máy chủ lấy một lượt bằng một câu lệnh: thêm dòng của hôm nay với `calls = 1`, hay tăng `calls` khi
  còn nhỏ hơn trần. Câu lệnh không trả dòng nào nghĩa là hết lượt. Postgres khoá đúng dòng ấy, nên hai lời gọi cùng lúc
  từ hai máy chủ không vượt trần.
- Lượt được lấy trong một giao dịch ngắn qua `withCompany`, đóng trước khi gọi Claude. Giờ để tính ngày đi vào câu lệnh như
  một tham số, nên bài kiểm đặt được đồng hồ ở hai bên nửa đêm giờ Việt Nam.
- Một lượt gửi nhiều nhất một yêu cầu. Thư viện của Anthropic mặc định tự gửi lại tối đa hai lần khi lỗi, và mã hôm nay
  chưa tắt; hàng này tắt ở `src/ai/column-meaning.ts`. Giá phải trả: nhà cung cấp lỗi thoáng qua thì tệp ấy không có đề xuất.
- Hết lượt: cửa trả 429 `rate-limited`, như hai cửa khác của kho. Không có lời gọi nào ra ngoài.
- Không tính lượt khi không có lời gọi: tệp không còn cột để hỏi, dòng tiêu đề chưa chắc, hay máy chủ không có khoá.
- Lời gọi hỏng (lỗi, quá 20 giây, từ chối) vẫn tính một lượt, vì lời gọi hỏng vẫn có thể tốn tiền.
- Không lấy được lượt vì cơ sở dữ liệu hỏng: cửa trả 500 và không gọi Claude.

Màn không đổi. `import-wizard.tsx` đã coi mọi mã khác 200 là «không có đề xuất», nên bước Ghép cột chạy bằng ba tầng.

### 2. Trần số cột của một lời gọi (GA2)

`suggestFrom` chỉ gửi những cột đầu tiên trong danh sách cột để ngỏ, theo thứ tự trong tệp, tới đúng trần. Cột sau trần đi
theo ba tầng như khi không có AI. Rào kết quả chỉ nhận đề xuất cho cột đã gửi.

### 3. Hai ngưỡng là cấu hình

| Biến                      | Mặc định | Nghĩa                                                |
| ------------------------- | -------- | ---------------------------------------------------- |
| `IMPORT_AI_CALLS_PER_DAY` | 50       | số lời gọi của một sàn trong một ngày; `0` là tắt AI |
| `IMPORT_AI_MAX_COLUMNS`   | 40       | số cột nhiều nhất của một lời gọi                    |

Giá trị trống hay sai (chữ, số âm, số lẻ; riêng số cột thì cả `0`) trở về mặc định, không bao giờ thành «không giới hạn».
Hai số nằm trong `src/modules/imports/suggest.ts`, vì bài «một cửa» của NT-E chỉ cho tệp ấy nhập `src/ai`.

Căn cứ của hai số:

- 50 lời gọi: hai lượt đo ngày 16/12 tốn 2,53 USD cho 132 lời gọi và 1,33 USD cho 102 lời gọi, tức từ 0,013 tới 0,019 USD
  một lời gọi. 50 lời gọi là khoảng 1 USD một sàn một ngày. Ca đắt nhất, 50 tệp đều đủ 40 cột, ước khoảng 7 USD; số này
  suy từ giá của hai lượt đo, chưa đo trực tiếp.
- 40 cột: quyết định 0082 ghi rằng tệp có hơn khoảng 46 cột để ngỏ chạm hạn 20 giây, nên mất tiền mà không có đề xuất. 40
  cột mất khoảng 16 giây. Tệp nhiều cột nhất đã đo hỏi 13 cột.

### 4. Đếm mỗi cột một lần vào trần 20 trường (GA3)

`guardSuggestions` đang cộng hai danh sách: trường mới mà ba tầng sẽ tạo, và trường mới của đề xuất đã nhận. Cột có mặt ở cả
hai bị đếm hai lần. Sửa: cột đã nhận đề xuất trường riêng thì rời danh sách thứ nhất. Tên cũ của nó vẫn bị chặn trùng, nhưng
không đếm. Cột nhận đề xuất trường chuẩn vẫn giữ chỗ: người dùng có thể từ chối đề xuất ấy mà nhận đề xuất ở cột khác.

Cột ba tầng đã định thành trường mới thì nhận đề xuất tên khác không thêm trường nào, nên luôn giữ được. Cột khác giữ được
tới khi đủ 20. Chiều người bấm nhận đã đếm đúng (`mark.ts`), nên không sửa ở đó.

Số đo trước khi sửa, 17/12, trên 55 tệp thử, ca mọi cột được hỏi đều nhận một trường riêng tên mới:

| Sàn đã có | Tệp mất đề xuất oan | Đề xuất mất oan | Tệp thật sự hết chỗ |
| --------- | ------------------- | --------------- | ------------------- |
| 0 trường  | 5                   | 13              | 0                   |
| 5 trường  | 17                  | 71              | 0                   |
| 8 trường  | 26                  | 142             | 1                   |
| 10 trường | 29                  | 182             | 6                   |
| 12 trường | 34                  | 191             | 21                  |
| 19 trường | 0                   | 0               | 55                  |

Số của NT-E (5, 17, 25, 23, 13 tệp) là cột hai trừ cột bốn: lần đo ấy bỏ những tệp hết chỗ thật.

### 5. Đường của khoá AI vào bản thử và bản chính thức (GA4)

- `make dat-khoa` hỏi thêm `ANTHROPIC_API_KEY` cho từng môi trường. Khoá không bắt buộc: để trống thì bỏ qua.
- `make deploy` ghi vào dự án Vercel bốn biến không bắt buộc: `ANTHROPIC_API_KEY` (mã hoá), `CLAUDE_MODEL`,
  `IMPORT_AI_CALLS_PER_DAY`, `IMPORT_AI_MAX_COLUMNS`. Biến trống thì không ghi, lần đưa bản lên vẫn chạy, và lệnh in một
  dòng gọi tên biến đã bỏ qua. Giá trị cũ trên Vercel, nếu có, còn nguyên; dòng in nói rõ điều ấy.
- Khoá AI vào danh sách che của nhật ký, như mọi khoá khác.
- Khoá AI là bí mật của môi trường trên GitHub, đặt bằng `make dat-khoa`. Ba biến kia không bí mật, đặt thành biến của môi
  trường trên GitHub, như `MAIL_FROM`.
- Sổ tay `docs/van-hanh/` nói chỗ đặt từng biến, cách đổi khoá, cách tắt AI (`IMPORT_AI_CALLS_PER_DAY=0`) và cách về mặc
  định (gõ `50`; xoá trống không đủ, vì giá trị cũ còn trên Vercel).
- `.github/workflows/deploy.yml` phải truyền bốn biến này cho `make deploy`. Đó là một PR riêng, chờ chủ kho gộp. Trước khi
  PR ấy gộp, bốn biến trống và AI tắt; không có gì khác hỏng.

## Lối đã bỏ

- Đếm trong bộ nhớ máy chủ (như cửa tra liên hệ): Vercel chạy nhiều máy chủ và khởi động lại, nên bộ đếm không bền.
- Đếm từ `import_runs`: bảng ấy chỉ có dòng khi người mở lần nhập, còn AI được hỏi trước đó.
- Một dòng cho mỗi lời gọi, cửa sổ trượt: cần dọn dòng cũ, và nhiều dòng hơn mà không trả lời thêm câu hỏi nào.
- Ngưỡng riêng cho từng sàn: cần màn cài đặt; để khi có sàn thật cần số khác.

## Tệp ngoài vùng của hàng

`db/migrations/052_*.sql`, `db/tests/cach-ly.sql`, `ontology/actions.yaml` (khai bảng mới ở hành động `importListings`, rồi
`make gen`), `.env.example` (hai dòng thêm), `tests/e2e-db/nap-tep-ai-gioi-han.spec.ts` (tệp mới), và một trang quyết định
trong `wiki/decisions/`. Cần giám sát đợt đồng ý trước khi viết mã.
