# Thu hẹp e2e-db trên pull request — thiết kế

Ngày: 2026-12-02 · Hồ sơ: `_acceptance/e2e-db-narrow-on-pr/` · Hạng: T2

## Vì sao

Việc `e2e-db` của `.github/workflows/ci.yml` chạy `make ci-db` (sáu bước: chuẩn bị, bộ cách ly, bài cơ sở dữ liệu,
bài trình duyệt đã đăng nhập, lượt chưa đăng nhập của bộ bài từ sổ màn, đếm giao nhận) trên mọi PR đã rời nháp và trên
main. Một lượt trọn mất 44–47 phút, trần là 60; hai lượt trên PR 162 và 163 bị dừng đúng phút 60. Bốn PR ngày 02/12 đều
chạy nó, kể cả PR chỉ đổi tệp cài đặt của máy hay sổ quyết định thiết kế. Chủ kho trả lời khuyến nghị thu hẹp bằng
«đồng ý thu hẹp».

## Cách làm

Kho đã có cơ chế «cùng đầu vào với một lượt xanh thì không chạy lại»: `tools/ci_inputs.py key` băm mọi tệp của cây trừ
danh sách «không phải đầu vào»; việc `e2e-db` tìm trong cache một lượt xanh mang cùng khoá, có thì in một dòng và bỏ
mọi bước nặng. Danh sách hôm nay (`HEAVY_NOT_INPUTS`) dùng chung cho `e2e` và `e2e-db`.

Thay đổi, ba chỗ trong `ci.yml` (bản vá `ci-yml.patch`, dựng bằng `rang/patched.py`):

1. Biến mới `E2E_DB_NOT_INPUTS`, riêng cho `e2e-db`. `HEAVY_NOT_INPUTS` và việc `e2e` giữ nguyên.
2. Bước khoá của `e2e-db` gọi `python3 tools/ci_inputs.py key --not-inputs "$E2E_DB_NOT_INPUTS"`.
3. `timeout-minutes` của `e2e-db` từ 60 lên 90.

Điều không đổi: bước tìm lượt xanh chỉ chạy khi `pull_request` (main luôn chạy trọn, rồi lưu khoá cho các PR sau);
PR nháp vẫn bỏ qua; `check` vẫn chỉ chờ `quick`; không bước bắt buộc nào của nhánh main đổi.

## Đầu vào của `make ci-db` — đo, không đoán

Đo 02/12 bằng ba cách: (a) chuỗi make — `mk/design-role-table.mk` khai `test e2e ci-db: design-role-table`, đích ấy chờ
`design-derived` (`node tools/design-assembly/derived.mjs`) rồi chạy `tools/coverage_matrix/buttons.py`; (b) ghi vết mọi
lần mở tệp của hai lệnh ấy (móc `fs` của Node, móc kiểm toán của Python); (c) quét chuỗi đường dẫn trong mã mà
`make ci-db` chạy (`tests/e2e-db`, `tests/db`, `tests/support`, `tests/e2e/screens`, các tệp `tests/e2e/*.ts` được nhập,
`tools/e2e_templates`, `tools/coverage_matrix`, `tools/deploy`, `db/scripts`, hai cấu hình Playwright, cấu hình Vitest).

Kết quả, phần dưới `design/` và `tools/`:

| Đọc (đầu vào)                                                                                     | Vì sao                                                                                     |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `design/screens/**`, `design/intake/**`, `design/patterns/**`, `design/theme.json`                | bước vẽ sổ màn mở chúng                                                                    |
| `tools/design-assembly/**` (cả thư mục)                                                           | bước vẽ nạp 26 tệp của nó; tách theo tệp là danh sách dài dễ lệch khi nâng bản             |
| `tools/e2e_templates/**`, `tools/coverage_matrix/**`, `tools/deploy/**`, `tools/repo_ontology.py` | bài nhập hoặc gọi                                                                          |
| `design/states.md` (qua `tools/e2e_templates`), `ontology/**`                                     | bài đọc                                                                                    |
| `docs/van-hanh/**`                                                                                | `tests/db/sao-luu.db.test.ts` so sổ vận hành — hôm nay KHÔNG là đầu vào, nay thành đầu vào |

Không đọc (thành «không phải đầu vào» của `e2e-db`): `.claude/**`, `.mcp.json`, `.devcontainer/**`, `.github/**`,
`governance/**`; sổ thiết kế `design/decisions.yaml`, `design/waiting/**`, `design/tool-stamp.json`, `design/escapes.md`,
`design/export/**`, `design/language.md`, `design/behaviors.md`, `design/book-words.json`, `design/reui-catalog.json`;
công cụ `tools/autonomy*.py`, `tools/ci_verdict.py`, `tools/commit_msg.py`, `tools/github_*.py`, `tools/sdlc_*.py`,
`tools/wiki_lint.py`, `tools/round_metrics/**`, `tools/reui_catalog/**`; cộng danh sách cũ trừ `docs/van-hanh`.
Tệp mới không nằm trong danh sách mặc định là đầu vào: khi ngờ thì chạy.

Lời «sổ thiết kế thì bỏ qua» vì thế chỉ đúng với sổ mà bài không đọc. Sổ màn, sổ khối nhận, khuôn và `theme.json` được
`make ci-db` đọc trước khi chạy bài, nên PR đổi chúng vẫn chạy `e2e-db`.

## Số đo trên bốn PR ngày 02/12 (`rang/do.py`)

| PR  | Đổi                                                  | e2e-db sau thay đổi                                             | Trước thay đổi |
| --- | ---------------------------------------------------- | --------------------------------------------------------------- | -------------- |
| 162 | sổ và công cụ design-assembly                        | chạy — `design/theme.json`, `tools/design-assembly/waiting.mjs` | chạy           |
| 163 | `.claude/settings.json`, sổ quyết định thiết kế      | dùng lại lượt xanh                                              | chạy           |
| 164 | `.claude/settings.json`, dòng `KIT_TAG` của `ci.yml` | dùng lại lượt xanh                                              | chạy           |
| 165 | `tests/e2e/**`                                       | chạy — ba tệp `tests/e2e/`                                      | chạy           |

«Dùng lại» cần một lượt xanh cùng khoá đã lưu trong cache: lượt `e2e-db` trên main của commit nền phải xong và xanh.
Lượt main còn chạy, bị huỷ (hai lần gộp sát nhau) hay đỏ thì PR chạy trọn — đường an toàn, không phải lỗi.

## Bài ghim

`tests/ci-yml-patch.test.ts` thêm: khoá của `e2e-db` đọc danh sách riêng, của `e2e` giữ cũ; ma trận tệp × khoá trên
một kho git tạm (mỗi loại tệp một dòng, viết trước: đổi tệp ngoài đầu vào thì khoá giữ, đổi tệp đầu vào thì khoá đổi);
mọi chuỗi đường dẫn trong mã `make ci-db` chạy là đầu vào; main luôn chạy; trần 90. `rang/doc-that.py` ghi vết bước
chuẩn bị của `make ci-db` và đòi mọi tệp nó mở là đầu vào.

## Việc của người

Máy bị chặn sửa `.github/workflows/` (deny trong `.claude/settings.json`). Như PR 164: bản vá nằm trong hồ sơ, chủ kho
cho máy áp bằng `git apply` trong chính PR này (Hỏi-1), và chủ kho gộp PR.
