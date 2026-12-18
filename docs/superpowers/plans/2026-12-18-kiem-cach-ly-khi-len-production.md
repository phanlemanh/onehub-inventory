# Kế hoạch thi công — kiem-cach-ly-khi-len-production

Hồ sơ: `_acceptance/kiem-cach-ly-khi-len-production/` (Cổng 1 duyệt 18/12) · Hạng T3 · Thiết kế:
`docs/superpowers/specs/2026-12-18-kiem-cach-ly-khi-len-production-design.md`

Mã đã viết theo lối đỏ-rồi-xanh trước khi mở vòng (commit `83c7468e6`, bài kiểm thêm ở `75ebaef6b`). Kế hoạch này
chốt phần còn lại và thứ tự chấm.

| #   | Việc                                                                                     | Tệp                            | Tiêu chí         | Trạng thái         |
| --- | ---------------------------------------------------------------------------------------- | ------------------------------ | ---------------- | ------------------ |
| 1   | Thêm `cach-ly` vào `STEPS.production`, sau `vai-dang-nhap`, trước `dung`                 | `tools/deploy/len-ban.mjs`     | AC-1, AC-2, AC-3 | xong (`83c7468e6`) |
| 2   | Bài kiểm: đường xanh hai môi trường, chỗ đứng, ô đỏ production, nhóm lùi theo môi trường | `tools/deploy/deploy.test.ts`  | AC-2, AC-3, AC-4 | xong (`83c7468e6`) |
| 3   | Sổ tay: bước 5 mười một dòng, hàng cach-ly «dự án môi trường ấy»                         | `docs/van-hanh/dua-ban-len.md` | AC-5             | xong (`83c7468e6`) |
| 4   | Bài kiểm rò khoá khi bộ kiểm đỏ in lại chuỗi kết nối                                     | `tools/deploy/deploy.test.ts`  | AC-6             | xong (`75ebaef6b`) |
| 5   | Ghi wiki log một dòng                                                                    | `wiki/log/`                    | —                | còn                |
| 6   | Đẩy nhánh, thử trên mini qua Bàn M6 (mọi bộ của suite_keys + mọi eval)                   | —                              | AC-7, AC-8       | còn                |
| 7   | Xin lượt s4 với giám sát, chấm S4 trên Studio                                            | —                              | mọi AC           | còn                |
| 8   | Cổng 2 → mở PR, không bật tự gộp                                                         | —                              | —                | còn                |

Thứ tự đo ở S4: evals E1–E6, E5b (nhẹ, `tools/deploy`) → E8 (Postgres của làn, `cach_ly_dich`) → suite check, build,
e2e.

Rủi ro: E8 cần container Postgres của làn K (`DB_LANE=k`, cổng 5564) — kiểm `docker ps` trước khi xin s4.
Không chạm `.github/workflows/` hay `governance/`.
