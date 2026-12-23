---
slug: bang-hang-du-cot
at: 2026-12-23T13:19:08Z
verdict: findings
p0: 3
p1: 2
p2: 0
---

# Phản biện ngữ cảnh sạch

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract AC-4, sổ dòng 9 | Lọc Tầng theo khoảng là lối còn sống mà sổ ghi máy quyết [bai-man-sinh-chay-song-song#F1] | Tìm «tầng 10 tới 20» phải tích hơn mười dòng, chủ kho duyệt mà không biết | ca lọc Đông Nam và tầng 10 tới 20 | human-gate1: thành Hỏi-3; E4 thêm ca loc-khoang-tang |
| P0 | contract AC-2, sổ dòng 8 | Câu trích chưa quyết việc lưới không có dấu «máy bổ sung» | Đầu chủ tưởng loại hình máy đoán là chắc | trích đúng câu đã duyệt | fixed: trích đúng câu của NT-D, đã duyệt ở Cổng Phạm vi 22/12; hai dòng trích lời khuyên cũng đổi sang câu của lộ trình |
| P0 | contract AC-6 AC-7, evals E7, sổ dòng 7 | Câu trích chưa nói về căn chưa rõ loại hình; dán Tầng vào căn ấy chưa có kết quả ghi trước | Dán «Tầng 12» ghi một giá trị không ai thấy | hai dòng trong ca dan-loai-va-tang | fixed: trích câu của DT-7 về căn chưa rõ loại hình; AC-7 và E7 thêm hai trường hợp |
| P1 | design Hỏi-1, sổ dòng 3 | Chưa nói hai lối khác nhau khi dán khối theo thứ tự cũ | 2 phòng ngủ rơi vào Diện tích thành 2 m² | ca dan-khoi-cu | fixed: Hỏi-1 nêu giá này; E7 thêm ca |
| P1 | contract AC-5, evals E5 | Căn ngừng hẳn và hai vai sửa được chưa có ca đo | Ô mới khoá sai mà mọi phép đo vẫn xanh | ma trận vai, trạng thái, cột | fixed: AC-5, AC-7 và ca o-khoa |

Ngoài năm mục: người phản biện hỏi góc nhìn có lưu ở máy chủ không. Có, nên AC-3 mang nhãn (cross-layer) và E3 thêm ca
`goc-nhin-luu-that`.
