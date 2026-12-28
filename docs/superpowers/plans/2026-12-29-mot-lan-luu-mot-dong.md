# Một lần lưu, một cuộc gọi — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ghi cuộc gọi mà mất câu trả lời thì bấm «Lưu» lại vẫn chỉ có một cuộc, và không cuộc gọi thật nào bị bỏ mất.

**Architecture:** Mỗi lần bấm mang một mã, đi ở phần đầu của yêu cầu. Máy chủ băm mã cùng người, căn và nội dung, tìm trước khi so bản, và để chỉ mục duy nhất giữ hàng cuối. Trang nhớ lần chưa rõ trong bộ nhớ và quyết theo bảng năm dòng của thiết kế.

**Tech Stack:** Next.js 16, React 19, PostgreSQL, Zod, Vitest, Playwright.

**Spec:** `_acceptance/mot-lan-luu-mot-dong/{contract,design}.md`, phép đo ở `evals.yaml`.

## Global Constraints

- Bản nháp viết trước khi phạm vi được duyệt. Hỏi-1 hay Hỏi-2 chọn lối khác thì sửa Task 5 và 6 trước khi trình.
- Viết mã ngay trên `main` `b07353580`; ghép `main` mới trước khi chấm.
- Không sửa `listing-details-edit.tsx`, `use-listing-cell-edit.tsx`, `use-change.tsx`, `edit-rules.ts`, `tests/db/don-mot-kieu-goi.db.test.ts`.
- `recordOwnerCall` nhận mã là trường TUỲ CHỌN. Không mã thì `request_key` là null và mọi thứ như hôm nay.
- Mốc: `CALL_RETRY_MINUTES = 10`, một chỗ duy nhất, ở `owner-call.ts`.
- Không cuộc gọi, giá hay tên thật trong bài; chỉ `[Tên]`, `0900 000 0xx`.
- Bài và thông báo trong bài bằng tiếng Anh, đúng các câu «Chiều đỏ» của `evals.yaml`.
- Chạy cơ sở dữ liệu, trình duyệt hay trọn bộ bài chỉ khi có lượt máy. Mỗi commit: trọn `make test` xanh trước.

## Review Focus

- Bấm «Lưu», mất mạng, tải lại trang giữa chừng, ghi lại: phải hỏi kèm giờ, không im lặng. → Task 3, 6.
- Gọi lại thật sau vài phút, vẫn «Không nghe máy»: không được báo đã lưu mà không ghi. → Task 4, 6.
- Hai căn liền nhau, căn đầu mất câu trả lời: mã của căn đầu không đi theo căn sau. → Task 5.
- Đổi giữ căn giữa hai lần bấm: người cũ bị từ chối, không thấy cuộc cũ. → Task 3.
- Giờ trong câu hỏi: giờ Việt Nam, kể cả khi máy đặt múi khác. → Task 6.

## Thứ tự và giờ

| Task                               | Cần trước | Ước     |
| ---------------------------------- | --------- | ------- |
| 1 Dữ liệu và ontology              |           | 40 phút |
| 2 Luật khoá và tìm cuộc            | 1         | 40 phút |
| 3 Cửa lưu ở máy chủ                | 2         | 60 phút |
| 4 Trí nhớ và bảng quyết định       |           | 45 phút |
| 5 Trao mã, cửa lưu của trình duyệt | 4         | 40 phút |
| 6 Hai màn và câu chữ               | 3, 5      | 70 phút |
| 7 Phép đo lớp, bài cũ, lệnh đo     | 6         | 45 phút |
| 8 Ghép và chuẩn bị chấm            | 7         | 30 phút |

---

### Task 1: Dữ liệu và ontology

**Files:** Create `db/migrations/089_mot_lan_bam_mot_cuoc_goi.sql` · Modify `ontology/entities/OwnerCall.yaml`, `wiki/entities/owner-call.md`, `db/tests/cach-ly.sql` · Generated `src/generated/*`

