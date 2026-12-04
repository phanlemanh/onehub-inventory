---
schema_version: 1
feature: make check thôi báo hai cảnh báo sai chỗ — độ dài mục lục wiki do máy vẽ, và Member chưa có module sở hữu — mà vẫn giữ trần cho phần mục lục người viết
slug: wiki-index-member-owner
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-04
design_doc: docs/superpowers/specs/2026-12-04-wiki-index-member-owner-design.md
---

# Acceptance Contract: wiki-index-member-owner

## Context

Ngày 04/12, sau khi đồng bộ `main` ở `890d1c3f`, `make check` xanh nhưng in hai cảnh báo. Một: wiki-lint đòi rút
`wiki/index.md` xuống dưới 80 dòng, trong khi tệp ấy do `make derived` vẽ, mỗi trang wiki một dòng, nên không ai sửa tay
được. Hai: bước ranh giới module báo thực thể `Member` chưa có module sở hữu. Mã đã có trên nhánh `chore/member-owner`
(PR #174): bỏ phép đếm dòng khi mục lục do máy vẽ, và ghi `Member` vào `owns` của module `identity`.

Source input: prompt (chủ kho 04/12 «sửa cảnh báo wiki index và Member»; chọn «Sửa wiki_lint tại chỗ»).

## Criteria

- AC-1: Given nhánh ở HEAD, When chạy wiki-lint và bước ranh giới module của `make check` với `--json`, Then cả hai báo 0 lỗi
  và 0 cảnh báo.
- AC-2: Given một bản sao của kho, When `wiki/index.md` là mục lục do máy vẽ dài hơn 80 dòng, Then wiki-lint không báo độ
  dài của nó; When phần người viết `wiki/index.head.md` dài 90 dòng, Then wiki-lint báo «wiki/index.head.md: 90 lines; keep
  the entry page short (< 80)»; và When `wiki/index.md` là mục lục viết tay 110 dòng, cả khi bản sao ngoài git lẫn khi tệp
  đã nằm trong git, Then wiki-lint vẫn báo «110 lines; keep the entry page short (< 80)».
- AC-3: Given nhánh ở HEAD, When đọc `architecture/modules.yaml` và `ontology/entities/`, Then mỗi thực thể có đúng một module
  sở hữu, module sở hữu `Member` là `identity`, và mã máy chủ của `identity` (`src/modules/identity/members.ts`) đọc bảng
  `company_members`.
- AC-4 (judgment): Given trang thực thể và tệp mô hình của `Member`, quyết định 0022, mô tả các module và trang quyết định mới
  của vòng này, When xét module nào nên sở hữu `Member`, Then người chấm tự kết luận module ấy là `identity` từ các tệp ấy,
  và trang quyết định mới ghi đúng lý do và trỏ quyết định 0022.
- AC-5: Given nhánh ở HEAD, When chạy `make check`, Then thoát 0.
- AC-6: Given mỗi phép đo trong `rang/` của hồ sơ, When chạy nó trên cây đang chấm rồi trên một bản sao bị phá, Then cây đang
  chấm xanh và bản phá đỏ với thông điệp ghim trong `evals.yaml`; các phép đo ấy in gốc cây chúng đo.

## Coverage

Không quét không gian tiêu chí: dòng sổ `descope` «bỏ coverage-scan». Không gian là hai cảnh báo, mỗi cảnh báo hai chiều
(hết báo ở chỗ sai, vẫn báo ở chỗ đúng).

| Trục | Tiêu chí |
| --- | --- |
| Hai cảnh báo hết | AC-1 |
| Cảnh báo độ dài vẫn sống cho phần người viết và cho mục lục viết tay, trong và ngoài git | AC-2 |
| Mỗi thực thể một chủ, Member về identity | AC-3 |
| Chủ của Member đúng nghĩa và có trang quyết định | AC-4 |
| Kho vẫn qua toàn bộ kiểm tra | AC-5 |
| Phép đo biết đỏ | AC-6 |

## Out of scope

- Đổi ngưỡng 80 dòng hay cách vẽ `wiki/index.md`.
- Module `imports` đang đọc thẳng bảng `company_members` (`src/modules/imports/store.ts`), bảng của `identity`: việc có từ
  trước vòng này, cần một vòng riêng để đi qua cửa công khai của `identity`.
- Đổi chủ của thực thể nào khác ngoài `Member`.

## Notes

- Known limits (khai trước): (1) trang `wiki/index.md` do máy vẽ dài theo số trang wiki; trần chỉ canh phần người viết. (2)
  `tools/wiki_lint.py` là tệp của kit repo-setup 0.11.0: bản sửa phải đẩy về kit, nếu không lần nâng kit sau ghi đè nó.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-04:
  - Ngoài-1: một dòng sổ quyết định (dòng 28) ghi giờ muộn hơn giờ thật khoảng mười phút; mã dòng vẫn mang giờ đúng.
  - Ngoài-2: dòng sổ quyết định của bản sửa E2 trỏ tiền lệ tới một tệp không có; tiền lệ thật ở `_acceptance/config.yaml`.
  - Ngoài-3: cùng chỗ dẫn chứng sai như Ngoài-2, do một lăng kính khác tìm ra.
  - Ngoài-4: module nhập tệp còn đọc thẳng bảng thành viên, và trang 0062 có một câu nói chỉ `members.ts` đọc bảng ấy.
  - Ngoài-5: phép đo chủ của Thành viên vẫn xanh nếu mã đọc bảng bị xoá mà còn dòng ghi chú.
