---
schema_version: 1
feature: "Phép kiểm vòng đời (lifecycle.py) chạy nhanh lại bằng bộ nhớ đệm trong bảng nút, đầu ra giống từng byte, trần 20 giây của bộ chạy giữ nguyên"
slug: vong-doi-bao-cao-nhanh-ca
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [cli]
screens: []
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-22
design_doc: _acceptance/vong-doi-bao-cao-nhanh-ca/design.md
---

# Acceptance Contract: vong-doi-bao-cao-nhanh-ca

## Context

Ca «the report lists each cell with its roles and never fails» của `tests/vong-doi-thao-tac.test.ts` đỏ check của #391,
#392, #393: trên CI nó đi từ 8,3 s lên 19,5 s, sát trần 20 s. Đo ngày 21/12 (thiết kế, mục «Đo trước khi chọn»): công cụ
chỉ chậm thêm 15 % giữa hai sha, còn máy CI chậm gấp đôi cả bộ quick. Hàng làm công cụ nhanh lại để ca có lại khoảng dư,
không nới trần. Chỗ tốn giờ là `buttons.used_files` đọc lại tệp, phân giải lại đường nhập và biên dịch lại regex ở mỗi
lần gọi. Hạng T3: đổi tệp dưới `tools/`. Vùng do G giao: `tools/coverage_matrix/lifecycle.py`,
`tools/coverage_matrix/buttons.py`, `tests/vong-doi-thao-tac.test.ts`, hồ sơ này.

## Criteria

- AC-1: Given ba bản chép của cây trong một thư mục tạm — bản sạch, bản `Member` thiếu ô sửa, bản màn members mở cho mọi
  vai — When chạy năm lệnh `buttons.py --json`, `buttons.py --check`, `lifecycle.py --check`, `lifecycle.py --report`,
  `lifecycle.py --json` trên mỗi bản, một lần bằng `tools/` của merge-base với main và một lần bằng `tools/` của nhánh,
  Then stdout, stderr và mã thoát giống từng byte ở cả 15 lần so; bản nhánh chạy qua một lớp bọc làm `used_files` chỉ giữ
  tệp đầu (không sửa chữ nguồn) thì phép so đỏ, dòng `so-dau-ra: đối chứng đỏ đúng`.
- AC-2: Given một lượt `lifecycle.py --report` trên kho, When đếm mọi lần mở tệp dưới `src/` (sự kiện kiểm toán `open` của
  Python, mọi lối mở tệp), Then mỗi tệp được mở nhiều nhất một lần; bản của merge-base trên cùng cây mở lại tệp và phép
  đếm in `dem-doc: <tệp> đọc <n> lần`.
- AC-3: Given máy chấm, When chạy `lifecycle.py --report` trên kho năm lượt xen kẽ với bản của merge-base (mỗi bản một
  lượt khởi động), Then trung vị của bản nhánh ≤ 0,6 lần trung vị bản merge-base — trên Studio khoảng 1,46 s so 2,44 s.
- AC-4: Given diff của nhánh so merge-base, When soát, Then tệp đổi chỉ là `buttons.py`, `lifecycle.py`,
  `tests/vong-doi-thao-tac.test.ts`, tệp của hồ sơ này và tệp mới trong `wiki/log/`; `vitest.config.*` không đổi (trần
  20 s giữ); tệp bài chỉ được thêm dòng, không dòng thêm nào đặt giới hạn giờ, chạy lại, bỏ hay thu hẹp ca; và trong
  `tools/`, `tests/`, `mk/` chỉ `lifecycle.py` nạp `buttons.py`.
- AC-5: Given máy chấm, When chạy `tests/vong-doi-thao-tac.test.ts`, Then mọi ca xanh và ca «the report lists each cell
  with its roles and never fails» xong trong ≤ 10 s, tức nửa trần. Đây là phép soát sơ bộ: chiều đỏ của nó chỉ có trên
  máy CI chậm, và AC-2, AC-3 mới là thước phân biệt.
