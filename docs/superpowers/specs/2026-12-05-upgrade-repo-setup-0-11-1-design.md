# Nâng repo-setup từ 0.11.0 lên 0.11.1

Hồ sơ nghiệm thu: `_acceptance/upgrade-repo-setup-0-11-1/`. PR phanlemanh/onehub-inventory#189.

## Vì sao bây giờ

repo-setup 0.11.1 ra ngày 2026-12-05 (thẻ `repo-setup-v0.11.1`, commit `8db52d5c`). Bản này làm kho team gọi người ít
hơn: mã sản phẩm ở bậc `low` và tự gộp khi các check bắt buộc xanh; workflow mới `autonomy-gate.yml` gắn nhãn bậc, tắt
auto-merge với PR trên `low` và báo check `autonomy`; `high` chỉ còn luật chơi; PR bị giữ lại gộp khi có lời người. Chủ
kho xem bảng so trước/sau và chọn nâng, lấy phía 0.11.1 cho cả ba tệp xung đột (2026-12-05).

## Lần nâng làm gì

`apply.py` của thẻ trên nền (`4aadcd3c`, merge của PR 139) tạo 3 tệp, cập nhật 9, đánh dấu 3, không gộp tệp nào, không
tạo lại 9 tệp kho đã xoá (8 tệp mẫu và skill `autonomy-change`):

- tạo: `.github/workflows/autonomy-gate.yml`, `governance/outside.toml`, `tools/sdlc_counterweights.py`;
- cập nhật: mẫu PR, `tools/autonomy.py`, `tools/autonomy_card.py`, `tools/github_setup.py`, năm tệp `tools/sdlc_*.py`;
- đánh dấu: `.github/CODEOWNERS`, `AGENTS.md`, `governance/autonomy.yaml`.

Commit `86f55e63` lấy 12 tệp đúng như thẻ ghi, ghi `.repo-setup.json`, và giải ba tệp bị đánh dấu bằng phía 0.11.1.
Trong `AGENTS.md`, câu trỏ tới `.claude/skills/autonomy-change/SKILL.md` bị bỏ vì kho đã gỡ skill ấy (hồ sơ
`autonomy-change-skill`).

## Điều vòng này tìm thấy: tiêu đề bị nuốt

Khối bị đánh dấu của `AGENTS.md` bắt đầu ở luật «Do not edit `governance/`» và kết thúc sau dòng
`## Infrastructure standing permission` của kho. Lấy phía 0.11.1 cho cả khối nên tiêu đề ấy mất: đoạn quyền thường trực
về hạ tầng giờ nằm trơ dưới mục «Autonomy tiers», ngay sau danh sách luật mới. Nghĩa của đoạn không đổi, nhưng người và
tác tử đọc nó như một phần của luật bậc tự chủ, và không còn tiêu đề để trỏ tới.

Máy khuyên trả lại đúng một dòng tiêu đề (cộng dòng trống trước nó) trong một commit riêng. Đây là Hỏi-1, vì `AGENTS.md`
là tệp của chủ kho và nay ở bậc `high`.

## Năm điều chủ kho cần quyết ở Cổng Phạm vi

- **Hỏi-1: trả lại tiêu đề `## Infrastructure standing permission`?** Khuyên: có.
- **Hỏi-2: giữ `governance/outside.toml` trong PR?** Hồ sơ 0.11.0 (Hỏi-1 ở đó) đã chọn chưa thêm tệp và bỏ băm của nó khỏi
  `.repo-setup.json` để lần nâng sau vẫn đặt được. Lần nâng này đặt tệp và ghi băm. Lý do cũ là luật «Do not edit
  `governance/`» của `AGENTS.md`; luật ấy chính là dòng chủ kho đã chọn bỏ khi lấy phía 0.11.1. Danh sách «Never» của đoạn quyền thường trực vẫn cấm máy «edit `governance/`»: câu ấy cấm máy tự ý sửa, không cấm chủ kho đưa tệp vào qua lần nâng mình chọn, nên không phải đổi (AC-3 ghim nó). Khuyên: giữ. Tệp chỉ là
  danh mục lệnh; `tools/outside.py` đọc nó từ nhánh chính, nên nó chỉ có hiệu lực sau khi chủ kho gộp PR. Bỏ thì phải sửa
  tay `.repo-setup.json` như vòng trước.
