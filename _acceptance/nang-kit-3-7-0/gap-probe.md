---
slug: nang-kit-3-7-0
at: 2026-12-09T15:00:00Z
verdict: findings
p0: 0
p1: 3
p2: 2
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | evals | AC-6 hứa «cả hai lượt chạy luật» trên merge-base nhưng E6 chỉ đòi dòng `rules ran=` có mặt, không đòi r > 0, và không có chiều đỏ «không luật nào chạy» | Cổng của v3.7.0 ở `--recheck-all` nạp 0 luật mà vẫn in OK cho 146 hồ sơ — E6 xanh, AC-6 ký đạt dù cổng không kiểm gì | E6 đòi r > 0 ở cả hai kit; two-way thêm bài đổi `rules ran` thành 0 → `gate-control: kit v3.7.0 ran no rules`; E10 lên 58 bài | fixed: `rang/gate-control.mjs` đọc r và đòi r > 0; two-way E6 (d); expected của E6, E10 sửa theo; `node --test` E6 4/4 xanh |
| P1 | design | Lối A của Hỏi-1 ghi «sau chữ ký không phải ghim lại» không kèm điều kiện, trong khi E8, E9 phủ cả kho, kho khai `stale_scope: paths`, và ký ở mini rồi đẩy ở Studio | Nhánh chính tiến và phải gộp vào nhánh trước khi gộp PR — commit gộp làm hồ sơ hoá cũ, cổng CI chặn, hai lối cùng một giá mà Gate 1 đọc giá thấp | Sửa ô bảng; thêm Known limit (7) và bước Studio fetch, so nhánh chính với merge-base lúc chấm, ghim lại khi phải gộp | fixed: ô «Sau chữ ký» của Lối A mang điều kiện; đoạn mới dưới bảng Hỏi-1; Known limit (7) trong contract |
| P1 | contract | `tools/kit-root.mjs` xếp «mức máy» mà có thể đọc dòng `ref` vừa đổi; phần Rủi ro khẳng định đợt Studio chạy tiếp như cũ mà không đo | `kit-root.mjs` tìm kit theo `ref` 3.7.0 thì ngay sau gộp móc và kịch bản của đợt không tìm thấy kit | Chạy `tools/kit-root.mjs` trên HEAD với bản cài 3.6.0 và ghim hành vi | rejected: `tools/kit-root.mjs` đọc sổ cài `installed_plugins.json` (khoá `acceptance-gate@delivery-loop`, `installPath`), không đọc `ref` của `.claude/settings.json`; chạy trên HEAD ở mini (ref 3.7.0, cài 3.6.0) in đường bản cài `acceptance-gate/3.6.0` |
| P2 | evals | Thông điệp ghim của E1, E3 viết «origin/main» trong khi AC-1, AC-3 so với merge-base | Phép đo so với đỉnh nhánh chính thì một PR khác sửa `ci.yml` làm E3 đỏ oan | Ghim sha merge-base trong thông điệp | rejected: `rang/settings.mjs` và `rang/ci-line.mjs` đọc bản so bằng `git merge-base HEAD origin/main` (`mergeBase()` của `rang/kit.mjs`); «origin/main» trong thông điệp là tên nhánh so, không phải đỉnh |
| P2 | evals | `expected` của E5 ghi «mười hai chiều đỏ» mà kê 13 | Người viết two-way theo con số 12 và bỏ sót một chiều mà E10 không thấy | Sửa con số hoặc kê theo mã | fixed: expected của E5 ghi «mười ba chiều đỏ»; chín bài E5 của two-way phủ đủ mười ba chiều đã kê |
