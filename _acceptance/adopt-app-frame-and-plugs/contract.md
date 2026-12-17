---
schema_version: 1
feature: Tiếp nhận design-assembly 0.140.2 — trang khung app-frame đọc AppShell đang chạy làm nguồn, và ba plug chủ kho đã chọn
slug: adopt-app-frame-and-plugs
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [config, docs]
status: signed-off
veto_state: mo
veto_opened_at: 2026-12-12
approved_by:
approved_at:
design_doc: docs/superpowers/specs/2026-12-12-adopt-app-frame-and-plugs-design.md
---

# Acceptance Contract: adopt-app-frame-and-plugs

## Context

Thay đổi đã làm sẵn trên nhánh `chore/design-assembly-adopt` (hai commit trên `main` `0b1e55f7`) theo lời chủ kho ngày
2026-12-12. Commit `67b1a105`: bước tiếp nhận (adopt) của design-assembly 0.140.2 viết trang khung
`design/patterns/app-frame.md`, đọc AppShell đang chạy (`src/components/templates/app-shell.tsx`) làm nguồn; chủ kho giữ
trang ấy trên tờ quyết định (câu hỏi khó đảo). Commit `11a3716e`: bước chọn plug ghi ba dòng sổ quyết định (ổ nền tảng →
tokens, ổ nội dung → ux-copy, ổ báo cáo tiếp cận → axe), chủ kho trả lời theo khuyến nghị rồi xác nhận lần hai, và trang
luật cho tác tử dựng màn được thêm mục «Plugs the owner chose». Không mã chạy nào đổi. Lần đẩy bị cổng trước-đẩy chặn vì
PR thiếu hồ sơ; hồ sơ này chấm đúng những gì nhánh đã làm.

Source input: lời chủ kho ngày 2026-12-12 (giữ trang khung; ba plug «theo khuyến nghị»; xác nhận lại ba dòng; «Đẩy và
mở PR»; chọn chạy vòng nghiệm thu); design doc ở `design_doc`.

## Criteria

- AC-1: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0 và đầu ra có dòng
  `design-assembly: 28 decisions held by 47 checks, each seen failing on a changed copy`.
- AC-2: Given trang khung và câu hỏi của nó ở HEAD, When đọc chúng cùng các tệp `design/answers/`, Then trang
  `design/patterns/app-frame.md` nêu `src/components/templates/app-shell.tsx` làm nguồn (loại `running`) và làm màn mẫu
  đang chạy, tệp ấy có trong kho, câu hỏi `design/waiting/pattern-app-frame.json` mang dấu của plugin và ghi `keep` của
  Phan Le Manh, và câu trả lời mới nhất cho `waiting:pattern-app-frame` là `keep` của Phan Le Manh ngày 2026-12-12, nói
  về đúng câu hỏi ấy, trong một tệp còn nguyên dấu.
- AC-3: Given sổ quyết định ở HEAD, When đọc ba dòng `plug-foundations`, `plug-content`, `plug-accessibility-report`,
  Then mỗi dòng nêu đúng plug của nó (`plug:tokens`, `plug:ux-copy`, `plug:axe`) và câu trả lời mới nhất cho
  `decision:<mã>` là `keep` của Phan Le Manh ngày 2026-12-12, nói về đúng dòng ấy, trong một tệp `design/answers/` còn
  nguyên dấu.
- AC-4: Given trang luật cho tác tử `.claude/rules/design-assembly.md` ở HEAD, When đọc mục «Plugs the owner chose»,
  Then gạch đầu dòng dẫn `decision:plug-content` bảo dùng `design:ux-copy` và gạch đầu dòng dẫn
  `decision:plug-accessibility-report` bảo dùng `axe-core`.
- AC-5: Given nhánh ở HEAD, When chạy `audit.mjs --parts` của plugin design-assembly 0.140.2 trên kho, Then dòng P3 thôi
  nêu `src/components/templates/app-shell.tsx` (trên `main`, P3 nêu nó là khung chưa trang nào trỏ).