- **Hỏi-3: câu cũ «Do not merge a pull request yourself» ở cuối `AGENTS.md`.** Mục cuối tệp (sau khối Next.js, có từ bản
  0.9.0) vẫn nói «A `low` one merges itself when the checks pass; any other merge is a person's decision». Luật mới nói
  tác tử gộp PR bị giữ khi đã có lời người. Hai câu không chọi nhau về ai quyết (người), nhưng câu cũ đọc chặt hơn: tác tử
  sẽ không tự gộp kể cả khi đã có lời. Khuyên: để nguyên trong PR này (đọc chặt là đọc an toàn), ghi vào Known limits;
  chủ kho sửa bằng commit riêng nếu muốn.

- **Hỏi-5: thứ tự gộp và `github_setup.py --apply`.** Giữa hai việc, `AGENTS.md` mới bảo tác tử bật auto-merge mà check `autonomy` chưa bắt buộc, và job `gate` không đỡ cho các đường `high` nằm ngoài `t3_paths` (`AGENTS.md`, `CLAUDE.md`, CODEOWNERS, `autonomy-gate.yml`…). Khuyên: gộp rồi `--apply` ngay, trước phiên tác tử kế.

Lựa chọn lấy phía 0.11.1 cho ba tệp là của chủ kho (2026-12-05). Hồ sơ ghi nó thành câu hỏi để chủ kho xác nhận ở Cổng
Phạm vi cùng hợp đồng, không phải để mở lại.

## Điều không đổi

- Người vẫn được gọi cho mọi đường T3 của vòng nghiệm thu: `_acceptance/config.yaml` và `ci.yml` (job `gate`) giữ
  nguyên, và `governance/autonomy.yaml` vẫn chọn `gate` làm bằng chứng. Migration, `identity`, `sharing` xuống bậc `low`
  trong thẻ tự chủ nhưng vẫn cần hồ sơ đã ký trước khi gộp (AC-6 đo bằng `pre-merge-check` của kit v3.5.0).
- `.claude/settings.json`, `tools/ontology_actions.py` và bốn tài liệu mô hình giữ bản của kho như vòng 0.11.0: lần nâng
  này không chạm chúng.
- Ba luật sản phẩm (SP-1, SP-3, SP-4) không có dấu hiệu nào trong diff: PR không chạm `src/**` hay `db/**`.

## Số đo

`tests/replay_tiers.py` của thẻ đọc 150 lần gộp của `main` từ 2026-11-10 tới 2026-12-04 (giờ máy, cửa sổ nửa mở):

| Cấu hình                                      | `high` | `medium` | Cần người |
| --------------------------------------------- | ------ | -------- | --------- |
| Trước khi nâng: chính sách và công cụ của nền | 27     | 63       | 90        |
| Công cụ 0.11.1, giữ chính sách của nền        | 27     | 1        | 28        |
| PR này: chính sách và công cụ 0.11.1          | 24     | 0        | 24        |

Hàng đầu là trên giấy: hôm nay GitHub chưa giữ bậc (check `autonomy` chưa bắt buộc).

## Cách chấm

Chấm sau khi làm, như các vòng nâng trước. Tiêu chí đọc từ thẻ, CHANGELOG, mô tả PR và nền. Bộ đo ở
`_acceptance/upgrade-repo-setup-0-11-1/rang/`, ma trận viết trước ở `rang/matrix.mjs`:

- `apply-again.mjs`: chạy lại `apply.py` của thẻ trên HEAD và trên bản sao của nền, so từng byte;
- `resolved.mjs`: dựng phía 0.11.1 của ba khối đánh dấu và so với HEAD; giữ mọi dòng phía kho trừ hai dòng chủ kho bỏ;
- `replay.mjs`: ba cách chạy `replay_tiers.py`, ghim số;
- `tiers.mjs`: mười ba thay đổi mẫu, mỗi cái một commit, bậc của từng cái theo công cụ và chính sách của HEAD;
- `gate-still.mjs`: `pre-merge-check` của kit đúng thẻ CI ghim, trên ba đường T3 và một đường docs;
- `change-set.mjs`: tập thay đổi, commit nâng giữ nguyên, bậc theo công cụ của nền, luật commit;
- `live-gate.mjs`: đọc lần chạy của `autonomy-gate.yml` trên #189 bằng `gh`: bậc `high`, bước giữ đã chạy, auto-merge tắt;
- `two-way.mjs`: mỗi phép đo xanh trên cây và đỏ đúng lời trên một bản phá.

## Ngoài PR này

- Gộp PR và `python3 tools/github_setup.py --apply` (để `autonomy` thành check bắt buộc): việc của chủ kho, hỏi từ phiên
  khởi đầu.
- Sửa câu cũ ở cuối `AGENTS.md` (Hỏi-3).
- Chạy `make outside` trên kho thật.
