# e2e chỉ chạy trên main — thiết kế (01/12/2026)

Hồ sơ: `_acceptance/e2e-main-only/`. PR: phanlemanh/onehub-inventory#156.

## Vì sao

Chủ kho, 01/12: «Tôi muốn bỏ bài e2e ở github vì local đã chạy không muốn mất thêm thời gian cho việc đó». Một lượt `e2e`
trên PR mất 43–55 phút. Lượt chấm của kit ở máy đã chạy trọn bộ trình duyệt (`executors.script.e2e`, một khoá của
`feature_loop.suite_keys`) trên đúng commit được chấm, nên PR đang chờ cùng một bộ bài hai lần.

## Thay đổi (đã có trên PR, hai commit)

| Chỗ                                          | Trước                                       | Sau                                                                          |
| -------------------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------- |
| `e2e` trong `.github/workflows/ci.yml`       | chạy mọi push lên main và mọi PR không nháp | chỉ chạy khi `push` (workflow chỉ nhận push lên `main`)                      |
| `check`                                      | chờ `[quick, e2e]`                          | chờ `[quick]`                                                                |
| `tests/ci-yml-patch.test.ts`                 | ghim `check` chờ `[quick, e2e]`             | ghim `check` chờ `[quick]`, không `e2e-db`; thêm bài `e2e` chỉ chạy khi push |
| Luật nhánh «main» trên GitHub (giám sát làm) | bắt `check`, `gate`, `e2e`                  | bắt `check`, `gate`                                                          |

`check` phải thôi chờ `e2e`: trên PR, `e2e` bị bỏ qua, và `tools/ci_verdict.py` coi một tầng bị bỏ qua là đỏ — giữ
`needs: [quick, e2e]` thì mọi PR có `check` đỏ.

## Cách đo

Một PR không tự sinh được sự kiện push lên main, nên vòng đo bằng ba lớp:

1. Mô phỏng ba sự kiện (PR sẵn sàng, PR nháp, push lên main) trên chính tệp workflow: đọc `if` và `needs` của từng job bằng
   một bộ đọc biểu thức nhỏ (chỉ các tên tệp này dùng; tên lạ thì dừng), rồi đưa kết quả các job `check` chờ vào
   `tools/ci_verdict.py` — đúng bộ đọc job `check` chạy trên CI (E1, E2).
2. So tệp workflow với nền của PR: chỉ hai dòng mã đổi (E3). Đọc luật nhánh trên GitHub, chỉ đọc (E4). Đọc bộ nền của lượt
   chấm ở máy (E5). Chạy bài ghim (E6).
3. Lượt CI thật của PR trên commit được chấm: `e2e` bị bỏ qua, `check` xanh (E7).

Mỗi phép đo có cặp hai chiều trên bản phá rút từ vật thật (E8). Lượt `e2e` thật trên main chỉ có sau khi gộp — phép kiểm
ấy ghi ở Notes của hợp đồng.

## Hệ quả đã biết

- Lỗi chỉ hiện trên máy Linux của GitHub nay lộ trên main sau gộp, không chặn trước gộp (lựa chọn của chủ kho, G-0112-1).
- `concurrency` của workflow huỷ lượt cũ khi có push mới cùng nhánh: hai lần gộp sát nhau thì commit trước không có lượt
  `e2e` riêng trên CI (Hỏi-2).
- Hai bước chỉ chạy trên PR của job `e2e` (tìm và ghi lượt xanh cùng đầu vào) nay không bao giờ chạy — vô hại, dọn riêng.
