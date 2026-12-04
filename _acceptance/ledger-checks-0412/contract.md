---
schema_version: 1
feature: Tám quyết định thiết kế đã áp dụng gọi tên bài kiểm giữ chúng, để kho lên tầng thứ ba của hệ thiết kế
slug: ledger-checks-0412
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [config, tests]
screens: []
status: machine-cleared
design_doc: docs/superpowers/specs/2026-12-04-ledger-checks-0412-design.md
approved_by: Manh Phan
approved_at: 2026-12-04
---

# Acceptance Contract: ledger-checks-0412

## Context

Chủ kho mở vòng nhỏ này ngày 04/12/2026 sau lần soát hệ thiết kế: kho đang ở tầng 2/5 của design-assembly. Bảy quyết
định của đợt 03/12 đã được bài kiểm giữ (hồ sơ đã ký `ap-quyet-dinh-thiet-ke-0312`) nhưng sổ `design/decisions.yaml`
chỉ nêu tên bài trong ô ghi chú, nên bản kiểm đếm chúng là «đã ghi». Quyết định thứ tám, «dán được mã đăng nhập»
(`paste-login-code`), có bài chứng bị ghim băm nên chưa gọi tên được, và chặn tầng 3. Vòng này chỉ đổi cách mỗi dòng
gọi tên bằng chứng của nó; không đổi hành vi sản phẩm, nghĩa quyết định hay lời chủ kho.

Source input: prompt — phiên giám sát giao việc ngày 04/12/2026.

## Criteria

- AC-1: Given sổ quyết định thiết kế ở đầu nhánh, When đọc bảy dòng `submit-not-disabled`, `leave-unsaved-asks`, `button-verbs-by-task`, `form-field-layout`, `focus-after-action`, `navigation-in-frame`, `way-back`, Then mỗi dòng có ô `check:` trỏ một tệp bài kiểm có thật mà ô ghi chú của chính dòng ấy đã nêu, tệp ấy mang dấu `decision:<id>` của dòng, và công cụ kiểm sổ của kho không báo lỗi nào.
- AC-2: Given màn đăng nhập ở bước nhập mã, When người dán «123 456» hoặc «123-456» vào ô mã, Then ô đọc «123456», ô khai `one-time-code` và bàn phím số; bài đơn vị mới giữ điều đó mang dấu `decision:paste-login-code`, dòng `paste-login-code` trỏ bài ấy, và bài đỏ khi màn bỏ cách xử lý dán.
- AC-3: Given bài trình duyệt đăng nhập bị ghim băm, When so với `main`, Then tệp ấy và bảng ghim không đổi một byte, và bài ghim vẫn xanh.
- AC-4: Given bản kiểm design-assembly 0.112.0 chạy trên đầu nhánh, When đọc các tầng, Then tầng «patterns-and-content» không còn «not reached», mỗi dòng trong tám dòng ở trạng thái «claimed» bằng đúng bài kiểm ô `check:` của nó nêu (bản kiểm này đếm mọi bài `test:`/`e2e:` là «claimed»; chỉ luật lint nó chạy lại mới thành «held»), và tầng «templates» chỉ còn thiếu `web-vitals`.
- AC-5: Given nhánh so với `main`, When đọc thay đổi, Then mã sản phẩm (`src/`) không đổi; ở các tệp bài kiểm có sẵn chỉ dòng chú thích đổi; ô `source:` của tám dòng và lời chủ kho trong ô ghi chú (đoạn «answered by …») giữ nguyên; loại của bảy dòng (trừ `paste-login-code`) đổi từ `judgment` sang `closed` và không đổi gì khác (chủ kho chọn giữa S3, 04/12 — dòng `revisit` trong sổ); không dòng nào khác của sổ đổi.
- AC-6: Given đầu nhánh, When chạy bộ kiểm của kho, Then `make check` xanh.

## Vai × Màn

Hợp đồng không khai màn: vòng không đổi màn nào, không đổi vai nào vào màn nào. Bài đơn vị mới dựng màn đăng nhập như
bài sẵn có `tests/dang-nhap-bao-thieu-ma.test.tsx`.

## Coverage

Bỏ quét không gian tiêu chí: tám dòng sổ đã kể đích danh trong lời giao, mỗi dòng một tệp bài — xem dòng `descope`
«bỏ coverage-scan» trong `decisions.jsonl`. Trục kiểm: dòng sổ {tám dòng} × {có ô `check:` · tệp có dấu · bản kiểm
đếm được}, cộng hai lưới không-đổi: {mã sản phẩm · dòng kiểm của bài có sẵn · lời chủ kho · dòng khác của sổ · tệp
bị ghim}. Bên đọc bảy tệp bài có sẵn: không bảng băm nào ghim chúng và không phép đo nào tìm câu chú thích «ledger row
<id>» trong chúng (tìm bằng lệnh ngày 04/12, ghi ở `gap-probe.md`).

## Out of scope

- `web-vitals` (tầng «templates»), 28 cặp cấu trúc còn thiếu, 7 quyết định chưa có dòng.
- Câu hỏi vai màu plugin cứ hỏi lại (lỗi của plugin, chủ kho hẹn sửa ở kho plugin).
- Logo một màu và favicon.
- Dòng `commit-place-by-container` (đã có dấu, chưa có `check:`), không thuộc tám dòng giao.

## Notes

- Bài trình duyệt `tests/e2e-db/login.spec.ts` vẫn chứng hành vi dán trên trình duyệt thật; bài đơn vị mới thêm một phép
  đo gọi tên được, không thay bài cũ.
- Ngoài-1 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): Phép đo tự động có thể báo xanh sai nếu sau này ai đó xoá hoặc đổi tên một bài kiểm có sẵn. Ở nhánh này không có chuyện đó xảy ra, nên người dùng chưa gặp gì. — `_acceptance/ledger-checks-0412/rang/do.mjs`
- Ngoài-2 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): Nếu một bài kiểm có sẵn bị xoá hoặc đổi tên rồi sửa, phép đo vẫn báo xanh. Với nhánh này điều đó không xảy ra nên sản phẩm không bị ảnh hưởng. — `_acceptance/ledger-checks-0412/rang/do.mjs`
