---
slug: ghi-cuoc-goi-moi-trang-thai
at: 2026-12-19T11:40:00Z
verdict: findings
p0: 2
p1: 9
p2: 4
---

<!-- NHÁP NGOÀI HỒ SƠ, 19/12. Một tác tử con chỉ đọc soi bản nháp với main 535e52d6e và DT-7 c88ff0103; máy kiểm lại trên mã
     (ghi-cuoc-goi-mo-hinh.test.ts:24, ghi-cuoc-goi.db.test.ts:147/156/291, can-cu-tra-gia.db.test.ts:609, ghi-cuoc-goi-man.test.tsx:633,
     labels.yaml:684-689 và 716, save-door.ts:355, events.ts:122) rồi sửa hợp đồng, sổ quyết định, phép đo và vùng. -->

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | area | Ba tệp bài khai kiểu theo đúng sáu kết quả và một bài ghim đúng sáu kết quả; bốn tệp không có trong vùng. | `make gen` thêm tám mã thì typecheck đỏ ở các hằng PART, EVENTS; `khai-niem-cuoc-goi` đỏ ở toHaveLength(6); vòng ghi giá đáy trên căn Đang bán gặp mã không hợp. | typecheck, vitest bài mô hình, bài db giá đáy. | Đã sửa. Bốn tệp vào vùng; AC-10 và dòng sổ 25: viết lại có chủ đích, kê trong doi-bai-cu.tsv; E11 đo. |
| P0 | contract | Hợp đồng không khai hai bài của hàng 14a ghim «chỉ căn Đang bán» phải viết lại. | `nut-48-o` và `api-khong-giu-can-403` đỏ; sửa không khai thì vòng chấm đọc thành làm yếu bài. | Diff cho thấy bài mới ghim sáu trạng thái, không xoá ô. | Đã sửa. AC-10; E11 kiểm mỗi dòng đổi có lý do và số ô không giảm, chiều đỏ là xoá một ô. |
| P1 | design | Chưa thiết kế lại khung lựa chọn của chế độ gọi (phím H·G·B·K, «B» mở ba lối); thiết kế còn xếp lại cả căn Đang bán; bốn tệp mô tả khung ngoài vùng. | Căn Đang bán có tám kết quả mà không có lời đáp về phím và cột; bài phím của hàng 14 đỏ, hay người viết tự chọn bố cục. | Bài khuôn, bài phím hàng 14. | Đã sửa. Dòng sổ 23: giữ H·G·B·K, kết quả thêm ở hàng hai bằng phím số; ho-so-can.md, behaviors.md, call-mode-copy.ts, compare-copy.ts vào vùng; E1K có chiều đỏ. |
| P1 | evals | Đáp án của E2 lấy từ chính hằng đang chấm. | Đặt sai một dòng của bảng thì E2 vẫn xanh. | Bài ghim bảng chữ của hợp đồng. | Đã sửa. E2 chép bảng chữ vào bài; chiều đỏ cặp 8 bỏ một kết quả khỏi hằng. |
| P1 | evals | Nhóm `luat` không eval nào gọi; tệp `.test.ts` không ở vùng. | Một bước trỏ sai trạng thái đích chỉ lộ ở bài db. | Eval `chay.sh luat` có chiều đỏ, khai tệp. | Đã sửa. E2L và tệp vào vùng. |
| P1 | contract | Coverage hứa mọi cặp một ca, nhưng ba cặp chỉ ghi (Vẫn ngừng; Chủ muốn bán lại ở Đã bán, Ngừng hẳn) không có ô; lối tắt «không đổi căn» chỉ so «NoAnswer». | Ba kết quả ấy tăng phiên bản, đặt mốc xác nhận, có khi ghi vào căn đã khoá. | Thêm ô với kiểm phiên bản, trạng thái, mốc giữ nguyên. | Đã sửa. chi-ghi-15-o phủ mọi cặp chỉ ghi; chiều đỏ cặp 7. |
| P1 | design | «Chủ bán lại» đi vòng qua readyToList mà nút «Đưa lên Đang bán» của căn Tạm ngừng có xét. | Căn Tạm ngừng thiếu pháp lý lên Đang bán bằng cuộc gọi. | Ô db căn Hold thiếu mục, ra not-ready. | Đã sửa. AC-6, dòng sổ 22; ô ban-lai-4-o; chiều đỏ cặp 6. |
| P1 | design | «Đã đủ thông tin» không mang được giá hay số căn; readyToList xét căn trước khi ghép. | Căn thiếu giá không bao giờ lên Đang bán bằng cuộc gọi. | Ô E5 căn thiếu giá; ghi rõ xét sau khi ghép. | Đã sửa. AC-5, dòng sổ 22: mang bốn mục để rao, xét sau khi ghép; bo-sung-4-o có ca thiếu giá và ca hiện mục thiếu trên màn. |
| P1 | design | Chưa định nghĩa kết quả chỉ ghi có mang mục trả lời và giá đáy hay không. | Từ chối thì mất câu trả lời; nhận thì phiên bản tăng, trái AC-1, có khi ghi giá đáy vào căn đã khoá. | Ô db cho mỗi lựa chọn. | Đã sửa. Hỏi-4 cho chủ kho (khuyên chỉ ghi chú); AC-4 thêm ô mang-thu-3-o. |
| P1 | contract | Bảng ghi «Đã bán» như tên kết quả mà nhãn của SoldHere là «Sàn mình bán»; dòng Đang bán liệt «Không nghe máy» hai lần. | Chữ trên màn lệch chữ của bảng, người chấm không đối được. | Đối chiếu bảng với labels.yaml. | Đã sửa. Bảng dùng «Sàn mình bán», dòng Đang bán liệt từng kết quả một lần. |
| P1 | contract | Đang bán và Đang giao dịch không có «Chủ không bán nữa»; bước sang Ngừng hẳn chỉ còn «Chủ bán nơi khác». | Chủ một căn đang bán đổi ý thì căn mang sai lý do sold_elsewhere. | Thêm dòng vào bảng hoặc đưa lên Hỏi. | Đã sửa. Dòng sổ 2: một bước có hai kết quả khi lý do khác; «Chủ đổi ý» có ở bốn trạng thái. |
| P2 | contract | Hỏi-1 đề xuất nhãn mới «Chủ không bán nữa» trong khi lý do đã có nhãn «Chủ đổi ý»; nhãn có chữ «bán» không có chữ cho thuê. | Một ý hai chữ trong lịch sử căn; căn cho thuê hiện «Chủ bán lại». | Đối chiếu nhãn; ô màn cho căn cho thuê. | Đã sửa. Hỏi-1 dùng lại «Chủ đổi ý» và thêm ba chữ cho thuê, mỗi chữ dưới 17 ký tự. |
| P2 | evals | Bốn eval không có chiều đỏ (E6, E8, E10, E1K); E10 chỉ kiểm thoát 0. | Bản làm sai vẫn xanh ở AC-6, AC-8, AC-9. | Mỗi eval một cặp đỏ; E10 đếm ca theo tên. | Đã sửa. Cặp 6, cặp 9, chiều đỏ của E1K; E10 đếm ca ghi-cuoc-goi-<mã>. |
| P2 | area | Thiếu từ điển (dòng OwnerCall ghi «một trong sáu»), events.ts (sự kiện xác nhận của «Chủ bán lại»), lời từ chối not-ready trên chế độ gọi. | Định nghĩa sai; AC-3 mơ hồ; phần giao diện của AC-5 không có eval. | Khai thêm vùng; ô màn cho not-ready. | Đã sửa. glossary.md, events.ts, write-failure.ts, call-mode-copy.ts vào vùng; dòng sổ 24 (OwnerConfirmed); E5 có ô màn. |
| P2 | contract | AC-1, AC-2 nói 360, 414, 1024 mà E1 chỉ đo 1440 và 360; AC-1 còn «theo lời đáp Hỏi-3». | Lỗi ở 414 hay 1024 lọt qua. | Viết lại AC-1 theo lời khuyên của Hỏi-3; thêm hai khổ. | Đã sửa. AC-1 viết theo khuyến nghị Hỏi-3; E1 và E1U chạy bốn khổ. |
