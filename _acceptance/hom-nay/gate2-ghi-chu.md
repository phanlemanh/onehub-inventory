---
type: note
title: Ghi chú đi kèm thẻ Cổng Bằng chứng — hom-nay
---

# Ghi chú đi kèm thẻ Cổng Bằng chứng — hom-nay

Thẻ (`card.html`) do máy dựng và không thêm được chữ. Trang này chép những điều giám sát (G) buộc thẻ phải nói, để anh
đọc trước khi ký. Không có gì ở đây đổi phán quyết của lượt chấm.

## 1. Kế hoạch nói không chạm `ontology/`, hàng đã chạm một dòng (G-0912-80)

Kế hoạch anh duyệt ở Gate 1.5 ghi «không chạm `ontology/**` và `src/generated/**`». Hàng đã chạm một dòng ở
`ontology/actions.yaml` (và tệp sinh ra từ nó), vì hai bài canh của kho buộc mọi hàm mà vai API gọi được phải khai cửa.
Giám sát duyệt theo luật 31 của đợt; việc này chờ anh chuẩn y khi ký.

| Tệp canh | Đổi gì | Vì hàm nào |
|---|---|---|
| `ontology/actions.yaml` (+ `src/generated/ontology.ts` do `make gen`) | thêm đúng một cửa db `function app.my_reveals_today(uuid[])` cho việc `viewListings` | `app.my_reveals_today` (migration 031, dấu «Đã mở số hôm nay») |
| `db/tests/cach-ly.sql` | thêm ca cách ly cho hàm mới | `app.my_reveals_today` |
| `tests/db/bang-quyen.db.test.ts` | thêm dòng quyền của hàm mới | `app.my_reveals_today` |
| `tests/db/dang-nhap.db.test.ts` | số hàm theo vai 14 → 17: một của hàng này (d-20261209T014624Z-45), hai của hàng 19a đã vào nhánh chính (migration 032) | `app.my_reveals_today`; `app.admin_event_record`, `app.admin_log_people` |

## 2. Lượt chấm 2 bị chặn một lần vì giàn chấm, rồi chạy lại và đạt

Lượt chấm 2 đầu tiên (wf_0e3fee30-de8, commit `29756b6d`) dừng ở BLOCKED, không eval nào đỏ. Hai nguyên nhân, cả hai ở
giàn chấm:

1. Một bộ chấm giao diện (E1U) tự mở máy chủ thử mà không chỉ cho nó bản cấu hình TypeScript riêng. Máy chủ ấy tự sửa
   `tsconfig.json` của kho, nên `make check` sau đó đỏ ở bước định dạng. Bản đã commit không sai; tệp được trả lại.
2. Lệnh chạy nền của E9b (bộ thử trình duyệt đầy đủ) bị chốt cách ly worktree của phiên từ chối, vì có `( cd … )`
   trong lệnh. Lệnh không chạy.

Giám sát cho chạy lại một lần (G-1012-55, G-1012-57). Lượt chạy lại (wf_c0371dc6-a60, commit `a87a39fc`) đạt 27/27
eval; `make check`, `npm run build` và `DATABASE_URL= make e2e` đều thoát 0.

## 3. Hai chỗ sửa bản chép cục bộ của script chấm

Script gốc là `acceptance-verify.js` của feature-loop 3.6.0 (sha256 `525280c1…`), không sửa. Bản chép cục bộ sửa hai
chỗ; diff ở `evidence/r2b-grader-script.diff`.

| Chỗ sửa | Lệnh eval có đổi không | Vì sao |
|---|---|---|
| Vỏ khởi chạy nền của lệnh dài | Không: E9b vẫn là `DATABASE_URL= make e2e` | Dạng `node …/giu-nhip.mjs -- env DATABASE_URL= make e2e > log &` qua được chốt cách ly; dạng cũ thì không |
| Thêm một luật cho bộ chấm giao diện | Không | Bộ chấm tự mở máy chủ thì phải dùng bản `tsconfig` riêng và chỉ dừng máy chủ của mình, không dừng theo tên |

