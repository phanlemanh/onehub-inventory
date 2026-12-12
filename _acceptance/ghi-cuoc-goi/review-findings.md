# Review findings: ghi-cuoc-goi (round 1)

## Trong hợp đồng

- **Price calculator: after the person types «Về tay», changing the fee condition or the brokerage rate does not recompute «Giá chủ báo», so the two numbers no longer match** — `src/modules/listings/ui/record-parts/call-calc.tsx:162` · medium · AC: AC-4
  Once the person types in the net field (onNet), CalcState.from becomes "net" and the net field shows calc.net, the typed text. grossForNet is only called inside onNet. The other three controls just call onCalc({...calc, inclusion|broker}) and never call onPrice: the Bao phí / Không bao phí buttons (line 162), the brokerage % input (line 209), and Alt+1/Alt+2 in call-mode.tsx:233-235. The result is that «Giá chủ báo» keeps the price worked out under the old condition, while «Về tay» still shows the typed net. The hint at line 194-197, «rounded up to <gross>», is then also wrong. Example: type net 950,000,000 under «Bao phí» and the gross becomes about 1,0xx,000,000. Press Alt+2 «Không bao phí»: the net still reads 950,000,000 and the gross stays at 1,0xx,000,000. Spec §3.5 says the two numbers are equal under «Không bao phí». The same happens after changing the brokerage %. That stale gross is the draft's single price (draft.price), so choosing «Hạ giá» and saving sends a list price that does not give the net shown on screen.
- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): chiều «trước đó nổi · ghim · ghim rộng nhất» của do-rong-15-o không được thực thi** — `tests/ghi-cuoc-goi-luat.test.ts:28` · high · AC: AC-1
  evals.yaml (AC-1 do-rong-15-o, E1) tuyên ma trận 4 vùng × 3 trạng thái trước (floating/pinned/pinned-widest), và hứa «rời Gọi trả đúng độ rộng trước đó». Ở dòng 28-30, `from` có trong mỗi ô, nhưng thân ca ở dòng 37-46 hủy cấu trúc là `({ area, open })` và gọi `callWidth(area)`. Không có lệnh nào dựng trạng thái trước, đọc độ rộng trước hay kiểm việc trả lại sau khi rời Gọi. Vì vậy 12 ô «Gọi» thật ra là 4 ô, mỗi ô chạy lại 3 lần y hệt, và hằng 15 đếm cả những ô trùng ấy. Tìm trong tests/ không có phép đo nào cho việc trả độ rộng cũ khi rời Gọi (chỉ dòng 28 nhắc 'pinned-widest'). Một lỗi làm hỏng độ rộng cũ hoặc phụ thuộc trạng thái trước vẫn để ca này xanh.
- **Hình dạng 3 (lời hứa là quan hệ, assert chỉ chặn biên): không ô nào đo vế 3/5 vùng làm việc của độ rộng Gọi** — `tests/ghi-cuoc-goi-luat.test.ts:43` · high · AC: AC-1
  E1 hứa độ rộng = min(768, 3/5 vùng làm việc, vùng làm việc − 480), không dưới 320. Mỗi ô (dòng 43-45) chỉ assert `w <= CALL_MAX_WIDTH`, `w >= PIN_MIN_WIDTH` và `area - w >= CALL_GRID_FLOOR`; không có assert `w <= area * PIN_MAX_SHARE`. Dòng 49 ghim [320, 496, 704, 768] cho các vùng 800/976/1184/1392, nhưng ở cả bốn vùng này vế 3/5 không phải vế nhỏ nhất: 800→320 do vế −480, 976→496 do −480, 1184→704 do −480 (vì 3/5 = 710,4), 1392→768 do trần. Vế 3/5 chỉ là vế nhỏ nhất ở khoảng vùng 1200–1280, mà ma trận không có ô nào ở đó. Bỏ `area * PIN_MAX_SHARE` khỏi `callWidth` (src/components/candidate/record-pin.ts:83) thì cả ca vẫn xanh, và không cặp phá thử nào trong pha-thu.mjs chạm vế này.
