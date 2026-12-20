# NT-K2 — Siết bài canh dữ liệu gửi AI, hoàn tác lần nhập lớn (thiết kế)

Hồ sơ: `_acceptance/nap-tep-ai-siet-bai-canh/` · hạng T3 · không có màn · mốc Ra mắt 21/12.

## Vì sao

Lời ký Cổng Bằng chứng của NT-E (16/12) để lại một việc: «bài kiểm cũ: làm cùng NT-K trước khi bật AI». Hôm nay một lần sửa
luật che (tên người, số điện thoại, số tài khoản) hay luật chọn cột gửi đi có thể làm hỏng luật mà bài kiểm vẫn xanh: bài
luật che chỉ thử 2 trên 16 họ, bài tên cột chạy 29 trên 227 tên, ma trận chọn cột thiếu 3 trên 20 kết cục, bài chữ số lạ
đọc chính bảng của luật. Thêm vào đó, hoàn tác lần nhập tạo 1.600 căn chờ mất 287,8 giây, sát hạn 300.

## Cách làm, theo từng phần

**Một luật đo chung.** Mỗi bài được siết có một lần phá thử viết bằng mã, chạy trong `make test`
(`tests/nap-tep-ai-siet-bai.test.ts`): làm hỏng đúng thứ bài canh trên một bản sao hàm (truyền bảng hay hàm đã làm hỏng
vào, không sửa tệp nguồn), rồi đòi bài đỏ với lời gọi tên chỗ hỏng. Bàn chấm `rang/chay.sh` chạy thêm các ca phá trên bản
sao cây ở những chỗ không truyền được (kiểu, ontology).

**AC-1, AC-2 — luật che.** Bài giữ một danh sách độc lập viết sẵn (16 họ, các dấu ngăn luật phải nhận) và đòi nó bằng hai
chiều với bảng của luật, rồi sinh ca từ danh sách độc lập × ba cách gõ × kính ngữ; lần phá thử sửa chính bảng của luật trên
bản sao cây. Các ca xét hai vế: có «[Tên]» và không còn từ gốc
(so `fold`). Bài dấu ngăn sinh ca từ bảng dấu của luật × mỗi khe, kèm đối chứng dương; giá trị chữ số lạ lấy từ `\p{Nd}` và
`Number` của bộ máy, không đọc `unicode-numerals.ts`, nên một chữ số sai trong bảng làm bài đỏ.

**AC-3 — tên cột và «Ghi chú / Note».** Danh sách tên cột lấy bằng cách dựng lời gọi thật trên bộ tệp thử. Sửa luật kính
ngữ: chữ hoa sau «chú, cô, anh…» không là tên khi nó là một từ thường của từ điển tiêu đề (ví dụ «Note»). Đây là đổi điều
rời máy. Phạm vi là Hỏi-3: máy khuyên chỉ áp ở `headerToSend` (tên cột), để «Liên hệ chú Nam 0900 000 0xx» trong ô vẫn ra
«chú [Tên]» dù «Nam» là từ chỉ hướng của từ điển. Bài đặt 245 tên người và mọi tên riêng trùng từ của từ điển tiêu đề ở cả
tên cột lẫn ô, so với bản chép sinh bằng hàm của commit gốc nhánh (bàn chấm dựng lại bản chép trên cây tạm và so). Hỏi-2
hỏi có cần đo AI thật lại không.

**AC-4 — 20 kết cục.** Bảng `Record<ColumnWhy, "sent" | "kept">` trong bài; thêm kết cục thứ 21 mà không khai thì kiểm kiểu
đỏ.

**AC-5 — nguồn của từ.** Mỗi từ của `known-words.ts` cần nguồn ngoài chính danh sách (nhãn, tên khái niệm, hay dòng lý do
viết tay). Bộ đọc độc lập của bài rò rỉ thôi lấy `NUMBER_FIELD_WORDS` làm chuẩn.

**AC-6 — hai luật vào ontology.** Thêm hai luật vào `ontology/entities/ImportRun.yaml` mục `rules`: luật gửi
(`send-rule.ts`, `redact.ts`) và luật cột số có tên là giá hay diện tích (`guess.ts`, chỉ đọc). Đây là đổi điều nghiệp vụ được
ghi: nêu ở mô tả PR. `make gen` có thể vẽ lại `src/generated/ontology.ts`; nếu có, xin G nới vùng trước khi commit.

**AC-7 — hoàn tác.** `undoImport` (`store.ts`) hỏi từng căn chờ một câu, ép `::text` nên không dùng chỉ mục. Đổi thành một
câu cho cả danh sách (`id = any($1::uuid[])`), chống-nối một lần trên `listing_pending_units` để biết căn chờ nào còn tin
khác, giữ nguyên luật căn chờ đã khớp danh mục. Bài mới `tests/db/hoan-tac-lan-nhap-lon.db.test.ts` đo ba cỡ qua cửa API thật,
so kết quả với bản chụp lấy trên mã cũ, và có ca hai công ty (B có căn chờ cùng mã, tin đang mở). E9 chạy bộ kiểm rò rỉ
và bộ kiểm cách ly. Dự kiến không migration; nếu cần chỉ mục mới thì xin số ở G.

**AC-8 — bảng quyền riêng.** Bài `paths` đọc các tệp quyền mà bảng chạy qua (cửa identity, `ontology/actions.yaml`,
`ontology/roles.yaml`, migration khai chính sách hay hàm quyền, cửa module khác mà bài bảng quyền dựng) và đòi mỗi tệp khớp
một glob trong `paths` của E8. Hồ sơ NT-E không đổi.

## Lựa chọn đã loại

- Sửa hồ sơ NT-E đã ký (KC7 trong `evals.yaml` của NT-E, KC11 trong `rang/chay.sh`): G quyết không, 18/12.
- Viết danh sách tên cột, kết cục hay tệp quyền bằng tay trong bài: chính là lỗ đang chữa (kết cục thứ 21 lọt).
- Giữ vòng mỗi căn chờ một câu và thêm chỉ mục: vẫn N câu, tăng theo N; không chữa gốc.

## Rủi ro

- KC6 đổi lời gọi AI, nên E6 của NT-E (đo AI thật) có thể bị kit đánh cũ qua `paths`; Hỏi-2.
- Trùng tệp với `nap-tep-so-dien-thoai-trong-o` (dãy L): NT-K2 gộp trước (G, 18/12).
- E7 nặng (khoảng 6 phút trên mã cũ): chạy trên máy phụ, không trên Studio khi dãy khác giữ s4.
