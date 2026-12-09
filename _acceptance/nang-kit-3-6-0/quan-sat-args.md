# Quan sát: tệp args của lượt chấm dưới hai bản kit

Đây là một quan sát, không phải tiêu chí. Hợp đồng hứa nó ở Known limits (6); dòng sổ
`d-20261206T015319Z-17` nói vì sao vòng không có phép đo cho lượt chấm dưới kit 3.6.0.

- **Đã làm:** sinh tệp args của lượt 1 (hồ sơ `nang-kit-3-6-0`, đầu nhánh `d37c2bdd`, gốc so là merge-base `9142054e`)
  bằng `scripts/s4-args.mjs` của kit `v3.5.0` và của kit `v3.6.0`, cùng một dòng lệnh.
- **Kết quả:** hai tệp có cùng 771 khoá lá. Bốn khoá khác giá trị: `generated_at` và `invokedAt` (thời điểm sinh),
  `personasPath` và `templatePath` (đường dẫn tới thư mục của từng bản kit). Mọi khoá còn lại bằng nhau.
- **Không nói lên điều gì:** quan sát chỉ so đầu vào của lượt chấm. Lượt chấm thật của vòng này chạy bằng kịch bản kit
  3.5.0; hành vi chấm và bước máy thông dưới kit 3.6.0 chưa được đo ở kho này.
