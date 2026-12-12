# Kế hoạch thi công — e2e-main-het-gio (T2)

Hợp đồng đã duyệt 2026-12-12 (Hỏi-1..4 theo khuyến nghị). Phần mã đã có trên nhánh từ trước: `dongLop(page, before)`
(AC-1) và tập khổ máy tính dựng từ sổ (`NUT_MO_MOI_DONG`). Kế hoạch này làm phần còn lại.

| Task | Files | Phục vụ | Verify per-task | independent |
|---|---|---|---|---|
| T1. Ba lượt Liên hệ ở 414 vào tập 60 giây, chú thích kèm số đo | `tests/e2e/may-giu-nut.spec.ts` | E2, E4 | `make typecheck`, `make lint` | false (T2 cùng tệp) |
| T2. Viết lại chú thích `NUT_MO_MOI_DONG` để nêu Liên hệ và số đo của nó (Hỏi-2) | `tests/e2e/may-giu-nut.spec.ts` | E2 | `make lint` | false |
| T3. Dòng nhật ký wiki nói đủ ba điều, không hứa main xanh hẳn | `wiki/log/2026-12-07-03-s-a-job-e2e-tr-n-main-d504e4df-9539bd77.md` | E6 | `make ontology` | true |
| T4. Răng đo: `rang/chay.sh`, `kiem-dong-lop.mjs`, `kiem-60.mjs`, `kiem-diff.mjs` — mỗi phép một cặp xanh/đỏ trên cùng vật, thông điệp ghim | `_acceptance/e2e-main-het-gio/rang/**` | E1, E2, E3 (E4, E5 chỉ dựng nhánh lệnh) | `bash rang/chay.sh E1|E2|E3` xanh trên tệp thật; chiều đỏ chạy tay theo `expected` | false (đo kết quả T1, T2) |

Thứ tự: T1 → T2 → T3 → T4 → `make check`. E4, E5, e2e đầy đủ (luật 35), đường nền và S4 là việc nặng: chờ giám sát
giao dãy, khoá và `cn:5582`.

Lựa chọn tải trọng: ba lượt 414 đứng thành một tập riêng (`LIEN_HE_414`), không chen vào `NUT_BI_CHE`. Chú thích của
`NUT_BI_CHE` giải thích bằng nút bị che; ở 414 chưa đo được nguyên nhân, chỉ có thời gian, nên trộn vào sẽ nói sai lý do.
