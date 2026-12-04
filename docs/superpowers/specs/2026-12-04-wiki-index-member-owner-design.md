# Hai cảnh báo sai chỗ của make check — thiết kế

Ngày 04/12, sau khi đồng bộ `main` ở `890d1c3f`, `make check` xanh nhưng in hai cảnh báo. Cả hai đòi một việc không ai làm
đúng được ở chỗ chúng chỉ. Mã đã có trên nhánh `chore/member-owner` (PR #174); vòng này dựng hồ sơ nghiệm thu mà cổng
trước-gộp đòi, vì PR chạm `tools/**` và `architecture/modules.yaml` (hạng T3).

## Hai cảnh báo và cách xử

| Cảnh báo                                         | Vì sao sai chỗ                                                                                                   | Cách xử                                                |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| wiki-lint: `wiki/index.md` dài hơn 80 dòng       | Tệp do `make derived` vẽ từ các mảnh, mỗi trang wiki một dòng; `AGENTS.md` cấm sửa tay tệp vẽ                    | `tools/wiki_lint.py` chỉ đếm dòng khi mục lục viết tay |
| ranh giới module: `Member` chưa có module sở hữu | `identity` đã mô tả là «Accounts, sessions, companies, members and roles» và có `members.ts` đọc bảng thành viên | thêm `Member` vào `owns` của `identity`                |

## Trần độ dài: câu hỏi cho chủ kho (Hỏi-1)

PR #174 bỏ hẳn trần cho mục lục do máy vẽ. Gap-probe chỉ ra còn một lối sống: trang vào wiki gồm phần người viết
(`wiki/index.head.md`, 17 dòng, tự hứa «keep it under ~60 lines») và danh sách trang do máy vẽ. Ba lối:

| Lối                                                                        | Người đọc wiki thấy gì                                             | Giá                                                    |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------ |
| (a) trần 80 dòng cho `wiki/index.head.md`, thôi đếm trang vẽ — khuyến nghị | Phần người viết vẫn bị giữ ngắn; danh sách trang dài theo số trang | vài dòng ở `tools/wiki_lint.py` và hai ca ở bài vitest |
| (b) bỏ hẳn trần (bản PR hiện tại)                                          | Không ai nhắc khi phần người viết phình ra                         | sửa câu «~60 lines» cho thật                           |
| (c) giữ cảnh báo như cũ                                                    | `make check` còn một cảnh báo không ai xử được                     | không                                                  |

Nâng ngưỡng 80 dòng thì mục lục viết tay cũng mất trần; tách mục lục thì đổi cách vẽ — cả hai lớn hơn việc này.

## Chủ của Member

`identity` đã mô tả là «Accounts, sessions, companies, members and roles», `Member.yaml` trỏ mã ở `src/modules/identity/`,
và `members.ts` đọc bảng `company_members`. Một trang quyết định mới (`wiki/decisions/0062-member-thuoc-identity.md`) ghi
lý do và trỏ quyết định 0022, như đầu `architecture/modules.yaml` đòi.

## Không làm

- Module `imports` đang đọc thẳng bảng `company_members` của `identity` (`src/modules/imports/store.ts`). Việc có từ trước,
  cần vòng riêng để đi qua cửa công khai của `identity`.
- Không đổi ngưỡng, không đổi cách vẽ mục lục, không đổi chủ của thực thể khác.

## Đo

Hai phép đo của hồ sơ (`rang/warnings-zero.mjs`, `rang/owner-of-member.mjs`) chạy trên cây và trên bản sao bị phá.
Bài vitest `tests/wiki-lint-index-length.test.ts` giữ các chiều của cảnh báo độ dài, cả khi mục lục viết tay nằm trong git.

`tools/wiki_lint.py` là tệp của kit repo-setup 0.11.0: bản sửa phải đẩy về kit.