- **Hình dạng 3 (assert «chuỗi có mặt» thay cho quan hệ): dòng lịch sử sau khi lưu chỉ được đo bằng hai chuỗi rời trên cả ngăn** — `tests/e2e-db/ghi-cuoc-goi.spec.ts:108` · medium · AC: AC-7
  Lời hứa của E7b/E7U là «Lịch sử» có một dòng «Gọi chủ nhà · <kết quả>» kèm ghi chú, tức kết quả và ghi chú cùng nằm trên một dòng lịch sử. Dòng 108-109 chỉ có `toContainText("Gọi chủ nhà")` và `toContainText(NOTE)`, mỗi assert riêng rẽ trên toàn `[data-slot="record-panel"]`. Không kiểm nhãn kết quả, không kiểm hai chuỗi nằm trên cùng một `[data-history-item]`. Thêm nữa, ca mà eval đặt tên ('luu-cuoc-goi-tron-luong' ở 1024 và 1440 với Hạ giá, đúng một PATCH, các việc tương ứng; 'thieu-ket-qua') không có trong spec: spec chỉ chạy ở 1440 (dòng 88-91) với Giữ giá/Không nghe máy.
- **Hình dạng 3: quan hệ «tab Lịch sử = Lịch sử ở Xem, cùng thứ tự» (tab-lich-su-cung-nguon) chỉ được đo bằng nhãn tab** — `tests/e2e/ghi-cuoc-goi.spec.ts:107` · low · AC: AC-3
  E2 đặt tên ca 'tab-lich-su-cung-nguon', hứa tab Lịch sử có đúng các dòng của «Lịch sử» ở Xem, cùng thứ tự. Trong spec, phép đo duy nhất về Lịch sử là chuỗi nhãn tab "Lịch sử" có mặt (dòng 107-111). Không spec nào so danh sách dòng của tab với danh sách dòng ở Xem (tìm 'tab-lich-su-cung-nguon' trong tests/ không có kết quả).

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **OwnerCall rule keeper-only claims the database checks 'Active', and implemented_in points only at the migration**
  Người dùng thấy gì: Một dòng mô tả luật trong tài liệu mô hình nói cơ sở dữ liệu cũng kiểm trạng thái «Đang bán», nhưng thực tế chỉ phần mềm kiểm. Người dùng không thấy gì khác, chỉ người đọc tài liệu có thể hiểu nhầm.
  Căn cứ: Không ảnh hưởng người dùng, chỉ làm người đọc tài liệu hiểu lệch và sửa lại sau rất rẻ.
  file: `ontology/entities/OwnerCall.yaml`
  severity: low
  Đề xuất: known-limits

- **HistoryBody.truncated now also covers calls, but its doc still says 'events' only**
  Người dùng thấy gì: Lời chú giải của cờ báo «lịch sử bị cắt bớt» chưa nhắc tới cuộc gọi. Người dùng vẫn thấy lịch sử đúng, chỉ lập trình viên về sau dễ hiểu nhầm.
  Căn cứ: Không ảnh hưởng người dùng và chỉ xảy ra khi một căn có hơn vài trăm dòng lịch sử; sửa sau rất rẻ.
  file: `src/modules/listings/events-http.ts`
  severity: low
  Đề xuất: known-limits

- **Listings UI repeats company-config's fee endpoint and trusts its response with an unchecked cast**
  Người dùng thấy gì: Khối tính giá lấy bảng thuế phí bằng một đường dẫn chép lại và tin dữ liệu trả về mà không kiểm. Hôm nay vẫn chạy đúng; nếu sau này phía bảng phí đổi dạng dữ liệu, khối tính giá có thể hỏng muộn và khó hiểu.
  Căn cứ: Hôm nay không gây lỗi cho người dùng, rủi ro chỉ xuất hiện khi có thay đổi sau này, và người dùng tải lại được.
  file: `src/modules/listings/ui/record-parts/call-calc.tsx`
  severity: low
  Đề xuất: known-limits

