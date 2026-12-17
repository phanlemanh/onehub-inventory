# Việc phát sinh ở hai Cổng Bằng chứng ngày 16/12/2026, và lời chủ kho về cách cắt mốc 21/12

Chép từ sổ quyết định của hai hồ sơ đã có trong kho và từ ghi chú đo của dãy làm hàng NT-G (thư mục ghi chú của đợt
studio, ngoài git). Không có dữ liệu thật của sàn: mọi số đo dưới đây lấy trên tệp thử do máy sinh.

## 1. Lời chủ kho ngày 17/12/2026 về cách cắt mốc «Ra mắt 21/12»

Sáng 17/12, ở phiên giám sát của đợt studio, chủ kho giữ mốc và mục tiêu của mốc 21/12 và trả lời bảng mười việc do
phiên giám sát trình: «Đồng ý cách cắt». Bảng ấy cắt năm hàng chưa mở của mốc (`NT-G`, `NT-K`, `NT-C`, `18c`, `20`):

| #   | Từ hàng | Việc                                                                              |
| --- | ------- | --------------------------------------------------------------------------------- |
| –   | `NT-G`  | giữ nguyên                                                                        |
| 1   | `NT-K`  | Giới hạn gọi AI                                                                   |
| 2   | `NT-K`  | Siết bài kiểm canh dữ liệu gửi AI                                                 |
| 3   | `NT-C`  | Đọc đúng giá trị (`GT4`–`GT7`)                                                    |
| 4   | `NT-C`  | Hỏi theo nhóm giá trị, ghi từ điển của sàn (`GT1`, `GT2`)                         |
| 5   | `NT-C`  | Tách ô nhiều nghĩa (`GT3`), sau việc 4                                            |
| 6   | `18c`   | Gỡ thành viên khỏi sàn                                                            |
| 7   | `18c`   | Nhận căn chưa ai giữ và đổi người giữ căn, sau `NT-G`                             |
| 8   | `20`    | Lệnh đọc số đo của đợt bỏ Sheet (`R3`)                                            |
| 9   | `20`    | Thu Core Web Vitals từ người dùng thật theo sàn (`R2`)                            |
| 10  | mới     | Sau khi xoá dữ liệu cá nhân theo yêu cầu, tên và số không còn sót ở liên hệ đã gỡ |

Căn cứ phiên giám sát nêu khi trình bảng, đo trên hồ sơ của kho: việc không có màn hình gần như không bị trả; hàng tới
bảy tiêu chí qua trong 1,85 lượt chấm, hàng tám tới mười tiêu chí 2,8 lượt.

## 2. Cổng Bằng chứng của hàng NT-E (hồ sơ `nap-tep-ai-de-xuat`), 16/12/2026

Lời ký của chủ kho, nguyên văn (sổ của hồ sơ, dòng 144): «E8: Đạt; trần 20 trường: nhận ở bản này, sửa trong NT-K trước
khi bật AI; Ngoài-1: mở hợp đồng mới; Ngoài-4: mở hợp đồng mới; Ngoài-6: mở hợp đồng mới; bài kiểm cũ: làm cùng NT-K trước
khi bật AI; giá bị che: mở việc riêng sau đợt; Ngoài-2, Ngoài-3, Ngoài-5, Ngoài-7, Ngoài-8: ghi Known limits; cắt/hoãn:
đồng ý cắt; Treo: phê hết; gộp: khi CI xanh; ký hay trả: Ký».

Các mục mà lời ký ấy đưa sang hàng sau:

- **Trần 20 trường** (lỗi trong hợp đồng, AC-4, mục t3 của vòng 13): rào `guardSuggestions` đếm một cột hai lần vào trần 20
  trường riêng, nên đề xuất trường riêng đúng bị bỏ dù sàn còn chỗ. Chỉ mất đề xuất, mọi giá trị vẫn vào đủ. Đo trên 55 tệp
  thử ở ca xấu nhất: sàn đã có 8 trường thì 25 tệp mất ít nhất một đề xuất.
- **Khoá AI chưa nối vào đường đưa bản lên** (mục t2, Ngoài-2): các công cụ đưa bản lên, sổ tay vận hành và luồng CI không
  có `ANTHROPIC_API_KEY` hay `CLAUDE_MODEL`; lên bản thử và bản chính thức xong AI vẫn chưa chạy. Chú thích đầu tệp
  `rang/chay.sh` của hồ sơ nói `make dat-khoa` đặt khoá này: sai, lệnh ấy chưa biết khoá này.
- **Ngoài-1**: hai luật nghiệp vụ mới của lần nhập chỉ có trong mã — cái gì được rời máy để gửi cho AI, và khi nào một cột
  số có tên được coi là giá hay diện tích. Tệp nêu: `ontology/entities/ImportRun.yaml`.
- **Ngoài-4**: bài kiểm ma trận chọn cột gửi đi bỏ sót 3 trong 20 kết cục của ba tầng đoán. Tệp nêu:
  `tests/nap-tep-ai-de-xuat.test.ts`.
- **Ngoài-6**: bài (b7) «mọi từ của từ điển có trong nguồn nó nêu» bỏ qua danh sách từ của trường số, và bộ đọc độc lập của
  E2 (c) lại lấy chính danh sách ấy làm chuẩn. Tệp nêu: `tests/nap-tep-ai-cho-qua.test.ts`.
