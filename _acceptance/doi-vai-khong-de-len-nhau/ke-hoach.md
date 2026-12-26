# Kế hoạch — doi-vai-khong-de-len-nhau

> Cho tác tử thi công: REQUIRED SUB-SKILL: `superpowers:executing-plans`. Làm từng việc, bài đỏ trước, mã sau.

**Mục tiêu:** hai quản trị cùng đổi vai một người thì lần lưu sau bị từ chối và hộp hiện bộ vai mới, thay vì lặng lẽ trả lại vai vừa bỏ.

**Cách làm:** hộp «Đổi vai» gửi kèm bộ vai nó thấy lúc mở (`seen`). Máy chủ giữ khoá thành viên của sàn, đọc bộ vai đang có trong
cùng giao dịch, khác thì trả 409 `conflict` kèm bộ vai đang có. Không migration, không hàm cơ sở dữ liệu mới.

**Đặc tả:** `_acceptance/doi-vai-khong-de-len-nhau/contract.md`, bảy tiêu chí; bài đo ở `evals.yaml`.

## Ràng buộc chung

- Khoá phải đúng khoá của `app.member_set_roles`: `pg_advisory_xact_lock(hashtext('thanh-vien:' || app.current_company_id()::text))`.
  Khoá khác tên thì hai bên không chờ nhau.
- Sau khi có khoá mới hỏi quyền, rồi mới đọc bộ vai. Mức cô lập giữ mặc định của `withCompany`.
- Thứ tự trả lời sau khoá: mất quyền → 403 `forbidden`; không còn trong sàn → 404 `not-member`; bộ vai đang có đã đúng bằng bộ vai muốn
  lưu → 200, không ghi; `seen` khác bộ vai đang có → 409 `conflict`; còn lại do hàm cơ sở dữ liệu trả, gồm 409 `last-admin`.
- `last-admin` và `conflict` cùng mã 409, nên màn phải đọc mã lỗi trong thân, không đọc số.
- So bộ vai bằng `canonicalRoles`, không theo thứ tự gửi.
- Bài cũ chỉ thêm `seen` vào thân gửi; không đổi điều mong đợi nào.
- Câu mới nằm trong `copy.ts`; không viết nhãn trong `src/`. Tệp bài không dùng dữ liệu thật: `[Tên]`.

## Điều dễ hỏng mà phải có bài

1. Người bấm lại vì mạng mất câu trả lời: không bị báo «người khác vừa đổi» về chính lần lưu của mình (việc 1).
2. Danh sách tự đọc lại trong lúc hộp mở: `seen` không được đổi theo (việc 4).
3. Lưu xong mở lại hộp ngay, danh sách chưa đọc lại xong: hộp hiện bộ vai vừa lưu (việc 4).
4. Quản trị vừa mất quyền trong lúc chờ khoá: nhận câu không đủ quyền, không thấy bộ vai của ai (việc 1).
5. Người thuộc sàn khác: trả 404, không trả 409, để không lộ là có người ấy (việc 1).

## Việc 1 — Luật ở máy chủ (AC-1, AC-3, AC-5, AC-6)

**Tệp:** sửa `src/modules/identity/members.ts`; tạo `tests/db/doi-vai-khong-de.db.test.ts`.

**Giao diện:**

```ts
export type SetRolesResult =
  | { status: "ok" | "not-member" | "last-admin" | "forbidden" }
  | { status: "conflict"; roles: Role[] };
export async function setMemberRoles(
  deps: Pick<MembersDeps, "pool">,
  ctx: CompanyContext,
  userId: string,
  change: { seen: readonly Role[]; roles: readonly Role[] },
): Promise<SetRolesResult>;
```

- [ ] Viết bài đỏ trên Postgres, chép cảnh từ bài dựng lại đã có: `doi-vai-cu`, `doi-vai-cung-luc` (thấy kết nối thứ hai chờ trong `pg_locks`, không
      thấy thì thoát 2), `bam-lai`, `quan-tri-cuoi`, `san-khac-va-da-go`, `mat-quyen-truoc-khoa`.
- [ ] Chạy, thấy `doi-vai-cu` và `doi-vai-cung-luc` đỏ vì vai vừa bỏ quay lại.
- [ ] Viết luật: khoá → `app.allowed('changeMemberRoles')` → đọc bộ vai của người ấy từ `app.member_list()` → bốn nhánh ở trên → gọi
      `app.member_set_roles` như cũ. Đọc qua `app.member_list()` vì hàm ấy đã bỏ người đã gỡ và chỉ thấy sàn của phiên.
- [ ] Chạy lại, xanh. Commit.

