# Review findings: bang-hang-keo-gian-cot (round 1)

## Trong hợp đồng

- **Enter (và Space) ở mép cột mở hồ sơ thay vì trả bề rộng khi lưới đang có ô được chọn** — `src/components/candidate/data-region.tsx:1854` · high · AC: AC-3
  Mép cột (ColumnResizeHandle) nằm trong thead, tức là bên trong div `data-region-scroll-content` có `onKeyDownCapture={onGridKeyDownCapture}` (dòng 2497). Hàm này chạy ở pha capture, trước `onKeyDown` của mép, và chỉ bỏ qua khi target nằm trong hàng thêm (`ADD_ROW_SLOT`); nó không xét `data-cell-interactive` hay target nằm ở đầu cột. `event.stopPropagation()` và `data-cell-interactive` của mép chỉ chặn bộ chọn ô của ReUI, không chặn được hàm capture này.  Kịch bản: bấm chọn một ô không sửa tại chỗ được (ví dụ cột Toà, hoặc mọi ô với vai không có quyền sửa), rồi Tab hay focus tới mép một cột đã kéo, bấm Enter. `table.getFocusedCell()` vẫn trả ô cũ, `gridKeyAction` trả "record", hàm gọi preventDefault + stopPropagation rồi `openRef.current(id)`: hồ sơ của dòng cũ mở ra, cột KHÔNG về bề rộng tự tính. Nếu ô đang chọn là cột «…» thì Enter mở menu dòng. Space ở mép cũng mở hồ sơ, với mọi ô đang chọn.  Đã chạy lại bằng bài jsdom tạm ngoài kho, với DataRegion thật, `resizeName` và `record`, cột Dự án lưu sẵn 300 px: không chọn ô thì Enter ở mép xoá số đã lưu (đúng); chọn ô Toà của dòng r-1 trước thì `navigate` được gọi với "r-1" và chỗ nhớ vẫn là {"Listing.subdivisionName":300}.  Việc này phá AC-3 («đứng ở mép ấy bấm Enter thì riêng cột ấy về bề rộng tự tính»). Bài e2e hiện có không bắt được: AC-3 bấm Enter khi chưa chọn ô nào, còn AC-2 có chọn ô nhưng chỉ thử mũi tên, Home, End. Hướng sửa: trong `onGridKeyDownCapture`, trả về sớm khi target nằm trong `[data-slot="column-resize-handle"]` (hoặc trong thead), và thêm ca Enter ở mép khi đã có ô không sửa được đang chọn.
- **Hình 4 (âm-tính-một-mình): bài bảng có cột «…» (E12 c) chỉ đòi «không vượt mức», không đòi phím End đã kéo được cột** — `tests/column-resize-shared.test.tsx:240` · medium · AC: AC-10
  Sau press("bon","Căn","End") và press("bon","Toà","End") (dòng 237-238), bài chỉ xét hai điều: danh sách cột đứng yên không đổi, và `frozenPx() <= Math.max(own, width*0.8)+1`. Cả hai đúng sẵn khi cột chưa hề đổi bề rộng, vì lúc ấy frozenPx() == own. Không dòng nào đòi frozenPx() > own hay cột bằng aria-valuemax. Đã thử trên bản chép ngoài cây: đổi `End: box.max` thành `End: box.width` trong column-resize-handle.tsx (End không làm gì), ba tệp tests/column-resize* vẫn xanh 28/28, gồm cả ba ca 1069, 653, 429 px. Chiều đỏ ở dòng 246-254 chỉ tự lọc bớt một mã khỏi danh sách, nên không chứng minh việc kéo đã xảy ra. Vì vậy lời hứa AC-10 «cột … cũng dừng ở mức của AC-6, cột thứ hai vẫn đứng yên khi kéo» có thể xanh rỗng trong E12.
