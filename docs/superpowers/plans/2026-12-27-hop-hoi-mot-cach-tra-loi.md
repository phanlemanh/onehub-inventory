# Lấy lại chữ sau lần lưu hỏng, và hộp xác nhận không nhận nhầm cú bấm: kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Rời một hộp đang lưu mà lần lưu hỏng thì bấm «Mở lại» là thấy đủ chữ; hộp xác nhận không nhận cú bấm trong 0,6 giây đầu.

**Architecture:** Màn, không phải hộp, giữ thứ đã gửi: một hook ở màn nhận phần chữ khi lần lưu hỏng, đưa ra lời báo đứng lâu, và vẽ lại hộp với chữ ấy
khi người dùng bấm. Lời báo đứng lâu ở một vùng riêng trên thanh dưới. Hộp xác nhận dùng lại `own-press.ts`. Không đổi cửa API, dữ liệu lưu hay quyền.

**Tech Stack:** React 19, Base UI 1.9.0, sonner 2.0.8, Vitest, Playwright.

**Spec:** `_acceptance/hop-hoi-mot-cach-tra-loi/contract.md` (duyệt 2026-12-27), `evals.yaml`, `design.md` cùng chỗ.

**Nền:** `main` `7d4b0776e`. **Chỉ ở máy tới khi có bản sửa; tệp này cũng vậy.**

## Global Constraints

- Không sửa `src/components/ui`, `src/components/reui`, `quick-edit.tsx`, `call-result.tsx`, `listing-cell-edit.tsx`, `cell-editor.tsx`, `conflict-note.tsx`, `second-press.ts`.
- Không xoá hay nới bài cũ. Bốn tệp không được đụng: `tests/ap-0312/bo-thay-doi.test.tsx`, `tests/ngan-goi-hoi-truoc-khi-bo.test.tsx`,
  `tests/ap-0312/nut-gui.test.tsx`, `tests/e2e/ngan-goi-hoi-truoc-khi-bo.spec.ts`.
- 600 ms và 24 px giữ nguyên. Khoá chỉ ở nút làm; «Thôi» nhận ngay.
- Chữ đã gõ không vào kho lưu nào của trình duyệt, địa chỉ hay nhật ký.
- Câu chữ của lời báo hôm nay giữ nguyên; chữ mới nằm ở `FRAME_COPY` và các tệp chữ, không ở thân thành phần. Câu hỏi dùng nguyên `FRAME_COPY.discard`.
- Hộp dựng mà không có màn nhận chữ (bài cũ dựng hộp trần) thì báo như hôm nay.
- Playwright chạy không thêm `--reporter`, để còn dòng `gac-hydration`. Bước nào ghi **[lượt máy]** thì xin khoá `s4` trước.

## Review Focus

- Bấm «Mở lại» hai lần liền, hoặc lúc đang hỏi máy chủ xem bản ghi còn không: chỉ một hộp mở. (Task 2)
- Lần lưu hỏng tới sau khi đã đổi sàn, đăng xuất hay rời màn: một lời báo thường, không nút. (Task 2)
- «Mở lại» rồi lưu, rời giữa chừng, lại hỏng: lời báo mới giữ đúng chữ của lần hai. (Task 4)
- Hồ sơ mở kín màn ở điện thoại: chạm vào lời báo không được đóng hồ sơ như một cú bấm ngoài. (Task 1, Task 3)
- Người cần bấm xác nhận bằng máy đọc màn hình: cú bấm không có vị trí vẫn được nhận. (Task 6)

## Cấu trúc tệp

| Tệp                                                                                                                            | Việc                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| Tạo `src/components/candidate/way-back.ts`                                                                                     | hook của màn: giữ chữ, đưa lời báo, hỏi trước, mở lại, bỏ hết                     |
| Tạo `src/components/templates/notice-regions.tsx`                                                                              | hai vùng lời báo; dời vùng đứng lâu khỏi thanh dưới, chân hồ sơ và lời báo thường |
| Tạo `src/app/(app)/ways-back-end.tsx`                                                                                          | đổi đường dẫn, đổi sàn, đăng xuất thì bỏ hết phần đang giữ                        |
| Tạo `src/modules/listings/ui/ways-back.tsx`                                                                                    | phần giữ của Bảng hàng: góc nhìn, người giữ, gắn sang căn khác                    |
| Sửa `notify.ts`, `screen-banner.tsx`, `frame-copy.ts`, `bottom-bar.tsx`, `record-footer.ts`, `src/app/layout.tsx`              | loại lời báo đứng lâu, nút ở dải, chiều cao thanh dưới                            |
| Sửa `form-dialog.tsx`, `use-change.tsx`, `record-panel.tsx`                                                                    | hộp mở lại tính là đã gõ; khai báo loại hộp; khoá 0,6 giây                        |
| Sửa 13 hộp                                                                                                                     | nhận `start` và `onLeft`                                                          |
| Tạo `tests/hop-hoi/**`, `tests/e2e-db/hop-hoi.spec.ts`, `tests/support/press-answer.ts`, `_acceptance/…/rang/{chay.sh,pha.py}` | bài đo, bản phá                                                                   |

