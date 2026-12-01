---
schema_version: 1
feature: Khoá ReUI làm nguồn khối của bước tìm và nhận khối, đứng trước bộ khởi đầu của plugin — không đổi mã, không thêm phép kiểm
slug: pin-reui-source
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [config, docs]
status: machine-cleared
approved_by: Manh Phan
approved_at: 2026-12-02
design_doc: docs/superpowers/specs/2026-12-02-pin-reui-source-design.md
---

# Acceptance Contract: pin-reui-source

## Context

PR #160, nhánh `claude/pin-reui-source`, cắt từ `main` ở `aebe4210`. Commit `45efeef8` thêm `design/sources/reui.json` và
ghi lại bản xuất hệ thiết kế. Nhánh nhận main sau khi PR #159 gộp (G-0212-2); bản xuất khi ấy sinh lại.

Source input: chủ kho ngày 2026-12-01 — «Khoá ReUI», sau khi audit cho thấy bước tìm khối không tới ReUI; luật chủ kho
«chọn từ ReUI trước, vẽ tay sau cùng».

## Criteria

- AC-1: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0, và dòng cổng design-assembly đúng bằng dòng mà
  `origin/main` in — dòng nguồn không thêm quyết định hay phép kiểm nào.
- AC-2: Given HEAD và plugin đã cài cùng phiên bản với `design/tool-stamp.json` của kho, When bước tìm khối tìm «application
  frame» — một nhu cầu mà cả bộ khởi đầu (`AppFrame`) lẫn ReUI (`app-shell-*`) đáp được — và bản xem trước của bước nhận
  khối (`intake --dry-run`, không ghi gì) chạy cho cùng nhu cầu, Then kết quả đầu của bước tìm và ứng viên đầu của bước nhận
  khối đều đến từ `sources/reui`; dòng cài mang tiền tố `@reui` mà `components.json` khai trong `registries`. Trên bản chép
  có `ladder_place: after-family` thì kết quả đầu không còn đến từ `sources/reui` và phép đo đỏ gọi tên điều ấy; trên bản
  chép không có dòng nguồn thì không ứng viên nào đến từ ReUI; plugin khác phiên bản với dấu công cụ thì phép đo đỏ.
- AC-3: Given `design/sources/reui.json`, When bộ đọc sổ nguồn của công cụ trong kho đọc nó, Then nguồn `reui` đọc được
  (không `unreadable`), có 1969 mục từ `design/reui-catalog.json`, và hai tệp của bản chụp khớp mã băm đã ghim; trên bản
  chép mà `tools/reui_catalog/snapshot/llms.txt` đổi một byte, nguồn thành không đọc được với
  `is not the file it was pinned with`.
- AC-4: Given HEAD, When chạy bảng bộ cắm của plugin đã cài (cùng phiên bản với dấu công cụ của kho), Then nó in
  `reui is in this repository and pinned as the source reui: it stands on rung 2 of intake at the components socket.`;
  trên bản chép không có dòng nguồn thì nó in `reui is in this repository and is no pinned source`.
- AC-5: Given commit `45efeef8`, When kê tệp nó đổi so với cha, Then đúng 7 tệp của ma trận; và từ chỗ nhánh rời
  `origin/main` tới HEAD, nhánh không đổi tệp nào ngoài `design/sources/reui.json`, `DESIGN.md`,
  `design/export/system/**`, `wiki/log/`, thư mục `_acceptance/pin-reui-source/` và tệp thiết kế, kế hoạch của vòng.

## Coverage

Phủ theo bên đọc của một dòng sổ: cổng và bộ sinh bản xuất (AC-1), bước tìm khối và bước nhận khối (AC-2), bộ đọc sổ
nguồn (AC-3), bảng bộ cắm (AC-4), danh sách tệp (AC-5). Không quét không gian tiêu chí: dòng sổ «bỏ coverage-scan».

| Tệp hoặc bên đọc | Tiêu chí |
| --- | --- |
| `design/sources/reui.json` (1) | AC-2, AC-3, AC-4, AC-5 |
| `DESIGN.md`, `design/export/system/{README.md,assets.json,components.md,tokens.json}` (5) | AC-1 (phép kiểm `design-exports` đỏ khi bản xuất cũ hơn sổ), AC-5 |
| `wiki/log/2026-12-01-05-design-pin-reui-as-a-block-source-before.md` (1) | AC-5 |
| Bước tìm khối (`find`) | AC-2 (kết quả đầu cho nhu cầu cả hai nguồn đáp) |
| Bước nhận khối (`intake`), phần xem trước | AC-2 (ứng viên đầu, `--dry-run`) |
| `components.json` (không đổi) | AC-2 (tiền tố `@reui` của dòng cài) |

## Out of scope

- Ghi giấy phép của ReUI vào dòng nguồn: lời người.
- Khai `folder` cho nguồn (cổng sẽ đòi hồ sơ cho mọi khối ReUI đã cài).
- Nhận khối ReUI mới nào vào kho, hay đổi sổ nhận khối `design/intake/`.
- Làm mới danh mục `design/reui-catalog.json` hay bản chụp.

## Notes

- Số của cổng không ghim: AC-1 so với `origin/main` tại lúc chấm, nên đúng cả trước lẫn sau khi nhận main có #159.
- Đường nền và lượt chấm chỉ chạy sau khi #159 vào main và nhánh đã nhận main (G-0212-2).
