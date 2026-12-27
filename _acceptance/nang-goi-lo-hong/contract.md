---
schema_version: 1
feature: Nâng ba công cụ phát triển đang có cảnh báo bảo mật (vite, cross-spawn, minimatch) và những gói kéo chúng theo, để kho không còn cảnh báo nào mà sản phẩm chạy thật không đổi
slug: nang-goi-lo-hong
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ci]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-24
---

# Acceptance Contract: nang-goi-lo-hong

## Context

npm đang báo 14 mục ở bộ khoá của kho, gốc ở ba gói. Cả ba là công cụ trên máy phát triển và máy kiểm, không nằm trong bản chạy của
người dùng:

| Gói | Từ | Lên | Cảnh báo | Ai kéo nó vào |
| --- | --- | --- | --- | --- |
| `vite` | 8.3.6 | 8.3.7 | nghiêm trọng: máy chủ phát triển mở ra mạng thì chạy được mã từ xa | bộ chạy bài kiểm Vitest |
| `cross-spawn` | 7.0.6 | 7.1.1 | một nghiêm trọng, hai cao: chèn lệnh trên Windows | `eslint`, `shadcn` |
| `minimatch` | 10.2.6 | 11.0.10 | hai trung bình: treo máy vì mẫu độc, khớp sai chữ đã thoát | `eslint`, `typescript-eslint`, `shadcn` |

`minimatch` chỉ có bản vá ở 11, nên phải nâng những gói kéo nó: `eslint` 10.14.0 → 10.15.0, `typescript-eslint` 8.72.1 → 8.73.0,
`shadcn` 4.23.0 → 4.23.1. Đây là ba dòng duy nhất đổi trong `package.json`.

**Bản lớn đổi theo, hai gói, đều không được mã của kho gọi thẳng:**

- `minimatch` 10 → 11: 11.0.8 vẫn còn một cảnh báo nhẹ, 11.0.10 thì sạch. Rủi ro là bộ soát mã khớp mẫu tệp khác đi rồi lặng lẽ bỏ
  sót tệp; AC-3 đo đúng điều ấy.
- `ts-morph` 26 → 28: đi theo `shadcn` 4.23.1, bản nâng nó để hết cảnh báo. Rủi ro là lệnh lấy thành phần giao diện ghi sai tệp; AC-4
  đo điều ấy.

`cross-spawn` ở lại dòng 7 vì 8.0.0 là bản phá vỡ và không cần cho việc này.

**Đi theo, không phải bản lớn:** `rolldown` 1.2.16 → 1.2.19 (theo `vite`), `@ts-morph/common` 0.27.0 → 0.29.1, `@shadcn/registry`
0.2.1 → 0.2.2, `@eslint/config-array` 0.23.5 → 0.23.7, và gói mới `@isaacs/nonrecursive-glob-match` 1.1.10. Bộ khoá còn ghi thêm vài
gói tuỳ chọn cho máy chạy WebAssembly, trong đó `@emnapi/core` và `@emnapi/runtime` là bản beta (2.0.0-beta.2); máy của kho không cài
chúng. Đủ 46 mục đổi, từ bản nào lên bản nào, ở `rang/goi-doi.json`.

Source input: lời giao của giám sát đợt macbook ngày 2026-12-24.

## Criteria

- AC-1: Given bộ khoá mới, When hỏi npm về gốc kho và `services/zalo`, Then npm đếm 0 cảnh báo ở cả hai chỗ, trong khi cùng câu hỏi
  với ba bản cũ vẫn ra cảnh báo ở từng gói.
- AC-2: Given bộ khoá mới, When so với nhánh chính và với bản đã cài, Then đúng 46 mục trong bảng đổi, tất cả là gói phát triển,
  không gói nào của sản phẩm chạy thật đổi, và bản đã cài đúng bộ khoá. Trang kiểu của sản phẩm lấy một tệp từ `shadcn`; tệp ấy giữ
  nguyên từng byte.
- AC-3: Given `minimatch` 11, When hỏi bộ soát mã từng tệp của kho, Then lượt soát cả kho vẫn mở đủ mọi tệp, sáu nhóm luật riêng
  của kho vẫn tới đúng các tệp mẫu của chúng nêu, tệp được bỏ qua vẫn đúng chỗ, và một lỗi cài sẵn vẫn bị báo.
- AC-4: Given `ts-morph` 28, When lấy một thành phần giao diện vào một dự án tạm không có mạng, Then tệp được ghi, đường nhập được đổi
  theo kho và màu được thêm vào trang kiểu.
