# Thử trước s4 vòng 3 (luật 42)

Đỉnh đem chấm: `a41bedfc0`. Lane DB `ntg` (5640), `DATABASE_URL=` rỗng.

## Vì sao kết quả ở các đỉnh trước vẫn tính

- `9e0be83f1` → `9e888157c`: chỉ đổi nhánh E11 của `rang/chay.sh` (thêm `derived.mjs` trước `proof_gate`, sổ
  `d-20261220T032724Z-46`). Không eval nào khác dùng đoạn ấy, nên E15 chạy ở `9e0be83f1` vẫn tính cho `9e888157c`
  (G, 20/12).
- `9e888157c` → `a41bedfc0`: chỉ đổi thứ tự hai mục của 18d trong `design/release-notes.md`, đưa lên trên các mục của
  main như luật `ledger-shapes` đòi. Không eval nào có đường dẫn tới tệp này, nên chỉ chạy lại `make check` và build
  (G đồng ý, 20/12).

## Kết quả từng eval

| Eval | Đỉnh | Máy | Kết quả |
|---|---|---|---|
| E1, E3, E7 | `9e0be83f1` | Studio | xanh |
| E5, E8, E13 | `9e0be83f1` | Studio, từng cái một | xanh |
| E2, E4, E6, E9, E10, E12 | `9e0be83f1` | Mini M6, tối đa 4 việc nặng một lúc | xanh |
| E14 (`make e2e`) | `9e0be83f1` | Mini M6 | xanh |
| E11, E17 | `9e888157c` | Mini M6, worktree mới chưa từng chạy e2e | xanh |
| E15 | `9e0be83f1` | Mini M6 | tests/db 931/931; e2e-db 1834 đạt, 2 đỏ (xem đối chứng) |
| E16 (ui-check) | — | — | không chạy thử; bên chấm chạy |
| `make check`, build | `a41bedfc0` | Mini M6, sau đối chứng | xanh (265s, 15s; tải 1′ 1.85 / 2.64) |

## Đối chứng hai ca đỏ của E15

Chạy trên Mini M6, nối tiếp nhau, sau khi lượt thử xong và không có việc nặng nào khác. Mỗi ca chạy cùng khổ, cùng số
lần trên 18d (`9e0be83f1`) và main (`eb6aa942e`).

- busy-save `tests/e2e-db/khung-luoi-3.spec.ts:734` [1440] ×3: 18d 3/3, main 3/3; tải 1′ trước lượt 3.05 / 2.79. Lần
  đỏ trong E15 («Lưu · chủ nhà» không gửi lệnh ghi trong 20s) rơi vào lúc máy tải trên 7; đó là do tải, không phải do
  18d.
- mo-khoa `tests/e2e-db/khoa-ban-giao.spec.ts:274` [414] ×5: 18d 4/5, main 4/5; tải 2.77 / 2.13. Cả hai bên đều đỏ
  đúng lần lặp thứ 3, cùng 20.9s, cùng lỗi (bấm Escape mà menu vẫn mở). Đây là lỗi của main, lặp lại được, nằm ngoài
  vùng 18d; G ghi nó thành việc riêng. Nếu ca này đỏ trong lượt chấm, đây là chứng A/B.

## Sau lượt chấm 3 (REJECT trên E15)

- Ca đỏ: `tests/db/cach-ly-hai-luot.db.test.ts` › `tu-choi-co-so-dang-dung (E4)`, lỗi «thiếu lời từ chối». Lượt cách ly thoát 2, nhưng không in đúng câu từ chối mà ca chờ. tests/db 930/931, 2625 s, trên Studio.
- Tải trong lượt (`evidence/tai-r3.log`, mỗi phút): Studio 22–30 lúc 05:37–05:39Z, khi dãy L chạy e2e; 4–10 ở các phút khác. Mini M6 1,1–1,8.
- Đối chứng sau lượt, trên Mini M6 nhàn (tải 1′ 1,3–1,4), ca chạy riêng 5 lần mỗi bên: 18d (9e888157c, cùng mã với đỉnh chấm ở vùng này) 5/5, main eb6aa942e 5/5.
- 18d không đổi `db/scripts/cach-ly.sh` hay `tests/db/cach-ly-hai-luot.db.test.ts`. Lượt chấm xếp ca này vào loại đo dưới tải, không phải lỗi của 18d.

## Lượt 4 (20/12, Studio, đỉnh 0d052eaad, mã như a41bedfc0) — PASS

- Lượt thêm do chủ kho chọn «Lối 2: chấm thêm» (sổ quyết định dòng 47–48). Mã không đổi so với lượt 3; args do kit sinh (`s4-args.r4.json`, diffBase eb6aa942e).
- Ca đỏ ở lượt 3, `tu-choi-co-so-dang-dung (E4)`, xanh trong 141 ms. tests/db 931/931; e2e-db 1836 qua, 0 đỏ (cách đếm ca bỏ qua: `evidence/bo-qua-e2e-db-r4.md`); e2e không DB 2442 qua, 0 đỏ, 33,1′. Các bài đều xanh, nên không chạy đối chứng A/B (G 20/12).
- Tải trong lượt (`evidence/tai-r4.log`, mỗi phút): 25–39 lúc 07:52–07:54Z, khi lượt bắt đầu; 08:20–08:23Z có lượt NT-C2 chạy trên Studio, tải lên 12; 17–24 lúc 09:46–10:02Z, do NT-C3 chạy eslint toàn kho rồi tới e2e 7 worker của chính lượt này. tests/db và e2e-db xong trước 09:45Z. e2e không DB chạy qua khoảng ấy mà không ca nào đỏ.
