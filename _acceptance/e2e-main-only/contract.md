---
schema_version: 1
feature: Bài trình duyệt e2e thôi chạy trên CI của pull request, chỉ chạy trên main sau khi gộp; kiểm tổng check chỉ chờ quick — lượt chấm ở máy vẫn chạy trọn bộ ấy
slug: e2e-main-only
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ci]
status: machine-cleared
approved_by: Manh Phan
approved_at: 2026-12-01T12:39:22Z
design_doc: docs/superpowers/specs/2026-12-01-e2e-main-only-design.md
---

# Acceptance Contract: e2e-main-only

## Context

Chủ kho, 01/12: «Tôi muốn bỏ bài e2e ở github vì local đã chạy không muốn mất thêm thời gian cho việc đó». Mỗi lượt
`e2e` trên PR mất 43–55 phút, trong khi lượt chấm của kit ở máy đã chạy trọn bộ ấy (`executors.script.e2e` trong
`feature_loop.suite_keys`) trên đúng commit được chấm. PR #156 (phiên giám sát) đổi hai tệp: job `e2e` của
`.github/workflows/ci.yml` chỉ chạy khi `push` lên main, `check` chỉ chờ `quick`; `tests/ci-yml-patch.test.ts` ghim hai
điều ấy. Phiên giám sát đã bỏ `e2e` khỏi luật nhánh «main» trên GitHub và ghi phán quyết G-0112-1 vào luật đợt
`dieu-phoi-nen`. Tệp workflow do chủ kho gộp. Luật sản phẩm: không chạm luật nào (chỉ tệp CI và một bài kiểm).

Source input: lời chủ kho 01/12 qua phiên giám sát; PR phanlemanh/onehub-inventory#156 (commit bf73cc3a, f2c108f2).

## Criteria

- AC-1: Given tệp workflow ở HEAD, When mô phỏng ba sự kiện — PR sẵn sàng, PR nháp, push lên main — theo luật `if` và
  `needs` của GitHub, Then job `e2e` bỏ qua ở cả hai sự kiện PR và chạy ở push lên main sau `quick`; push chỉ kích hoạt
  trên nhánh `main`. Trên tệp workflow của nền (main), cùng phép đo đỏ với `E1 HONG: e2e chay tren pull_request (pr)`.
- AC-2: Given cùng ba sự kiện, When đưa kết quả các job mà `check` chờ vào `tools/ci_verdict.py` (đúng bộ đọc job `check`
  chạy), Then `check` chỉ chờ `[quick]`, mang `if: always()`, xanh khi `quick` xanh và đỏ khi `quick` đỏ ở cả ba sự kiện.
  Trên bản ghép `if` mới của `e2e` với `needs: [quick, e2e]` cũ, phép đo đỏ với
  `E2 HONG: check do tren pr khi quick xanh: e2e: skipped` — lý do `check` phải thôi chờ `e2e`.
- AC-3: Given tệp workflow ở HEAD và ở nền của PR, When so cấu trúc và dòng mã (bỏ chú thích), Then chỉ đúng hai dòng đổi —
  `if` của `e2e` và `needs` của `check`; sự kiện kích hoạt, `env`, `permissions`, `concurrency`, mọi bước của `e2e`, và
  các job `e2e-db`, `quick`, `gate` giữ nguyên của nền. Bản sao đổi một khoá của `e2e-db` đỏ với
  `E3 HONG: job e2e-db: khoa timeout-minutes doi`.
- AC-4: Given luật nhánh trên GitHub (đọc bằng `gh api`, chỉ đọc), When đọc mọi ruleset đang bật trên nhánh mặc định và
  bảo vệ nhánh kiểu cũ, Then ruleset «main» bắt đúng `check` và `gate`, không ruleset đang bật nào bắt `e2e` hay `e2e-db`,
  và nhánh không có bảo vệ kiểu cũ. Bản sao luật sống thêm `e2e` vào «main» đỏ với `E4 HONG: ruleset main con bat e2e`.