- AC-5: Given các gói mới đã cài, When chạy trọn bộ kiểm của kho và dựng bản chạy, Then cả hai xanh.
- AC-6: Given các gói mới đã cài, When chạy trọn bộ bài trình duyệt ở bốn khổ màn hình, Then mọi bài xanh.

## Coverage

Kê tay (dòng `descope` trong sổ), theo gói đổi × chỗ dùng nó: `vite` → bộ chạy bài kiểm (AC-5); `eslint`, `typescript-eslint`,
`minimatch` → bộ soát mã (AC-3, AC-5); `shadcn`, `ts-morph`, `cross-spawn` → lệnh lấy thành phần (AC-4); tệp kiểu dùng chung mà
`shadcn` đưa vào sản phẩm → giống từng byte giữa hai bản, và AC-6 đi qua mọi màn. Bộ khoá → AC-1, AC-2.

## Out of scope

- OOS-1 — PR 387 của Dependabot (16 gói phát triển, có TypeScript 7): để nguyên, không đóng, không gộp.
- OOS-2 — Nâng gói không có cảnh báo, kể cả khi đã có bản mới hơn.
- OOS-3 — Lỗi riêng của Windows: kho không có máy Windows để thử; ở đây chỉ chứng rằng bản đang dùng không còn trong cảnh báo.
- OOS-4 — Bài trình duyệt có cơ sở dữ liệu: chạy ở CI của PR, không chạy trong lượt chấm này.

## Notes

- Đã so ngày 2026-12-24, bản cũ với bản mới: cả 2.242 tệp mã nhận đúng một bộ luật soát mã như trước; tệp ghi ra của lệnh lấy thành
  phần giống hệt; `shadcn/tailwind.css` giống từng byte. Trọn bộ kiểm và bản dựng đã xanh một lần với gói mới. Bộ bài trình duyệt
  **chưa chạy** với gói mới.
- AC-1 hỏi npm lúc chấm. Cảnh báo mới công bố sau ngày này sẽ làm nó đỏ, và đó là việc mới, không phải lỗi của hàng này.
- Trước khi chấm phải cài lại theo bộ khoá của nhánh. AC-2 đỏ khi bản đã cài còn là bản cũ.
- Ngoài-1 (máy định tuyến 2026-12-24, đề xuất S4 known-limits): Người dùng sản phẩm không gặp gì. Người phát triển có khai proxy kiểu SOCKS trên máy sẽ thấy phép kiểm lấy thành phần báo hỏng dù công cụ vẫn tốt, và lúc đó phép kiểm cũng không chắc chặn được việc gọi ra mạng. — `_acceptance/nang-goi-lo-hong/rang/do.mjs:360`
- Ngoài-2 (máy định tuyến 2026-12-24, đề xuất S4 known-limits): Hiện chưa thấy gì sai cho người dùng. Nhưng nếu nhóm quy tắc giao diện riêng của kho ngừng được áp dụng, phép kiểm của đợt này vẫn báo đạt, nên mã giao diện lệch chuẩn có thể lọt qua. — `_acceptance/nang-goi-lo-hong/rang/do.mjs:239`
- Ngoài-3 (máy định tuyến 2026-12-24, đề xuất S4 known-limits): Hiện chưa thấy gì sai cho người dùng. Nhưng nếu các lớp thành phần giao diện nhận nhầm điều cấm của nhau, phép kiểm của đợt này vẫn báo đạt. — `_acceptance/nang-goi-lo-hong/rang/do.mjs:241`
- Ngoài-4 (máy định tuyến 2026-12-24, đề xuất S4 known-limits): Hiện không ảnh hưởng người dùng. Nếu sau này công cụ lấy thành phần đổi cách đi ra mạng, phép kiểm vẫn có thể nói là không gọi ra ngoài dù thực tế có gọi. — `_acceptance/nang-goi-lo-hong/rang/do.mjs:395`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-24:
  - Ngoài-1: Người phát triển có khai proxy kiểu SOCKS trên máy sẽ thấy phép kiểm lấy thành phần báo hỏng dù công cụ vẫn tốt, và lúc đó phép kiểm cũng không chắc chặn được việc gọi ra mạng.
  - Ngoài-2: Nếu nhóm quy tắc giao diện riêng của kho ngừng được áp dụng, phép kiểm của đợt này vẫn báo đạt, nên mã giao diện lệch chuẩn có thể lọt qua.
  - Ngoài-3: Nếu các lớp thành phần giao diện nhận nhầm điều cấm của nhau, phép kiểm của đợt này vẫn báo đạt.
  - Ngoài-4: Nếu sau này công cụ lấy thành phần đổi cách đi ra mạng, phép kiểm vẫn có thể nói là không gọi ra ngoài dù thực tế có gọi.
