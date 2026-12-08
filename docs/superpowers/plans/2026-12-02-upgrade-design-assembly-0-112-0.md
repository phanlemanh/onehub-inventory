# Kế hoạch: upgrade-design-assembly-0-112-0

Mã đã có trên nhánh trước khi có hồ sơ (hai commit do lệnh `upgrade` ghi, đích 0.111.0 rồi 0.112.0). Kế hoạch là kế hoạch đo: viết bộ phép
đo, ghim số, không viết thêm mã sản phẩm.

| Task                                                     | Files                                                      | Verify                                           | Phục vụ                  | independent |
| -------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------ | ------------------------ | ----------- |
| 1. Ma trận và trợ giúp                                   | `_acceptance/upgrade-design-assembly-0-112-0/rang/lib.mjs` | `node …/rang/do.mjs tool` xanh                   | E2–E13                   | false       |
| 2. Sáu phép đo (gate, tool, pin, states, audit, changes) | `…/rang/do.mjs`                                            | mỗi phép đo xanh trên HEAD                       | E2, E4, E6, E8, E10, E12 | false       |
| 3. Cặp hai chiều                                         | `…/rang/two-way.mjs`                                       | `node …/rang/two-way.mjs` thoát 0, mọi ca «held» | E3, E5, E7, E9, E11, E13 | false       |
| 4. Cổng của kho                                          | không tệp mới                                              | `make check` xanh, dòng 27/45                    | E1                       | true        |
