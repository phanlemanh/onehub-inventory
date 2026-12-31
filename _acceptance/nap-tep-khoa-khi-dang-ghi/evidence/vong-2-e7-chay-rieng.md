# E7 ở vòng hai: không đo được, rồi chạy riêng

Mã `f1d5212d5b886b8ccfa74d8d517bd5308b035a64`, máy Mini M6, ngày 01/01/2027, giờ Việt Nam.

| Lúc | Việc | Mã | Kết quả |
|---|---|---|---|
| 3:00 | E7 trong vòng hai | 3 | Không đo: «E7: NOT MEASURED, the database is not started: nothing answers on port 5589». Không ca nào chạy. |
| 3:00:39 | Bật Postgres 5589 trên Mini M6 | 0 | Chậm hơn E7 vài giây. |
| 3:03:47–3:05:11 | E7 chạy riêng, ngoài vòng, đúng lệnh của `evals.yaml`, cùng lớp gọi máy phụ | 0 | 6/6 ca đạt ở 1024 và 1440. |

**Vì sao thiếu:** E6, E7 và E10 khai `chay_rieng`, nên khi vòng giữ một máy phụ thì chúng chạy ở máy ấy, sau bộ lớn. Người mở vòng chỉ bật Postgres ở Studio. Vòng một cũng mất E7 vì chưa bật Postgres.

**Lượt chạy riêng không đổi phán quyết vòng hai.** Phán quyết là trả lại. AC-7 chỉ có bằng chứng khi một vòng chấm đo được E7.

Không sửa mã, không sửa phép đo giữa hai lần chạy.