- **listing-record-full.tsx grows past the 800-line cap**
  Người dùng thấy gì: Một tệp mã của hồ sơ căn dài hơn giới hạn quy ước 30 dòng. Người dùng không thấy khác biệt nào.
  Căn cứ: Không có hậu quả nào cho người dùng và vượt rất ít; tách tệp sau này tốn công hơn lợi ích trước mắt.
  file: `src/modules/listings/ui/listing-record-full.tsx`
  severity: low
  Đề xuất: wont-fix

- **Brokerage % field does nothing when the company has removed the default brokerage item from its fee schedule**
  Người dùng thấy gì: Ở sàn đã xoá khoản môi giới khỏi bảng thuế phí, ô «Môi giới %» vẫn nhập được nhưng không làm số tiền về tay thay đổi. Người dùng có thể tưởng số đã tính theo tỉ lệ họ gõ.
  Căn cứ: Chỉ gặp ở sàn đã tự xoá khoản này, không mất dữ liệu và không ghi gì sai, nhưng số hiển thị có thể gây nhầm khi nói giá với chủ nhà.
  file: `src/modules/company-config/fee-schedule.ts`
  severity: medium
  Đề xuất: known-limits

- **«Sàn mình bán» with the close date cleared is sent anyway and fails with an unrelated error message**
  Người dùng thấy gì: Nếu đầu chủ xoá trống ngày chốt rồi lưu lối «Sàn mình bán», hệ thống từ chối nhưng báo một câu không liên quan tới ngày. Người dùng không biết cần điền lại ngày.
  Căn cứ: Không mất dữ liệu, không ghi sai, người dùng thử lại và điền ngày là xong; chỉ là thông báo khó hiểu.
  file: `src/modules/listings/ui/record-parts/call-mode-rules.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (ma trận viết trước không khớp ô thực chạy): phim-ket-qua-16-o thiếu vị trí «nhóm còn thiếu»**
  Người dùng thấy gì: Chưa có phép thử nào kiểm các phím H, G, B, K khi con trỏ đang ở mục Còn thiếu. Nếu phím hành xử sai ở đó, lỗi sẽ chỉ lộ khi người dùng gặp.
  Căn cứ: Là thiếu phép thử chứ chưa thấy lỗi thật, người dùng bấm lại hay dùng chuột được, và bổ sung phép thử sau rẻ.
  file: `tests/ghi-cuoc-goi-man.test.tsx`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» thay cho quan hệ): dòng từ điển chỉ được kiểm là có chứa 'OwnerCall'**
  Người dùng thấy gì: Phép thử chỉ kiểm từ điển có nhắc tên khái niệm cuộc gọi, không kiểm tên hiển thị khớp nhãn. Nếu sau này hai bên lệch nhau, phép thử vẫn xanh.
  Căn cứ: Không ảnh hưởng người dùng hôm nay, chỉ là chữ trong tài liệu có thể lệch, và sửa sau rẻ.
  file: `tests/ghi-cuoc-goi-mo-hinh.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (quan hệ «cùng việc như sửa thường» bị đo bằng bảng viết tay)**
  Người dùng thấy gì: Phép thử so các việc ghi vào sổ với một bảng gõ tay thay vì so với lần sửa thường. Nếu sau này đường sửa thường đổi, hai đường có thể lệch mà không ai báo.
  Căn cứ: Hôm nay không gây lỗi, chỉ là rủi ro lệch về sau và có thể bắt lại khi sửa đường sửa thường.
  file: `tests/db/ghi-cuoc-goi.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assert âm tính một mình): khong-cuon-ngang coi phần tử vắng mặt là 0**
  Người dùng thấy gì: Phép thử «không cuộn ngang» có thể báo xanh dù không tìm thấy vùng cần đo. Nếu sau này có lỗi cuộn ngang, phép thử có thể không bắt được.
  Căn cứ: Hôm nay không có lỗi nhìn thấy, chỉ là lưới an toàn yếu, và người dùng gặp lỗi cuộn ngang vẫn tự tải lại được.
  file: `tests/e2e/ghi-cuoc-goi.spec.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
