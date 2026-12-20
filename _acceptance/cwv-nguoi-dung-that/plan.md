# Kế hoạch thi công: cwv-nguoi-dung-that (hàng 20a)

Cổng Phạm vi duyệt 17/12 (Manh Phan, «duyệt» — theo bốn khuyến nghị): module mới `metrics`; ghi khổ máy; lệnh số đo đọc
bằng quyền chủ, chỉ đọc, chỉ số tổng hợp; p75 bằng `percentile_disc`. Hạng T3 → Cổng 1.5 duyệt kế hoạch này. Kế hoạch
nằm trong hồ sơ (không ở `docs/superpowers/plans/`) vì lời giao của giám sát chỉ cho ghi `_acceptance/cwv-nguoi-dung-that/**`.

## Điều kiện trước khi viết mã (S3)

| Điều kiện | Vì sao | Ai mở |
| --- | --- | --- |
| PR #339 (hàng 20) đã gộp vào `main` | `tools/so-do/**` và `mk/so-do.mk` chưa có trên `main`; bước 7 sửa chúng | tự gộp khi CI xanh |
| PR #337 (NT-G, Mac Studio) đã gộp, hoặc giám sát phán thứ tự | #337 sửa `ontology/actions.yaml`; NT-G đưa số ô quyền 232 → 236. Thao tác mới của hàng này thêm 4 ô ở `src/modules/identity/permissions.test.ts` và ma trận phủ; hàng 18c (dãy P) cũng thêm ô ở đó. Thứ tự sau #337 do giám sát phán | giám sát |
| Giám sát duyệt vùng ngoài vùng hàng đã khai | danh sách ở cuối `design.md` | giám sát |
| Đường nền hạ tầng chạy trên `main` mới lấy về | chưa chạy (lượt giấy tờ) | giám sát cấp lượt `duong-nen` |

Ngay khi vào S3: lấy `origin/main`, gộp vào nhánh, đếm lại ô quyền trên nền ấy (luật «27-gói»), lấy số trang quyết định
kế tiếp trong `wiki/decisions/` lúc ấy.

## Các bước

| # | Người dùng / sản phẩm thấy gì khác | Đụng đâu | Phục vụ | Kiểm từng bước | Độc lập |
| --- | --- | --- | --- | --- | --- |
| 1 | Mô hình nghiệp vụ có «một lần đo tốc độ» và thao tác «ghi số đo tốc độ» cho bốn vai | `ontology/entities/WebVitalSample.yaml`, `ontology/actions.yaml`, `ontology/glossary/WebVitalSample.md`, `wiki/entities/web-vital-sample.md`, `src/generated/**` (`make gen`), `src/modules/identity/permissions.test.ts` + ma trận phủ | AC-1 (thao tác được phép), AC-4 (bảng quyền) | `make gen`, `make ontology`, bài ô quyền đếm lại | không — mọi bước sau dựa vào kiểu sinh |
| 2 | Hệ thống có một phần riêng giữ số đo vận hành | `architecture/modules.yaml` (module `metrics`, phụ thuộc `identity`), `src/modules/metrics/{index,server}.ts`, trang quyết định mới trong `wiki/decisions/` | Hỏi-1 | `make check` phần ranh giới module (`tools/boundaries.py`) | không — sau bước 1 |
| 3 | Cơ sở dữ liệu có bảng số đo theo sàn, chỉ cho ứng dụng chèn vào sàn của mình | `db/migrations/051_so_do_toc_do.sql`, `db/tests/cach-ly.sql` (ca 20a) | AC-2 (cột), AC-3 (ràng buộc), AC-4 (cách ly) | `db/scripts/cach-ly.sh` trên Postgres của dãy; E4 | không — sau bước 1 |
| 4 | Cửa ghi nhận một lô số đo và từ chối mà không ghi khi sai | `src/modules/metrics/web-vitals-http.ts` (handler: cửa thao tác, kiểm khuôn, một giao dịch `withCompany`), `src/app/api/v1/web-vitals/route.ts` | AC-1, AC-2, AC-3 | `tests/db/cwv-nguoi-dung-that.db.test.ts` ca AC-2, AC-3; E2, E3 | không — sau bước 2, 3 |
| 5 | Trình duyệt đo ba số và gửi một lô khi trang ẩn, im lặng khi hỏng | `src/modules/metrics/ui/web-vitals-reporter.tsx` (thành phần phía khách dùng `useReportWebVitals`; suy mã màn, khổ máy; cờ một lô; beacon rồi `fetch` keepalive), bài đơn vị cạnh nó, `src/app/layout.tsx` (gắn thành phần) | AC-1, AC-5 | bài đơn vị của thành phần | có — chỉ cần khuôn thân của bước 4, độc lập với bước 6–7 |
| 6 | Bài trình duyệt chứng số về tới bảng đúng sàn và màn không đổi khi gửi hỏng | `tests/e2e-db/cwv-nguoi-dung-that.spec.ts` | AC-1, AC-5 | E1, E5 (chạy một mình, cần lượt máy) | không — sau bước 4, 5 |
| 7 | Lệnh số đo của đợt in p75 và số lần đo theo sàn và theo khổ máy | `tools/so-do/so-do.mjs`, `tools/so-do/so-do.test.ts`, `tests/db/cwv-nguoi-dung-that.db.test.ts` ca AC-6, AC-7 | AC-6, AC-7 | E6, E7 | có — chỉ cần bảng của bước 3 và cửa ghi của bước 4 để dựng dữ liệu mẫu |
| 8 | Bộ lệnh chấm của hồ sơ và sổ wiki | `_acceptance/cwv-nguoi-dung-that/rang/chay.sh`, `make log` | mọi eval | `bash rang/chay.sh --list`; `make check` | không — cuối |

Bước 5 và bước 7 độc lập với nhau (khác tệp, không cần kết quả của nhau); mọi bước khác nối tiếp. Mỗi phép đo mới đi kèm
cặp hai chiều trên cùng dữ liệu mẫu (vật lành xanh, bản phá đỏ với thông điệp ghim) như `evals.yaml` đã khai.

## Thứ tự gộp và lượt máy

- Một lượt `s4` cho bộ chấm; bài trình duyệt có cơ sở dữ liệu chạy riêng, không cùng lúc với bộ e2e đầy đủ của dãy khác
  (G-1712-20).
- Trước lượt đẩy cuối: lấy `origin/main`, đếm lại ô quyền (luật «27-gói»), nhánh phải chứa đỉnh `main` khi gộp.

## Rủi ro đã biết

- Trùng `ontology/actions.yaml` và bài ô quyền với #337 và hàng 18c: gộp sau, đếm lại, không tự nới hay thu vùng.
- `useReportWebVitals` của Next 16: đọc lại `node_modules/next/dist/docs/01-app/02-guides/analytics.md` trước khi viết
  bước 5 (AGENTS.md: «This is NOT the Next.js you know»).
- Mốc 21/12: nếu #339 hay #337 trễ, bước 1–6 vẫn làm được sau lời giám sát; bước 7 chờ #339.
