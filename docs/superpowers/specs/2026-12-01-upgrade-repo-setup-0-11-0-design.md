# Nâng repo-setup từ 0.10.3 lên 0.11.0 (mốc kit 3.3)

Hồ sơ nghiệm thu: `_acceptance/upgrade-repo-setup-0-11-0/`. PR phanlemanh/onehub-inventory#153.

## Vì sao bây giờ

Quyết định 0046: kho nâng repo-setup gom theo mốc của kit nghiệm thu, mỗi mốc một vòng, lấy bản mới nhất lúc đó. Kit
3.3 đã về kho (PR 148, `KIT_TAG: v3.3.0`). Bản mới nhất của repo-setup là 0.11.0 (thẻ `repo-setup-v0.11.0`, commit
`9bb5896f`). Kho đang ở 0.10.3, nên vòng này mang cả ba bản 0.10.4, 0.10.5 và 0.11.0.

## Lần nâng làm gì (theo CHANGELOG của repo-standards)

- **0.10.4:** đọc cách gộp của kho có sẵn thay vì ghi `squash`; chú thích về đường ống tác tử trong tệp chính sách chỉ
  nói khi kho có đường ống ấy.
- **0.10.5:** thêm thẻ tự chủ (`make autonomy`, `tools/autonomy_card.py`), công cụ việc ngoài kho (`tools/outside.py`,
  `tools/outside_ledger.py`, `tools/github_check.py`, `ops/outside.toml`, `governance/outside.toml`, `make outside`),
  skill `autonomy-change`; bản mẫu `.claude/settings.json` cấp team bỏ hai lệnh cấm sửa `.github/workflows/` và
  `governance/` (máy soạn thay đổi luật, người quyết).
- **0.11.0:** tách phần thuật ngữ của sổ cái sang `tools/ledgers_glossary.py`; tách các phép kiểm mô hình sang
  `tools/ontology_checks.py`; mô hình hiểu `scope` (own/all), `status: planned` và khối `states`; bộ sinh mã và bộ kiểm
  wiki báo lỗi bằng câu thay cho traceback; `wiki_lint.py` có `not_drawn` (liên kết tới tệp git bỏ qua mà chưa vẽ là
  cảnh báo, không phải liên kết hỏng).

`apply.py` của thẻ trên nền (`d6f095ec`) tạo 11 tệp, cập nhật 10, gộp 3 và đánh dấu 5. Phiên giám sát đã chạy nó trên
nhánh `chore/repo-setup-0.11.0` (commit `32de8561`, cộng `5f9cd6ff` ghi nhật ký wiki).

## Những tệp giữ bản của kho, và vì sao

| Tệp                                                                                                                           | Vì sao giữ                                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `.claude/settings.json`                                                                                                       | Phía 0.11.0 bỏ hai lệnh cấm sửa `.github/workflows/**` và `governance/**`. Lấy vào là nới quyền của phiên; AGENTS.md cấm tự nới quyền. |
| `AGENTS.md`                                                                                                                   | Luật của chủ kho.                                                                                                                      |
| `governance/autonomy.yaml`                                                                                                    | `governance/` là của chủ kho.                                                                                                          |
| `governance/outside.toml`                                                                                                     | Như trên. Không commit; mục của nó đã bỏ khỏi `files` của `.repo-setup.json`, nên lần nâng sau vẫn đặt được tệp.                       |
| `tools/ontology_actions.py`                                                                                                   | 0.11.0 hiểu `scope` (own/all) và `states` khác bảng quyền của quyết định 0016 (company/own, cửa api/db).                               |
| `.claude/rules/ontology.md`, `ontology/README.md`, `ontology/entities/_template.yaml`, `.claude/skills/ontology-add/SKILL.md` | Bốn tài liệu mô tả mô hình 0.11.0. Lấy tài liệu mới mà giữ bộ kiểm cũ thì hai bên nói ngược nhau.                                      |

`tools/wiki_lint.py` bị đánh dấu ở một khối: phía kho có `check_decision_numbers` (hàng 1u, hai trang 0034), phía 0.11.0
có `not_drawn`. Bản ở HEAD giữ cả hai, phía kho trước.

`tools/ontology_checks.py` có trong PR nhưng chưa được gọi: `tools/ontology_actions.py` của kho giữ phép kiểm cũ và không
chuyển sang tệp mới.

## Cách chấm

Chấm sau khi làm, như các vòng nâng trước: tiêu chí đọc từ thẻ, CHANGELOG, mô tả PR và nền, không từ chính cây. Bộ đo ở
`_acceptance/upgrade-repo-setup-0-11-0/rang/`: chạy lại `apply.py` của thẻ trên HEAD và trên bản sao của nền, so từng
byte, đọc ba khối đánh dấu quan trọng, chạy bộ kiểm wiki trên bản sao có lỗi cài sẵn, và đo tập thay đổi của PR. Mỗi
phép đo có bài phá đỏ đúng lời (`two-way.mjs`).

## Ngoài PR này

- Có thêm `governance/outside.toml` hay không, và lúc nào (Hỏi-1).
- Có chuyển bảng quyền 0016 sang mô hình `scope`/`states` của 0.11.0 hay không (Hỏi-2). Đó là một việc riêng: chạm mô
  hình, mã sinh và tài liệu.
- Chạy `github_setup.py --apply` hay `make outside` trên kho thật.
