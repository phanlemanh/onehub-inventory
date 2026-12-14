# Kế hoạch thi công — ghep-cot-noi-ro-ly-do-chan

Hồ sơ: `_acceptance/ghep-cot-noi-ro-ly-do-chan/` (Cổng Phạm vi duyệt 2026-12-13, lối khuyên của Hỏi-1, Hỏi-2, Hỏi-3).
Thiết kế: `docs/superpowers/specs/2026-12-13-ghep-cot-noi-ro-ly-do-chan-design.md`.

Thứ tự: bài kiểm đỏ trước trên mã của main, ghi nhật ký đỏ, rồi áp mã, rồi bài xanh. Mọi lệnh nặng (`make test`, `make check`,
Postgres, trình duyệt, lượt chấm) chờ lượt máy của giám sát; bài đơn vị một tệp chạy được ngay.

| #   | Việc                                                                                        | Tệp                                                                                                                           | Kiểm từng việc                                               | Phục vụ      | independent |
| --- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------ | ----------- |
| 1   | Bài hàm thuần, 17 ca + quan hệ 3–5 cột «Lưu ý»; chạy trên mark.ts của main để có nhật ký đỏ | `tests/ghep-cot-noi-ro-ly-do-chan.test.ts`                                                                                    | `rang/chay.sh E1` đỏ trước, xanh sau việc 4                  | E1, E13      | false       |
| 2   | Bài màn, 10 ca, ImportWizard thật trên máy chủ giả dùng markTable                           | `tests/ghep-cot-noi-ro-ly-do-chan-man.test.tsx`                                                                               | `rang/chay.sh E2` đỏ trước, xanh sau việc 4                  | E2, E13      | false       |
| 3   | Bài quét chữ viết tay và đổi nhãn                                                           | `tests/ghep-cot-nhan-tu-bang.test.ts`                                                                                         | `rang/chay.sh E5` đỏ trước, xanh sau việc 4                  | E5, E13      | false       |
| 4   | Áp bản nháp mã đã soát ở Cổng Phạm vi; sửa một câu ghim cột chủ nhà ở bài cũ                | `src/modules/imports/{mark.ts,ui/column-mapping.tsx,ui/copy.ts,ui/import-wizard.tsx}`, `tests/nhap-tep-ghep-cot-man.test.tsx` | E1, E2, E5, E6 xanh; `npx tsc --noEmit`; eslint trên tệp đổi | AC-1…AC-7    | false       |
| 5   | Bài cơ sở dữ liệu qua cửa `/api/v1/imports` (cần lượt máy)                                  | `tests/db/ghep-cot-noi-ro-ly-do-chan.db.test.ts`                                                                              | `rang/chay.sh E3`                                            | E3, E10, E11 | true        |
| 6   | Bài trình duyệt 1024/1440 trong tệp spec mới (cần lượt máy)                                 | `tests/e2e-db/ghep-cot-noi-ro-ly-do-chan.spec.ts`                                                                             | `rang/chay.sh E4`, rồi `anh`                                 | E4, E7, E12  | true        |
| 7   | Cặp phá-thử chín cặp, cây tạm, không đổi cây đang chấm                                      | `_acceptance/ghep-cot-noi-ro-ly-do-chan/rang/pha-thu.mjs`                                                                     | `rang/chay.sh pha-thu`                                       | E13          | false       |
| 8   | Ghi wiki (`make log`), dọn tệp tạm, `make check` khi có lượt                                | `wiki/log/…`                                                                                                                  | `make check`                                                 | AC-8         | false       |

Không mở chạy song song: việc 5 và 6 cần cùng lượt máy, chạy lần lượt trong một lượt.