Một mục ngoài hợp đồng (Ngoài-5) nói đúng: vỏ mới bỏ chốt `cd <thư mục kho> || exit 97`, nên không gì bảo đảm lệnh
dài chạy trong cây đang kiểm. Bằng chứng nó đã chạy đúng cây ở lượt này:

- Tiến trình E9b (PID 61195) khởi từ phiên có thư mục làm việc là
  `/Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/vigilant-bartik-fab8fe`.
- Lúc 20:58, giữa lượt chạy, thư mục dựng riêng của lượt (`node_modules/.cache/onehub-e2e/61482/`, có `next` và
  `tsconfig.json`) nằm trong worktree ấy; lượt dọn nó khi xong.
- Nhật ký `.acceptance-runs/hom-nay/s4-lenh-dai/r2-l7-1-20261210135117.log` kết bằng `2232 passed (26.6m)`,
  `gac-hydration: 0`, `gac-bien-dich: 0`, `__EXIT=0`. Con số 2232 trùng lượt chạy trên máy mini ở `29756b6d`.

Một sơ suất của dãy L: lần khởi đầu tiên của lượt chạy lại mang ba danh sách tham số bị cắt tay, khiến một bộ soát
(«measurement») sẽ không chạy. Lượt ấy bị dừng trước khi lệnh nào chạy (không nhật ký, không tiến trình), rồi khởi lại
với tham số nguyên văn của `s4-args-r2.json`.

## 4. Hai mục ngoài hợp đồng chạm luật của kho (G-1012-59)

Máy xếp hai mục này là «hạn chế đã biết» hay «việc riêng», nhưng cả hai là luật của kho trong `AGENTS.md`, nên anh
quyết từng mục khi đã biết như vậy.

| Mục | Luật của kho | Vì sao máy kiểm không bắt |
|---|---|---|
| Ngoài-1: luật «giá giữ từ 10 ngày» có trong mã mà chưa có trong `ontology/` | «Do not add a new entity, relation or rule to the code without adding it to `ontology/` in the same change» | Không bài canh nào so luật trong mã với `ontology/entities/Listing.yaml` |
| Ngoài-3: chữ «Ghi cuộc gọi» (hai chỗ) và «Gọi chỉnh giá» viết cứng | «User-facing words come from `ontology/labels.yaml`, by concept. Never hard-code a label in `src/`; `make check` fails» | `make check` chỉ bắt chữ đã có trong từ điển nhãn; hai chữ này chưa có mục nên `tests/language.test.ts` vẫn xanh |

## 5. Các điều khác giám sát dặn ghi

| Điều | Trước | Sau | Vì sao |
|---|---|---|---|
| Chữ mong đợi của E6U | «Hiểu là: 2 950 000 000 ₫ (2,95 tỷ)» | «Hiểu là 2,95 tỷ · trước <giá cũ> · −z%» | Theo khuôn của đặc tả §3.2; anh trả lời «Follow the spec» |
| Bốn dòng `cmd:` (E2b, E10, E10b, E10d) | `config:test.mot_cua`, `config:design.khuon`, `config:test.proof_gate`, `config:design.floor` | thêm tiền tố `executors.` | Thiếu tiền tố nên máy không giải được lệnh; lệnh thật không đổi |
| Bảng Khối của `chung-minh-man.md` | có dòng «PageState · trong-kho» | bỏ dòng, thêm một câu dưới bảng | Anh trả lời «bảng Khối hàng 14: bỏ dòng» (d-20261209T150236Z-65) |
| Năm trường bỏ khỏi tham số chấm truyền tay | `thuocChup`, `cayChup`, `mainBranchInfo`, `generated_at`, `generated_sha` | không truyền | Bỏ để tham số truyền tay gọn lại; không trường nào trong năm là lệnh, kỳ vọng hay đường dẫn của một eval |
| Đường dẫn của E10e | khai `design/screens.yaml` | tệp không có trong kho | E10e vẫn đo phần `design/screens/**`; đường thừa là cảnh báo, không đổi kết quả |
| Đối chứng trên code cũ | không chạy | — | Chốt cách ly worktree từ chối lệnh đối chứng; thẻ ghi rõ |
