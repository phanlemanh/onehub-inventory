# PyYAML tuỳ chọn — thiết kế

Ngày: 2026-12-06 · Hồ sơ: `_acceptance/pyyaml-tuy-chon/` · PR: phanlemanh/onehub-inventory#199

## Vấn đề

`make check` đỏ trên `python3` không có PyYAML (Mac Studio sau khi Homebrew lên 3.15.2). Công cụ Python của kho chỉ dùng thư
viện chuẩn; `tools/repo_ontology.py` dùng PyYAML khi có, không có thì dùng bộ đọc dự phòng. Phụ thuộc ẩn nằm ở bài kiểm:

1. `tests/nhap-excel-ontology.test.ts` và `tests/db/nhap-excel.db.test.ts` chạy `python3 -c "import json,sys,yaml; …"`.
2. Ca `tests/design-check.test.ts` «rejects a key it does not know» dùng dòng `{ …, source: index, server, ui }`. Theo YAML,
   `server` và `ui` là khoá giá trị null; PyYAML đọc đúng vậy, còn bộ đọc dự phòng ném `bad flow map`, nên
   `design_check.py` chết với traceback thay vì báo `unknown key`.

## Cách làm

Chọn cách 1 của đề bài (bỏ phụ thuộc), không chọn cách 2 (khai PyYAML trong `make setup`):

- Hai bài kiểm nhập Excel đọc YAML qua `repo_ontology.load_yaml_file`, như `tests/link-types.test.ts` và
  `tests/lop-rieng-ontology.test.ts` đã làm. Trên bốn tệp chúng đọc, bộ đọc dự phòng cho đúng dữ liệu PyYAML cho.
- Bộ đọc dự phòng: trong flow map, khoá kết thúc ở `:` hoặc ở `,`/`}` đến trước; trường hợp sau là khoá không giá trị → `null`
  (hàm `_flow_key_end`). Không dạng nào trước đây đọc được mà nay đọc khác: đo trên 224 tệp YAML của kho, 223 tệp đọc giống
  hệt bộ đọc cũ, tệp còn lại cả hai bản cùng lỗi.
- Hai ca mới trong `tests/design-check.test.ts` chạy `python3 -S` để luôn thử bộ đọc dự phòng, có hay không có PyYAML.

Không sửa fixture của ca design-check cho «khỏi cần» khoá trần: làm vậy là nới bài kiểm (AGENTS.md).

## Đặc tả UX

Không có: vòng không chạm giao diện (sổ: «bỏ đặc-tả-UX»).

## Rủi ro

- `tools/repo_ontology.py` là đường bảo vệ (`governance/autonomy.yaml`, tầng high) vì `tools/autonomy.py` nhập nó: code owner gộp.
- Tệp do repo-setup 0.11.1 vendor; hash trong `.repo-setup.json` sẽ lệch, lần `upgrade` kế có thể báo xung đột.
- Code viết trước khi lập hồ sơ: phép đo mỗi AC chạy cả chiều đỏ trên bộ đọc của `47e7d1d6`, nên không phép đo nào chỉ
  khớp theo code đã có.
