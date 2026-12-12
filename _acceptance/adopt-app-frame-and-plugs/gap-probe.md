---
slug: adopt-app-frame-and-plugs
at: 2026-12-12T05:40:00Z
verdict: findings
p0: 0
p1: 3
p2: 2
---

# Gap-probe: adopt-app-frame-and-plugs

Phản biện context sạch (một tác tử tươi), đầu vào: design doc, `contract.md`, `evals.yaml`, `decisions.jsonl`, tệp bài học
từ hồ sơ trước (claim-scan), và bốn tệp phép đo mà `evals.yaml` khai.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | evals | E1 (make check) không tính tới các tệp rang/*.mjs của chính hồ sơ; hồ sơ trước từng đỏ vì lint ở rang [d-20261211T092449Z-16]; paths của E1 thiếu _acceptance/** | make check đỏ ở S4 vì định dạng hay lint của tệp hồ sơ, tốn một lượt chấm | Chạy lint và định dạng trên tệp hồ sơ trước S4, thêm thư mục hồ sơ vào paths của E1 | fixed: eslint và prettier sạch trên rang/ (đã sửa một lỗi no-regex-spaces); paths của E1 thêm _acceptance/adopt-app-frame-and-plugs/**; guard thư mục tạm chỉ quét tests/, tools/, db/ và *.test.*, không quét _acceptance/; make check trọn bộ chạy ở lượt chấm |
| P1 | evals | Vế quan hệ «câu trả lời nói về đúng câu hỏi hay dòng ấy» (of so với filed và decisionOf) và các vế by, on chưa từng thấy đỏ; so undefined với undefined vẫn qua | E2 hay E3 xanh khi quan hệ trả lời và câu hỏi không được đo | Thêm ca đỏ cho of khác, dòng đổi sau khi trả lời, người khác, ngày khác; khẳng định hai mã băm khác rỗng | fixed: kiem.mjs báo «carries no hash» khi một trong hai mã rỗng; hai-chieu.mjs thêm bốn ca (câu trả lời mới nhất về câu hỏi khác · người khác · dòng plug-content đổi kind sau khi xác nhận · ngày khác), mỗi ca ghim thông điệp |
| P1 | contract | Việc bỏ dòng before: của adopt chỉ nằm ở Out of scope, sổ không ghi lựa chọn, lối khác hay giá; AC-6 không đo rằng giữ dòng thì 1q đỏ [upgrade-design-assembly-0-140-2#F1] | Chủ kho ký Cổng Phạm vi mà không thấy nhánh bỏ bớt một dòng công cụ đã viết | Thêm dòng sổ S1 nêu dòng bị bỏ, lối khác và giá; thêm ca đỏ cho AC-6 với dòng before: | fixed (một phần): dòng sổ descope S1 nêu lựa chọn, lối khác (giữ dòng và sửa tools/proof_gate, T3) và giá. deferred: ca đỏ AC-6 — nội dung dòng bị bỏ không nằm trong commit nào, hồ sơ không dựng lại được; AC-6 đo trạng thái nhánh giao |
| P2 | evals | Ba nhánh của phép đo shape chưa thấy đỏ: tệp của ma trận không đổi, dòng cũ mất, dòng lạ thêm | E7 xanh khi nửa «đúng mười tệp» hay «không dòng nào mất» hỏng | Thêm ba ca vào hai-chieu | fixed: ba ca mới ghim «did not change», «row gone-row lost», «row stray-row added outside the matrix» (hai-chieu nay 28 bài) |
| P2 | evals | Tệp trả lời sau trong ca đỏ được viết tay theo hình mà kiem đọc; luật «câu trả lời mới nhất» viết lại, không dùng mã của công cụ | Kiem và cổng có thể cho hai kết luận khác nhau mà E3 vẫn xanh | Dựng tệp bằng hàm ghi của công cụ, hoặc chạy cổng trên bản sao | fixed (một phần): tệp sau chép mục thật của bộ ghi (tệp trả lời 1 hoặc 3) rồi chỉ đổi một khoá, dấu tính bằng answersMark của công cụ. rejected phần còn lại: luật mới nhất theo đúng chú thích đầu tools/design-assembly/answers.mjs («by on, then n»), và cổng của kho đọc cùng kênh ở E1 |