## Task 1: Bài đo của NQ-C, và một câu phải biết trước khi viết

**Files:** `tests/e2e/mot-khoi-mot-kieu.spec.ts`, `tests/don-mot-kieu/call-press.test.tsx`, `tests/support/second-press.ts`, `_acceptance/…/rang/chay.sh`. **Phục vụ:** E12, E18. **independent:** true

- [ ] Ghép `nqc-sua-hai-lan-bam.patch` và hai commit của `nqc-dong-ho-bai-bam.patch` từ thư mục ghi chú của đợt, giữ thông điệp gốc.
- [ ] Dựng `rang/pha.py`: sửa một bản chép, chạy một ca, đòi đúng câu đỏ; bản phá không khớp mã thì dừng, mã thoát 2.
- [ ] Viết `rang/chay.sh cho-qua-sat`: năm tệp bài ở bốn mức khựng bằng dụng cụ `rhl-dung-cu-call-press`; số ca 72, 17, 65, 111, 52. Chạy; Expected: exit 0, và bản cũ đỏ
      ở `call-press` (80 ms trước), `press` và `layer-press` (350 ms sau).
- [ ] **[lượt máy]** `chay.sh hai-lan-bam`: ba ca xanh, năm bản phá mỗi bản đỏ đúng ca.
- [ ] **[lượt máy]** Dò ở 360: hồ sơ mở kín màn, chạm một lời báo có nút. Ghi vào `design.md`: hồ sơ còn mở không, có hỏi «Bỏ thay đổi?» không. Task 3 đọc câu trả lời này.
- [ ] Commit.

## Task 2: Màn giữ chữ và lời báo «Mở lại»

**Files:** `way-back.ts`, `ways-back-end.tsx`, `src/app/(app)/layout.tsx`, `notify.ts`, `frame-copy.ts`; test `tests/hop-hoi/way-back.test.tsx`. **Phục vụ:** E1, E3, E5, E6, E7. **independent:** true

**Produces:**

```ts
// way-back.ts
export interface Left<D> { draft: D; errors: Readonly<Record<string, string>> } // khoá là ô, hay "form"
export type OnLeft<D> = (left: Left<D> & {
  name: string;                                  // tên thứ vừa lưu, cho câu «không còn»
  message: string;                               // câu của lời báo, đúng câu hôm nay
  there?: () => Promise<boolean | null>;         // còn trong máy chủ không; null: không hỏi được
  place?: "notice" | "banner";                   // Đổi vai dùng "banner"
}) => void;
export function useWayBack<D>(open?: (left: Left<D>) => void): {
  back: (Left<D> & { n: number }) | null;        // hộp cần vẽ lại; n đổi mỗi lần mở, dùng làm key
  close: () => void;
  offer: OnLeft<D>;
};
export function dropWaysBack(): void;
// notify.ts: notifyResult nhận thêm
stay?: { id: string; label: string; onPress: () => void };
// frame-copy.ts
reopen: "Mở lại"; closeNotice: "Đóng"; reopenGone: (name) => `${name}: không còn ở đây nữa nên không mở lại được.`
```

`stay` đi qua `notifyResult` vì các bài cũ thay chính hàm ấy và đọc `message`. Nút gọi `preventDefault` để lời báo ở lại tới khi hộp thật sự mở.

- [ ] Viết ca, mỗi ca một câu đòi: `offer` cho một lời báo có một nút; bấm → `there()` trước, rồi `leaveOpenRecord`, rồi `back` bằng đúng `draft` và `errors`;
      `there()` là `false` → câu `reopenGone`, `back` còn `null`; là `null` → vẫn mở; «Ở lại» → `back` `null`, nút còn; bấm hai lần liền → `n` tăng một; hai `offer` giữ
      hai phần riêng; `offer` sau khi màn gỡ hay sau `dropWaysBack()` → lời báo thường, 0 nút; `dropWaysBack()` gỡ lời báo đang đứng; 60 giây đồng hồ giả lời báo còn.