- AC-6: Given cây của nhánh, When chạy `make check`, Then xanh — gồm `make test` có tệp bài vòng đời, và bước
  `design-role-table` ghi lại `design/role-screen-buttons.md` bằng `buttons.py` đã đổi.

## Coverage

Bài toán một chiều — cùng đầu ra, nhanh hơn — nên không chạy quét hình thái (sổ quyết định, dòng `descope`). Trục liệt tay:

- Đầu ra: năm lệnh × (stdout, stderr, mã thoát) × ba cây — sạch, thiếu ô sửa, màn mở cho mọi vai (AC-1); tệp `design/role-screen-buttons.md` ghi qua `make check` (AC-6).
- Chỗ tốn giờ: mở tệp (AC-2) · phân giải đường nhập và regex (AC-3 đo gộp bằng giờ) · ba lần chạy trong một ca (AC-5).
- Máy: máy chấm bất kỳ (tỉ lệ với bản main cùng máy, AC-3; trên Studio ≈ 1,46 s) · CI (không đo được ở đây; Known limits
  đề xuất).
- Trần: cấu hình bộ chạy · giới hạn giờ theo ca · chạy lại · bỏ ca · sửa phần chuẩn bị của bài (AC-4).
- Dữ liệu cũ của bộ nhớ: chỉ một nơi nạp `buttons.py` (AC-4); bộ nhớ trả bản sao, không trả danh sách dùng chung (thiết kế).

## Đường đo

Không có ô cơ hội (hàng giao thẳng từ G). Thước sống: lượt CI kế của job quick — ca «never fails» dưới 10 s; đọc ở log job
quick của PR này và của PR gộp sau nó.

## Vai × Màn

Hàng công cụ, không dựng hay đổi màn nào (`screens: []`).

## Out of scope

- Nới trần 20 s của `vitest.config.ts`, hay cho ca một ngân sách giờ riêng như tiền lệ `proof-gate-0023-timeout`; ai quyết: chủ kho.
- Vì sao máy CI của GitHub chậm gấp đôi từ ngày 21/12; ai quyết: ngoài kho.
- Các tệp bài chậm khác của job quick; ai quyết: G, theo hàng riêng khi cần.
- Đổi điều phép kiểm vòng đời hay bảng nút khẳng định; ai quyết: chủ kho (hàng này giữ đầu ra từng byte).

## Notes

- Mô tả PR ghi gốc: máy CI chậm gấp đôi cả bộ quick, công cụ chỉ chậm 15 % (lệnh của G, 21/12).
- Bộ nhớ đệm sống trong một tiến trình; chỉ `lifecycle.py` nạp `buttons.py` (AC-4 kiểm), cả hai chạy một lần rồi thoát.
- Răng của hồ sơ (`rang/dem-doc.py`, `rang/vo-hong.py`) nạp `buttons.py` trong tiến trình riêng của phép đo, ngoài `tools/`.
- Known limits (đề xuất): chiều đỏ của AC-5 không tái tạo được trên máy chấm — chỉ máy CI chậm mới đẩy ca lên 19,5 s.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-22:
  - Ngoài-3: Nếu sau này có người nới giới hạn giờ của bài kiểm bằng một cách viết khác, phép soát thay đổi có thể vẫn báo đạt.
  - Ngoài-4: Khi công cụ kiểm thử không khởi động được, người chấm chỉ thấy lỗi thiếu tệp, không thấy nguyên nhân thật.
  - Ngoài-5: Phép soát chỉ nhận ra một số cách nới giờ hay bỏ ca, không phải mọi cách.
  - Ngoài-6: Phép soát nơi dùng bảng nút thực ra chỉ đọc một khu mã trong ba khu đã nêu; chỗ dùng mới ở hai khu kia sẽ không bị phát hiện.
  - Ngoài-7: Trên máy bật màu cho công cụ quản lý mã, phép soát thay đổi có thể không thấy dòng nào bị sửa mà vẫn báo đạt.