**Interfaces:** Produces cột `owner_calls.request_key text null`, chỉ mục duy nhất `owner_calls_one_press on (company_id, request_key)`.

- [ ] Viết hai ca cách ly trước: sàn B dùng khoá của sàn A thì ghi được và không thấy dòng của A; vai ứng dụng không sửa được `request_key`. Chạy. Expected: đỏ, «column request_key does not exist».
- [ ] Migration: thêm cột, `check (request_key ~ '^[0-9a-f]{64}$')`, chỉ mục duy nhất. Không đổi quyền, không đổi luật theo dòng. Chỉ chạm `owner_calls`; không khoá ngoài mới, không câu nào chạm bảng khác.
- [ ] Ontology: `requestKey` (`type: string`, `display: none`), luật `one-press-one-call`. `make gen`, `make ontology`. Expected: xanh.
- [ ] Chạy lại bộ cách ly. Expected: xanh. Đổi chỉ mục thành không theo sàn trên bản chép. Expected: đỏ, gọi tên `owner_calls`.
- [ ] Commit `feat: a call keeps the key of the press that saved it`.

### Task 2: Luật khoá và tìm cuộc

**Files:** Create `src/modules/listings/owner-call-once.ts`, `src/modules/listings/owner-call-once.test.ts` · Modify `src/modules/listings/owner-calls.ts`, `owner-call.ts`

**Interfaces:** Produces

- `requestKeyOf(press: string, userId: string, listingId: string, change: CallChange): string`: 64 ký tự hex, SHA-256 của JSON có khoá xếp theo tên, trên nội dung đã qua Zod.
- `savedByPress(c: Queryable, key: string): Promise<{ calledAt: string } | null>`
- `callLikeIt(c: Queryable, listingId: string, call: { outcome: OwnerCallOutcome; note: string | null }): Promise<{ calledAt: string } | null>`: cùng người đang làm, cùng căn, kết quả, ghi chú, trong `CALL_RETRY_MINUTES`.
- `recordOwnerCall(c, listingId, { outcome, note, requestKey? })`.

- [ ] Bài đơn vị cho `requestKeyOf`: cùng nội dung khác thứ tự khoá → bằng nhau; đổi lần lượt người, căn, và từng trường của `CallChange` → mỗi lần một khoá khác. Danh sách trường lấy từ khuôn Zod, nên thêm trường mới mà quên thì bài đỏ, «<phần>: another content answered as the first».
- [ ] Chạy. Expected: đỏ vì chưa có hàm. Viết hàm. Chạy. Expected: xanh.
- [ ] Commit `feat: one press has one key`.

### Task 3: Cửa lưu ở máy chủ

**Files:** Modify `src/modules/listings/listings-http.ts` · Create `tests/db/mot-lan-luu.db.test.ts`, `tests/db/mot-lan-luu-cung-luc.db.test.ts`

**Interfaces:** Consumes Task 2. Produces:

- Phần đầu yêu cầu `Idempotency-Key: <uuid>` và `X-Ask-If-Recorded: 1`, chỉ đọc khi `change.field === "call"`. Mã sai khuôn → 400.
- 200 `{ listing, repeated: true }` cho lần gửi lại.
- 409 `{ error: "call-recorded", calledAt }` khi có dấu hỏi và đã có cuộc.

