---
schema_version: 1
feature: Việc e2e-db trên pull request dùng lại lượt xanh khi PR chỉ đổi tệp mà make ci-db không đọc; main vẫn chạy sau mỗi lần gộp; trần 90 phút
slug: e2e-db-narrow-on-pr
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ci]
status: implemented
approved_by: Manh Phan
approved_at: 2026-12-02T08:36:38Z
design_doc: docs/superpowers/specs/2026-12-02-e2e-db-narrow-on-pr-design.md
---

# Acceptance Contract: e2e-db-narrow-on-pr

## Context

Chủ kho, 02/12, tại phiên điều phối: trả lời khuyến nghị «PR đổi mã sản phẩm, cơ sở dữ liệu, bài kiểm hoặc thư viện phụ
thuộc thì e2e-db chạy; PR chỉ đổi tệp cài đặt của máy, sổ thiết kế, công cụ hay tệp CI thì bỏ qua; trên main vẫn chạy
sau mỗi lần gộp; nâng trần từ 60 lên 90 phút» bằng «đồng ý thu hẹp». Một lượt `e2e-db` trọn mất 44–47 phút; hai lượt
trên PR 162 và 163 bị dừng đúng phút 60. Đo 02/12: `make ci-db` vẽ sổ màn trước khi chạy bài, nên một phần sổ thiết kế
và cả thư mục `tools/design-assembly/` là đầu vào thật — lời «sổ thiết kế thì bỏ qua» chỉ áp cho sổ bài không đọc.

Thay đổi: `ci.yml` (bản vá `ci-yml.patch` của hồ sơ, máy áp khi chủ kho cho — Hỏi-1) và `tests/ci-yml-patch.test.ts`.
Luật sản phẩm: không chạm luật nào (chỉ tệp CI, một bài kiểm và lệnh đo của hồ sơ).

Source input: lời chủ kho 02/12 qua phiên điều phối; số đo `rang/do.py` trên PR 162–165.

## Criteria

- AC-1: Given `ci.yml` ở HEAD, When đọc việc `e2e-db` và việc `e2e`, Then bước khoá của `e2e-db` chạy
  `python3 tools/ci_inputs.py key --not-inputs "$E2E_DB_NOT_INPUTS"` và `env` có `E2E_DB_NOT_INPUTS`; bước khoá của `e2e`
  và `HEAVY_NOT_INPUTS` giữ nguyên chữ của nền. Bản sao bỏ cờ `--not-inputs` đỏ với
  `AC-1 HONG: e2e-db key does not read E2E_DB_NOT_INPUTS`.
- AC-2: Given một kho git tạm có một tệp cho mỗi loại đường (cài đặt máy, CI, governance, sổ thiết kế không đọc, sổ màn,
  `design/theme.json`, công cụ design-assembly, công cụ không gọi, `docs/plan`, `docs/van-hanh`, `src`, `db`, `tests/e2e`,
  `tests/e2e-db`, `ontology`, `package.json`, cấu hình Playwright), When đổi đúng một tệp rồi tính khoá bằng
  `tools/ci_inputs.py` với danh sách đọc từ `ci.yml`, Then mỗi dòng của ma trận viết trước khớp: tệp ngoài đầu vào thì
  khoá giữ, tệp đầu vào thì khoá đổi (số assert bằng số dòng). Danh sách bản sao thêm `tests/**` đỏ với
  `AC-2 HONG: tests/e2e/a.spec.ts expected key change, got same`.
- AC-3: Given mã mà `make ci-db` chạy, When (a) `make -n ci-db` in đúng hai lệnh chuẩn bị (`design-derived`,
  `buttons.py`) rồi `db/scripts/ci-db.sh`, và ghi vết mọi tệp hai lệnh ấy mở; (b) quét mọi chuỗi đường dẫn `design/`,
  `ontology/`, `docs/`, `tools/`, `governance/`, `.claude/`, `.github/` trong mã bài, công cụ nó chạy, `src/` và cấu hình
  dựng, cộng mọi tên thư mục đứng riêng (ghép đường về sau) — khớp bằng chính hàm của `tools/ci_inputs.py`, Then không
  đường nào khớp `E2E_DB_NOT_INPUTS`, và không tên thư mục đứng riêng nào ngoài danh sách viết trước. Danh sách bản sao
  thêm `design/screens/**` đỏ ở (a) với `AC-3 HONG:` kèm tệp sổ màn; thêm `design/states.md` đỏ ở (b) với
  `AC-3 HONG: design/states.md`.
- AC-4: Given `ci.yml` ở HEAD, When đọc điều kiện của `e2e-db`, Then việc chạy ở `push` lên main và ở PR đã rời nháp, bỏ
  qua PR nháp, và bước tìm lượt xanh chỉ chạy khi `pull_request` — main luôn chạy trọn. Bản sao bỏ điều kiện của bước
  tìm lượt xanh đỏ với `AC-4 HONG: e2e-db looks for a green run on push`.