- AC-6: Given nhánh ở HEAD, When chạy bộ kiểm `tools/proof_gate`, Then mọi bài đạt, gồm
  `tools/proof_gate/proof-gate-1q.test.ts`.
- AC-7: Given khoảng commit cố định `0b1e55f7..11a3716e`, When so danh sách tệp đổi và sổ quyết định, Then đúng mười tệp
  của ma trận đổi, không tệp nào dưới `src/`, và sổ quyết định chỉ có thêm ba dòng plug, không dòng cũ nào đổi hay mất.

## Coverage

Phủ theo từng thứ nhánh đổi và bên đọc của nó; không quét không gian tiêu chí (dòng sổ `descope` «bỏ coverage-scan»):

| Thứ bị đổi | Tiêu chí, hoặc lý do ngoài phạm vi |
| --- | --- |
| Trang khung `design/patterns/app-frame.md` | AC-2 (nêu đúng nguồn, nguồn có thật), AC-5 (audit thôi báo khung thiếu trang), AC-1 (cổng đọc trang) |
| Câu hỏi `design/waiting/pattern-app-frame.json` và tệp trả lời 1 | AC-2 (dấu của câu hỏi và của tệp, đúng người, đúng ngày) |
| Ba dòng plug của `design/decisions.yaml` | AC-3 (nêu đúng plug), AC-7 (chỉ thêm, không dòng cũ nào đổi) |
| Tệp trả lời 2 và 3 | AC-3 (câu trả lời mới nhất của mỗi dòng), AC-1 (cổng đọc kênh trả lời) |
| Trang luật cho tác tử | AC-4 (hai kỹ năng). Bên đọc là tác tử dựng màn |
| `design/release-notes.md` | AC-1 (cổng giữ ghi chú phát hành), AC-7 (có trong ma trận) |
| Bộ kiểm cổng chứng minh màn (dòng `before:` bị bỏ) | AC-6 |
| Không gì khác đổi | AC-7 |
| Hai dòng nhật ký wiki | Ngoài phạm vi: ghi chép, `make check` giữ định dạng wiki |

## Out of scope

- Ba plug chọn từ trước mà trang luật chưa đọc (`plug-reference`, `plug-screen-build`, `plug-design-review` — P5 của audit):
  có trên `main` trước nhánh này, việc của một vòng khác.
- Bảy trang mẫu khác dưới `design/patterns/` chưa nêu nguồn (phần còn lại của P3): adopt chỉ viết trang khung.
- Dòng `before:` mà adopt cũng viết cho bước tiếp nhận: bị bỏ để `tools/proof_gate/proof-gate-1q.test.ts` giữ xanh.
- Lỗ của plugin 0.140.2 bắt chủ kho xác nhận ba dòng lần hai (tệp trả lời 3): ghi cho kho design-assembly, không sửa ở đây.
- Mọi thay đổi giao diện, mã sản phẩm, mô hình dữ liệu hay luật sản phẩm.

## Notes

- Các con số (28 và 47, mười tệp, ba dòng) đọc từ kết quả nhánh đã có: tiếp nhận và chọn plug là việc tất định, hồ sơ
  chấm sau khi làm.
- AC-5 đọc audit của plugin đã cài ở máy chấm (`~/.claude/plugins/cache/design-assembly/design-assembly/0.140.2`);
  máy không có bản ấy thì phép đo đỏ có tên, không đoán.
- Mục «Plugs the owner chose» nói «the gate fails without it» về danh sách của mỗi màn: luật ấy áp khi một màn được dựng
  hay đổi; `make check` ở HEAD xanh nên không màn nào hiện có bị chặn (AC-1).
- Khi gộp `main` (`b7d1124b`) vào nhánh, `main` đã có `design/answers/2026-12-12-1.json` (câu `structure:OwnerCall/create`).
  Ba tệp trả lời của nhánh lùi số thành 2, 3, 4, dấu tính lại bằng `answersMark` của tool, lời trả lời giữ nguyên. AC-7
  đo khoảng cố định `0b1e55f7..11a3716e` nên vẫn đọc tên cũ 1, 2, 3; AC-2 và AC-3 đọc cây hiện tại.
