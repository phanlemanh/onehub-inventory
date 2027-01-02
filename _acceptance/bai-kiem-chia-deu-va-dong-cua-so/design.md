# Thiết kế: bài kiểm chia đều, đóng cửa sổ, đợi đúng chỗ, in đủ dòng

Viết theo `main` `b1417f4db`, ngày 31/12/2026. Không chạm màn nào của sản phẩm.

## Số đo

Từ 12 nhật ký phần 1440 của ba lượt `main` (`460a56fd9`, `a894f538c`, `b1417f4db`), đủ 174 tệp. Phút, chưa gồm khoảng 2 phút dựng máy.

| Cách chia khổ 1440 | Máy nhanh | Máy giữa | Máy chậm nhất |
| --- | --- | --- | --- |
| Bốn phần theo số phút | 66 | 74 | 88 |
| **Năm phần theo số phút** | **52** | **59** | **71** |

Lượt thật ngày 31/12, bốn phần chia theo tên: 61, 148 (bị cắt), 53 và 50 phút.

Các số trên chỉ đúng khi trình duyệt không chậm dần. Ở phần bị cắt, từ `hop-hoi.spec.ts` mỗi bài chậm khoảng 2 lần. Nếu vẫn chậm như vậy trên máy
chậm nhất: năm phần 134 tới 140 phút, bốn phần 159 tới 174.

Bộ nhớ, Mini M6-01 16 GB, cùng 74 bài: trình duyệt từ 12.249 xuống 1.729 MB, tiến trình node máy chủ mở từ 3.086 xuống 1.054. Cả hai lượt đều đạt.

## Năm việc

| Việc | Cách làm | Lối đã loại |
| --- | --- | --- |
| Chia khổ 1440 | Tệp nặng đi trước, mỗi tệp vào phần đang nhẹ nhất. Giờ ở `e2e-db-phut.tsv`; tệp chưa có giờ tính 180 giây. Bảng sai hay vắng chỉ làm lệch, không làm sót | Bốn phần: máy chậm nhất vẫn bị cắt nếu bệnh chậm dần còn. Nâng trần: giấu bệnh |
| Cửa sổ | `play` đóng mọi cửa sổ mà cảnh mở, khi cảnh xanh. Cảnh đỏ thì để lại cho ảnh lỗi, và Playwright tự mở trình duyệt mới | Mở trình duyệt mới cho mỗi bài: mất thêm giờ dựng và đăng nhập |
| Phép chờ | `waitReady` đợi trang gắn xong, đợi `page-skeleton` biến mất, rồi đợi trang vẽ lại gắn xong | Chỉ đợi tiêu đề: có màn không có tiêu đề ở vùng đang đo |
| Ca cách ly | Ca chạy bộ cách ly ba lần thành ba ca. Vai `quy_hang_app` được trả về ngay sau lượt chạy, trước mọi khẳng định | Nới hạn 480 giây: hồ sơ `cach-ly-khong-do-oan` đã loại, vì mỗi migration mới lại ăn dần |
| Hai lệnh in | `process.exitCode` thay cho `process.exit`, để ống dẫn được xả hết | Đợi `drain` bằng tay: nhiều mã hơn mà cùng kết quả |

## Mười sáu phần

Mười lăm phần của `ci-e2e-db-muoi-lam-phan`, thêm `co-phien-1440-5`. Cách gọi 1/2, 2/2 và 1/4 tới 4/4 ở khổ 1440 vẫn chạy, vì phép đo của hồ sơ đã
ký gọi chúng.

## Tệp đổi

| Tệp | Đổi gì |
| --- | --- |
| `.github/workflows/ci.yml` | chủ kho áp `rang/ci-yml.patch`: ma trận, một dòng chú thích, một câu in số phần |
| `db/scripts/ci-db.sh`, `db/scripts/e2e-db-phut.tsv` | chia theo số phút, nhận 1/5 tới 5/5 |
| `db/scripts/ci-db-chia-phan.sh`, `mk/db.mk` | mười sáu phần |
| `tests/e2e-db/giao-san.ts` | đóng cửa sổ sau cảnh xanh |
| `tools/e2e_templates/runner.ts` | phép chờ chung |
| `tests/db/cach-ly-ban-mau.db.test.ts` | một ca thành ba |
| `tests/e2e-db/dem-giao-nhan.ts`, `tools/rerun_red/red_list.mjs` | in đủ dòng |
| các tệp bài kiểm của những phần trên | ca mới và phép phá mới |

## Chủ kho tự làm

Hai việc, vì máy không sửa và không gộp tệp quy trình của GitHub: chạy một lệnh đưa `rang/ci-yml.patch` vào nhánh, và gộp PR sau khi ký.