- AC-5: Given `ci.yml` ở HEAD, When đọc trần của `e2e-db`, Then `timeout-minutes: 90`; bản vá đã ký
  `_acceptance/ci-co-postgres/ci-yml.patch` vẫn mang 60 cho `db/scripts/ci-thu.sh`. Bản sao trần 60 đỏ với
  `AC-5 HONG: e2e-db ceiling 60, want 90`.
- AC-6: Given `ci.yml` của nền (main) và của HEAD, When so các dòng mã (bỏ chú thích) với danh sách dòng bớt và dòng
  thêm viết trước, không dùng công cụ dựng bản vá, Then chỉ đổi đúng ba chỗ — danh sách của `e2e-db`, bước khoá của nó,
  trần — sự kiện, `check`, `gate`, `quick`, `e2e`, `concurrency` giữ nguyên. Bản sao đổi `needs` của `check` đỏ với
  `AC-6 HONG: ci.yml changes a line outside the three agreed`.
- AC-7: Given bốn PR ngày 02/12, When `rang/do.py` so khoá `e2e-db` của cây nền và cây CI lấy (commit gộp, hoặc
  `merge-tree` của nền và đầu nhánh), Then 162 chạy vì `design/theme.json` và `tools/design-assembly/waiting.mjs`; 163 và
  164 dùng lại lượt xanh; 165 chạy vì ba tệp `tests/e2e/`. Dưới danh sách cũ (`HEAVY_NOT_INPUTS`) cùng phép đo cho 163
  chạy, đỏ với `AC-7 HONG: PR 163 runs`.
- AC-8: Given `tests/ci-yml-patch.test.ts` ở HEAD, When chạy riêng tệp ấy bằng vitest và so với bản của nền, Then mọi
  bài đạt, và các bài cũ (ci-co-postgres, e2e-main-only) chỉ mất đúng một dòng: assert buộc trần của `ci.yml` bằng trần
  bản vá đã ký. Bản sao bỏ thêm một assert cũ đỏ với `AC-8 HONG: removed from the old tests:` kèm dòng ấy.

## Coverage

Bỏ quét bằng skill (sổ: «bỏ coverage-scan»); không gian kê thẳng, hai trục cộng trần:

| Trục | Giá trị | AC |
|---|---|---|
| Loại tệp PR đổi | cài đặt máy · CI · governance · sổ thiết kế không đọc · công cụ không gọi · tài liệu (trừ vận hành) → dùng lại | AC-2, AC-3, AC-7 |
| | mã · db · bài kiểm · cấu hình · thư viện · ontology · sổ màn và `theme.json` · design-assembly · sổ vận hành → chạy | AC-2, AC-3, AC-7 |
| Sự kiện CI | PR sẵn sàng · PR nháp · push lên main | AC-4 |
| Vật đổi | danh sách và bước khoá của e2e-db · trần · phần còn lại của workflow · bài ghim | AC-1, AC-5, AC-6, AC-8 |

[GIẢ ĐỊNH] cache của GitHub trả khoá do lượt main lưu cho PR nhắm vào main (luật phạm vi cache của nhánh nền); lượt CI
thật đầu tiên của một PR chỉ đổi tệp ngoài đầu vào sau khi gộp là phép kiểm thật (Notes).

## Out of scope

- Việc `e2e`, `HEAVY_NOT_INPUTS`, bước bắt buộc của nhánh main, `concurrency` — không đổi.
- Tách `tools/design-assembly/` theo tệp để PR chỉ đổi tệp ngoài bước vẽ được bỏ qua.
- Đưa `e2e-db` thành bước bắt buộc trước gộp.
- Sửa `tools/ci_inputs.py` (tệp repo-setup quản).

## Notes

- Dùng lại lượt xanh cần lượt `e2e-db` trên main của commit nền đã xong, xanh và lưu khoá. Lượt main còn chạy, bị huỷ vì
  hai lần gộp sát nhau, hay đỏ → PR chạy trọn (đường an toàn).
- PR đổi bước của chính việc `e2e-db` mà không đổi danh sách được kiểm ở lượt main sau gộp; PR đổi danh sách thì khoá đổi
  nên vẫn chạy.
- Lượt CI thật đầu tiên trên một PR chỉ đổi tệp ngoài đầu vào, sau khi PR này gộp, là phép kiểm thật của AC-7: AC-7 đo
  khoá trùng hay không, chưa đo cache có thật trả lượt xanh.
- Ghi vết chỉ phủ bước chuẩn bị; năm bước còn lại của `ci-db` được phủ bằng quét chuỗi đường dẫn và tên thư mục đứng
  riêng — một đường dựng hoàn toàn từ biến (không chuỗi nào chứa tên thư mục) vẫn lọt.
- `db/scripts/ci-thu.sh --kiem-tran` vẫn cảnh báo ở 2/3 của 60 phút (bản vá đã ký): công cụ dựng lại runner trên dãy,
  không phải CI, không chặn gộp.