- [ ] Viết E1 và E2 trước, theo đúng `expected`. Kết quả lấy từ `CALL_OUTCOMES` của luật; in số cặp. Chạy. Expected: đỏ, «<kết quả>: kept twice».
- [ ] Trong `save`, ngay sau khi có `listing` và TRƯỚC phép so bản: có mã thì `savedByPress`. Thấy → kiểm vai và người giữ căn bằng một hàm rút từ đoạn kiểm hiện có, rồi trả theo dấu hỏi. Không thấy → đi tiếp, không đổi thứ tự nào.
- [ ] Ngay trước chỗ ghi đầu tiên (hai nhánh: chỉ ghi, và có đổi căn), có dấu hỏi thì `callLikeIt`. Thấy → trả 409, không ghi gì.
- [ ] Truyền `requestKey` vào hai chỗ gọi `recordOwnerCall`.
- [ ] Chạy E1, E2, `don-mot-kieu-goi.db.test.ts`. Expected: xanh. Ba bản phá của E1 và hai bản phá của E2. Expected: mỗi bản đỏ đúng một câu.
- [ ] Commit `feat: the server answers a press it already kept`.

### Task 4: Trí nhớ và bảng quyết định

**Files:** Modify `src/modules/listings/ui/record-parts/call-lost.ts` · Create `tests/mot-lan-luu/decide.test.ts`

**Interfaces:** Produces trên `LostCall`:

- `leaves(id, { content: string, opening: object, now: number }): { press: Press } | { look: CallFailure }`, thay `moved`; gọi lúc yêu cầu rời máy.
- `asksFirst(id, content, opening, now): CallFailure | null`: dòng 4, hỏi lúc bấm; đọc, không đổi gì.
- `told(id)`: đã bảo xem «Lịch sử»; nội dung cũ vẫn giữ mã.
- `unsure(id): CallFailure | null`: dòng 5, đọc khi mở hay khi trang đọc lại.
- `agreed(id): Press`: mã mới, không dấu hỏi.
- `interface Press { key: string; ask: boolean; at?: string; kept?: boolean }`.

- [ ] Bài bảng năm dòng, đủ ô, kể cả đổi rồi trả về và lần trước còn đang gửi với ba kết cục; đồng hồ 9:59 và 10:01. Chạy. Expected: đỏ vì chưa có hàm.
- [ ] Viết. Giữ nguyên: một dấu mỗi căn, chỉ trong bộ nhớ, mất khi đổi người hay sàn. Chạy cả `call-memory.test.tsx`. Expected: xanh, trừ ca kê trong bảng «Hành vi đã ký bị đổi».
- [ ] Commit `feat: the page knows a press again from a new call`.

### Task 5: Trao mã, cửa lưu của trình duyệt

**Files:** Create `src/modules/listings/ui/record-parts/call-press-key.ts`, `tests/mot-lan-luu/hand-over.test.tsx` · Modify `src/modules/listings/ui/http-save-door.ts`

**Interfaces:** Produces `handPress(id: string, press: Press): void`, `takePress(id: string): Press | undefined` (lấy là xoá).

- [ ] Bài trên Bảng hàng thật (`InventoryGrid` với cửa lưu thật, `fetch` giả): lưu cuộc gọi của căn A, rồi sửa một ô của căn A và một cuộc gọi của căn B. Đọc phần đầu của từng yêu cầu. Expected khi chưa làm: đỏ.
- [ ] `httpSaveDoor.save`: `change.field === "call"` thì `takePress(id)` và gửi hai phần đầu; thân giữ nguyên từng byte. 409 `call-recorded` → `press.at = calledAt`, trả `{ kind: "conflict" }`. `repeated` và `listing.version > version` → `press.kept = true`, trả `{ kind: "conflict", current: listing }`.
- [ ] Bài: gửi lại mà người khác đã đổi căn, một ô đang chờ lưu của căn ấy → ô ấy báo xung đột, không ghi đè.
- [ ] Bỏ bước xoá trong `takePress` trên bản chép. Expected: đỏ, «the press of one save left with another».
- [ ] Commit `feat: a saved call carries its press`.

### Task 6: Hai màn và câu chữ

**Files:** Modify `call-mode.tsx`, `call-result.tsx`, `call-copy.ts` (đều ở `src/modules/listings/ui/record-parts/`) · Create `tests/mot-lan-luu/screen.test.tsx`

