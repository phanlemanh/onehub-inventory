---
schema_version: 1
slug: siet-bai-kiem-hai-phan-tu
feature: Bài đo khung chờ của bộ kiểm sinh từ sổ màn thôi đỏ oan khi trang đang tải dần có hai khung chờ, và vẫn bắt được khung hiện trước 1 giây ở bất kỳ khung nào
owner: phanlemanh@gmail.com
stage: decided              # discovery | decided | archived
decision: build        # build | iterate | park | kill
decided_by: Phan Le Manh
decided_at: 2026-12-17T21:30:58Z     # ISO UTC
prototype:
  base_commit:     # điểm cắt nhánh proto khỏi nhánh chính — guard diffBase khi keep
  disposition:     # keep | archive
lo_trinh_ma: CM-5
lo_trinh_tep: docs/plan/lo-trinh.json
---

## Vấn đề & ai gặp

Mở từ hàng CM-5 của «Lộ trình onehub-inventory» (`docs/plan/lo-trinh.json`).
Nguồn: `wiki/nen/muc-luc.md#62c011273645275c4ecd1728afe0a36626484e09` · `wiki/nen/san-pham.md#7e0f870248935f95f71cf9300b1a0f7e5f2d1eb0` · `wiki/dot/cum-may-1.md#2c2c6ea822c1b1b3b663005afbba7dd745ec0a10` — chưa có trang: mã CM7
Mốc: chưa gắn — việc này chưa thuộc mốc nào của kế hoạch; gắn nó vào một mốc, hoặc ghi vì sao chưa.

Bài đo khung chờ của bộ kiểm sinh từ sổ màn thôi đỏ oan khi trang đang tải dần có hai khung chờ, và vẫn bắt được khung hiện trước 1 giây ở bất kỳ khung nào

Hồ sơ này rộng hơn hàng CM-5: thêm ngăn ảnh (gồm bài kiểm quyền có thể xanh oan) và tiêu đề trang, vì cùng một nguyên nhân. Xong hàng này thì CM-2 hết chờ CM-5.

Vì sao: Bài đo «cho-tai» tìm khung chờ bằng một bộ chọn và đòi nó khớp đúng một phần tử. Trang đang tải dần có hai khung chờ thì bài đỏ với câu «strict mode violation … resolved to 2 elements», dù màn chạy đúng; chỗ bắt lỗi ở `tools/e2e_templates/recipes.ts` dòng 656 nuốt lỗi gốc và chỉ in «khung cho khong hien», nên người đọc không thấy nguyên nhân. Hàng 18b đo ngày 16/12 trên máy phụ, cùng câu lỗi ấy: nhánh chính ở `567b4de06` đỏ 13 trên 145 ca, nhánh của hàng ở `bef928c22` đỏ 8 trên 145 ca. Mỗi ca đỏ oan là một lượt chấm của hàng khác phải chạy lại. Giám sát đợt studio thêm hàng này ngày 2026-12-16 và đề nghị làm đầu tiên sau đợt; chủ kho chưa nghe về hàng này

## Ngưỡng chết / ngưỡng UAT

- Câu hỏi phép đo trả lời: đã đạt «Lặp 145 ca của bài trên máy phụ không ca nào đỏ oan; bài vẫn đỏ khi một khung bất kỳ trong hai khung hiện trước 1 giây; các phép phá sẵn có của bài vẫn đỏ đúng câu của chúng; khi không thấy khung chờ, lỗi gốc được in ra chứ không bị nuốt; không bài nào bị bỏ hay nới» chưa?
- Kết quả nào là SỐNG: Lặp 145 ca của bài trên máy phụ không ca nào đỏ oan; bài vẫn đỏ khi một khung bất kỳ trong hai khung hiện trước 1 giây; các phép phá sẵn có của bài vẫn đỏ đúng câu của chúng; khi không thấy khung chờ, lỗi gốc được in ra chứ không bị nuốt; không bài nào bị bỏ hay nới
- Kết quả nào là CHẾT: chưa đạt «Lặp 145 ca của bài trên máy phụ không ca nào đỏ oan; bài vẫn đỏ khi một khung bất kỳ trong hai khung hiện trước 1 giây; các phép phá sẵn có của bài vẫn đỏ đúng câu của chúng; khi không thấy khung chờ, lỗi gốc được in ra chứ không bị nuốt; không bài nào bị bỏ hay nới» khi hết timebox
- Timebox: một vòng của hồ sơ này, tối đa ba lượt chấm

## Lời chủ kho ở Cổng Đáng

2026-12-18, trong phiên của dãy C. Câu hỏi: «Làm CM-5 theo ngưỡng máy đề xuất và duyệt phạm vi hồ sơ này?» Trả lời: «Làm CM-5, duyệt».
Bốn dòng ngưỡng ở trên vì thế là ngưỡng đã chốt, giữ nguyên chữ máy đề xuất.
