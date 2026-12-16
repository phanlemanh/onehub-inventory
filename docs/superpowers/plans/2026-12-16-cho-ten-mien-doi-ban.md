# cho-ten-mien-doi-ban — kế hoạch

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** `make deploy` chờ tên miền sang bản mới tối đa 30 giây trước khi đỏ và lùi, chỉ khi bản đang trả lời là bản cũ.

**Architecture:** `kiemNhanh` trả thêm thân sức khoẻ đã đúng khuôn. Hàm mới `kiemNhanhTenMien` trong `len-ban.mjs` gọi nó, và chỉ đọc lại khi
câu trả lời mang commit của bản giữ tên miền ngay trước khi gắn. Mọi lệnh khác vẫn gọi `kiemNhanh` một lần.

**Tech Stack:** Node 24 (ESM, không thêm thư viện), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-16-cho-ten-mien-doi-ban-design.md` · hợp đồng `_acceptance/cho-ten-mien-doi-ban/contract.md`.

## Global Constraints

- Vùng tệp: `tools/deploy/kiem-nhanh.mjs`, `len-ban.mjs`, `deploy.test.ts`, `docs/van-hanh/dua-ban-len.md`, hồ sơ, một tệp `wiki/log/`.
- NT-G đang sửa cùng ba tệp đầu và sổ tay: không đổi thứ tự hay tên bước, không chạm chú thích đầu tệp `len-ban.mjs`, không định dạng
  lại chỗ khác; ca mới nằm trọn trong một khối ở **cuối** `deploy.test.ts`, kể cả phần dựng máy giả riêng của khối.
- Không chạm `.github/workflows/`, `governance/`; không chạy Deploy.
- Trên Studio chỉ chạy ca của khối mới và của `tools/deploy`, `--maxWorkers=2`. `make check` trọn và lượt chấm chạy khi G giao lượt.
- Trần mặc định: 16 lần đọc, 2000 ms, 30 giây. Biến `TEN_MIEN_LAN`, `TEN_MIEN_CHO_MS`.
- Đuôi hết trần: ` — tên miền chưa sang bản mới sau <n> lần đọc, <x> giây`. Dòng stderr khi chờ mà xanh:
  `deploy <ENV>: kiem-nhanh-ten-mien đọc lại: tên miền sang bản mới sau <n> lần đọc, <x> giây`. `<x>` là giờ thật, một chữ số lẻ.
- Mã, chú thích, commit bằng tiếng Anh; chuỗi lệnh in ra và sổ tay bằng tiếng Việt như hiện có.

## Review Focus

- Đang chờ mà tên miền ngừng trả lời ở lần đọc sau: đỏ ngay ở lần ấy, không chờ tiếp tới trần. → ca ở Task 1.
- `TEN_MIEN_LAN=1`: một lần đọc, đỏ có đuôi «sau 1 lần đọc», không treo. → ca ở Task 1.
- Bí mật lọt vào dòng mới hay vào đầu ra của lần hỏi danh sách bản. → `expectNoMarker` trong E1, E2, E4, E5.
- Danh sách bản bị hỏi lại ở mỗi lần đọc (chậm, dễ bị Vercel giới hạn). → E2 đếm đúng một `vercel list` trước lệnh lùi.
- Dòng sổ tay mới rộng hơn cột làm cả bảng bị dàn lại, đụng NT-G. → Task 2 kiểm `git diff --stat` chỉ thêm hai dòng.

---

### Task 1 — chờ tên miền sang bản mới

**Files:** Modify `tools/deploy/kiem-nhanh.mjs` (`kiemNhanh`), `tools/deploy/len-ban.mjs` (ngay sau `kiemNhanhBanMoi`, và bước
`kiem-nhanh-ten-mien`). Test: khối mới cuối `tools/deploy/deploy.test.ts`.
**Phục vụ:** E1–E7 (AC-1…AC-7) · **independent:** false

**Interfaces — Produces:**

- `kiemNhanh(...)` → `{ ok, reason?, commit?, health? }`; `health` có mặt ở mọi kết quả sau bước kiểm bốn khoá. Thứ tự và lý do giữ nguyên.
- `export function tenMienPlan(env): { tries: number, waitMs: number }`.
- `export async function kiemNhanhTenMien(url, want, env, timBanCu): Promise<{ ok, reason?, lan: number, giay: string }>`;
  `timBanCu: () => string | undefined` trả commit của bản cũ, gọi nhiều nhất một lần và chỉ khi câu trả lời có thể là của bản cũ.

- [ ] **Bước 1 — viết ca trước.** Khối `describe("cho-ten-mien-doi-ban · make deploy chờ tên miền sang bản mới")`. Ô và số ca theo phần đầu
      `evals.yaml`. Tên ca mà `rang/hai-chieu.mjs` ghim phải khớp nguyên văn:

  | Tên ca                                                                                     | Khẳng định chính                                                           |
  | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
  | `E1 · <ENV>: tên miền trả bản cũ hai lần rồi bản mới`                                      | mã 0, 3 lần đọc, 0 lần lùi, một dòng stderr                                |
  | `E1 · <ENV>: bản mới ngay lần đầu`                                                         | `expectGreen`, 1 lần đọc, không dòng stderr                                |
  | `E1 · số giây là giờ thật`                                                                 | máy giả chậm 120 ms mỗi lần → số in ra ≥ 0,3                               |
  | `E2 · <ENV>: tên miền ở bản cũ mãi`                                                        | trọn dòng đỏ có đuôi, 3 lần đọc, 1 `vercel list` trước lệnh lùi, 1 lần lùi |
  | `E3 · <ENV> · <lỗi>` (30 ca)                                                               | lý do hôm nay, không đuôi, 1 lần đọc (cũ rồi lỗi: 2)                       |
  | `E4 · <ENV> · bản cũ <cùng\|khác> commit mất kết nối hai lần rồi bản mới` · `… mãi` (8 ca) | như AC-4, câu mất kết nối lấy từ `healthOf` thật                           |
  | `E5 · <ENV> · <vì sao không biết> · <câu trả lời>` (12 ca)                                 | 1 lần đọc, không đuôi                                                      |
  | `E6 · trần mặc định` · `E6 · giá trị hỏng` · `E6 · khoảng nghỉ`                            | 16 / 2000 / 30; hữu hạn, ≥ 1 lần; cách ≥ 60 ms                             |
  | `E7 · make smoke` · `E7 · make rollback` · `E7 · kiểm sau khi tự lùi`                      | mỗi lệnh 1 lần đọc, đỏ                                                     |
  | `Soát · đang chờ thì tên miền ngừng trả lời` · `Soát · TEN_MIEN_LAN=1`                     | đỏ ở lần đọc 2 · đuôi «sau 1 lần đọc»                                      |

  Khối tự đặt `TEN_MIEN_CHO_MS=0` và tự làm chậm máy chủ giả, không sửa `fresh`. Lần đọc «trước khi lùi» đếm bằng giờ trong nhật ký
  yêu cầu so với giờ của `vercel rollback` trong `calls.log`.

- [ ] **Bước 2 — chạy, thấy đỏ.** `npx vitest run tools/deploy/deploy.test.ts --coverage.enabled=false --maxWorkers=2 -t "cho-ten-mien-doi-ban"`.
      Đỏ: E1 (hai lần rồi mới, giờ thật), E2, E4, E6, hai ca «cũ rồi lỗi», hai ca Soát. E3 còn lại, E5, E7 xanh sẵn; chiều đỏ của chúng ở Task 3.
- [ ] **Bước 3 — viết mã.** `coTheLaBanCu(r, want)` là đúng khi `health.env === want.env` và (lý do khớp `VAI_CHUA_NOI`, hoặc `ok` true, `vai` là
      `dat`, commit khác `want.commit`). Vòng đọc: xanh → trả; `!coTheLaBanCu` → trả nguyên; chưa tra thì tra `timBanCu()`; không biết hay khác
      commit ấy → trả nguyên; hết lượt → thêm đuôi; còn lượt → nghỉ. Giờ đo bằng `performance.now()`. Bước `kiem-nhanh-ten-mien` truyền `timBanCu` là
      tra `before?.id` trong `productionDeployments`, và in dòng stderr khi xanh sau hơn một lần đọc. Các dòng mà `hai-chieu.mjs` phá giữ đúng chữ đã ghim ở đó.
- [ ] **Bước 4 — chạy lại khối: xanh hết**, rồi trọn `npx vitest run tools/deploy --coverage.enabled=false --maxWorkers=2`: không ca cũ nào đỏ.
- [ ] **Bước 5 — `/verify`, commit** `fix(deploy): wait for the domain to reach the new release before rolling back`.

### Task 2 — sổ tay nói đúng việc cần làm khi hết 30 giây

**Files:** Modify `docs/van-hanh/dua-ban-len.md` (hai hàng ngay trước các hàng `kiem-nhanh-ten-mien` hiện có). Test: cùng khối ở `deploy.test.ts`.
**Phục vụ:** E8 (AC-8) · **independent:** false (dùng dòng đỏ và `tenMienPlan` của Task 1)

- [ ] **Bước 1 — ca `E8 · dòng đỏ hết trần khớp đúng một hàng sổ tay`** lấy hai dòng đỏ từ lượt chạy thật với máy giả: `hangKhop` trả đúng một hàng mỗi dòng, hai hàng
      khác nhau, mỗi hàng có `30 giây` bằng `(tries - 1) * waitMs / 1000` của `tenMienPlan({})`; hàng bản cũ khoẻ có «chạy lại»; hàng mất kết nối có «sự cố», «đừng lùi»,
      «chạy lại» và tên mục «Lùi bản sau khi xoay mật khẩu vai đăng nhập». Chạy: đỏ (0 hàng).
- [ ] **Bước 2 — thêm hai hàng**, cột 2 là trọn lý do với `<n>`, `<giây>`. Ô không dài hơn cột hiện có, để bảng không bị dàn lại.
- [ ] **Bước 3 — chạy khối và `npx vitest run tools/deploy/so-tay*.test.ts`: xanh**; `git diff --stat` của sổ tay: 2 dòng thêm, 0 dòng bớt. Commit
      `docs(deploy): say what to do when the domain never reaches the new release`.

### Task 3 — chứng từng ca biết đỏ, ghi sổ

**Files:** `_acceptance/cho-ten-mien-doi-ban/rang/hai-chieu.mjs` (chỉ khi một chỗ ghim lệch chữ), một tệp mới trong `wiki/log/`.
**Phục vụ:** E9 (AC-3, và chiều đỏ của E1, E4–E8) · **independent:** false

- [ ] **Bước 1** — `node _acceptance/cho-ten-mien-doi-ban/rang/hai-chieu.mjs` → `hai-chieu: 10/10 chỗ phá đều đỏ đúng ca`, mã 0.
- [ ] **Bước 2** — soát mã bằng một tác tử mới (`code-reviewer`), sửa lỗi nặng và cao.
- [ ] **Bước 3** — `make log m="make deploy waits up to 30 s for the domain to reach the new release — PR"`, `make derived` khi cần, commit.
- [ ] **Bước 4** — hợp đồng sang `implemented`; báo G xin lượt chấm (sau 1024 và 18b). E10 (`make check`) và lượt chấm chạy ở lượt ấy.

## Thứ tự

Task 1 → Task 2 → Task 3. Không task nào chạy song song: cùng một khối ca.
