# Kế hoạch: pin-reui-source

Kế hoạch đo, không viết mã sản phẩm. Mọi phép đo ở `_acceptance/pin-reui-source/rang/`, đọc ma trận ở `rang/matrix.mjs`.

| Task                   | Files                  | Verify                                                          | Phục vụ             | independent |
| ---------------------- | ---------------------- | --------------------------------------------------------------- | ------------------- | ----------- |
| 1. Ma trận viết trước  | `rang/matrix.mjs`      | so `PIN_CHANGES` với `git diff --name-only 45efeef8~1 45efeef8` | mọi eval            | false       |
| 2. Dòng cổng bằng main | `rang/gate-line.mjs`   | `node rang/gate-line.mjs`                                       | E2, E3              | true        |
| 3. Tìm và nhận khối    | `rang/find.mjs`        | `node rang/find.mjs`                                            | E4, E5              | true        |
| 4. Bộ đọc sổ nguồn     | `rang/source-row.mjs`  | `node rang/source-row.mjs`                                      | E6, E7              | true        |
| 5. Bảng bộ cắm         | `rang/plugs.mjs`       | `node rang/plugs.mjs`                                           | E8, E9              | true        |
| 6. Danh sách tệp       | `rang/change-list.mjs` | `node rang/change-list.mjs`                                     | E10, E11            | true        |
| 7. Cặp hai chiều       | `rang/two-way.mjs`     | `node rang/two-way.mjs` (mọi ca `held`)                         | E3, E5, E7, E9, E11 | false       |

`make check` (E1) chạy ở lượt chấm.