- [ ] Run `npx vitest run tests/hop-hoi/way-back.test.tsx --coverage.enabled=false`; Expected: đỏ vì chưa có `way-back`.
- [ ] Viết. `ways-back-end.tsx` gọi `dropWaysBack()` khi `usePathname()` đổi và ở `onSessionChanged`. Chạy lại, xanh. Commit.

## Task 3: Chỗ đứng của lời báo

**Files:** `notice-regions.tsx`, `src/app/layout.tsx`, `bottom-bar.tsx`, `record-footer.ts`, `record-panel.tsx`; test `tests/hop-hoi/notice-regions.test.tsx`, ca `cho-dung` của `tests/e2e-db/hop-hoi.spec.ts`. **Phục vụ:** E19. **independent:** false (cần Task 2)

**Produces:** `BOTTOM_BAR_VAR = "--bottom-bar-h"`, `PLAIN_NOTICE_VAR = "--plain-notice-h"`, `standingBottom(): string` ở `record-footer.ts`;
`STANDING_REGION = "standing"`; `OPEN_BOX = '[role=dialog]:not([data-slot=record-panel]), [role=alertdialog]'`; `<NoticeRegions label={string} />`.

- Thanh dưới tự đo chiều cao như chân hồ sơ đang làm; ẩn thì là 0. Nhờ vậy 601–767 px cũng đúng, dù khổ điện thoại của sonner dừng ở 600.
- Vùng đứng lâu: `expand`, `visibleToasts={2}`, dấu × 44 × 44 tên «Đóng». Khoảng cách đáy là số lớn hơn giữa thanh dưới, chân hồ sơ và lời báo thường đang hiện, kể cả lúc chồng lời báo thường bung ra.
- Có `OPEN_BOX` thì vùng đứng lâu ẩn. Hồ sơ kín màn không tính là hộp. Lần hỏng tới lúc ấy báo thêm một lời báo thường.
- Nếu Task 1 thấy chạm lời báo là đóng hồ sơ: `disablePointerDismissal` ở hồ sơ kín màn; nó phủ hết màn nên không mất lối đóng nào.

- [ ] Ca đơn vị cho phép tính khoảng cách, cho `OPEN_BOX`, và cho lời báo thường kèm lúc hộp đang mở; đỏ, viết, xanh.
- [ ] **[lượt máy]** `chay.sh cho-dung` ở 360, 700, 1440, sáng và tối, đủ ca của E19; ba bản phá đỏ đúng câu. Commit.

## Task 4: Mười hộp ở Cài đặt và Liên hệ

**Files:** `form-dialog.tsx`, `members/{member-dialogs,members-screen}.tsx` (Mời), `handover/{handover-dialog,handover-screen}.tsx`, `company-config/ui/{layer-dialogs,layer-screen,assign-project,link-project,copy}.ts(x)`,
`contacts/ui/contacts-grid.tsx`; test `tests/hop-hoi/{boxes.tsx,mo-lai,khong-mo-lai,luu-xong}.test.tsx`. **Phục vụ:** E1, E3, E4, E6. **independent:** false (cần Task 2)

**Produces:** `FormDialog` nhận `resumed?: boolean`: hộp mở lại luôn tính là đã gõ. Mỗi hộp nhận `start?: Left<D>` và `onLeft?: OnLeft<D>`, với D:

| Hộp                              | D                                                                      | `there` đọc                     |
| -------------------------------- | ---------------------------------------------------------------------- | ------------------------------- |
| Mời                              | `{ email, name, roles }`                                               | không cần                       |
| Bàn giao                         | `{ row, listingsTo, contactsTo }`                                      | danh sách bàn giao              |
| Nhãn, Trường, Cách viết, Tên mẫu | thân yêu cầu; sửa thì kèm mã dòng, Trường kèm danh sách đã thấy lúc gõ | lớp riêng của sàn               |
| Gán dự án                        | `{ ids còn lại, project }`                                             | lớp riêng; bỏ các căn không còn |
| Nối dự án                        | `{ project, draft }`                                                   | lớp riêng, chưa nối             |
| Gộp liên hệ                      | `{ keep, picked }`                                                     | danh sách liên hệ               |

