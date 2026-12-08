# proof-gate-0023-timeout — thiết kế

Việc vận hành ngoài lộ trình (giám sát G-0812-39, G-0812-40), PR #246.

## Vấn đề

`main` (e10a3a84) đỏ ở job `quick`. Ca «sổ của kho thật đọc được» trong `tools/proof_gate/proof-gate-0023.test.ts`
chạy lưới chứng minh trên toàn kho. Trên CI (run 48010369182) ca chạy 24,9 giây, vượt hạn chung 20 giây của Vitest
(`vitest.config.ts`, `testTimeout`). Mọi job sau `quick` bị bỏ qua, nên mọi nhánh chứa e10a3a84 có thể đỏ ngẫu
nhiên. Tại máy, ca chạy 0,5 giây: CI chậm hơn nhiều lần và lưới lớn dần theo số màn của kho.

## Cách làm

Ca ấy nhận hạn riêng 90 giây, đối số cuối của `it(...)`. Một dòng đổi; hạn chung, `tools/proof_gate/check.py` và mọi
khẳng định giữ nguyên, nên phép đo không đổi.

Lối khác đã cân:

- **Nâng hạn chung** (`vitest.config.ts`). Tiền lệ: ngày 13/11 chủ kho chọn nâng hạn chung lên 20 giây và không sửa
  riêng tệp nào trong `tools/` (hồ sơ `sua-tren-o`, dòng `d-20261113T132403Z-32`). Lối này nới hạn của mọi bài khác
  để chữa một ca, và chạm tệp tầng cao. Máy khuyên hạn riêng; câu hỏi lên thẻ thành Hỏi-1.
- **Làm lưới nhanh hơn** (`check.py`). Là một việc riêng, chạm công cụ của cổng; không đóng được đỏ của `main` hôm nay.

90 giây: gấp khoảng 3,6 lần số đo CI, đủ chỗ cho lưới lớn thêm mà một ca treo thật vẫn đỏ trong hai phút.

## Đo

- E1: chạy cả tệp kiểm, 75 bài xanh.
- E2: so với điểm chung của nhánh với main (lúc soạn: e10a3a84) — ngoài `_acceptance/` chỉ tệp kiểm ấy đổi, và đúng một dòng: dòng đóng của ca «sổ của kho thật
  đọc được» thành `}, 90_000);`.
- E3: chiều đỏ của E2 trên các bản phá: bỏ hạn, đặt hạn cho ca khác, đổi một khẳng định, đổi thêm `vitest.config.ts`.
- E4: phép đo phân biệt — hạn chung ép xuống 100 ms: ca ở đầu nhánh xanh nhờ hạn riêng, cùng ca ở bản mốc hết hạn
  («Test timed out in 100ms»). Tại máy ca chạy dưới một giây nên E1 không tách được bản sửa với bản chưa sửa; E4 tách được.
