---
type: entity
title: WebVitalSample (Số đo tốc độ)
links: [ontology/entities/WebVitalSample.yaml]
sources: ["_acceptance/cwv-nguoi-dung-that/design.md"]
summary: một số LCP, INP hay CLS trình duyệt của người làm việc đo được, ghi theo sàn, không mang người
---

# WebVitalSample (Số đo tốc độ)

## Definition

Mỗi lần một màn sau đăng nhập đo được một trong ba số tốc độ — tải nội dung lớn nhất (LCP), phản hồi khi bấm (INP), độ
nhảy bố cục (CLS) — trình duyệt gửi số ấy về và máy ghi một dòng cho sàn của phiên: tên số, giá trị, mã màn, khổ máy, giờ
ghi. Dòng không mang người, đường dẫn hay chữ trên màn. Lệnh số đo của đợt (`make so-do`) đọc mức 75 % của từng sàn từ
các dòng này. Riêng của ta; RESO không có khái niệm này.

## Rules

- Không cột nào giữ người, đường dẫn hay chữ của màn; mã màn và khổ máy thuộc danh sách đóng, cơ sở dữ liệu kiểm.
- LCP và INP trong 0–60 000 ms; CLS trong 0–10.
- Ứng dụng chỉ thêm dòng, cho sàn của phiên, khi bảng quyền cho `recordWebVitals`; không đọc, sửa hay xoá.
- Một lô sai một số thì cả lô bị từ chối, không dòng nào được ghi.
- Lệnh số đo đọc tổng bằng quyền chủ cơ sở dữ liệu trong giao dịch chỉ đọc (chủ kho chọn ở Cổng Phạm vi hàng 20a, Hỏi-3).
- Cách ly theo sàn như mọi bảng của sàn (SP-1).

## Where in the code

Bảng `web_vital_samples` (`db/migrations/051_so_do_toc_do.sql`); cửa ghi `POST /api/v1/web-vitals` ở
`src/modules/metrics/web-vitals-http.ts`; thành phần đo phía khách `src/modules/metrics/ui/web-vitals-reporter.tsx`.

## History

Khai ngày 18/12/2026 ở hàng 20a `cwv-nguoi-dung-that` (`_acceptance/cwv-nguoi-dung-that/`), quyết định 0086.
