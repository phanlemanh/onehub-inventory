---
type: decision
title: Danh sách dự án của VNRE vào danh mục dùng chung bằng một bảng nguồn
links:
  [
    wiki/decisions/0085-nap-danh-muc-khi-dua-ban-len.md,
    wiki/decisions/0091-du-an-cho-khop.md,
    wiki/entities/subdivision.md,
    db/migrations/069_nguon_du_an.sql,
    db/scripts/nap-du-an-vnre.ts,
    src/modules/catalog/project-sources.ts,
    src/modules/company-config/projects.ts,
    tools/deploy/len-ban.mjs,
  ]
sources:
  [
    _acceptance/danh-muc-du-an-vnre/contract.md,
    "_acceptance/danh-muc-du-an-vnre/decisions.jsonl (d-20261222T055359Z-5, -6, -8, -9, d-20261222T070116Z-25, d-20261222T072113Z-28)",
  ]
---

# 0089 Danh sách dự án của VNRE vào danh mục dùng chung bằng một bảng nguồn

## Status

Accepted, 2026-12-22. Chủ kho duyệt Cổng Phạm vi và Cổng Kế hoạch của hồ sơ `danh-muc-du-an-vnre` (hàng DT-11). Trang này
chỉ ghi phần nạp và chọn dự án. Việc nối dự án sàn tự tạo với danh mục có migration riêng và được ghi khi phần ấy vào `main`.

## Context

Quyết định 0091 đã chốt: dự án của VNRE được nạp vào danh mục dùng chung, ô Dự án không gọi VNRE lúc người dùng gõ. Còn
phải định bốn điều: khoá của một dự án lấy từ đâu, VNRE thôi liệt một dự án thì sao, trùng tên thì xử thế nào, và VNRE hỏng
thì bản mới có lên được không.

VNRE không báo khi gộp, đổi tên hay bỏ một dự án. Danh sách của họ có tên trùng và không ghi tổng số, nên một lần đọc thiếu
trông giống như nhiều dự án bị bỏ.

## Decision

- Bảng `catalog_project_sources` nói mỗi dự án của danh mục đến từ đâu: `vnre` là danh sách của VNRE, `kho` là tệp trong
  `db/danh-muc/`. Bảng cũng giữ phường, chủ đầu tư và số toà. Bảng không có `company_id`; vai của ứng dụng chỉ đọc.
- Khoá dự án lấy từ mã VNRE, không lấy từ tên. VNRE đổi tên thì dự án đổi tên theo, căn vẫn giữ nguyên khoá.
- Lệnh nạp đọc và kiểm mọi trang trước khi nối cơ sở dữ liệu, rồi ghi trong một giao dịch. Thiếu quá 10% số dự án thì lệnh
  không ghi; người vận hành xem rồi chạy tay với `--nhan-giam`.
- Dự án VNRE thôi liệt không bao giờ bị xoá. Sàn chưa dùng thì thôi được gợi ý; sàn đang có căn ở đó vẫn chọn được. Dự án có
  trong tệp của kho thì luôn hiện.
- Tên trùng đúng một-một giữa tệp của kho và VNRE thì hai bên là một dự án. Tệp của kho tới sau mà trùng tên một dự án VNRE thì
  tệp ấy bị bỏ ra, lệnh nạp nói khoá phải dùng và thoát mã 3; các tệp khác vẫn vào.
- Hai dự án cùng tên là hai dòng ở ô Dự án, phân biệt bằng phường, rồi chủ đầu tư, số toà, cuối cùng là mã VNRE.
- Bước `du-an-vnre` chạy sau `danh-muc` mỗi lần đưa bản lên và không bao giờ chặn bản lên. Thiếu khoá thì bước bỏ qua; VNRE hỏng
  thì danh mục giữ nguyên. Cả hai ca đều in một dòng nói lý do.
- Khoá `VNRE_API_KEY` chỉ bước nạp đọc, chỉ gửi tới `https://vnre.io`, không sang Vercel và không vào dòng in nào.

## Consequences

- VNRE đổi tên một dự án thì tên trên trang khách của mọi sàn đổi ở lần đưa bản kế tiếp, không có bước người xem lại.
- VNRE gộp hai dự án thì máy chỉ thấy một dự án vắng đi; căn giữ dự án cũ, người của sàn tự gán lại.
- Phường, chủ đầu tư, số toà và mã VNRE là dữ liệu nội bộ, không ra trang khách hay bản chép.
- Hai dự án cùng tên mà có toà cùng tên thì cây địa lý ở Bảng hàng gộp làm một, dù căn vẫn ghi đúng dự án.
- Bản chính thức chỉ nhận danh sách sau khi VNRE trả lời về việc lưu và hiện tên dự án. Trước lúc ấy khoá chỉ đặt ở bản thử.
- Mỗi lần gõ vẫn đọc mọi tên dự án rồi lọc trong ứng dụng. Có phép đo giữ ngưỡng ở 1.000 dự án; tới nhiều nghìn thì phải
  lọc ở cơ sở dữ liệu.
