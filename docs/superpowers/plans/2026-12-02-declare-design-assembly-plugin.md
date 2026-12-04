# Kế hoạch: declare-design-assembly-plugin

Mã đã có trên nhánh trước khi có hồ sơ (commit `9dd85958`, do lệnh `init` ghi). Kế hoạch là kế hoạch đo: viết bộ phép đo,
ghim số, không viết thêm mã hay cấu hình.

| Task                                              | Files                                                    | Verify                                           | Phục vụ        | independent |
| ------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------ | -------------- | ----------- |
| 1. Bốn phép đo (settings, ledger, again, changes) | `_acceptance/declare-design-assembly-plugin/rang/do.mjs` | mỗi phép đo xanh trên HEAD                       | E2, E4, E6, E8 | false       |
| 2. Cặp hai chiều                                  | `…/rang/two-way.mjs`                                     | `node …/rang/two-way.mjs` thoát 0, mọi ca «held» | E3, E5, E7, E9 | false       |
| 3. Cổng của kho                                   | không tệp mới                                            | `make check` xanh, dòng 27/44                    | E1             | true        |