- AC-5: Given `_acceptance/config.yaml` ở HEAD, When đọc bộ nền của lượt chấm, Then `feature_loop.suite_keys` có
  `executors.script.e2e`, khoá ấy chạy `make e2e`, đích `make e2e` chạy `playwright test` không lọc bài, và `playwright.config.ts` không chọn bài theo môi
  trường (không `grep`, `testIgnore`, `shard`, không đọc biến `CI`) — mỗi lượt chấm ở máy chạy đúng bộ trình duyệt mà CI
  từng chạy. Bản sao cấu hình bỏ bài `@slow` khi có `CI` đỏ với `E5 HONG: playwright.config.ts loc bai: grep, env.CI`. Bản sao bỏ khoá ấy đỏ với `E5 HONG: suite_keys khong con executors.script.e2e`.
- AC-6: Given `tests/ci-yml-patch.test.ts` ở HEAD, When chạy riêng tệp ấy bằng vitest, Then mọi bài đạt, gồm bài mới
  «job e2e chi chay tren main sau khi gop, khong chay tren PR» và bài ghim `check` chờ `[quick]`, không chờ `e2e-db`.
- AC-7: Given lượt CI thật của PR này trên commit được chấm, When đọc các job sau khi `quick` và `check` xong, Then `quick`
  thành công, `e2e` bị bỏ qua (không khởi động), `check` thành công; `e2e-db` và `gate` được in, không chấm. Bản sao lượt thật
  đổi `e2e` thành đã chạy đỏ với `E7 HONG: job e2e ket thuc success, can skipped`.
- AC-8: Given các phép đo E1–E5, E7, When chạy bộ hai chiều, Then mỗi phép đo xanh trên vật thật và đỏ đúng thông điệp ghim
  trên bản phá rút từ vật thật (workflow của nền lấy từ git, luật sống, cấu hình thật, lượt CI thật); bản phá nào không đổi
  gì so với nguồn thì bộ dừng thay vì cho qua.

## Coverage

Quét không gian (morphological, preset test-matrix), bốn trục:

| Trục | Giá trị | AC |
|---|---|---|
| Sự kiện CI | PR sẵn sàng · PR nháp · push lên main | AC-1, AC-2, AC-7 |
| Vật đổi | `if` của e2e · `needs` của check · phần còn lại của workflow · bài ghim | AC-1, AC-2, AC-3, AC-6 |
| Chỗ bắt buộc ngoài kho | ruleset «main» · ruleset khác trên main · bảo vệ kiểu cũ | AC-4 |
| Lưới bù | lượt chấm ở máy (suite_keys, cùng bộ với CI) · lượt main sau gộp | AC-5 · lượt main: chưa có AC (Notes) |
| Chiều | xanh trên vật thật · đỏ trên bản phá | AC-8 |

Lượt `e2e` thật trên main chỉ đo được sau khi gộp — [GIẢ ĐỊNH] mô phỏng `if`/`needs` khớp luật GitHub; lượt main đầu tiên
sau gộp là phép kiểm thật (Notes).

## Out of scope

- `e2e-db` vẫn chạy trên PR và báo như trước, không chặn gộp (chủ kho 18/11) — vòng này không đổi nó.
- Hai bước chỉ chạy trên PR của job `e2e` («Look for a green run with the same inputs», «Record the green run» đọc
  `pull_request`) nay không bao giờ chạy; dọn chúng là một thay đổi CI riêng.
- Đổi `concurrency` để lượt trên main không huỷ nhau (Hỏi-2).
- Sửa luật nhánh trên GitHub — phiên giám sát đã làm; vòng này chỉ đọc.

## Notes

- Hệ quả chủ kho đã chọn (G-0112-1): lỗi chỉ hiện trên máy Linux của GitHub (phông, kích thước) nay lộ trên main sau khi
  gộp, không còn chặn trước gộp. Tiền lệ: PR #54 hàng bo-o-tim-cua-vung, CI của PR đỏ hai bài ở 1440 mà máy dãy xanh
  (`bo-o-tim-cua-vung#d-20261114T032754Z-19`). Chú thích job e2e nói lượt main đỏ được đường nền của hàng kế đọc — vòng này không đo điều ấy (dòng dưới).
