# Phép dò «vùng đã hydrate» không theo tràn — kế hoạch thi công (02/12/2026)

Hồ sơ: `_acceptance/do-hydrate-khong-theo-tran/` (T2). Mã sửa đã viết trước hồ sơ, sau khi dựng lại lỗi trên Linux
(sổ quyết định ghi điều này); các việc dưới là thứ tự đã làm và việc còn lại.

| #   | Việc                               | Tệp                                                         | Kiểm từng việc                                        | Phục vụ | independent |
| --- | ---------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------- | ------- | ----------- |
| 1   | Phép dò đọc tabindex của bảng lưới | `tests/e2e/phone-list.ts`, `tests/e2e/screens/sent.spec.ts` | bốn bài ở 1440 trên Linux (`rang/linux-four.sh HEAD`) | E1, E2  | false       |
| 2   | Bài hai chiều của phép dò          | `tests/e2e/vung-da-hydrate.spec.ts`                         | `rang/chay.sh E3`, `rang/chay.sh E4`                  | E3, E4  | false       |
| 3   | Dòng sổ lỗi lọt                    | `design/escapes.md`                                         | `rang/escape-row.mjs`                                 | E9      | true        |
| 4   | Phép canh không nới bài            | `rang/diff-guard.mjs`, `rang/two-way.mjs`                   | `rang/two-way.mjs`                                    | E5, E6  | true        |
| 5   | Kiểm tra kho                       | —                                                           | `make check`, `make e2e`                              | E7, E8  | false       |
| 6   | Nhật ký wiki                       | `wiki/log/`                                                 | `make check`                                          | —       | true        |