- **Bài kiểm cũ** — bảy mục nhóm A của `evidence/muc-con-mo-r13.txt` của hồ sơ, không mục nào để lọt hôm nay:
  1. Luật che nhận 16 họ, bài trong kho chỉ thử hai họ.
  2. Bài về dấu ngăn giữa các nhóm số: không đòi có dấu che, thiếu đối chứng dương, mỗi khe chỉ thử một dấu.
  3. Giá trị của chữ số lạ trong bài đọc từ chính bảng của luật.
  4. Bài che tên chỉ xét có dấu che, không xét chữ gốc đã mất hẳn.
  5. Bài về tên cột giữ nguyên chữ chạy trên 29 tên, bộ tệp gửi 227 tên.
  6. «Ghi chú / Note» bị che thừa thành «Ghi chú / [Tên]».
  7. Bốn phép đo chạy bảng quyền của mọi cửa, nhưng danh sách tệp của chúng không kể mã quyết định quyền.

Hai việc đã có từ quyết định 0082 của hàng NT-E (mục «Chưa có»), chủ kho chốt ngày 15/12 thành hàng NT-K, phải xong trước
khi bật tính năng cho công ty khách thật: cửa `POST /api/v1/imports/suggest` chưa giới hạn số lần gọi theo sàn, và chưa
có trần số cột gửi đi trong một lời gọi.

Mục «giá bị che» (nhóm B của tệp trên) chủ kho để thành việc riêng sau đợt; không nằm trong bảng mười việc.

## 3. Cổng Bằng chứng của hàng 18b (hồ sơ `sua-go-xoa-du-lieu`), 16/12/2026

Lời ký của chủ kho, nguyên văn (sổ của hồ sơ, dòng 227): «Ngoài-6: mở hợp đồng mới; Ngoài-4: mở hợp đồng mới; đếm số:
nhận, sửa cùng hàng của Ngoài-6; bài xoá căn: nhận; Ngoài-1: ghi Known limits; Ngoài-2: ghi Known limits; Ngoài-3: chấp
nhận, không sửa; Ngoài-5: ghi Known limits; Ngoài-7: chấp nhận, không sửa; Ngoài-8: ghi Known limits; Ngoài-9: chấp nhận,
không sửa; Ngoài-10: ghi Known limits; Ngoài-11: ghi Known limits; cắt/hoãn: đồng ý cắt; Treo: phê hết; gộp: khi CI xanh;
ký hay trả: ký».

- **Ngoài-6 — mất câu trả lời của lần xoá (dữ liệu cá nhân)**, lời trên thẻ: máy chủ đã xoá xong nhưng câu trả lời mất
  trên đường về. Màn báo chưa gửi được và bảo bấm lại; bấm lại thì mọi thứ đúng. Nếu Trưởng nhóm bấm «Thôi» hay tải lại
  trang thay vì bấm lại, màn không nhắc rằng còn liên hệ đã gỡ mang cùng số. Tên và số ở liên hệ ấy nằm lại tới khi có
  người gõ đúng số vào ô lọc. Cách sửa thẻ nêu: một hàm riêng trả mọi liên hệ đã gỡ của một số. Bài kiểm nêu:
  bảng «mọi đường qua một yêu cầu» của `src/modules/contacts/ui/erase-paths.test.tsx` không có câu trả lời bị mất; thêm
  hàng ấy thì sáu ô đỏ.
- **Đếm số chưa tra (dữ liệu cá nhân)**, lời trên thẻ: với người từng được gộp, máy chỉ biết ba chữ số cuối của số ở dòng
  đã gộp. Khi hai số của cùng một người trùng ba chữ số cuối, máy coi là một, nên màn nhắc thiếu một số và có thể sót
  một liên hệ đã gỡ.

Mục Ngoài-4 của hồ sơ này (mất chữ đang sửa ở chủ nhà) cũng được ký «mở hợp đồng mới» nhưng không nằm trong bảng mười
việc.

## 4. Hoàn tác một lần nhập lớn quá chậm, đo ngày 16/12/2026

Dãy làm hàng NT-G đo trên nhánh chính, qua cửa `/api/v1/imports`, vai API và luật theo dòng thật, tệp do máy sinh. Hàm
`undoImport` của `src/modules/imports/store.ts` gửi một câu cập nhật cho mỗi căn chờ do lần nhập tạo ra; mỗi câu đọc mọi
căn chờ của sàn, luật quyền hỏi lại ở từng dòng, nên thời gian tăng theo bình phương số căn.

| Căn chờ do lần nhập tạo ra | Hoàn tác   |
| -------------------------- | ---------- |
| 400                        | 18,0 giây  |
| 800                        | 65,5 giây  |
| 1.600                      | 287,8 giây |

Hạn mặc định của một lần gọi trên nền chạy là 300 giây; quá hạn thì cả giao dịch lùi lại và bấm lại cũng vậy. Suy ra,
chưa đo: từ khoảng 1.700 căn chờ trở lên thì không hoàn tác được. Phiên giám sát chốt ngày 16/12: chữa ở hàng NT-K,
trước ngày ra mắt.
