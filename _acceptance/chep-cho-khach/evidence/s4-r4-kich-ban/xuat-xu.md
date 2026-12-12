# Xuất xứ lượt chấm vòng 4 — chạy từ bản sao của kịch bản kit

Vòng 4 chấm đầu nhánh `0a18f25d77ea717745553ef957cbc2afa772cc64` (nhánh chứa main `0b1cc7c4`) bằng bản sao của kịch
bản chấm của kit, cùng cách với vòng 1–3 (xem `../s4-r1-kich-ban/xuat-xu.md`): bản sao khác bản gốc đúng ở MỘT chỗ,
thêm câu gán `args = <nội dung s4-args.json>;` ngay trước dòng `if (typeof args === 'string') {`. Tham số sinh bằng
`--no-carry`.

Vòng này có theo lời chủ kho sau khi hết ba vòng: «Vòng 4: chấm» (14:22:47Z, sổ quyết định d-20261211T142427Z-49).
Tiêu chí E14 mới khai `long_running: 60` cho bộ trình duyệt của kho; tham số sinh ra ghi cho E14
`{"cmd":"DATABASE_URL= make e2e","longRunning":60}`.

| Vật | sha256 |
| --- | --- |
| kịch bản kit `acceptance-verify.js` (feature-loop 3.7.0) | 6d060b4272e4761f5970f99e6eccd82fab592e0d6861f5fe2abc918b23615a8c |
| tệp tham số máy sinh (`s4-args.json`) | 961aaf78523e32a23fa2559f74f817f1387583779230d79056a089ff65bd1ddf |
| bản sao đã chạy | a956c166f210e65a68053a5ea1f064a3d3feed8c0af39090b72e3f497ddf9cc8 |
| diff bản gốc → bản sao (`kich-ban.diff`) | b610174ee731fb38f88fa02e91d83400bd1613912b3234007c3333efb3cf8964 |

Băm kịch bản kit trùng vòng 1–3. `kich-ban.diff` không có dòng `<` nào. `s4-args.json` và `kich-ban.diff` ở lại trên
máy chấm, không vào git, cùng lý do ghi ở vòng 1. `kich-ban-rut-gon.diff` dựng như vòng 3.

## Lần gọi

Gọi lúc khoảng 14:28Z (wf_7bb28b9d-ab1). Tải 1 phút lúc bắt đầu: 7,55 trên 14 lõi (ngưỡng dưới 9). Nguồn điện: AC
Power. Lượt máy s4 giữ từ 14:25:08Z, nhả ngay sau khi có phán quyết (khoảng 15:07Z).

Kết quả: PASS. Bộ trình duyệt `DATABASE_URL= make e2e` chạy 31,8 phút (2277 bài đạt, `__EXIT=0`), tức vượt trần 30
phút cũ và nằm trong trần 60 phút E14 khai. Toàn vòng (24 tác tử) mất khoảng 39,5 phút, ngang vòng 3, ngắn hơn ước
1–1,5 giờ trên thẻ «hết ba vòng»: các lệnh có tệp đo mới (`rang/chay.sh`) không chạy trên bản gốc vì tệp ấy chưa có ở
merge-base.
