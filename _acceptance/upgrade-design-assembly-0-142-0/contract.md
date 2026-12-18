---
schema_version: 1
feature: Nâng công cụ design-assembly từ 0.140.2 lên 0.142.0 bằng lệnh upgrade — một tệp công cụ đổi (waiting.mjs đọc thêm ảnh, trang bấm thử của câu hỏi tham khảo), tem và sổ phát hành; không quyết định nào đổi trạng thái, câu hỏi cũ giữ nguyên dấu
slug: upgrade-design-assembly-0-142-0
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config, docs]
screens: []
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-12
design_doc: docs/superpowers/specs/2026-12-12-upgrade-design-assembly-0-142-0-design.md
---

# Acceptance Contract: upgrade-design-assembly-0-142-0

## Context

Nhánh `chore/design-assembly-upgrade-0-142-0`, cắt từ `main` ở `f1a80b3e` (gộp PR #217; công cụ ở 0.140.2). Commit
`cac68229` là kết quả lệnh `/design-assembly:upgrade` của plugin 0.142.0 cài trên máy: đúng một tệp công cụ đổi,
`tools/design-assembly/waiting.mjs` (cây mới `acc55925`, 77 tệp), tem lên 0.142.0, sổ phát hành thêm một entry; commit
`faa13d2f` thêm một dòng nhật ký wiki. Bản 0.142.0 (spec 0036 của plugin) cho câu hỏi tham khảo mang thêm ba khoá tuỳ
chọn `pictures`, `trial`, `no_trial` — ảnh nguồn, ảnh màn hiện tại và màn đổi, trang bấm thử — để chủ kho chọn bằng mắt;
dấu (`filed`) của mọi câu đã nộp trước đó giữ nguyên.

Bản xem trước của lệnh upgrade nói hàng `component-manifest` chuyển `FAILING -> held`; đo trên bản sao có vẽ tệp dẫn xuất
(như `make check` chạy) thì hàng ấy `held` ở cả hai bên — xem dòng sổ quyết định về số này.

Check `gate` của PR sẽ đỏ vì `tools/**` thuộc `t3_paths`; hồ sơ này là hồ sơ ấy. PR tham khảo «Hồ sơ căn» (ảnh, trang thử,
hai câu hỏi) xếp chồng lên PR này và chỉ đọc được sau khi PR này gộp.

Source input: việc giao từ phiên «design-assembly: tham khảo tổng hợp nhiều nguồn» ngày 2026-12-12 («PR 1 chỉ nâng công cụ
lên 0.142.0, đi vòng feature-loop T3 với slug upgrade-design-assembly-0-142-0, như #290 với 0.140.2; hai cổng chờ chủ
repo»); design doc ở `design_doc`.

## Criteria

- AC-1: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0 và đầu ra có dòng
  `design-assembly: 28 decisions held by 47 checks, each seen failing on a changed copy`.
- AC-2: Given một bản sao của HEAD, When chạy cổng design-assembly và lệnh tính độ tất định, Then cổng in dòng 28/47 và
  lệnh tính in `determinism rate: 79/115 (69%)` — đúng số của `main` trước lần nâng; trên bản sao mà `design/theme.json`
  mất phép soát `release-notes`, phép đo đỏ và gọi tên dòng cổng đã in, `held by 46 checks`.
- AC-3: Given `tools/design-assembly/`, `design/tool-stamp.json`, `mk/design-assembly.mk` ở HEAD và plugin đã cài, When
  tính mã git từ tên và nội dung tệp, Then thư mục công cụ có 77 tệp, mã cây `acc559253bd36d89c8a4ee6e247fa04cdc100b16`;
  tem ghi `0.142.0` và cùng mã; bước cổng bằng mẫu của plugin; plugin đã cài ghi `0.142.0`, sổ phát hành của nó ghi mã
  cây ấy cho 0.142.0 và thư mục mẫu công cụ có mã ấy. Phép đo đỏ khi tem ghi `0.140.2`, khi tem ghi mã cây khác, khi một
  tệp công cụ đổi, khi `mk/design-assembly.mk` thêm một dòng, khi không đọc được thư mục plugin.
- AC-4: Given HEAD, When đọc `design/release-notes.md`, Then entry đầu là `## 2026-12-12: upgraded to design-assembly
  0.142.0`, ghi bước `0.140.2 -> 0.142.0`, `tool files: 1` và plugin 0.142.0, và bỏ entry ấy đi thì còn đúng từng byte sổ
  của `f1a80b3e` (không entry cũ nào mất). Phép đo đỏ khi entry đầu là entry khác, khi entry đếm số tệp công cụ khác 1
  và khi sổ mất entry 0.140.2.
- AC-5: Given hai bản sao — `f1a80b3e` (tem 0.140.2) và HEAD (tem 0.142.0), When lệnh tính độ tất định in trạng thái từng
  quyết định, Then cả 115 quyết định có cùng trạng thái ở hai bên và không quyết định nào mới; trên bản sao HEAD mà
  `design/theme.json` mất các phép soát của `raw-table`, phép đo đỏ với `states: raw-table is held at BASE and claimed at HEAD`.
- AC-6: Given 23 câu hỏi của `design/waiting/` ở HEAD, When đọc từng câu bằng `waiting.mjs` của `f1a80b3e` và của HEAD,
  Then mỗi câu giữ đúng dấu mà 0.140.2 cho nó và không có lỗi nào ở HEAD; một câu tham khảo mang ảnh viết đúng được nhận,
  và công cụ từ chối câu không có ảnh màn hiện tại, câu vừa có ảnh đổi vừa nói vì sao không đổi, câu có trang thử mà
  không có ảnh — mỗi câu thử chỉ khác câu đúng một khoá và bị từ chối bằng đúng thông điệp của luật nó phạm; ảnh của câu
  tham khảo nằm trong dấu của nó (đổi một ảnh thì dấu đổi). Phép đo đỏ khi công cụ đánh dấu khoá mới trên mọi câu (dấu
  câu cũ đổi), khi công cụ bỏ khoá mới khỏi mọi dấu, khi một câu có trang thử mà không có ảnh, và khi công cụ nhận từng
  loại câu sai trong ba loại trên, mỗi lần gọi tên.
- AC-7: Given nhánh, When kê tệp đổi từ chỗ nhánh rời `origin/main` tới HEAD, Then mọi tệp thuộc ma trận (`waiting.mjs`,
  tem, sổ phát hành, dòng nhật ký wiki, thư mục hồ sơ, design doc, plan), ba tệp upgrade ghi có mặt, số tệp công cụ đổi
  bằng con số `tool files: 1` sổ phát hành ghi và `mk/design-assembly.mk` không đổi; nhánh đã gộp một `main` đi trước vẫn
  xanh; phép đo đỏ khi nhánh đổi một tệp ngoài ma trận, gọi tên tệp ấy.
- AC-8: Given hai bản sao — `f1a80b3e` và HEAD, When chạy lệnh kiểm tra (audit) của plugin đã cài, Then cả hai in
  `coverage: 70 of 71 core decisions answered (20 held and re-run here, 35 claimed and not re-run, 15 recorded)`; trên
  bản sao HEAD mà sổ quyết định mất dòng `error-copy`, phép đo đỏ với `audit: HEAD says coverage: 69 of 71`.

## Coverage

Hai trục viết tay: tệp lệnh `upgrade` ghi × bên đọc của từng tệp. Không quét hình thái: dòng sổ `descope` «bỏ
coverage-scan».

| Tệp hoặc bên đọc | Tiêu chí |
| --- | --- |
| `tools/design-assembly/waiting.mjs` (tệp công cụ duy nhất đổi) | AC-3, AC-6, AC-7 |
| `design/tool-stamp.json` | AC-3, AC-7 |
| `mk/design-assembly.mk` (không đổi) | AC-3, AC-7 |
| `design/release-notes.md` (entry mới) | AC-4, AC-7 |
| `design/waiting/` (23 câu, bên đọc là `waiting.mjs`) | AC-6 |
| Bên gọi `waiting.mjs` đọc dấu: `answers.mjs` (`filedMark`, dấu ghi vào tệp trả lời), `owner-calls.mjs` (`isFiled`) | AC-6 (dấu câu cũ giữ nguyên, dấu câu có ảnh mang ảnh) |
| Bên gọi `waiting.mjs` đọc lỗi hàng chờ: cổng `check.mjs` | AC-1, AC-2, AC-6 (`rowProblems`) |
| Bảy bên gọi khác (`judged-list`, `questions`, `root-colour`, `plug-pairs`, `screen-ledger`, `structure-facts`, `structure-record`) | Chỉ dùng phần `waiting.mjs` không đổi; cổng chạy chúng (AC-1, AC-2) |
| Cổng design-assembly và lệnh tính độ tất định | AC-1, AC-2, AC-5 |
| Lệnh kiểm tra (audit) của plugin đọc sổ quyết định | AC-8 |
| `wiki/log/2026-12-12-01-n-ng-c-ng-c-design-assembly-c-a-repo-t-0.md` | AC-7 |

## Vai × Màn

Hợp đồng không khai màn sản phẩm (`screens: []`): lần nâng không dựng, không đổi màn nào và không chạm `src/`. Mọi vai thấy
mọi màn y như trước lần nâng.

## Out of scope

- Bản ghi tham khảo «Hồ sơ căn», ảnh, trang bấm thử và hai câu hỏi của nó: PR riêng xếp chồng lên PR này.
- Trả lời các câu chờ chủ kho trên tờ quyết định (`/design-assembly:decide`).
- Bổ sung hai chữ `brandLicenceFrom`, `cell` còn thiếu trong `design/book-words.json` (dòng «left to do» của sổ phát hành).
- Sửa kho design-assembly hay hành vi các lệnh của nó (bốn chỗ hở đã ghi ở thư mục chung cho phiên giao việc).

## Notes

- Số đọc từ cây sau khi nâng lên 0.142.0. Gộp `main` vào nhánh thì số có thể đổi: một dòng sổ `fix`, tiêu chí giữ nguyên
  nghĩa.
- Plugin đã cài đọc ở `~/.claude/plugins/cache/design-assembly/design-assembly/0.142.0`; biến `DA_PLUGIN` trỏ chỗ khác
  khi chấm trên máy khác.
- Job `quick` của CI không có AC: nó chạy trên đầu nhánh của PR; lưới trước-gộp đối chiếu `verified_commit` của báo cáo
  với đầu nhánh, nên commit thêm sau lượt chấm làm bằng chứng cũ và phải chấm lại.
- Mọi phép đo ở `rang/` suy gốc kho từ vị trí tệp đo, chạy trên bản sao chung đối tượng, in mã HEAD đã đo; kho không bị ghi.
- Gộp `main` `40d4d8bac` ngày 2026-12-17: mốc `f1a80b3e` trong các tiêu chí nay đọc là `40d4d8bac` (`BASE` ở
  `rang/lib.mjs`), bản `main` đã gộp vào nhánh, công cụ ở đó vẫn là 0.140.2. Các số đổi theo `main`, không do lần nâng: độ tất định
  `79/115 (69%)` thành `80/119 (67%)`, 115 quyết định thành 119, 23 câu chờ thành 33. Dòng cổng 28/47, audit 70/71, 77
  tệp và mã cây giữ nguyên.
- Gộp `main` `3b016c4a1` (PR 339 và PR 337): mốc so chuyển tiếp sang bản `main` ấy, công cụ ở đó vẫn là 0.140.2. Ba số đọc
  lại ở đó: độ tất định `80/119 (67%)`, 119 quyết định, 36 câu chờ (trước: `80/119 (67%)`, 119, 33).
  Dòng cổng 28/47 giữ nguyên.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-18:
  - Ngoài-1: Mỗi lần chấm có ca đỏ, phép đo của hồ sơ để lại bản sao kho khoảng nửa gigabyte trong thư mục tạm của máy chấm.
  - Ngoài-2: Một dòng nhật ký wiki ghi sai rằng component-manifest chuyển từ hỏng sang giữ; thực tế không đổi.
  - Ngoài-3: Cùng lỗi với Ngoài-1, thấy từ phía tìm lỗi: ca đỏ nào cũng để lại một bản sao kho tạm.
  - Ngoài-4: Cùng lỗi với Ngoài-2: nhật ký wiki nói một hàng đổi trạng thái trong khi phép đo cho thấy không đổi.
  - Ngoài-5: Kiểm tra câu hỏi có ảnh chỉ dùng mẫu viết tay, nên phần ghi và phần đọc lệch nhau thì phép đo vẫn xanh.
