---
schema_version: 1
slug: nap-tep-ai-de-xuat
feature: Đầu chủ nạp một tệp lạ và thấy cột mà mẫu nhập, từ điển và đọc giá trị không ra đã có đề xuất nghĩa của AI — trường chuẩn, hay trường riêng kèm kiểu — mang dấu «máy đoán» và một câu lý do, rồi bấm xác nhận; AI chỉ nhận tên cột và tối đa tám ví dụ mỗi cột đã che số điện thoại, tên người, số tài khoản; mỗi tệp gọi AI một lần và kết quả đã xác nhận ghi vào mẫu nhập; AI lỗi hay từ chối thì màn chạy bằng ba tầng kia; chữ trong tệp là dữ liệu, không là lệnh — không thêm bước xin đồng ý hay cảnh báo nào
owner: phanlemanh@gmail.com
stage: discovery              # discovery | decided | archived
decision:         # build | iterate | park | kill — người ký Cổng 0 điền
decided_by:
decided_at:     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: NT-E
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng NT-E của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/nap-tep-1.md#eaee72a9c625b1c7d7a6336874d3d3108f8d5fca` — chưa có trang: mã AI2, mã AI3
Mốc: Gửi căn cho khách: Đầu khách chép hoặc gửi phần công khai của căn cho khách — 18/12/2026.

Đầu chủ nạp một tệp lạ và thấy cột mà mẫu nhập, từ điển và đọc giá trị không ra đã có đề xuất nghĩa của AI — trường chuẩn, hay trường riêng kèm kiểu — mang dấu «máy đoán» và một câu lý do, rồi bấm xác nhận; AI chỉ nhận tên cột và tối đa tám ví dụ mỗi cột đã che số điện thoại, tên người, số tài khoản; mỗi tệp gọi AI một lần và kết quả đã xác nhận ghi vào mẫu nhập; AI lỗi hay từ chối thì màn chạy bằng ba tầng kia; chữ trong tệp là dữ liệu, không là lệnh — không thêm bước xin đồng ý hay cảnh báo nào

