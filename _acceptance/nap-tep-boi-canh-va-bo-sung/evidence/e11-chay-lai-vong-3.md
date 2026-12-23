# E11 chạy lại một lần sau vòng 3 (luật 48)

- Mã: `d4e4431b1`, không đổi so với vòng 3. Máy: Mac Studio, bắt đầu 18:49:12Z ngày 22/12, tải máy lúc đầu 3,59 · 5,33 · 6,85.
- Kết quả: 1.229 ca xanh, 1 ca đỏ, nên E11 vẫn đỏ. Vòng 3 giữ nguyên REJECT; không chạy lại lần nữa.
- Ca đỏ: `tests/db/hoan-tac-lan-nhap-lon.db.test.ts`, tỉ số thời gian hoàn tác 7,17 (trần 6; đo được 0,07 · 0,15 · 0,48 giây).

| Ca đỏ ở vòng 3 | Chạy lại thấy gì |
|---|---|
| `cach-ly.db.test.ts`, ca đối chứng quá 300 giây | xanh khi chạy riêng (18/18, 437 giây) và xanh trong lượt chạy lại |
| `cach-ly-hai-luot.db.test.ts`, «lượt B thoát 1» | xanh khi chạy riêng (9/9, 301 giây) và xanh trong lượt chạy lại. Rất có thể là lỗi cũ, chưa chứng được: bài kiểm không giữ lại lời của lượt B |
| `hoan-tac-lan-nhap-lon.db.test.ts`, tỉ số 6,83 | đỏ lại, 7,17. Cùng ca ấy trên main 548172936 lúc máy yên đỏ 1 trong 3 lượt (7,02) |
