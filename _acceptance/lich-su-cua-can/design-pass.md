---
slug: lich-su-cua-can
context: standalone
reaction: async
at: 2026-11-29
---

# S1-D · Lịch sử của căn

Bản mẫu tĩnh `proto/ba-loi.html` (chụp bằng `proto/chup.mjs`): ba lối dáng của mục «Lịch sử» cạnh nhau ở cùng bề rộng ngăn
hồ sơ 420 px, cùng sáu việc mẫu, thêm lối A ở 360 (gọn ba việc, bấm «Xem cả 6 việc») và lối A nền tối. Chưa phải bản bấm
được trong sản phẩm: mã của hồ sơ căn (`src/modules/listings/**`) chờ hàng 3h vào main (luật đợt, G-2811-113).

## Ma trận chụp

| Khung | Tệp |
|---|---|
| A · B · C ở 420 sáng, A 360 gọn, A tối | `proto/ba-loi.png` |
| A 360 sau «Xem cả 6 việc» | `proto/ba-loi-mo.png` |

## Findings

- Lối C xuống dòng chữ việc khi chi tiết dài («Đổi trạng thái · Đang bán → Đang giao dịch» gãy hai dòng ở 420 px).
- Lối B dồn vai vào dòng chữ nhỏ viết hoa — vai khó đọc, trái ý câu giao (vai là một phần của việc).
- Lối A cao nhất (mỗi việc ba dòng) nhưng năm loại việc phân được bằng biểu tượng; khuyên A.

## Nấc

- Ngữ cảnh: `standalone` — bản mẫu ngoài hồ sơ thật; Cổng Bằng chứng chụp lại trên hồ sơ thật (E7-ui).
- Phản ứng: `async` — gói gửi cùng thẻ Cổng Phạm vi, chủ kho chọn ở Hỏi-1.
