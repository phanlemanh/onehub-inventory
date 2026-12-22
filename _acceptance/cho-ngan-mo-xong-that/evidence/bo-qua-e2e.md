# Bài bỏ qua ở lượt E8 so với mã gốc

Câu hỏi: 2819 lượt bỏ qua nhiều hơn 2565 lượt qua. Đó là chủ ý có sẵn của main hay do nhánh này?

## tests/e2e (trọn, bốn khổ): bằng main

| | Mã gốc 51ea28c0a | Nhánh, 8ae5e7552 |
| --- | --- | --- |
| Nguồn | CI của main, lượt 50841155403, job `e2e` (xanh) | E8 trên M6-01, 22/12, báo cáo JSON |
| Tổng | 5332 | 5384 |
| Qua | 2513 | 2565 |
| Bỏ qua | 2819 | 2819 |

So từng bài theo khổ, tệp và tên (`rang/bo-qua-so-goc.mjs`): 0 bài bỏ qua mới, 0 bài gốc qua mà lượt này không qua, 0 bài
gốc bỏ qua mà lượt này chạy. 52 lượt qua thêm là 13 ca mới của `settle.spec.ts` ở bốn khổ. Chiều đỏ của phép so: đổi một
bài qua thành bỏ qua trong bản sao báo cáo thì script thoát 1 và gọi tên bài ấy.

Lý do bỏ qua lớn nhất, theo chữ ghi trong bài: 714 «ban cham chi chay o kho 1440», 480 «can dang nhap», 183 và 81 bài tự
đi các khổ từ một lượt, 147 bài tự đặt khung nhìn. 23 trong 905 bài không chạy ở khổ nào, và cũng không chạy ở mã gốc.

## tests/e2e-db (14 tệp bài nhập thẳng): bằng main

Gốc: các phần `e2e-db-phan` của cùng lượt CI (phần `cach-ly-bai-db` của main đỏ, chín phần kia xanh). Gốc 460 lượt, bỏ
qua 176; nhánh 460 lượt, bỏ qua 176, qua 284 (cộng một lượt đăng nhập bốn vai). 0 bài bỏ qua mới, 0 bài mất.

Tệp thứ 15, `dang-nhap-vai.ts`, là tệp trợ giúp nên không có bài. Hai tệp bài gọi `openSheet` qua nó, `login.spec.ts` và
`va-dang-nhap.spec.ts`, chạy bù tại cacf80d61: 72 lượt qua, 0 bỏ qua, bằng main. Đối chiếu ghép ba báo cáo: đủ 25 tệp bài,
0 đỏ. `tools/e2e_templates/settle.ts` không đổi giữa hai commit.