- Màn vẽ lại hộp bằng `back`, không nhờ nút mở: nút có thể đã mất (dải «Gán» khi bỏ hết tích, nút ở màn trống).
- `errors.form` trống vẫn phải có câu lỗi trong hộp mở lại: câu hôm nay.
- Không có «Mở lại»: 401, 403, bản ghi không còn, dự án đã được nối, liên hệ đã xoá theo yêu cầu. `send` ở `layer-dialogs.tsx` nói rõ 401 thay vì trả câu chung.
- Gán nhiều căn: rời giữa chừng thì `{ ids: ids.slice(at.sent) }`; một lời báo nói đã gán và còn mấy căn. Rời đúng lúc lượt cuối xong thì như hôm nay.

- [ ] Viết `boxes.tsx`: bảng 18 lối, mỗi dòng `{ name, screen(), open(), fill(), body, about }`; 13 dòng của task này, 5 dòng còn lại ở Task 5. Ba bài quét bảng ấy nên thêm hộp là thêm dòng.
- [ ] `mo-lai`: lối × 4 cách rời × 3 kiểu hỏng; đòi một lời báo có tên, từng ô bằng giá trị lúc lưu, có câu lỗi, thân lần hai bằng hệt lần đầu, rời thì hỏi (trừ Gộp). In số ô đã chạy.
- [ ] `khong-mo-lai` và `luu-xong` theo E3, E4; ca 450 căn: 200 rồi 250, đổi dấu tích, mỗi căn đúng một lần.
- [ ] Chạy, đỏ với «words lost after a refused save: <lối>»; sửa từng hộp tới khi xanh; chạy lại `tests/mot-khoi-mot-kieu/saving.test.tsx`, Expected: không ca cũ nào đổi. Commit theo từng màn.

## Task 5: Góc nhìn, người giữ căn, gắn sang căn khác

**Files:** `record-panel.tsx`, `listings/ui/{ways-back,inventory-grid,view-name-dialog,save-view-buttons,saved-view-menu}.tsx`, `record-parts/{keeper-change,draft-move}.tsx`; cùng ba bài của Task 4. **Phục vụ:** E1, E3, E4, E6. **independent:** false (cần Task 4)

**Produces:** `InventoryWaysBack` bọc ngoài `DataRegion`, vì chọn một trạng thái là vẽ lại cả vùng; `useInventoryWaysBack(): { view, keeper, move }`, mỗi cái một `OnLeft`.

- Góc nhìn: `send` giữ cách sắp lưới lúc bấm lưu, nên hộp mở lại gửi bộ lọc cũ.
- Người giữ: D `{ at, from, to }`; `from` là người đọc được lúc đầu, không đọc lại, để máy chủ còn thấy là đã đổi. Gắn căn: D `{ at, code, chosen, keeper }`.
- Hai hộp ở hồ sơ: hook đã hỏi rồi, nên mở hồ sơ bằng `openRecordAsked(id: string): void`, hàm mới ở `record-panel.tsx`, không hỏi lần hai như `openRecordAddress`; rồi đặt đích kèm `start` vào kho nhỏ sẵn có. Hộp hiện khi hồ sơ vẽ xong.
- `there`: người giữ đọc `/list-agent`, gắn căn đọc `/events`; chỉ 404 là không còn.

- [ ] Thêm 5 dòng vào bảng; ca riêng: đóng hồ sơ; sang căn khác; đang gõ ở căn khác thì hỏi đúng một lần; đổi bộ lọc trước khi bấm. Đỏ, viết, xanh: 216 ô. Commit.

## Task 6: Hộp xác nhận chờ 0,6 giây

**Files:** `use-change.tsx`, `member-dialogs.tsx` (Khoá), `handover-dialog.tsx` (Hoàn tác), `link-project.tsx` (Bỏ nối), `tests/support/press-answer.ts`; test `tests/hop-hoi/cu-hai.test.tsx`. **Phục vụ:** E8, E9, E13. **independent:** true

**Produces:** `useChange` gắn `useOwnPress` lên nút làm, tên đổi theo mỗi lần mở; ba hộp nhập truyền `irreversible`. `pressAnswer(page, button)`: chờ nút hiện đủ 650 ms rồi bấm.

- [ ] Ca quét: hộp × 90, 157, 250, 400, 590 ms × lệch 0, 24, 40 px × chuột, ngón tay, Enter, dấu cách, giữ phím → 0 việc, hộp còn mở; 610 và 900 ms → một việc; «Thôi» ở 90 ms đóng. Ca phím đặt con trỏ vào nút làm.
- [ ] Đỏ «answered by the press that opened it: <hộp>»; viết; xanh.
- [ ] Lệnh quét ở `design.md` tìm bài trình duyệt bấm hộp xác nhận; đổi cú bấm trả lời sang `pressAnswer`, không bớt câu đòi nào. Commit.