**Interfaces:** Consumes Task 4, 5. Produces trong `CALL_COPY`: `pressAgain(why, button)`, `onceMore(outcome, time)`, `confirmOnceMore`.

- Chữ, đúng từng chữ:
  - `pressAgain`: «Chưa rõ cuộc gọi đã lưu chưa vì mất kết nối mạng. Bấm «Lưu» lại là được, không bị ghi thành hai cuộc.»; máy chủ lỗi: «… vì máy chủ báo lỗi. …». `button` là chữ của nút lưu trong khối: «Lưu» hay «Lưu cuộc gọi»
  - `onceMore`: «Bạn vừa ghi «Không nghe máy» cho căn này lúc 14:05. Ghi thêm một cuộc nữa?»; khác ngày hôm nay thì kèm ngày, theo định dạng ngày giờ chung của kho.
  - `confirmOnceMore`: «Ghi thêm cuộc này».
- [ ] Viết E3 theo `expected`, ba chỗ ghi. Chạy. Expected: đỏ.
- [ ] Hai màn: `lost.leaves` lúc rời máy, `handPress` ngay sau đó; `press.kept` thì coi như đã lưu; `press.at` thì hiện câu hỏi ở chỗ câu hỏi giá. Đồng ý → `lost.agreed`. «Thôi» đi đúng đường rời hôm nay, kể cả «Bỏ thay đổi?». Kiểm `lost.unsure` trước phép kiểm giá trùng và khi lựa chọn biến mất.
- [ ] Lối `writes="change"` không gọi phần nào ở trên.
- [ ] Chạy E3 và bài cũ của cuộc gọi. Expected: xanh; sửa đúng các ca đã kê. Các bản phá của E3. Expected: mỗi bản đỏ đúng một câu.
- [ ] Commit `feat: pressing save again keeps one call`.

### Task 7: Phép đo lớp, bài cũ, lệnh đo

**Files:** Create `tests/mot-lan-luu/doors.test.ts`, `tests/mot-lan-luu/doors.yaml` (bảng khai), `tests/mot-lan-luu/old-cases.test.ts`, `tests/e2e-db/mot-lan-luu.spec.ts`, `_acceptance/mot-lan-luu-mot-dong/rang/chay.sh`

- [ ] E6: đọc mọi câu tạo dòng và mọi nơi gọi chung một câu, đối chiếu bảng khai bốn loại.
- [ ] E6 nằm trong bộ bài thường (`make test`), không chỉ trong `chay.sh`.
- [ ] E7: so số ca và số câu đòi với base; bảng ca đã sửa.
- [ ] E4 và ảnh của E8: máy chủ thật ghi xong rồi mới cắt câu trả lời; khẳng định bảng có một dòng trước khi bấm lại. Không thêm `--reporter`.
- [ ] `chay.sh`: `server`, `together`, `screen`, `browser`, `isolation`, `doors`, `old`, `shots`; mỗi phần tự đặt môi trường, soát tệp bài có thật.
- [ ] Commit `test: every place that makes a row says how it stands to a second press`.

### Task 8: Ghép và chuẩn bị chấm

- [ ] Ghép `main` mới, và bản ZL-6 đã đạt nếu có trước 12:00 ngày 30/12. Chỗ chồng: `recordOwnerCall`, và khối lưu ZL-6 đã chuyển sang `saveChange`. Có cột nguồn thì `callLikeIt` chỉ nhận cuộc ghi bằng lối gọi điện, và bài của E1 thêm ca ghi từ tin nhắn.
- [ ] Ghép #459 nếu đã vào. Trọn `make check`, rồi từng phần của `chay.sh`. Expected: xanh.
- [ ] `make log`, trang wiki của cuộc gọi. Một tác tử tươi soát cả nhánh theo Review Focus.
- [ ] Đặt hồ sơ sang `implemented`, chạy lại `make check`, xin lượt chấm.
