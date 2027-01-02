# Vòng năm: bị trả lúc 1:00 ngày 02/01/2027, hai phép đỏ

- Commit chấm: `e1104a9b57728af81eabc5a795d023d8fdbc0051`, bản kit 3.12.0. Mở 23:38:36 ngày 01/01, xong 01:00 ngày 02/01. Bộ chung và các phép có Postgres hay trình duyệt chạy ở Mini M6.
- Kết quả của kit: `REJECT`. Đạt: 19 phép máy, `npm run build`, `make e2e`. Đỏ: `make check` và E17.
- Người đọc mã nêu 12 mục, không mục nào nặng. Bộ phân loại xếp cả 12 ngoài hợp đồng; với mục «hỏi lại», số đo ở dưới nói khác.

## Hai phép đỏ

| Phép | Vì sao đỏ | Có phải do mã của hàng không |
|---|---|---|
| `make check`, mã 2 | Bốn lỗi TS2307, chỉ trong `.next/types/validator.ts`: bản dựng cũ của hàng khác còn trên máy chấm, trỏ tới bốn cửa không có ở nhánh này | Không |
| E17 | Nội dung cả mười ảnh đúng như mong đợi. Ảnh được commit ở `53575d179`, mà E17 đòi ảnh chụp ở commit chấm | Chưa thấy lỗi màn nào |

- `make check` chạy lại riêng lúc 01:03 trên cùng máy, cùng commit, sau khi phép build đã viết lại tệp cũ: mã 0, 786 tệp, 24.929 ca qua, 8 bỏ qua. Lượt này nằm ngoài kit.
- Ảnh: lượt `chay.sh anh` lúc 22:56 ngày 01/01, trước vòng, đã ghi lại cả mười ảnh ở đúng `e1104a9b5`; mười băm SHA-256 trùng với mười ảnh trong hồ sơ. Dãy C đã không để nhật ký ấy vào chỗ người chấm đọc được.

Giám sát cho chạy lại đúng hai phép đỏ, cùng lượt, một lần, theo luật 48 mục 1 («chỉ chạy lại đúng phép đo đã đỏ»). Kết quả của cả hai lần đều giữ.

## Mục «hỏi lại»: đo ngày 02/01, ngoài nhánh, qua cửa thật và Postgres thật, mã `e1104a9b5`

Đường bấm: nạp tệp kỳ sau của cùng nguồn, «Bỏ cột» một cột sàn đã nhớ vào trường riêng, bấm «hỏi lại», rồi «Giữ».

| Ca | Sau khi bấm «Giữ» |
|---|---|
| Tên trường còn trùng tên cột | Vào đúng trường cũ |
| Sàn đã đổi tên trường | Máy tạo trường mới. Tin cũ giữ chữ ở trường cũ, tin mới ở trường mới; mẫu nhớ của cả sàn trỏ sang trường mới; tốn thêm một trong 20 chỗ |
| Tệp có hai cột cùng tên, hỏi lại cột thứ hai | Cả hai cột bị chặn, cửa ghi trả 400, không ghi gì. Bỏ cột ấy hoặc mở lại tệp thì Áp được |
| Không bấm gì, hoặc bấm «Giữ» ngay | Vào đúng trường cũ |

Ô có số máy mẫu cho cùng kết quả ở cả ba ca đầu. Không ca nào mất chữ đã ghi. Hoàn tác đúng lần nạp đã sinh trường trùng, đo sau đó cùng ngày: tin của lần ấy được gỡ, tin cũ nguyên vẹn, mẫu nhớ cũ bật lại, tệp kỳ sau vào đúng trường cũ; trường mới ngừng dùng chứ không bị xoá hẳn. Chưa đo: hoàn tác khi sau đó đã có lần nạp khác ghi vào trường mới.

- **AC-6** («nạp lại tệp ấy, Then cột đã giữ vào đúng trường đã chọn … không hỏi lại»): không trái. Nạp lại thì cột vào đúng; lỗi chỉ hiện sau khi người nạp tự bỏ rồi hỏi lại.
- **AC-10, vế hai** («trong ô có số máy hay email … Then cột về khối chờ, hỏi riêng, và giữ thì vào đúng trường cũ»): **trái câu chữ** ở hai ca giữa. Câu ấy không trừ đường «hỏi lại», và mục Coverage kể «hỏi lại» là một cách trả lời.

