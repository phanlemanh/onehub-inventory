---
slug: bai-kiem-chia-deu-va-dong-cua-so
at: 2026-12-31T11:20:00Z
verdict: findings
p0: 1
p1: 6
p2: 5
---

## Findings

Một tác tử mới đọc hợp đồng, thiết kế, phép đo và bản sửa, đối chiếu với mã. Bản soát chạy **sau** khi chủ kho đã duyệt phạm vi trên trang trình, trước khi có commit nào.

| Sev | Artifact | Thiếu gì | Kịch bản fail | Xử lý |
| --- | --- | --- | --- | --- |
| P0 | `rang/luot-ci.mjs` (E11) | Không xét lượt chạy lần mấy | Một phần bị cắt, chạy lại thì xanh, E11 chỉ thấy lần sau | fixed: chỉ nhận lần đầu, AC-11 nói rõ |
| P1 | E11, Đường đo | Mức chậm từ `hop-hoi` không hề được in | Vẫn chậm dần mà không ai báo chủ kho | fixed: giữ giờ từng bài, in tỉ số |
| P1 | `rang/bo-nho.mjs` (E5) | Bản này đếm được 0 tiến trình vẫn xanh | Phép đếm hỏng trông như giảm hết | fixed |
| P1 | E5 | Số đo không gắn với mã đang chấm; cách đo không có trong kho | Sửa mã đóng cửa sổ sau khi đo, E5 vẫn xanh | fixed: so tệp với HEAD; thêm `do-bo-nho.sh` |
| P1 | `runner.ts` (AC-7) | Chuỗi vẽ, khung chờ, vẽ lại chưa có bài; `<main>` được nhận trước phần bên trong | Phép chờ qua ngay ở lần vẽ đầu | fixed: bài mới đỏ trước, rồi chờ thêm tiêu đề |
| P1 | contract, bảng lời đã ký | Thiếu AC-9 của hồ sơ mười lăm phần | Phép E9 của hồ sơ ấy đỏ trên mã đúng | fixed: ghi vào bảng, thêm AC-12 |
| P1 | E6 | Không đếm ba ca, không canh hai hạn | Mất một ca hay nới hạn vẫn xanh | fixed: `rang/cach-ly.sh` |
| P2 | E11 | Chiều đỏ «bớt một báo cáo» không có ca | Lời khai không ai chạy | fixed |
| P2 | E11 `paths` | Thiếu `tools/e2e_templates/**` | Sửa phép chờ mà E11 được dùng lại | fixed |
| P2 | E1, `ci-db.sh` | Bảng thừa dòng chưa thử ở năm phần; phần rỗng sẽ chạy hết mọi tệp | Chia sai mà không ai chặn | fixed: thêm ca, `ci-db.sh` dừng khi phần rỗng |
| P2 | `tests/dem-giao-nhan.test.ts` | Vẫn chia khổ 1440 làm bốn | Bước đếm chưa từng thấy cách chia mới | fixed |
| P2 | `giao-san.ts` | Một cửa sổ không đóng được thì không dọn dữ liệu | Dữ liệu cảnh ấy còn lại cho cảnh sau | fixed, có bài |

## Vá thêm khi làm

`luot-ci.mjs` lấy từ hồ sơ mười lăm phần, kèm các lỗ hồ sơ ấy đã khai ở Known limits. Đã vá ở bản này: bài đỏ bị bài trùng tên che, báo cáo bài có ảnh đứng thay
bài bị mất, phần không đăng nhập không được so, báo cáo của lượt cũ không được dọn.