## Task 7: Đổi vai ở dải đầu màn

**Files:** `screen-banner.tsx`, `member-dialogs.tsx`, `members-screen.tsx`; test `tests/hop-hoi/doi-vai.test.tsx`. **Phục vụ:** E1, E2, E3. **independent:** false (cần Task 4)

**Produces:** `ScreenBannerState` thêm `press?: { label: string; onPress: () => void }`; D của Đổi vai `{ member, seen, roles }`, giữ ở `MembersScreen`.

- `saveWithBanner` xong thì chỉ gỡ dải do `saveWithBanner` đặt, của lần lưu nào cũng được; dải của Đổi vai đứng yên. Rộng hơn chữ «chính nó» ở `design.md`: người dùng lưu lại bằng nút thường của màn thì dải «chưa lưu» cũ phải mất như hôm nay.
- Mở Đổi vai của đúng người ấy từ danh sách cũng là mở lại: hộp hiện vai đã chọn, dải mất. Mở của người khác thì dải đứng yên. Bỏ ở «Bỏ thay đổi?» là bỏ hẳn.
- `useTell` nghe dải; bị lời khác thay thì câu và nút xuống lời báo đứng lâu. Mất mạng thì nút ở lời báo ngay từ đầu.

- [ ] Mỗi dòng của bảng «sống tới lúc nào» trong hợp đồng một ca. Đỏ, viết, xanh; `tests/hop-doi-vai.test.tsx` không đổi. Commit.

## Task 8: Bộ canh

**Files:** `form-dialog.tsx`, mọi nơi dùng; `tests/hop-hoi/{declared.ts,canh.test.ts}`. **Phục vụ:** E10. **independent:** false (cần Task 4–7)

**Produces:** `FormDialog` và `LayerForm` nhận `box?: "typed" | "answer" | { exempt: string }`. Kiểu dữ liệu để tuỳ chọn, vì chín tệp bài cũ dựng thẳng hộp chung và hai tệp trong đó không được đụng; bài quét mới là thứ bắt buộc, cho mọi chỗ dùng trong `src`.

- [ ] Bài đọc `src` bằng `readTree` sẵn có. Đòi: mỗi chỗ dùng có `box`; `"typed"` thì tệp có `onLeft`; `"answer"` thì có `irreversible`; miễn thì lý do không rỗng; hộp dựng thẳng từ thư viện thì có dòng khai. `listing-cell-edit.tsx` khai ở `declared.ts` tới khi Task 10 làm. In số đếm và so với lệnh quét.
- [ ] Bốn bản phá của E10, mỗi bản đỏ và gọi tên tệp. Commit.

## Task 9: Bấm thật, ảnh, bản phá

**Files:** `tests/e2e-db/hop-hoi.spec.ts`, `rang/{chay.sh,pha.py}`, `_acceptance/…/chung-minh-man.md`. **Phục vụ:** E2, E5, E6, E7, E8, E9, E13, E14, E15, E16, E17. **independent:** false

- [ ] Viết các nhóm `that`, `dang-go`, `ban-ghi-doi`, `bo-nho`, `cu-hai`, `cu-that`, `anh`, `bai-cu`. Chạy lại trọn `pha.py`: mọi bản phá đỏ đúng câu, ở cả hai mức máy.
- [ ] **[lượt máy]** Trọn `make test` trước mỗi commit chạm `src` hay `tests`.
- [ ] **[lượt máy]** Chạy từng nhóm; mở từng ảnh mà xem. Bốn đại diện bấm thật gồm Bỏ nối dự án, tới nay chưa bấm.
- [ ] Chấm khuôn và màu (E14, E15, E16) bằng lệnh ở `evals.yaml`; Expected: không dòng «lệch:», không mã màu thô.
- [ ] **[lượt máy]** `make check`, `npm run build`, `make e2e`. Ghi một dòng `make log`, sửa `design/behaviors.md` và trang wiki có liên quan.
- [ ] Hồ sơ lên `implemented`, chạy lại `make check`, xin lượt chấm.

## Task 10: Đã bán, Đã cho thuê, Rút (AC-10)

**Phục vụ:** E11. **independent:** false. **Chờ** hàng «chạm hai lần không đổi giá» vào `main`; `listing-cell-edit.tsx` của hàng ấy.

