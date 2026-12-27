# Ghi chú vòng 2 của phiên chấm

Tệp này do phiên chấm viết. `evidence-report.md`, `review-findings.md` và các dòng của trình chấm trong `run-log.jsonl` là
bản nguyên văn, không sửa tay.

- Mã chấm: `0d0224defba2c3406d9b815c78ad77dd5b2a12ad`. Gốc so: `c7b63049f429e34afda35fb2631330b813d3117f` (điểm rẽ của
  nhánh). Mốc vòng trước: `df4c7fbee2da5b1850eb9f4817901b488c3ca6ce`. Máy: Mini M6 `mini-m6-02`. Postgres: lane `tbm`,
  cổng 5652.
- Vòng có hai lượt trên cùng mã, ngày 24/12/2026 (giờ Việt Nam): lượt đầu 14:15–15:02 ra BLOCKED, lượt chạy lại
  15:03–15:47 ra PENDING-JUDGMENT.

## Bảng mã thoát

Mã thoát đọc từ nhật ký thật của từng lệnh.

| Phép | Lượt đầu | Lượt chạy lại | Kết quả in ra (đầu / lại) |
|---|---|---|---|
| E3 (AC-3) | 0 | 0 | 10/10 chiều đỏ và 12/12 chiều thêm sau vòng 1, cả hai lượt |
| `make check` | 0 | 0 | make check passed |
| `npm run build` | 0 | 0 | dựng xong |
| `DATABASE_URL= make e2e` | 0, trình chấm ghi `cannot_run` | 0 | 2.599 passed, 2.925 skipped; gac-hydration 0 cảnh báo |
| E1 (AC-1) | 0 | 0 | 1440 1/1, 360 1/1 |
| E2 (AC-2) | 0 | 0 | che-menu 1440 1/1 |
| E4 (AC-4) | 0 | 0 | RF5 1440 20/20, RF5 360 5/5, che-menu 10/10 |

Giờ của các lệnh có nhật ký riêng, đầu / lại: `make e2e` 14:21–14:44 / 15:09–15:32; E1 14:44–14:45 / 15:32–15:33; E2
14:45 / 15:33; E4 14:45–15:00 / 15:34–15:45.

## Vì sao có lượt chạy lại

Ở lượt đầu, tác tử chờ `make e2e` đã nhận được `2599 passed` và `__EXIT=0` ở lần chờ cuối (14:44:25), nhưng khi nộp kết
quả lại chép đuôi nhật ký của lần chờ trước, kết bằng `__CHUA_XONG`. Bộ chấm đọc dấu ấy là lệnh chưa xong và chặn lượt.
Đây là lỗi chép của tác tử, không phải của mã hay phép đo.

Không sửa tay kết quả. Bộ chấm tự xếp lượt sau là «thử lại CÙNG round 2, không đếm vào trần»; cả bốn phép và ba bộ kiểm
chạy lại từ đầu, không mang kết quả nào của lượt đầu sang. Các dòng của cả hai lượt đều nằm trong `run-log.jsonl`.

SHA-256 nhật ký `make e2e`:

- lượt đầu, xong 14:44:24: `0a03fa03392d83b70e89e30ce2a027398f8b25726c558f2a6ca20c51e4701b49`
- lượt chạy lại, xong 15:32:54: `f6a12096093f825a83452b4e91e4490781f4cc203c30e9ddcd48303590df1b1e`

Nhật ký, báo cáo JSON và kết quả thô của hai lượt nằm trên Mini M6, ngoài git:
`.acceptance-runs/thong-bao-khong-che-menu/vong-2/0d0224def/ban-sao-luot-1/` và `ban-sao-luot-2/`.

## Mục trong hợp đồng còn mở

AC-2, mức nhẹ, `tests/e2e-db/thong-bao-che-menu.spec.ts:224`. Phiên chấm đã đọc lại mã: `expect.poll` trong vòng lặp dựng
ca không mang câu ghim, nên khi lần cuộn không dời được mục thì bài đỏ ở đó, trước dòng mang câu «điều kiện chưa đạt».
Bài vẫn đỏ, chỉ sai thông điệp. Chưa chạy thử trên một bản sản phẩm mà menu nằm trên thông báo.

## Đối chứng của E4

Bài Review Focus 5 bản cũ đỏ 6/20 ở lượt đầu và 4/20 ở lượt chạy lại. Con số «lần intercepts pointer events» mà `bao.mjs`
in là số lần cụm chữ xuất hiện, không phải số lượt. Đếm theo lượt đỏ có ghi thông báo chặn cú bấm:

- vòng 1: 1 trong 6 lượt đỏ;
- vòng 2, lượt đầu: 3 trong 6;
- vòng 2, lượt chạy lại: 0 trong 4.

Các lượt đỏ còn lại chỉ ghi hết 90 giây, không ghi vì sao; chưa được đọc chúng là bằng chứng của nguyên nhân ấy.

## Chỗ báo cáo của máy ghi chưa đúng

- `evidence-report.md` viết `verified_at` của E1, E2, E4 và e2e là giờ bắt đầu trong tệp `.log.bat-dau`. Thực tế mọi dòng
  đều là 08:03:32Z, tức giờ sinh tham số. Giờ thật ở trên.

## Không ghi

Dòng `gio-may` của `do-vong.mjs` không đưa vào `run-log.jsonl`, cùng lý do như vòng 1: số đếm của phiên này gồm cả các vòng
của DT-6. Token của từng lượt ở `usage-report.md`.