- Phép kiểm thật sau gộp: lượt CI `push` đầu tiên trên main sau khi gộp PR này phải có job `e2e` chạy; người gộp (chủ kho)
  hay phiên giám sát đọc lượt ấy. Lưới «e2e đỏ trên main có ai thấy» chưa có AC: `check` trên main không chờ `e2e`, nên chỉ
  kết luận của job `e2e` (hay cả lượt) báo đỏ — vòng này không đo bên đọc nó.
- Luật nhánh «main» trên GitHub đã bỏ `e2e` trước Cổng Phạm vi (phiên giám sát, G-0112-1). PR không gộp thì đặt lại `e2e`
  vào ruleset «main» — phiên giám sát giữ việc ấy.
- Ngoài-1 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Nếu việc đọc luật nhánh từ GitHub lỗi (mất mạng, hết quyền), bộ kiểm vẫn đỏ nhưng báo sai nguyên nhân: nói là bản thử hỏng thay vì nói không đọc được GitHub. Người chạy có thể mất thời gian đi tìm sai chỗ. — `_acceptance/e2e-main-only/rang/two_way.py`
- Ngoài-2 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Mỗi lần gộp vào nhánh chính vẫn ghi thêm một bản lưu tạm không ai dùng lại, và người đọc quy trình có thể hiểu nhầm cách dùng lại lượt xanh. Không ảnh hưởng đến việc gộp hay kết quả kiểm. — `.github/workflows/ci.yml`
- Ngoài-3 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Lời giải thích trong công cụ cài đặt GitHub mô tả sai cách bài kiểm trình duyệt bị bỏ qua. Người đọc có thể hiểu sai rủi ro, nhưng hành vi thật không đổi. — `tools/github_setup.py`
- Ngoài-4 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Phép kiểm xác nhận bộ bài trình duyệt không bị lọc chỉ dò một số từ khoá quen thuộc, nên cách lọc viết khác đi có thể lọt mà vẫn báo xanh. Hiện chưa có lọc nào như vậy. — `_acceptance/e2e-main-only/rang/suite.py`
- Ngoài-1 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Nếu ai đó chạy bước kiểm bài ghim từ một thư mục khác kho này, nó có thể báo xanh trong khi thật ra đã kiểm nhầm bản khác. Chạy đúng từ kho này thì kết quả vẫn đúng. — `_acceptance/e2e-main-only/rang/e6.sh`
- Ngoài-2 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Bản ghi kiểm xem có chạm luật sản phẩm chưa tính đến commit mới nhất. Người dùng cuối không thấy gì khác đi. — `_acceptance/e2e-main-only/luat-cham.json`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-01:
  - Ngoài-1: Kịch bản kiểm bài ghim E6 gọi từ một thư mục ngoài kho này có thể kiểm nhầm bản khác mà vẫn báo xanh; gọi từ kho này thì đúng.
  - Ngoài-2: Bản ghi soi luật sản phẩm dừng ở commit chấm vòng 2, chưa tính commit mới nhất (chỉ đổi hồ sơ và một kịch bản kiểm).
  - Ngoài-3: Khi đọc luật nhánh từ GitHub lỗi, phép đo hai chiều vẫn đỏ nhưng báo nhầm nguyên nhân là bản thử hỏng.
  - Ngoài-4: Mỗi lần gộp vào main vẫn lưu một bản cache «lượt xanh» của e2e mà không lượt PR nào đọc lại; hai bước chỉ chạy trên PR của job e2e nay thừa.
  - Ngoài-5: Lời chú thích trong công cụ cài đặt GitHub còn mô tả e2e bị bỏ qua chỉ khi PR nháp hoặc tầng nhẹ đỏ.
  - Ngoài-6: Phép kiểm E5 dò bộ lọc bài của Playwright bằng một danh sách từ khoá cố định; cách lọc viết khác có thể lọt.
