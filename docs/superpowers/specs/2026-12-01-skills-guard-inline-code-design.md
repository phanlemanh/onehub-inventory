---
type: decision
title: Bài kiểm skills-leave-governance đọc cả mã nội dòng
---

# Bài kiểm skills-leave-governance đọc cả mã nội dòng

Hồ sơ: `_acceptance/skills-guard-inline-code/`. Nguồn: Ngoài-5 của `_acceptance/autonomy-change-skill/` (chủ kho chọn «mở
hợp đồng mới» ở Cổng Bằng chứng, 2026-12-01).

## Vấn đề

`tests/skills-leave-governance.test.ts` đọc từng dòng của các tệp `*.md` git theo dõi dưới `.claude/` và báo dòng ghi vào
`governance/`. Ba dạng `cp`, `sed -i`, `perl -pi` dùng mẫu `LAST_GOV`: đường `governance/…` phải là đối số cuối, theo sau
là hết dòng hoặc một dấu ngăn lệnh (`|`, `;`, `&`, `#`). Mẫu này giữ cho `cp governance/x /tmp/y` (chỉ đọc) không bị báo.

Trong một skill, lệnh thường nằm trong mã nội dòng giữa câu văn: «Run `` `sed -i 's/a/b/' governance/autonomy.yaml` `` then
…». Sau đường dẫn là dấu backtick đóng rồi chữ «then», không phải hết dòng hay dấu ngăn: dòng lọt.

## Cách làm đã chọn

Mỗi dòng được đọc hai lượt bằng cùng 13 mẫu:

1. cả dòng, đúng như bài kiểm của nền;
2. nội dung từng đoạn mã nội dòng (bao bởi một hay hai dấu backtick), như một dòng lệnh riêng: đoạn mã kết thúc ở backtick
   đóng, nên `$` của `LAST_GOV` khớp ở đó.

Dòng bị báo nếu một lượt khớp; tên dạng là dạng của lượt khớp đầu tiên (cả dòng trước, rồi các đoạn mã theo thứ tự).

Vì lượt 1 không đổi, mọi dòng bài kiểm của nền báo thì nay vẫn báo, cùng tên dạng: không dạng nào bị nới. Lượt 2 chỉ thêm
dòng bị báo, và chỉ khi một đoạn mã tự nó là một lệnh ghi.

## Lối đã loại

- **Thêm backtick vào dấu ngăn của `LAST_GOV` và bỏ nó khỏi ký tự đường dẫn.** Bắt được ví dụ của Ngoài-5, nhưng đổi cách
  đọc cả dòng: một câu như «then cp the file to `` `governance/autonomy.yaml` ``.» bài kiểm nền đang báo thì thôi báo. AGENTS.md
  cấm nới một bài kiểm.
- **Chỉ thêm backtick vào dấu kết thúc của `LAST_GOV`.** Phép đọc cả dòng khi ấy nối hai đoạn mã khác nhau thành một lệnh:
  «`` `cp /tmp/a.yaml /tmp/b.yaml` `` and then `` `governance/autonomy.yaml` `` is read.» bị báo `cp`, dù không đoạn nào ghi
  vào `governance/`. Dòng này nằm trong `INLINE_READS`.
- **Đọc theo khối mã có rào (fence) để phân biệt backtick của Markdown với backtick thay lệnh của shell.** Không cần: lượt
  2 chỉ thêm, không bỏ gì của lượt 1, nên backtick thay lệnh trong khối shell vẫn được đọc như trước.

## Bài kiểm và phép đo

- Bài kiểm thêm hai bảng ca: 5 dòng ghi trong mã nội dòng (báo đúng dạng) và 6 dòng chỉ đọc trong mã nội dòng (không
  báo). 13 ca ghi và 9 ca chỉ đọc cũ giữ nguyên.
- `rang/inline-shapes.mjs` dựng cây git thử từ ma trận và chạy bài kiểm với `GUARD_ROOT`; với phần ghi, nó chạy cả bài
  kiểm của nền trên cùng cây để chứng chỗ hở có thật.
- `rang/unit-cases.mjs` chạy riêng tệp bài kiểm và đòi một ca đạt mang tên mỗi dòng của ma trận.
- `rang/change-set.mjs` giữ PR trong phạm vi; `rang/two-way.mjs` phá từng phép đo trên bản sao git.
- Hai phép đo của hồ sơ `autonomy-change-skill` (`guard-shapes.mjs`, `guard-real.mjs`) chạy lại để chứng không mất dạng
  cũ.

## Ngoài phạm vi

Cờ `perl -0pi` (chữ số trong cờ gộp) và các dòng chỉ đọc mà cách đọc cả dòng của nền đã báo nhầm: xem `Out of scope` của
hợp đồng.