- Ngoài-1 (máy định tuyến 2026-12-17, đề xuất S4 known-limits): Nếu sau này có người sửa một số tệp liên quan khung ứng dụng, hai phép đo có thể không tự chạy lại và vẫn báo xanh theo kết quả cũ. Người dùng cuối không thấy gì khác ngay lúc này. — `_acceptance/adopt-app-frame-and-plugs/evals.yaml`
- Ngoài-2 (máy định tuyến 2026-12-17, đề xuất S4 known-limits): Hồ sơ nói không có gì khác đổi, nhưng thực tế có hai tệp kiểm thử cũng được sửa. Người quyết định có thể hiểu thiếu phạm vi thay đổi, còn sản phẩm đang chạy không bị ảnh hưởng. — `_acceptance/adopt-app-frame-and-plugs/contract.md`
- Ngoài-3 (máy định tuyến 2026-12-17, đề xuất S4 known-limits): Nếu sau này có người thêm tệp ngoài danh sách cho phép, phép kiểm có thể không chạy lại và để lọt thay đổi ngoài phạm vi. Hiện tại kết quả đúng. — `_acceptance/adopt-app-frame-and-plugs/evals.yaml`
- Ngoài-4 (máy định tuyến 2026-12-17, đề xuất S4 known-limits): Một lần sửa sau này ở phần công cụ hoặc cấu hình có thể được coi là đã qua kiểm tra tổng mà không chạy lại. Hiện tại bản giao vẫn đã được kiểm đúng. — `_acceptance/adopt-app-frame-and-plugs/evals.yaml`
- Ngoài-5 (máy định tuyến 2026-12-17, đề xuất S4 known-limits): Phép kiểm trang khung có thể vẫn báo xanh nếu ai đó thay thành phần khung bằng một thành phần khác cùng tên. Màn hình người dùng hiện tại không bị ảnh hưởng. — `_acceptance/adopt-app-frame-and-plugs/rang/kiem.mjs`
- Ngoài-6 (máy định tuyến 2026-12-17, đề xuất S4 known-limits): Quy tắc cho tác tử dựng màn có thể bị sửa sai nghĩa mà phép kiểm vẫn báo xanh. Người dùng không thấy tác động trực tiếp. — `_acceptance/adopt-app-frame-and-plugs/rang/kiem.mjs`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-17:
  - Ngoài-1: Nếu sau này có người sửa một số tệp liên quan khung ứng dụng, hai phép đo có thể không tự chạy lại và vẫn báo xanh theo kết quả cũ. Người dùng cuối không thấy gì khác ngay lúc này.
  - Ngoài-2: Hồ sơ nói không có gì khác đổi, nhưng thực tế có hai tệp kiểm thử cũng được sửa. Người quyết định có thể hiểu thiếu phạm vi thay đổi, còn sản phẩm đang chạy không bị ảnh hưởng.
  - Ngoài-3: Nếu sau này có người thêm tệp ngoài danh sách cho phép, phép kiểm có thể không chạy lại và để lọt thay đổi ngoài phạm vi. Hiện tại kết quả đúng.
  - Ngoài-4: Một lần sửa sau này ở phần công cụ hoặc cấu hình có thể được coi là đã qua kiểm tra tổng mà không chạy lại. Hiện tại bản giao vẫn đã được kiểm đúng.
  - Ngoài-5: Phép kiểm trang khung có thể vẫn báo xanh nếu ai đó thay thành phần khung bằng một thành phần khác cùng tên. Màn hình người dùng hiện tại không bị ảnh hưởng.
  - Ngoài-6: Quy tắc cho tác tử dựng màn có thể bị sửa sai nghĩa mà phép kiểm vẫn báo xanh. Người dùng không thấy tác động trực tiếp.