## Việc 2 — Cửa `/api/v1` (AC-1, AC-4, AC-5)

**Tệp:** sửa `src/modules/identity/members-http.ts`, `members-http.test.ts`; thêm ca vào bài Postgres của việc 1.

**Giao diện:** thân gửi `{ seen: Role[], roles: Role[] }`, cả hai theo `RoleSet`. Thêm mã lỗi `conflict` → 409; thân trả
`{ error: "conflict", roles: Role[] }`.

- [ ] Bài đỏ: thiếu `seen`, `seen` rỗng, vai lạ, vai lặp, chữ thay mảng → 400 cả năm và không câu ghi nào chạy; mọi hoán vị của bộ hai và ba
      vai → 200; `conflict` trả kèm bộ vai đang có.
- [ ] Sửa cửa, chạy lại, xanh. Commit.

## Việc 3 — Bài cũ gửi thêm `seen` (AC-6)

**Tệp:** `tests/db/moi-nguoi.db.test.ts`, `tests/db/bang-quyen-api.db.test.ts`, `tests/db/nhat-ky-quan-tri.db.test.ts`.

- [ ] Mỗi chỗ gửi đổi vai đọc bộ vai đang có rồi gửi kèm. Không dòng `expect` nào đổi; `git diff` của ba tệp được đọc lại đúng điều ấy.
- [ ] Ba tệp xanh, chạy lần lượt. Commit.

## Việc 4 — Hộp «Đổi vai» và danh sách (AC-2, AC-5)

**Tệp:** `src/app/(app)/settings/members/member-dialogs.tsx`, `members-screen.tsx`, `copy.ts`; tạo `tests/e2e-db/doi-vai-khong-de.spec.ts`.

**Giao diện:** `RolesDialog` nhận thêm `onRoles: (roles: Role[]) => void`; màn dùng nó để thay bộ vai của đúng một dòng ngay, rồi mới đọc lại danh
sách. Câu mới trong `copy.ts`:

- `rolesStale`: «Vai của người này vừa được người khác đổi. Các ô trên là vai mới; bạn chọn lại rồi lưu.»

- [ ] Bài đỏ trên trình duyệt, bốn khổ, hai quản trị ở hai trình duyệt: đúng các bước của E2.
- [ ] `seen` chốt khi hộp mở, chỉ đổi khi máy chủ trả `conflict`. Nhận `conflict`: giữ hộp mở, thay `seen` và ô chọn bằng bộ vai mới, hiện câu trên
      dưới các ô, gọi `onRoles`. Đang ở trạng thái ấy mà ô chọn còn bằng `seen` thì bấm «Lưu» không gửi gì.
- [ ] Lưu được: gọi `onRoles` với bộ vai vừa lưu rồi đóng hộp.
- [ ] Chạy lại, xanh; các bài trình duyệt cũ của màn Thành viên vẫn xanh. Commit.

## Việc 5 — Một chỗ gọi (AC-7)

**Tệp:** tạo `tests/doi-vai-mot-cho-goi.test.ts`.

- [ ] Quét `src/` trừ mã sinh và tệp bài: một chỗ gọi `app.member_set_roles`, một chỗ gọi `setMemberRoles`, `seen` lấy từ thân yêu cầu đã kiểm.
      Ba chiều đỏ trên bản chép như E7. Danh sách tệp rỗng thì đỏ. Commit.

## Việc 6 — Ghi luật vào ontology và wiki

**Tệp:** `ontology/entities/Member.yaml` (thêm luật `roles-saved-over-what-was-seen`), tệp sinh bởi `make gen`, `wiki/entities/member.md`, một mục
`wiki/log/`. Bốn chỗ này **chưa nằm trong vùng tệp đã đăng ký**; phải được giám sát thêm trước khi sửa.

- [ ] Thêm luật, sinh lại, `make ontology` xanh. Commit.

## Việc 7 — Bài đo, ảnh và lượt thử

**Tệp:** `_acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh` cùng bộ đếm ca, `chung-minh-man.md`, `evidence/`.

- [ ] `chay.sh E1` tới `E7` và `chay.sh anh`; mỗi phép đỏ khi bộ lọc không ra ca nào; chiều đỏ của E1 tới E7 chạy được.
- [ ] Điền Ma trận trạng thái («Xung đột khi lưu» thành đạt) và bảng Khối.
- [ ] Lượt thử đầy đủ ở đúng commit sẽ chấm: `make check`, build, mọi phép, bài trình duyệt trên Postgres của màn này, `make e2e`.
- [ ] Nhờ phiên soát đọc, rồi mới xin chỗ chấm.
