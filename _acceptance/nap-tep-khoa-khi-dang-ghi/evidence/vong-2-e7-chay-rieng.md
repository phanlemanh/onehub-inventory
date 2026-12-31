# E7 ở vòng hai: không đo được, rồi chạy riêng

Mã `f1d5212d5b886b8ccfa74d8d517bd5308b035a64`, máy Mini M6, ngày 01/01/2027, giờ Việt Nam.

| Lúc | Việc | Mã | Kết quả |
|---|---|---|---|
| 3:00 | E7 trong vòng hai | 3 | Không đo: «E7: NOT MEASURED, the database is not started: nothing answers on port 5589». Không ca nào chạy. |
| 3:00:39 | Bật Postgres 5589 trên Mini M6 | 0 | Chậm hơn E7 vài giây. |
| 3:03:47–3:05:11 | E7 chạy riêng, ngoài vòng, đúng lệnh của `evals.yaml`, cùng lớp gọi máy phụ | 0 | 6/6 ca đạt ở 1024 và 1440. |
| 3:35–4:42 | Lượt chạy lại qua bộ chấm, máy Mini M6-01, đầu nhánh `276c0db77` | 0 | E7 6/6; `make check`, bản dựng, `make e2e` đều mã 0; phán quyết: đạt. |

**Vì sao thiếu:** E6, E7 và E10 khai `chay_rieng`, nên khi vòng giữ một máy phụ thì chúng chạy ở máy ấy, sau bộ lớn. Người mở vòng chỉ bật Postgres ở Studio. Vòng một cũng mất E7 vì chưa bật Postgres.

**Lượt chạy riêng không đổi phán quyết vòng hai.** Phán quyết là trả lại. AC-7 chỉ có bằng chứng khi một vòng chấm đo được E7.

**Bằng chứng của AC-7 là lượt chạy lại qua bộ chấm.** Bộ chấm đánh số lượt ấy là 3. Theo luật 48 mục 3 của đợt (đỏ do hạ tầng thì chạy lại riêng), giám sát
quyết đó là chạy lại của vòng hai, không phải vòng ba. Luật cho một lần chạy lại; vì lượt chạy riêng ở trên đã chạy trước khi giám sát trả lời, E7 chạy tất cả hai lần sau lần
không đo được. Từ `f1d5212d5` tới `276c0db77` chỉ hồ sơ trong `_acceptance/` đổi; mã sản phẩm và bài kiểm giữ nguyên.

Không sửa mã, không sửa phép đo giữa hai lần chạy.