Vì sao: LẬT mục hoãn H5. Chủ kho 09/12: «Tôi đang nghĩ dùng Model AI LLM để hoàn thiện bước này?», rồi duyệt bản giải pháp với năm điều kiện của AI: «Chốt như mẫu»; về đối chiếu Luật Bảo vệ dữ liệu cá nhân 2025: «Không cần đối chiếu luật, không làm phức tạp cho người dùng.» — màn không thêm bước xin đồng ý; che dữ liệu người và bộ kiểm rò rỉ vẫn giữ, máy tự làm. Chủ kho 13/12, sau khi gọi import là nút thắt cổ chai: «ý định của tôi là đưa AI vào để hiểu đúng ngữ nghĩa chuẩn hóa và hỗ trợ ngừoi dùng lúc import. Còn cắt mã là ở chỗ máy.», rồi «Chốt mốc 18/12, mở lát AI ngay hôm nay». Lượt cắt lại 13/12 tách AI làm hai hàng: hàng này là lát đầu và chỉ đứng trên NT-B đã gộp (#291), vì bước ghép cột đã có đủ ba tầng đoán trước AI (mẫu nhập, nhãn và từ điển tên cột, đoán theo giá trị) nên AI vào được chỗ cột còn hỏi mà không chờ NT-C, NT-D; nghĩa giá trị và bối cảnh tệp sang NT-J

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: [đề xuất] đã đạt «Mọi lần gọi Claude qua lớp llm của kho, xử lý lý do dừng refusal, không gửi temperature, make check không gọi API; AI chỉ nhận cột mà ba tầng để lại câu hỏi (tên lạ, hoà giữa hai trường, cột sắp thành trường riêng) và chỉ khi mẫu nhập không ra, lần nhập thứ hai cùng dạng không gọi; mỗi tệp một lần gọi, dáng lời gọi để NT-J thêm nhóm giá trị và bối cảnh vào chính lời gọi ấy; đề xuất mang dấu «máy đoán» và lý do, không có đường áp thẳng, trường riêng AI đề xuất vẫn trong rào ADR-0018; bộ kiểm rò rỉ đỏ khi một số điện thoại, tên người hay số tài khoản trong bộ tệp thử đi vào lời gọi; AI lỗi, hết giờ hay từ chối thì màn vẫn đi hết các bước; chữ kiểu lệnh trong tệp không đổi hành vi; nhật ký ghi số lần gọi và lượng dùng, không ghi nội dung; bài kiểm cấm imports gọi src/ai, AC-7 của nhap-excel và trang quyết định 0055 đổi theo quyết định G-0912-37 thành: imports gọi AI qua đúng một cửa; make eval đo trên bộ tệp thử bẩn có đáp án, giả theo dạng tệp thật đầu tiên, không người thật: tỉ lệ cột đúng và số câu hỏi cột còn lại đạt ngưỡng trình ở Cổng Phạm vi» chưa?
- Kết quả nào là SỐNG: [đề xuất] Mọi lần gọi Claude qua lớp llm của kho, xử lý lý do dừng refusal, không gửi temperature, make check không gọi API; AI chỉ nhận cột mà ba tầng để lại câu hỏi (tên lạ, hoà giữa hai trường, cột sắp thành trường riêng) và chỉ khi mẫu nhập không ra, lần nhập thứ hai cùng dạng không gọi; mỗi tệp một lần gọi, dáng lời gọi để NT-J thêm nhóm giá trị và bối cảnh vào chính lời gọi ấy; đề xuất mang dấu «máy đoán» và lý do, không có đường áp thẳng, trường riêng AI đề xuất vẫn trong rào ADR-0018; bộ kiểm rò rỉ đỏ khi một số điện thoại, tên người hay số tài khoản trong bộ tệp thử đi vào lời gọi; AI lỗi, hết giờ hay từ chối thì màn vẫn đi hết các bước; chữ kiểu lệnh trong tệp không đổi hành vi; nhật ký ghi số lần gọi và lượng dùng, không ghi nội dung; bài kiểm cấm imports gọi src/ai, AC-7 của nhap-excel và trang quyết định 0055 đổi theo quyết định G-0912-37 thành: imports gọi AI qua đúng một cửa; make eval đo trên bộ tệp thử bẩn có đáp án, giả theo dạng tệp thật đầu tiên, không người thật: tỉ lệ cột đúng và số câu hỏi cột còn lại đạt ngưỡng trình ở Cổng Phạm vi
- Kết quả nào là CHẾT: [đề xuất] chưa đạt «Mọi lần gọi Claude qua lớp llm của kho, xử lý lý do dừng refusal, không gửi temperature, make check không gọi API; AI chỉ nhận cột mà ba tầng để lại câu hỏi (tên lạ, hoà giữa hai trường, cột sắp thành trường riêng) và chỉ khi mẫu nhập không ra, lần nhập thứ hai cùng dạng không gọi; mỗi tệp một lần gọi, dáng lời gọi để NT-J thêm nhóm giá trị và bối cảnh vào chính lời gọi ấy; đề xuất mang dấu «máy đoán» và lý do, không có đường áp thẳng, trường riêng AI đề xuất vẫn trong rào ADR-0018; bộ kiểm rò rỉ đỏ khi một số điện thoại, tên người hay số tài khoản trong bộ tệp thử đi vào lời gọi; AI lỗi, hết giờ hay từ chối thì màn vẫn đi hết các bước; chữ kiểu lệnh trong tệp không đổi hành vi; nhật ký ghi số lần gọi và lượng dùng, không ghi nội dung; bài kiểm cấm imports gọi src/ai, AC-7 của nhap-excel và trang quyết định 0055 đổi theo quyết định G-0912-37 thành: imports gọi AI qua đúng một cửa; make eval đo trên bộ tệp thử bẩn có đáp án, giả theo dạng tệp thật đầu tiên, không người thật: tỉ lệ cột đúng và số câu hỏi cột còn lại đạt ngưỡng trình ở Cổng Phạm vi» khi hết timebox
- Timebox: [đề xuất] 2026-12-18 (mốc Gửi căn cho khách: Đầu khách chép hoặc gửi phần công khai của căn cho khách)
