---
slug: vong-doi-bao-cao-nhanh-ca
title: Phép kiểm vòng đời chạy nhanh lại, đầu ra giữ nguyên
---

# Thiết kế: vong-doi-bao-cao-nhanh-ca

## Vấn đề

Ca «the report lists each cell with its roles and never fails» của `tests/vong-doi-thao-tac.test.ts` đã làm đỏ check của
#391, #392 và #393: ca chạy `tools/coverage_matrix/lifecycle.py` ba lần (`--report` trên kho, `--report` và `--check` trên
một bản sao) cộng một lần chép cây, và trên CI nó đi từ 8,3 s (lượt 50702712044, main `847db93ac`) lên 19,5 s (lượt
50788619899, main `3aab92c6a`) — sát trần chung 20 s của `vitest.config.ts`.

## Đo trước khi chọn (Studio, 21/12)

- **Không có commit nào làm công cụ chậm gấp đôi.** Giữa hai sha trên chỉ có hai PR gộp vào main (#383, #390).
  `lifecycle.py --report` trên Studio: 2,10 s tại `847db93ac` → 2,25 s tại `0350c760f` → 2,44 s tại `3aab92c6a`, tức
  chậm thêm khoảng 15 %.
- **Máy CI chậm đi gấp đôi.** Cả tệp `vong-doi-thao-tac.test.ts` trên job quick đi từ 244 s lên 490 s, cả bộ từ 557 s lên
  886 s, trong cùng khoảng. Ca này sát trần vì nó chạy công cụ ba lần, không phải vì công cụ đổi.
- **Chỗ tốn giờ trong công cụ.** cProfile một lượt `--report` (4,1 s dưới profiler): 3,1 s nằm trong
  `buttons.used_files`, gọi 36 lần — 20 lần từ `buttons.build` (bảng nút 9b), 16 lần từ `Check.seen` của lifecycle. Mỗi
  lần nó đọc lại tệp, phân giải lại đường nhập (31 633 lần `realpath`) và biên dịch lại một regex `DEFINES` theo từng tên
  (25 135 lần `re._compile`). `Check.seen` còn đọc lại chính các tệp ấy để tìm chuỗi trường; `named_actions` cũng thế.
- **Bản thử bộ nhớ đệm** trong `buttons.py` (phân giải đường nhập, đọc tệp, regex theo tên): 2,44 s → 1,0–1,2 s, đầu ra
  `--report` giống từng byte (`cmp`). Chỉ sửa `lifecycle.py` (vùng ban đầu) thì bớt được khoảng 0,9 s.

## Cách làm

Một bộ đọc tệp nguồn có nhớ, sống trong `buttons.py` và dùng chung:

1. `buttons.py` nhớ theo đường tuyệt đối: nội dung một tệp nguồn (đọc một lần mỗi tiến trình), kết quả phân giải một
   đường nhập theo (gốc, thư mục, chuỗi nhập), và regex `DEFINES` đã biên dịch theo tên. `used_files` và
   `named_actions` đọc qua bộ nhớ ấy. Nếu đo thấy còn đáng, nhớ luôn danh sách tệp `used_files` trả về theo (gốc, các tệp
   khởi đầu) — lifecycle gọi lại đúng các danh sách bảng nút đã tính.
2. `lifecycle.py`: `Check.seen` đọc nội dung tệp qua cùng bộ đọc của `buttons.py`, không `read_text` riêng.
3. Tệp `design/role-screen-buttons.md` mà `buttons.py` ghi và đọc lại (`--check`) KHÔNG đi qua bộ nhớ: đó là tệp đầu ra,
   không phải tệp nguồn.

Bộ nhớ sống trong một tiến trình. Hôm nay chỉ `lifecycle.py` nạp `buttons.py`, và cả hai là lệnh chạy một lần rồi thoát,
nên không tiến trình nào sửa tệp nguồn giữa hai lần đọc. Ghi điều ấy thành một dòng chú thích ở bộ đọc, để ai nạp
`buttons.py` vào một tiến trình sống lâu sau này thấy ngay.

Trần 20 s của `vitest.config.ts` giữ nguyên, ca không có ngân sách giờ riêng (lệnh của G, 21/12: «KHÔNG nới trần 20 s»).
Tiền lệ có ngân sách riêng (`proof-gate-0023-timeout`, `e2e-main-het-gio`) là lối của chủ kho, không phải của hàng này.

## Ước số sau khi sửa

- `lifecycle.py --report` trên Studio: khoảng 1,1 s (bản thử).
- Ca «never fails»: ba lần chạy công cụ đều nhanh hơn chừng một nửa, nên trên CI ước từ 19,5 s còn khoảng 9–10 s, với máy
  CI chậm như ngày 21/12. Mọi ca khác của tệp cũng chạy công cụ, nên cả tệp nhanh theo.

## Bài đo (răng trong `rang/`)

| Răng | Đo gì | Chiều đỏ |
|---|---|---|
| `so-dau-ra.mjs` + `vo-hong.py` | Năm lệnh (`buttons.py --json`, `--check`; `lifecycle.py --check`, `--report`, `--json`) chạy bằng `tools/` của merge-base và của nhánh trên ba bản chép trong thư mục tạm (sạch, `Member` thiếu ô sửa, members mở cho mọi vai); so stdout, stderr, mã thoát từng byte — 15 lần so. Chép cây vì `make check` ghi lại `design/role-screen-buttons.md` khi chạy | bản nhánh chạy qua lớp bọc làm `used_files` chỉ giữ tệp đầu (không sửa chữ nguồn) phải bị bắt |
| `dem-doc.mjs` + `dem-doc.py` | Một lượt `--report` mở mỗi tệp dưới `src/` nhiều nhất một lần; đếm bằng sự kiện kiểm toán `open` của Python, bắt mọi lối mở tệp | bản của merge-base phải mở lại tệp, dòng «dem-doc: <tệp> đọc <n> lần» |
| `do-gio.mjs` | Trung vị năm lượt `--report`, xen kẽ bản nhánh và bản merge-base trên cùng máy: bản nhánh ≤ 0,6 lần bản main | bản main so chính nó có tỉ lệ 1 |
| `kiem-diff.mjs` | Diff chỉ chạm vùng hàng; không đổi cấu hình vitest; tệp bài chỉ được thêm dòng, không thêm giới hạn giờ, chạy lại, bỏ ca; chỉ `lifecycle.py` nạp `buttons.py` | hai mươi mốt ca viết trước, mỗi ca ghim câu phải bị bắt |
| `ca-bao-cao.mjs` | Tệp bài vòng đời xanh; ca «never fails» ≤ 10 s (nửa trần) trên máy chấm — phép soát sơ bộ | không tái tạo được trên máy chấm: Studio 21/12 bản main 9,6 s, bản thử 4,6 s, đều dưới trần; chỉ máy CI chậm mới đẩy ca lên 19,5 s |

Ngưỡng theo số đo Studio (G, 21/12: «ngưỡng theo số đo Studio»): bản main 2,44 s, bản thử 1,0–1,2 s; lượt thử của răng
dưới tải ngày 21/12 cho 1,45 s so 3,45 s, tỉ lệ 0,42. Trần là tỉ lệ 0,6 (≈ 1,46 s trên Studio) chứ không là số giây
tuyệt đối, vì máy chấm khác Studio và hay chạy song song với eval khác — phản biện context sạch, điểm P1.

Bộ nhớ trả bản sao cho người gọi (danh sách `used_files` có nhớ thì trả `list(...)` mới), để người gọi sửa danh sách
không làm hỏng lần gọi sau.

Đo cả tệp bài vòng đời trên Studio 21/12: bản main 209 s, bản thử 125 s; ca «never fails» 9,6 s → 4,6 s.

## Đặc tả UX

Bỏ — hàng công cụ, không màn nào được dựng hay đổi (sổ quyết định, dòng `descope`).

## Ra khỏi phạm vi

- Nới trần 20 s, hay cho ca một ngân sách giờ riêng — của chủ kho.
- Vì sao máy CI chậm gấp đôi từ 21/12 — hạ tầng GitHub, ngoài kho.
- Các tệp bài chậm khác của job quick.