- [ ] Hàng ấy vào rồi: lấy `main` về, thêm ba lối vào bảng của Task 4, làm như Task 5. Chưa vào mà các task khác đã xong: hỏi chủ kho chờ hay chuyển AC-10 sang hàng sau.

## Thứ tự và giờ máy

| Đoạn                        | Task, theo thứ tự         | Đứng một mình được                                                      | Lượt máy, ước                                                                       |
| --------------------------- | ------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Nền                         | đo đường nền              | —                                                                       | 1 giờ                                                                               |
| A. Cú bấm nhầm              | 1 → 6                     | có: hai bản vá bài đo và 0,6 giây ở hộp xác nhận không cần phần nào sau | tới 1 giờ 30: E8, E9, E12, mỗi nhóm tới 30 phút                                     |
| B. «Mở lại»                 | 2 → 3 → 4 → 5 → 7 → 8 → 9 | có, sau A                                                               | tới 2 giờ 15: E2, E5, E6, E7 tới 30 phút, E19 tới 15; thêm 1 giờ cho bộ kiểm cả kho |
| C. Đã bán, Đã cho thuê, Rút | 10                        | không                                                                   | nằm trong lượt cuối của B nếu kịp                                                   |
| Chấm                        | —                         | —                                                                       | 4 đến 6 giờ một vòng                                                                |

- Số của nhóm là trần khai ở `evals.yaml`, chưa đo. 1 giờ lấy từ lượt 54–55 phút của hàng `canh-mot-khoi-mot-kieu`; giờ chấm lấy từ hai hàng nêu ở `design.md` (3 giờ 40 và 5 giờ 50).
- Bộ bài đơn vị trước mỗi commit mã cũng cần lượt, chưa tính ở trên. Không lượt nào đè lên 06:30–07:15 ngày 28/12.
- AC-10: ghép `main` khi hàng «chạm hai lần không đổi giá» đã vào. Sáng 28/12 chưa vào thì hỏi chủ kho cho tách: AC-10 và E11 sang một hàng riêng, phần còn lại đi trước, ba hộp ấy chạy như hôm nay.

## Phép phá, viết cùng lúc với mã

`rang/pha.py` có từ Task 1. Mỗi task thêm bản phá của mình trong cùng commit với mã, và commit chỉ xong khi bản phá đã đỏ đúng câu. Mọi nhóm trình duyệt chạy ngay từ bản đầu ở hai mức: thường và
CPU chậm 6 lần (`Emulation.setCPUThrottlingRate`, Chromium). Ca nào chỉ xanh ở mức thường là bài chưa xong.

| Tiêu chí | Bản phá                                                                                                 | Phải đỏ với                                                                                                         |
| -------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| AC-1     | bỏ phần giữ chữ ở từng lối; coi chữ trả lại là chưa gõ; giữ ở hồ sơ thay vì ở màn; bỏ nút ở dải Đổi vai | `words lost after a refused save`, `left without asking`, `the way back leads nowhere`, `no way back in the banner` |
| AC-2     | cho mọi lần hỏng một nút                                                                                | `a way back that cannot work`                                                                                       |
| AC-3     | cắt theo danh sách tích mới; quên dọn phần giữ                                                          | `a unit was never sent`, `old words in a new box`                                                                   |
| AC-4     | mở thẳng, không hỏi                                                                                     | `typed words dropped by the way back`                                                                               |
| AC-5     | gửi mốc cũ thành mốc mới; mở hộp khi bản ghi đã mất                                                     | `overwrote another person`, `an empty box for a record that is gone`                                                |
| AC-6     | ghi vào `sessionStorage`                                                                                | `unsaved words kept on the device`                                                                                  |
| AC-7     | bỏ luật ở hộp chung; bỏ riêng khoá phím; 600 thành 500                                                  | `answered by the press that opened it`, ca phím, mức 590                                                            |
| AC-8     | khoá cả «Thôi»; 600 thành 700                                                                           | `the way out was held`, mức 610                                                                                     |
| AC-9     | bốn hộp khai sai                                                                                        | tên tệp                                                                                                             |
| AC-10    | bỏ phần giữ                                                                                             | `words lost after a refused save`                                                                                   |
| AC-11    | năm bản phá ở E12, ba ở E18                                                                             | ca đã nêu ở hai eval ấy                                                                                             |
| AC-12    | đặt ở chỗ lời báo thường; không ẩn khi hộp mở; bỏ dấu ×                                                 | `covers the bottom bar`, `covers a button of the open box`, `no way to dismiss`                                     |
