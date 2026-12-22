# Kế hoạch: vong-doi-bao-cao-nhanh-ca

Hồ sơ hạng T3: kế hoạch chờ chủ kho duyệt (Gate 1.5) rồi mới viết mã. Các việc chạy tuần tự trong phiên chính, mỗi việc
nhỏ. Bản thử đã có ở máy (scratchpad `k4/buttons.new2.py`, `k4/lifecycle.new.py`): kế hoạch này chép nó vào kho, đổi tên
hàm đọc thành tên công khai, rồi đo.

| # | Việc | Tệp | Kiểm từng việc | Phục vụ | Độc lập |
|---|---|---|---|---|---|
| 1 | Bộ đọc mã nguồn có nhớ: `source_text(f)` (lru_cache), `_resolve` nhớ theo (gốc, thư mục, đường import), `_defines` nhớ mẫu regex theo tên; `used_files` và `named_actions` đọc qua `source_text` | `tools/coverage_matrix/buttons.py` | `node _acceptance/vong-doi-bao-cao-nhanh-ca/rang/so-dau-ra.mjs` | E1, E2 | có |
| 2 | `Check.seen` của phép kiểm vòng đời đọc tệp qua `buttons.source_text` thay vì tự mở lại | `tools/coverage_matrix/lifecycle.py` | `node _acceptance/vong-doi-bao-cao-nhanh-ca/rang/dem-doc.mjs` | E2, E1 | sau 1 |
| 3 | Đo giờ trên Studio lúc máy yên; tỉ lệ > 0,5 thì nhớ thêm kết quả `used_files` theo (gốc, danh sách tệp đầu), trả một bản sao danh sách | `tools/coverage_matrix/buttons.py` | `node _acceptance/vong-doi-bao-cao-nhanh-ca/rang/do-gio.mjs` | E3 | sau 2 |
| 4 | Không sửa tệp test, không sửa `vitest.config`; chạy tệp vòng đời và bộ kiểm vùng | `tests/vong-doi-thao-tac.test.ts` (chỉ đọc) | `node …/rang/ca-bao-cao.mjs`; `node …/rang/kiem-diff.mjs` | E5, E4 | sau 3 |
| 5 | Một dòng nhật ký wiki nêu nguyên nhân gốc (máy CI chậm gấp đôi, công cụ chỉ chậm 15 %) | `wiki/log/` (`make log`) | `make ontology` xanh | — | có |
| 6 | Kiểm toàn nhánh | — | `make check`; E1–E5; `pre-merge-check` | E6 | sau 1–5 |

Ràng buộc chung:

- Mọi bộ nhớ đệm sống trong một tiến trình: công cụ là lệnh chạy một lần, không có tiến trình dài nào giữ nó. Ghi một
  dòng chú thích nói điều này ở chỗ khai `source_text`.
- Tệp bảng vai mà `buttons.py` ghi ra không bao giờ đọc qua bộ nhớ đệm (đọc lại sau khi ghi phải thấy bản mới).
- Chỉ `lifecycle.py` nhập `buttons.py` (E4 kiểm).
- Đầu ra giống từng byte trên cả ba cây (sạch, Member thiếu ô `sua`, màn có `vao: null`) — E1 kiểm 15 lần so.

Xong việc 6 thì đặt `status: implemented` rồi chấm S4. Lượt chấm xin khoá `s4` ở thư mục đợt. Mở PR, mô tả nêu nguyên
nhân gốc như G dặn.