- **Hình 4 (âm-tính-một-mình): tám ca mức giới hạn của AC-6 chỉ xét cận trên, ca nào cũng qua khi kéo không có tác dụng** — `tests/e2e/bang-hang-keo-gian-cot.spec.ts:795` · medium · AC: AC-6
  checkFrozen (dòng 795) chỉ ném lỗi khi cột đứng yên quá rộng; pull() (dòng 837-840) và measure() không đòi Căn hay Toà đã rộng hơn số tự tính. Bằng chứng có sẵn: .acceptance-runs/bang-hang-keo-gian-cot/e2e-2.log dòng 133-147 in đủ tám ca với «Căn 78, Toà 134», đúng bằng bề rộng tự tính, tức kéo không đổi gì. Cả tám lần measure vẫn qua; bài chỉ đỏ về sau ở một phép toThrow (dòng 151 của nhật ký). Chiều đỏ `unheld` (dòng 896) dùng wide.frozen nên chỉ làm đối chứng dương cho lần kéo ở 1440. Bốn ca có lần kéo riêng không có đối chứng: «1440, record pinned», «768», «1024», «1024 after a floating record». Nếu kéo hỏng riêng ở các khổ ấy, bài vẫn xanh và assertCount(measured, 8) vẫn báo đủ tám ca.
- **Hình 5 (tuyên quét LỚP nhưng chỉ có điểm-case): lưới «không bài cũ nào bị nới phép so» của E9 (c) bỏ sót mọi expect.poll và mọi phép so xuống dòng** — `_acceptance/bang-hang-keo-gian-cot/rang/chay.sh:91` · medium · AC: AC-9
  AC-9 hứa «không bài nào bị bớt phép so hay nới ngưỡng so với main, trừ đúng một hằng», và bước này in «đúng một dòng đổi, khai trước». Nhưng JUDGES='expect\(|throw new Error\(|const [A-Z][A-Z_]+ = -?[0-9]|[<>]=? ?-?[0-9]+' không khớp `expect.poll(...).toBe(...)`, cũng không khớp dòng `).toBe(...)` mà Prettier tách ra từ một expect nhiều dòng. Ở mốc main, mười bài cũ có 32 dòng so như vậy không được đọc, trong đó bang-hang-mot-dong-cong-cu.spec.ts 14 dòng và sheet.spec.ts 8 dòng (chính tệp hàng này sửa). Đã chạy kept_lines trên bản sao: đổi 10 dòng của bang-hang-mot-dong-cong-cu.spec.ts và 6 dòng của sheet.spec.ts thành `.toBeDefined()`, ví dụ `await expect.poll(() => footerCount(page)).toBe(line.count)`; hàm không in gì, tức vẫn coi là nguyên vẹn. Chiều đỏ của E9 chỉ thử các dòng mà biểu thức đã khớp (`toBe(14)`, `i < 60`), nên không lộ lỗ này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Mép cột không xét phím bổ trợ: Alt+Mũi tên trái đổi và lưu bề rộng, đồng thời chặn lệnh Lùi của trình duyệt**
  Người dùng thấy gì: Khi con trỏ bàn phím đang ở mép cột, bấm Alt hoặc Cmd cùng mũi tên sẽ đổi bề rộng cột thay vì quay lại trang trước như người dùng định làm.
  Căn cứ: Nhẹ: chỉ xảy ra khi đang đứng ở mép cột, không mất dữ liệu, người dùng tự kéo cột lại hoặc bấm nút Lùi của trình duyệt được, và sửa rẻ nên có thể ghi lại làm hạn chế đã biết.
  file: `src/components/candidate/column-resize-handle.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình 3 (so chuỗi thay vì quan hệ): phép «không hai bảng trùng tên» so nguyên chuỗi, không xét tên ghép có đầu chữ trùng tên khác**
  Người dùng thấy gì: Nếu sau này hai bảng đặt tên gần giống nhau theo kiểu tên ghép, chúng có thể dùng chung chỗ nhớ bề rộng cột mà bài kiểm không báo, khiến kéo cột ở bảng này làm đổi bảng kia.
  Căn cứ: Hiện chỉ có một tên đang dùng nên chưa ai gặp, hậu quả nếu xảy ra chỉ là bề rộng cột lẫn giữa hai bảng và xoá được bằng nút trả mặc định, nên chưa đáng mở việc.
  file: `tests/column-resize-shared.test.tsx`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
