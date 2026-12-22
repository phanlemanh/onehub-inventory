# Kế hoạch — lời luật cho Zalo của sàn

Hồ sơ `_acceptance/loi-luat-zalo-cua-san/`. Chữ đã duyệt nằm ở dòng Hỏi-1 của sổ và ở `rang/do.mjs`.

0. **Ghi lời chủ kho.** Một dòng sổ `stage: gate1`, có `decided_by`, lời nguyên văn trong «…», `why` ghi «trả lời dòng <mã Hỏi-1>».
   Chủ kho đổi chữ thì ghi dòng Hỏi-1 mới trước và lời trỏ dòng mới ấy.
1. **Tệp luật, commit riêng.** `PRODUCT-INVARIANTS.md`: hai dòng của SP-3. Lời commit trích nguyên văn lời chủ kho ở cổng.
   Kiểm: `do.mjs luat`, `do.mjs commit` thoát 0. Phục vụ E1, E3.
2. **Hướng dẫn cho máy.** `AGENTS.md`: bất biến 2. Kiểm: `do.mjs agents` thoát 0. Phục vụ E2.
3. **Trang 0096 và nhật ký.** Theo khuôn quyết định; `make log`. Phục vụ E4.
4. **Kiểm toàn bộ.** `node --test …/hai-chieu.test.mjs`, rồi `make check` trong lượt máy. Phục vụ E5, E6, E7.