Mã không đổi trong lúc này. Người ký quyết ở Cổng Bằng chứng.

## Trọn `tests/db`

Chạy ở `56a194a056f70e712258d7457a86da88e724785e`: 44 tệp, 0 đỏ, gồm `cach-ly`. Không chạy lại ở `e1104a9b5`: giữa hai commit, ngoài hồ sơ này chỉ đổi hai bài ở `tests/e2e-db/`.

## Lượt chạy lại: 01:25:59 tới 02:32 ngày 02/01/2027, đạt

- Commit chấm: `bb1bc0a25e5d82a49290f08cb620757a860480ff`. So với lần đầu, commit này chỉ đổi tệp trong hồ sơ; mã và bài kiểm không đổi. Kit tự nhận là cùng lượt năm.
- Giám sát cho chạy lại hai phép đỏ. Bộ công cụ tự thêm `npm run build`, `make e2e` và ba người đọc; giám sát đồng ý chạy đúng như nó sinh ra. Kết quả của kit: `PASS`.
- Chạy lại và đạt: E17, `make check`, `npm run build`, `make e2e` (3.617 ca qua, 3.987 ca bỏ qua, 0 đỏ).
- Không chạy lại: 19 phép máy, mang từ lần đầu ở `e1104a9b5`.
- Ba người đọc không nêu mục mới, nhưng lần này họ chỉ soi hai tệp của hồ sơ đổi từ lần đầu (`khuon-cham.json`, `luat-cham.json`), mỗi người dưới một phút. Lần đọc trọn mã là lần đầu. Mười hai mục của lần ấy còn nguyên trong `review-findings.md`, gồm mục «hỏi lại».
- Phán quyết `PASS` không có nghĩa là mọi tiêu chí đều đúng: mục «hỏi lại» ở trên vẫn trái vế hai của AC-10, và không phép máy nào của hồ sơ đo đường bấm ấy.

Ảnh của E17: `bash _acceptance/nap-tep-cot-la-cho-bam-giu/rang/chay.sh anh` ở Mini M6, đúng commit chấm, 01:18:20 tới 01:18:46, mã 0. Cả mười ảnh trùng từng byte với ảnh trong commit. Nhật ký đặt ở `evidence/E17-anh-run.log` cho người chấm đọc; git của kho bỏ qua tệp `.log`, nên băm SHA-256 chép lại ở đây:

| Ảnh | SHA-256 |
|---|---|
| `ap-con-cho-1024-toi.png` | `e4d215e1a586ae08b65e0b160208359950f5f531b4b30a90759300ca27dfe9b7` |
| `cot-cho-1024-toi.png` | `9673ab49ff82559b6fe035ab3f2888069b968d51a1bdc8b9b4c18d6244258599` |
| `da-tra-loi-1024-toi.png` | `11ff0baffb330d5748b607e2c32ad90c87a617d5b1db97d44105045cb9de9a89` |
| `du-20-truong-1024-toi.png` | `df396e500cd921405d8d49e2a48221cccaf88ab5b5ed6c5444713946bb07baea` |
| `vuot-tran-1024-toi.png` | `d866809cf770858b316d7137554816ae90e936de332e591a58d4e636f07a4bfb` |
| `ap-con-cho-1440-sang.png` | `09b9fe425fbd9e0ed11235e9652bcaf4600a883738d0b6ee1c54ec4087579c67` |
| `cot-cho-1440-sang.png` | `075e53fbcbec79465aeee93c622f84b8a15cdcc39b4d8784eb4acd96001809d4` |
| `da-tra-loi-1440-sang.png` | `bbf6018fb2a90713d367931f8e7dd99bf011b7904cfd7b3ffd9fe051b1b23ec9` |
| `du-20-truong-1440-sang.png` | `510b84c0d32d8f4dcdd0ebb138bdc6e9b47529d76304bd69d3482c908029f45c` |
| `vuot-tran-1440-sang.png` | `5996b68da64fa6a64c841201e331e856d0c5271b80e64c8ae9ec2c04411c2577` |
