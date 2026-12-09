# Kế hoạch: vai-dang-nhap-khong-dat-lai

Hợp đồng: `_acceptance/vai-dang-nhap-khong-dat-lai/contract.md`. Mã và bài kiểm đã viết trước hồ sơ (nhánh
`fix/deploy-login-password`, commit `91b86a90` và `c30c2c90`); kế hoạch dưới ghi đúng những gì đã làm và những gì còn lại.

| Việc                                                        | Người dùng thấy gì khác                             | Đụng đâu                                                                    | Kiểm từng việc                                                            | Phục vụ | Độc lập |
| ----------------------------------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------- | ------- |
| 1. Phép thử đăng nhập trước khi đặt mật khẩu (xong)         | Lần đưa bản không còn đổi mật khẩu khi nó không đổi | `tools/deploy/len-ban.mjs`                                                  | `npx vitest run tools/deploy`                                             | E1, E2  | không   |
| 2. Đọc lại sức khoẻ bản mới khi chỉ vai chưa nối (xong)     | Bản mới vừa đặt mật khẩu không bị chặn oan          | `tools/deploy/len-ban.mjs`                                                  | `npx vitest run tools/deploy`                                             | E3, E4  | không   |
| 3. Bài kiểm máy giả và Postgres thật (xong)                 | —                                                   | `tools/deploy/deploy.test.ts`, `tests/db/mat-khau-vai-dang-nhap.db.test.ts` | hai lệnh trên + bản phá (mã cũ: 7 ca đỏ)                                  | E1–E5   | không   |
| 4. Sổ tay, trang sự cố, nhật ký wiki (xong)                 | Người vận hành biết máy đã chờ và phải đợi bao lâu  | `docs/van-hanh/dua-ban-len.md`, `wiki/incidents/…`                          | `node _acceptance/vai-dang-nhap-khong-dat-lai/rang/so-tay.mjs --root .`   | E6      | có      |
| 5. Chấm S4 bằng tác tử tươi                                 | —                                                   | hồ sơ                                                                       | lượt chấm                                                                 | E1–E7   | không   |
| 6. Ghim lại các hồ sơ đã ký có phép đo chạm tệp của vòng    | —                                                   | `_acceptance/*/run-log.jsonl`                                               | làn ghim lại                                                              | —       | không   |
| 7. PR, gộp theo lời ký, đưa `main` lên bản thử rồi bản thật | Bản thật chạy hàng 11                               | GitHub, Vercel                                                              | nhật ký đưa bản in «giữ mật khẩu»; nhật ký Supabase không có `alter role` | Notes   | không   |

Bổ sung 29/11 (ca thật của bản thử ở bước `cach-ly`): việc 1 thêm bước chờ tới khi vai đăng nhập được sau khi đặt
mật khẩu, cùng trần với việc 2 (xong, `waitLoginSignsIn`; bỏ bước chờ thì 6 ca đỏ).

Thứ tự: 1 → 2 → 3 → 4 (đã xong) → 5 → 6 → 7. Việc 7 có bước bản thật chờ chủ kho duyệt trên GitHub như mọi lần.
