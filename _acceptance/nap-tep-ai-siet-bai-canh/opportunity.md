---
schema_version: 1
slug: nap-tep-ai-siet-bai-canh
feature: Bài kiểm canh dữ liệu gửi cho AI khi nạp tệp đỏ khi luật che, luật chọn cột hay nguồn của từ được gửi bị làm hỏng; hai luật gửi dữ liệu có trong ontology; và hoàn tác một lần nhập lớn chạy trong thời gian tăng đều theo số căn chờ
owner: phanlemanh@gmail.com
stage: decided                # discovery | decided | archived
decision: build   # build | iterate | park | kill — người ký Cổng 0 điền
decided_by: Manh Phan
decided_at: 2026-12-18T15:17:13Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: NT-K2
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng NT-K2 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/phat-sinh-1612.md#903c339b0d28c3f9432af4b4549837f25564524f` — chưa có trang: mã KC1, mã KC2, mã KC3, mã KC4, mã KC5, mã KC6, mã KC7, mã KC8, mã KC9, mã KC10, mã KC11, mã KC12
Mốc: Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo — 21/12/2026.

Bài kiểm canh dữ liệu gửi cho AI khi nạp tệp đỏ khi luật che, luật chọn cột hay nguồn của từ được gửi bị làm hỏng; hai luật gửi dữ liệu có trong ontology; và hoàn tác một lần nhập lớn chạy trong thời gian tăng đều theo số căn chờ

Vì sao: Lời ký Cổng Bằng chứng của NT-E ngày 16/12 (sổ NT-E dòng 144): «Ngoài-1: mở hợp đồng mới; Ngoài-4: mở hợp đồng mới; Ngoài-6: mở hợp đồng mới; bài kiểm cũ: làm cùng NT-K trước khi bật AI». Cái giá nếu làm muộn hơn lúc bật AI, theo chính sổ ấy: «một lần sửa mã sau này có thể làm hỏng luật gửi mà bài kiểm vẫn xanh». Hoàn tác: dãy làm NT-G đo ngày 16/12 trên nhánh chính, lần nhập tạo 1.600 căn chờ mất 287,8 giây mới hoàn tác xong, sát hạn 300 giây của một lần gọi, nên sàn nạp nhầm một tệp lớn hơn sẽ không hoàn tác được; giám sát đợt chốt chữa trước ngày ra mắt. Chủ kho 17/12: «Đồng ý cách cắt»

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Mỗi bài kiểm được siết có một lần phá thử: làm hỏng đúng thứ nó canh thì bài đỏ và gọi tên chỗ hỏng. Bài thử luật che chạy đủ 16 họ; bài về dấu ngăn giữa các nhóm số đòi có dấu che, có đối chứng dương và thử đủ các dấu ở mỗi khe; giá trị của chữ số lạ lấy từ nguồn độc lập với bảng của luật; bài che tên xét cả chữ gốc đã mất hẳn; bài về tên cột giữ nguyên chữ chạy trên mọi tên cột bộ tệp thử gửi đi; «Ghi chú / Note» đi ra nguyên chữ; ma trận chọn cột phủ đủ 20 kết cục của ba tầng; bài về nguồn của từ phủ cả từ của trường số, bằng một bộ đọc không lấy chính danh sách ấy làm chuẩn; phép đo bảng quyền kể mã quyết định quyền trong danh sách tệp nó canh; hai luật «cái gì được rời máy để gửi cho AI» và «khi nào một cột số có tên được coi là giá hay diện tích» có trong ontology/entities/ImportRun.yaml và make ontology xanh; hoàn tác lần nhập tạo 1.600 căn chờ xong dưới ngưỡng trình ở Cổng Phạm vi, thời gian tăng đều theo số căn (đo ở 400, 800, 1.600), và kết quả hoàn tác không đổi so với hôm nay; bộ kiểm rò rỉ và bộ kiểm cách ly vẫn xanh» chưa?
- Kết quả nào là SỐNG: [đề xuất] Mỗi bài kiểm được siết có một lần phá thử: làm hỏng đúng thứ nó canh thì bài đỏ và gọi tên chỗ hỏng. Bài thử luật che chạy đủ 16 họ; bài về dấu ngăn giữa các nhóm số đòi có dấu che, có đối chứng dương và thử đủ các dấu ở mỗi khe; giá trị của chữ số lạ lấy từ nguồn độc lập với bảng của luật; bài che tên xét cả chữ gốc đã mất hẳn; bài về tên cột giữ nguyên chữ chạy trên mọi tên cột bộ tệp thử gửi đi; «Ghi chú / Note» đi ra nguyên chữ; ma trận chọn cột phủ đủ 20 kết cục của ba tầng; bài về nguồn của từ phủ cả từ của trường số, bằng một bộ đọc không lấy chính danh sách ấy làm chuẩn; phép đo bảng quyền kể mã quyết định quyền trong danh sách tệp nó canh; hai luật «cái gì được rời máy để gửi cho AI» và «khi nào một cột số có tên được coi là giá hay diện tích» có trong ontology/entities/ImportRun.yaml và make ontology xanh; hoàn tác lần nhập tạo 1.600 căn chờ xong dưới ngưỡng trình ở Cổng Phạm vi, thời gian tăng đều theo số căn (đo ở 400, 800, 1.600), và kết quả hoàn tác không đổi so với hôm nay; bộ kiểm rò rỉ và bộ kiểm cách ly vẫn xanh
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Mỗi bài kiểm được siết có một lần phá thử: làm hỏng đúng thứ nó canh thì bài đỏ và gọi tên chỗ hỏng. Bài thử luật che chạy đủ 16 họ; bài về dấu ngăn giữa các nhóm số đòi có dấu che, có đối chứng dương và thử đủ các dấu ở mỗi khe; giá trị của chữ số lạ lấy từ nguồn độc lập với bảng của luật; bài che tên xét cả chữ gốc đã mất hẳn; bài về tên cột giữ nguyên chữ chạy trên mọi tên cột bộ tệp thử gửi đi; «Ghi chú / Note» đi ra nguyên chữ; ma trận chọn cột phủ đủ 20 kết cục của ba tầng; bài về nguồn của từ phủ cả từ của trường số, bằng một bộ đọc không lấy chính danh sách ấy làm chuẩn; phép đo bảng quyền kể mã quyết định quyền trong danh sách tệp nó canh; hai luật «cái gì được rời máy để gửi cho AI» và «khi nào một cột số có tên được coi là giá hay diện tích» có trong ontology/entities/ImportRun.yaml và make ontology xanh; hoàn tác lần nhập tạo 1.600 căn chờ xong dưới ngưỡng trình ở Cổng Phạm vi, thời gian tăng đều theo số căn (đo ở 400, 800, 1.600), và kết quả hoàn tác không đổi so với hôm nay; bộ kiểm rò rỉ và bộ kiểm cách ly vẫn xanh» khi hết timebox
- Timebox: [đề xuất] 2026-12-21 (mốc Ra mắt: sàn đầu tiên dùng bản chạy thật, có quản trị và số đo)
