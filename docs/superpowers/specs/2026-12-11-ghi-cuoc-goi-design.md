# Ghi cuộc gọi trong hồ sơ căn (hàng 14a) — bản thiết kế

Hồ sơ: `_acceptance/ghi-cuoc-goi/` · hạng T3 · nguồn ý định: hàng `14a` của `docs/plan/lo-trinh.json` và ô cơ hội
`_acceptance/ghi-cuoc-goi/opportunity.md` (build, 2026-12-11).

## 1. Việc này làm gì

Người giữ căn bấm «Ghi cuộc gọi» ở đáy hồ sơ căn trên máy tính. Hồ sơ chuyển sang trạng thái thứ ba, **Gọi**, đứng cạnh
Xem và Sửa. Trong lúc nói chuyện với chủ nhà, người ấy nhìn năm dữ kiện ở đầu ngăn, tính giá chủ báo ra về tay và ngược
lại, chọn kết quả cuộc gọi bằng phím, hỏi luôn các mục còn thiếu, gõ một ghi chú, rồi bấm «Lưu cuộc gọi» **một lần**.
Lần lưu ấy ghi mọi thay đổi của căn và một dòng cuộc gọi; dòng ấy hiện trong phần «Lịch sử» của hồ sơ.

Hàng 14 đã dựng nút ở đáy hồ sơ và ngăn kết quả bốn lựa chọn. Hàng 14a thay ngăn ấy **trên máy tính, ở hồ sơ căn** bằng
trạng thái Gọi. Điện thoại và màn Hôm nay giữ ngăn kết quả của hàng 14, không đổi.

## 2. Căn cứ đã có

| Nguồn                                                    | Điều rút ra                                                                                          |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Hàng 14a, `bat_khi`                                      | Danh sách việc phải thấy được; là ngưỡng sống của ô cơ hội                                           |
| Chủ kho 11/12: «Chọn A», «Gộp vào 14a», «A thay hết màn» | Gọi rộng ba phần năm vùng làm việc, tối đa 768; bảng giữ ít nhất 480; mỗi cột từ 320                 |
| `design/patterns/ho-so-can.md`                           | Hồ sơ căn có trạng thái Xem, Sửa, Nháp; đáy có đúng một nút; rời khi đang đổi thì hỏi «Bỏ thay đổi?» |
| Quyết định 0057 và `ontology/entities/ListingEvent.yaml` | Sổ việc của căn chỉ thêm, không sửa, không xoá; chữ tự do không vào sổ việc                          |
| Quyết định 0078                                          | Không còn trang khách; thứ ra ngoài là chữ chép và tin Zalo, dựng từ luật ẩn                         |
| `src/modules/company-config/fee-schedule.ts`             | Về tay tính từ bảng thuế phí của sàn; môi giới 0–5 %, bước 0,1                                       |
| Quỹ hàng, hàng 28 và 29                                  | Mục «Từ Quỹ hàng» dưới đây                                                                           |

### Từ Quỹ hàng

Trang tri thức: `docs/tri-thuc/wiki/chu-de/ho-so-can.md`. Hồ sơ đã ký của Quỹ hàng: `cuoc-goi-khai-thac` (hàng 28) và
`goi-ep-gia-dot-hai` (hàng 29), cùng một trang `/units/call`.

| Quỹ hàng chọn                                                                                                                                                                | Ở đây                                                                    | Vì sao                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| Chế độ cuộc gọi là một chế độ của hồ sơ, bố cục Hồ sơ                                                                                                                        | Giữ                                                                      | Cùng ý với trạng thái Gọi của khuôn hồ sơ căn                                           |
| Một trang riêng `/units/call`, một cột 48rem                                                                                                                                 | Bỏ                                                                       | Ở đây hồ sơ căn là ngăn cạnh bảng; chủ kho chọn lối A (ba phần năm, hai cột khi đủ chỗ) |
| Bốn kết quả H · G · B · K, ba lối của B bằng 1–3                                                                                                                             | Giữ                                                                      | Hàng 14 đã dựng đúng bộ này                                                             |
| «Không nghe máy» không ghi gì                                                                                                                                                | Đổi: ghi một dòng cuộc gọi (Hỏi-1)                                       | Quỹ hàng bỏ vì chưa có loại việc; hàng này khai khái niệm cuộc gọi                      |
| Ghi chú cuộc gọi: không làm (cần lần chuyển lược đồ)                                                                                                                         | Làm                                                                      | Đúng việc của hàng 14a                                                                  |
| Mỗi lần chọn trong danh sách hỏi ghi ngay một việc                                                                                                                           | Đổi: lưu một lần                                                         | Câu giao: «rồi lưu một lần vào lịch sử của căn»                                         |
| Trong ô giá: Alt+1 Bao phí, Alt+2 Không bao phí                                                                                                                              | Giữ, ở khối Tính giá                                                     | Phím đã quen tay với người dùng Quỹ hàng                                                |
| Danh sách hỏi năm mục của mức đủ, chọn bằng số                                                                                                                               | Giữ cách chọn; câu gợi ý cho pháp lý và tài chính là đề xuất mới (Hỏi-7) | Ở đây hai mục ấy là chữ tự do, kho chưa có tập giá trị                                  |
| Tính ngược: giá nhỏ nhất mà về tay không dưới số đã gõ, theo đồng                                                                                                            | Giữ luật, thêm làm tròn lên một triệu (Hỏi-4)                            | Giá nói với chủ nhà theo triệu                                                          |
| Môi giới sửa cho một lần tính, 0–10 %                                                                                                                                        | Giữ ý, khoảng 0–5 %                                                      | Một luật: khoảng của `fee-schedule.ts`                                                  |
| Lịch sử trả giá, giá đáy, so giá trong toà                                                                                                                                   | Không làm                                                                | Hàng 14b `can-cu-tra-gia`                                                               |
| Mất mạng: xếp hàng trên máy, gửi sau                                                                                                                                         | Bỏ                                                                       | Luật kho: trước MVP không lưu dữ liệu sàn trên máy                                      |
| Lỗi đã gặp: trưởng nhóm không có vai Đầu chủ vẫn thấy nút; Enter sau khi bấm chuột bỏ chọn; phím số chạy khi con trỏ ở ngoài danh sách hỏi; báo «Đã ghi» khi máy chủ từ chối | Viết thành ca kiểm                                                       | AC-5, AC-6, AC-9, AC-10                                                                 |

## 3. Các lựa chọn

### 3.1 Chỗ ở: trạng thái Gọi của hồ sơ căn

Gọi là trạng thái của khuôn `ho-so-can`, làm theo cách của Sửa: cùng khung, đầu và đáy riêng, `data-record-mode="call"`.
Đáy có «Thôi» và «Lưu cuộc gọi». Ctrl/⌘+Enter lưu. Esc hay «Thôi» khi đã nhập gì thì hỏi «Bỏ thay đổi?». Lưu xong hồ sơ
về trạng thái Xem của chính căn ấy, phần «Lịch sử» có dòng mới — như Sửa.

Lối khác đã bỏ: trang riêng như Quỹ hàng (mất bảng bên cạnh, trái lời «Chọn A»); giữ ngăn trượt của hàng 14 rồi nhồi
thêm (khuôn hồ sơ cấm ngăn trượt trong hồ sơ, và không đủ chỗ cho khối tính giá).

### 3.2 Độ rộng và số cột

- Rộng = nhỏ nhất của ba số: 768, ba phần năm vùng làm việc, vùng làm việc trừ 480. Không dưới 320.
- Ngăn từ 672 trở lên: bốn nút kết quả một hàng. Hẹp hơn: hai hàng hai nút. Phần còn lại của ngăn là một cột ở mọi
  độ rộng (§3.3).
- Ở 1024 (thanh bên thu gọn, vùng làm việc 944) ngăn 464; ở 1440 (vùng 1360) ngăn 768. Số đo thật ở `design-pass.md`.
- Rời trạng thái Gọi thì ngăn về đúng độ rộng trước đó (nổi hay ghim).
- Trạng thái Gọi chỉ mở khi vùng làm việc từ 800 (320 của ngăn cộng 480 của bảng — hai số chủ kho đã cho). Vùng hẹp
  hơn, ví dụ khổ 768 (vùng 688) hay thanh bên mở rộng ở khổ nhỏ, thì nút mở ngăn kết quả của hàng 14 như cũ. Ngưỡng tính
  theo vùng làm việc lúc bấm, không theo khổ màn; vùng co dưới 800 khi đang Gọi thì ngăn giữ 320 và bảng hẹp lại, không
  đóng Gọi giữa chừng.

Luật độ rộng cùng họ với quyết định 0024 và 0031. Dòng mới của sổ quyết định thiết kế (`design/decisions.yaml`) do dãy
ghi trong PR của hàng, qua lối của design-assembly, dẫn nguyên văn lời chủ kho «Chọn A» ngày 11/12.

### 3.3 Bố cục — phương án B «Kết quả cố định + tab ngang»

Chủ kho chọn bố cục này trên bản bấm được («Chọn B», vòng 3 của `design-pass.md`; hai phương án bỏ là A «tab bên trái»
và C «hai thẻ cân, không tab»). Bản hai cột của lượt đầu bị chê «chưa gọn gàng và chưa cân đối».

| Vùng             | Có gì                                                              |
| ---------------- | ------------------------------------------------------------------ |
| Đầu ngăn         | tên căn, năm dữ kiện (§3.4), dòng «Gọi lần trước»                  |
| Kết quả cuộc gọi | bốn nút, luôn thấy, không nằm trong tab                            |
| Hàng tab         | «Tính giá» (mở sẵn) · «Còn thiếu» kèm số mục còn thiếu · «Lịch sử» |
| Đáy              | ô Ghi chú cuộc gọi, rồi «Thôi» và «Lưu cuộc gọi»                   |

Vì sao: lúc đang gọi, việc chính là chọn kết quả, nên nhóm ấy đứng trên cùng ở mọi khổ; mỗi lúc chỉ một việc phụ mở ra,
nên ngăn 464 ở khổ 1024 không phải cuộn. Ghi chú ở đáy vì người gõ nó suốt cuộc gọi, ở tab nào cũng vậy. Đánh đổi: Còn
thiếu nằm sau một tab; số trên tab nhắc là còn mục.

Tab là `Tabs` của kho (theo mẫu ReUI `c-tabs-1`). Đổi tab không mất giá trị đã nhập ở tab khác. Vào Gọi thì con trỏ
đứng ở nhóm Kết quả cuộc gọi, nên H G B K chạy ngay. Tab «So giá» của hàng 14b sẽ đứng thứ tư trong hàng tab này.

### 3.4 Đầu ngăn: năm dữ kiện

1. Giá chào kèm điều kiện phí.
2. Số ngày lên bảng: số ngày lịch Việt Nam từ lúc căn vào kho.
3. Đổi giá: «đổi giá N ngày trước», tính từ lúc đặt giá.
4. Xác nhận: «xác nhận N ngày trước», hoặc «chưa xác nhận».
5. Mức đủ: «k/5» kèm tên các mục còn thiếu.

Dưới năm dữ kiện là dòng «Gọi lần trước · N ngày trước · <kết quả> · «<ghi chú>»» của cuộc gọi mới nhất, hoặc «Chưa
gọi lần nào». Người gọi thấy ngay lần trước chủ hẹn gì. Người ở trạng thái Gọi luôn là người giữ căn, nên luôn được đọc
ghi chú (§3.11).

Số ngày đếm theo UTC+7, cùng hàm ngày đã có của kho. Căn cho thuê hiện giá thuê; khối Tính giá ẩn với căn cho thuê vì
bảng thuế phí chỉ tính cho bán.

### 3.5 Tính giá hai chiều

- Ô «Giá chủ báo» điền sẵn giá chào. Gõ vào đó thì «Về tay» tính lại. Gõ vào «Về tay» thì «Giá chủ báo» tính lại.
- Chiều xuôi dùng đúng hàm về tay đã có. Chiều ngược là một hàm mới, đặt cạnh hàm xuôi: giá nhỏ nhất mà về tay không
  dưới số đã gõ; kết quả làm tròn **lên** một triệu (Hỏi-4). Điều kiện «Không bao phí»: hai số bằng nhau.
- Tỉ lệ lấy từ bảng thuế phí hiện hành của sàn. Dưới ô có từng khoản và số tiền của nó.
- Alt+1 «Bao phí», Alt+2 «Không bao phí»; mặc định theo điều kiện phí của căn.
- Ô «Môi giới %» sửa được cho lần tính này, 0–5 %, bước 0,1. Không lưu, không đổi bảng thuế phí.
- Khối này không ghi gì vào căn. Muốn đổi giá thì chọn kết quả «Hạ giá».

### 3.6 Kết quả cuộc gọi

Bốn lựa chọn của hàng 14, cùng phím: H «Hạ giá», G «Giữ giá», B «Đã cọc / bán», K «Không nghe máy». Chữ cái chỉ chạy
khi con trỏ không ở ô chữ. Bấm chuột cũng chọn được. Chọn lại lựa chọn đang chọn thì bỏ chọn.

- H mở ô giá mới. Ô này và ô «Giá chủ báo» của tab Tính giá là một số: mở ra nó mang sẵn số đang tính, gõ ô nào ô kia
  đổi theo — không còn hai con số giá cho cùng một cuộc gọi. Giá gõ theo cách nói của nghề («2,7 tỷ», «950 triệu»). Dưới ô: «Hiểu là … · trước … · ±x%». Lệch
  quá 20 % thì hỏi lại trước khi lưu, đúng luật sửa giá trên ô của bảng.
- B mở ba lối, chọn bằng 1–3 khi con trỏ ở nhóm kết quả: «Đã cọc», «Sàn mình bán» (bắt buộc giá chốt, ngày bán mặc
  định hôm nay), «Chủ bán nơi khác».
- K không đổi giá trị nào của căn và không tính là đã xác nhận với chủ nhà.
- Trạng thái Gọi không đổi điều kiện phí của căn. Việc ấy làm ở trạng thái Sửa.

### 3.7 Còn thiếu

Tab «Còn thiếu» hiện các mục của mức đủ mà căn chưa có, trong bốn mục thông tin: nội thất, pháp lý, tài chính, hiện
trạng. Mỗi mục một dòng: tên mục bên trái, câu trả lời đánh số bên phải; pháp lý và tài chính có thêm «Gõ khác…» mở ô
chữ. Tab và Shift+Tab đi giữa các dòng. Phím số chọn câu trả lời của dòng đang có con trỏ. Delete bỏ câu trả lời.

- Nội thất và hiện trạng: ba giá trị đã có của kho.
- Pháp lý và tài chính là chữ tự do trong kho (tối đa 200 ký tự), không có tập giá trị. Để «chọn bằng Tab và số» như
  hàng 14a nói, mỗi nhóm có vài câu gợi ý chọn bằng số; chọn một câu là điền đúng chữ ấy vào ô, gõ tay vẫn được. Các
  câu gợi ý là đề xuất của máy, chủ kho chốt ở Hỏi-7: pháp lý «Sổ hồng», «Đang chờ sổ», «Hợp đồng mua bán»; tài chính
  «Không vay», «Đang vay ngân hàng».
- Căn đủ cả năm mục: một dòng «Đã đủ năm mục», tab không mang số.
- Phím số chỉ chạy khi con trỏ ở trong một dòng. Ở ngoài mọi dòng phím số không làm gì.
- Chọn «Không nghe máy»: tab Còn thiếu khoá lại kèm một dòng «Không nghe máy — không ghi mục nào»; câu trả lời đã
  chọn vẫn hiện nhưng không gửi đi. Đổi sang kết quả khác thì khối mở lại với các câu trả lời ấy. Máy chủ trả 400 khi
  kết quả này đi kèm mục thông tin (§3.9), nên màn không bao giờ gửi chúng.

### 3.8 Ghi chú và nơi nó sống

Ghi chú là chữ tự do, tối đa 500 ký tự (Hỏi-5), không bắt buộc. Ô ghi chú ghim ở đáy ngăn, hai dòng, mở rộng khi
gõ.

Ghi chú **không** vào sổ việc `listing_events`. Sổ việc chỉ thêm, không ai xoá được, và quyết định 0057 đã cấm chữ tự
do ở đó vì chữ tự do có thể mang tên hay số điện thoại. Vì vậy hàng này khai một khái niệm mới, **cuộc gọi chủ nhà**
(`OwnerCall`, Hỏi-2), có bảng riêng `owner_calls`:

| Cột                              | Nghĩa                                                                                  |
| -------------------------------- | -------------------------------------------------------------------------------------- |
| `company_id`                     | khoá sàn (SP-1), luật hàng theo sàn, ép cả chủ bảng                                    |
| `listing_id`                     | căn; khoá ngoài theo cặp (căn, sàn), xoá căn thì dòng đi theo như sổ việc (Hỏi-8)      |
| `outcome`                        | một trong sáu: hạ giá, giữ giá, đã cọc, sàn mình bán, chủ bán nơi khác, không nghe máy |
| `note`                           | ghi chú, có thể trống, tối đa 500 ký tự                                                |
| `caller_user_id`, `caller_roles` | người gọi và vai lúc ấy                                                                |
| `called_at`                      | lúc lưu                                                                                |

Vai ứng dụng chỉ được đọc và thêm. Bảng không có khoá «chỉ thêm» cứng như sổ việc, để yêu cầu xoá dữ liệu cá nhân còn
đường làm ở tầng quản trị. Sửa và xoá ghi chú từ màn không thuộc hàng này.

**Xoá căn (Hỏi-8, chạm xoá dữ liệu — chủ kho quyết).** Kho hôm nay chỉ có một đường xoá căn: gỡ một lần nhập Excel xoá
những căn chưa ai đổi (phiên bản 1, `removeImportListings`). Cuộc gọi «Không nghe máy» không tăng phiên bản, nên một căn
vừa nhập đã có cuộc gọi vẫn rơi vào đường xoá ấy. Khuyên: căn đã có cuộc gọi được coi là đã có người đụng tới — gỡ lần
nhập giữ căn ấy lại và nêu tên, như căn đã sửa; khoá ngoài vẫn để xoá theo căn như sổ việc, phòng khi sau này có đường
xoá khác. Lối khác: cứ xoá theo (mất các cuộc gọi hụt của căn mới nhập), hay chặn hẳn (gỡ lần nhập báo lỗi cả lần).

Phần «Lịch sử» của hồ sơ trộn hai nguồn theo thời gian: việc của sổ việc và dòng cuộc gọi. Dòng cuộc gọi đọc là
«Gọi chủ nhà · <kết quả>», kèm vai người gọi và giờ. **Ghi chú chỉ trả về cho người được xem số chủ nhà của căn ấy**
(người giữ căn, Trưởng nhóm — Hỏi-3); người khác thấy dòng, không thấy ghi chú. Việc lọc làm ở câu đọc trên máy chủ,
không ẩn ở giao diện.

### 3.9 «Lưu cuộc gọi»: một lần ghi

Một yêu cầu `PATCH /api/v1/listings/{id}` với thay đổi kiểu `call`: kết quả (bắt buộc), và tuỳ kết quả: giá mới, giá
chốt và ngày bán, các mục còn thiếu, ghi chú. Trong một giao dịch:

1. Khoá dòng căn, so phiên bản. Lệch thì trả 409, không ghi gì.
2. Người gửi phải là người giữ căn và căn đang «Đang bán». Không thì 403.
3. Áp các phần lên căn bằng đúng các luật đã có (đổi giá, đổi trạng thái, đổi thông tin). Phiên bản tăng một lần.
4. Ghi việc vào sổ việc bằng đúng hàm đã có: «Đổi giá», «Đổi trạng thái», «Đổi thông tin», và «Xác nhận với chủ nhà»
   khi kết quả là giữ giá.
5. Thêm đúng một dòng `owner_calls`.

Kết quả «Không nghe máy»: không đổi căn, không đổi lúc xác nhận, phiên bản không tăng; chỉ thêm dòng cuộc gọi. Gửi kèm
giá hay mục thông tin với kết quả này thì máy chủ trả 400.

Bất kỳ bước nào bị từ chối thì không dòng nào được ghi.

### 3.10 Lỗi và mất mạng

| Kết cục        | Màn                                                                  |
| -------------- | -------------------------------------------------------------------- |
| Đã lưu         | về Xem, «Lịch sử» có dòng mới                                        |
| Mất mạng       | ở lại Gọi, mọi ô giữ nguyên, câu báo cần mạng; không lưu gì trên máy |
| 409            | ở lại Gọi, ô giữ nguyên, câu báo căn vừa đổi và nút tải lại          |
| 403, phiên hết | ở lại Gọi, câu báo đúng lý do                                        |
| 400            | lỗi đứng dưới đúng ô                                                 |

Câu «đã lưu» chỉ hiện khi máy chủ trả đã lưu.

### 3.11 Ai thấy, ai ghi

Nút «Ghi cuộc gọi» giữ luật của hàng 14: người có vai Đầu chủ, đang giữ căn, căn «Đang bán». Máy chủ kiểm lại đúng
luật ấy cho thay đổi kiểu `call`. Gọi thẳng API dưới vai khác: 403, không dòng nào.

### 3.12 Không ra ngoài sàn (SP-4)

Không đường dựng chữ ra ngoài sàn nào chạm tới dữ liệu cuộc gọi. Lời hứa là một quan hệ, nên phép đo đi theo đồ thị
nhập, không quét chuỗi: tập «tệp chạm cuộc gọi» suy từ mã (mọi tệp trong `src/` có câu SQL nhắc `owner_calls`), rồi từ
mọi tệp của `src/modules/sharing` và mọi bộ dựng chữ chép hay tin Zalo, đi theo các lần nhập bắc cầu, không được tới tệp
nào trong tập ấy. Đối chứng dương: cùng phép đi từ tệp đọc lịch sử của `listings` phải tới được; và một tệp giả trong
`sharing` nhập hàm đọc lịch sử thì bị bắt. Ngoài vai ứng dụng và chủ bảng, không vai cơ sở dữ liệu nào đọc được bảng —
đo ở nhóm `db`.

## 4. Mô hình nghiệp vụ

- Khái niệm mới `OwnerCall` (riêng của ta, RESO không có), thuộc module `listings`. Thuộc tính như bảng ở 3.8.
- Tập giá trị kết quả cuộc gọi, sáu giá trị, có nhãn trong `ontology/labels.yaml`.
- Quan hệ: một căn chào có nhiều cuộc gọi; một cuộc gọi thuộc đúng một căn chào và một sàn.
- Lần chuyển lược đồ `034`: bảng, chỉ mục theo căn và thời gian, luật hàng theo sàn, quyền tối thiểu, một ca trong bộ
  cách ly.
- `ListingEvent` không đổi.

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: hồ sơ căn đang Xem → «Ghi cuộc gọi» ở đáy → trạng thái Gọi → tính giá khi cần, chọn kết quả, hỏi mục
  thiếu, ghi chú →
  «Lưu cuộc gọi» → về Xem, «Lịch sử» có dòng mới (điểm ra: hồ sơ căn ấy).
- Biên: căn đủ năm mục (tab Còn thiếu một dòng, không số) · căn cho thuê (không có tab Tính giá) · ngăn hẹp hơn 672
  (nút kết quả hai hàng) · vùng làm việc dưới 800 (ngăn kết quả của hàng 14) · «Không nghe máy» (tab Còn thiếu khoá lại) · người không giữ căn (không có nút).
- Lỗi & quay lại: lưu hỏng → ở lại Gọi, ô giữ nguyên, câu báo lý do → sửa hay thử lại; «Thôi» hay Esc khi đã nhập →
  hỏi «Bỏ thay đổi?» → về Xem.

### 2. Kiểm kê màn

| Màn                   | MỘT việc của màn                                                    | Vào từ / ra tới                                   |
| --------------------- | ------------------------------------------------------------------- | ------------------------------------------------- |
| Inventory (inventory) | Hồ sơ căn ở trạng thái Gọi: ghi một cuộc gọi chủ nhà và lưu một lần | từ đáy hồ sơ căn đang Xem / về hồ sơ căn đang Xem |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                     | Màn       | Hiển thị gì                                                                                                                                        | Người làm gì tiếp   |
| ------------------------------ | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| ST-inventory-loading           | inventory | khung bảng đang tải, như hôm nay                                                                                                                   | chờ                 |
| ST-inventory-empty             | inventory | bảng trống, như hôm nay                                                                                                                            | thêm căn            |
| ST-inventory-error             | inventory | câu báo lỗi của bảng, như hôm nay                                                                                                                  | thử lại             |
| ST-inventory-no-results        | inventory | không căn nào khớp lọc, như hôm nay                                                                                                                | bỏ lọc              |
| ST-inventory-ho-so-dang-goi    | inventory | ngăn rộng ba phần năm; đầu năm dữ kiện và lần gọi trước; Kết quả cuộc gọi; tab Tính giá · Còn thiếu · Lịch sử; đáy Ghi chú, «Thôi», «Lưu cuộc gọi» | chọn kết quả, lưu   |
| ST-inventory-ho-so-goi-hep     | inventory | ngăn hẹp hơn 672: bốn nút kết quả thành hai hàng hai nút                                                                                           | như trên            |
| ST-inventory-ho-so-goi-hoi-lai | inventory | giá mới lệch quá 20 %: «Giá đổi … — quá 20%. Đúng giá này chứ?»                                                                                    | xác nhận hay gõ lại |
| ST-inventory-ho-so-goi-loi     | inventory | lưu hỏng: ô giữ nguyên, câu báo cần mạng, căn vừa đổi, hết phiên hay không đủ quyền                                                                | thử lại, tải lại    |
| ST-inventory-ho-so-goi-bo      | inventory | hỏi «Bỏ thay đổi?» khi rời lúc đã nhập                                                                                                             | bỏ hay ở lại        |
| ST-inventory-ho-so-goi-du      | inventory | căn đủ năm mục: tab Còn thiếu là một dòng «Đã đủ năm mục», không số                                                                                | chọn kết quả, lưu   |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Phím: H G B K chọn kết quả khi con trỏ không ở ô chữ; 1–3 chọn lối của B hay câu trả lời của nhóm đang có con trỏ;
  Tab và Shift+Tab đi giữa các dòng còn thiếu; Delete bỏ câu trả lời; Alt+1, Alt+2 đổi điều kiện phí ở Tính giá; Ctrl/⌘+Enter lưu;
  Esc rời.
- Con trỏ: vào Gọi thì con trỏ ở nhóm Kết quả cuộc gọi; lưu hỏng thì con trỏ về câu báo; về Xem thì con trỏ về nút
  «Ghi cuộc gọi».
- Giới hạn: ghi chú 500 ký tự, có số đếm khi còn dưới 50; pháp lý và tài chính 200 ký tự; môi giới 0–5 %, bước 0,1.
- Khổ: vùng làm việc từ 800 mới có Gọi; ngăn = min(768, 3/5 vùng làm việc, vùng làm việc − 480); bốn nút kết quả một hàng khi ngăn từ 672.
- Không cuộn ngang ở 1024 và 1440; sáng và tối đều đạt tương phản AA.

### 5. Xuất xứ component

| Component                                                  | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                                           |
| ---------------------------------------------------------- | --------------------------------- | --------------------------------------------------------- |
| Khung hồ sơ căn (`RecordColumn`, `RecordFoot`, hỏi rời)    | mở rộng                           | thêm trạng thái Gọi và độ rộng của nó, cùng khuôn với Sửa |
| Nhóm kết quả của hàng 14 (`call-result`, `call-rules`)     | dùng                              | cùng bốn lựa chọn, cùng phím, cùng luật                   |
| `ToggleGroup`, `Kbd`, `Input`, `Textarea`, `Field` của kho | dùng                              | nhóm chọn bằng phím, ô giá, ghi chú                       |
| `Tabs` của kho (mẫu ReUI `c-tabs-1`)                       | dùng                              | hàng tab Tính giá · Còn thiếu · Lịch sử (phương án B)     |
| Khối Tính giá                                              | ghép                              | từ ô nhập và hàm về tay đã có; chưa có khối sẵn trong kho |
| Khối Còn thiếu                                             | ghép                              | mỗi mục một dòng, từ `Button` và luật mức đủ đã có        |
| Dòng cuộc gọi trong «Lịch sử»                              | mở rộng                           | thêm một loại dòng vào phần lịch sử đã có                 |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: hồ sơ căn là ngăn chi tiết cạnh bảng (quyết định 0024); Gọi là một trạng thái của ngăn ấy theo lời chủ kho
«Chọn A». Không tra mẫu ngoài: khuôn đã có trong kho và chủ kho đã chọn.

### 7. Thẻ việc

| Trường     | Giá trị                                             |
| ---------- | --------------------------------------------------- |
| Ai dùng    | Đầu chủ đang giữ căn                                |
| Việc chính | Ghi lại một cuộc gọi với chủ nhà ngay trong lúc gọi |
| Tần suất   | mỗi ngày nhiều lần                                  |
| Số bản ghi | một                                                 |
| Thiết bị   | máy tính                                            |

<!-- UX-SPEC-TEMPLATE>>> -->

## 5. Tệp sẽ chạm (để khai vùng)

Trong vùng của hàng: `src/modules/listings/**` (trạng thái Gọi, luật, cửa lưu, đọc lịch sử), `ontology/**`, `db/**`,
`tests/db/**`.

Ngoài vùng của hàng, cần giám sát nới:

- `src/components/candidate/record-panel.tsx`, `record-pin.ts` — độ rộng của trạng thái Gọi.
- `src/modules/company-config/fee-schedule.ts`, `index.ts` — hàm tính ngược, đặt cạnh hàm về tay.
- `design/patterns/ho-so-can.md`, `design/screens/inventory.yaml`, `design/behaviors.md` — thêm trạng thái Gọi.
- `design/intake.yaml` — một dòng cho khối Tính giá và khối Còn thiếu.
- `tests/ghi-cuoc-goi-*.test.ts(x)`, `tests/db/ghi-cuoc-goi.db.test.ts`, `tests/e2e/ghi-cuoc-goi.spec.ts`,
  `tests/e2e-db/ghi-cuoc-goi.spec.ts` (bài kiểm của hàng), `db/tests/cach-ly.sql` (tệp trục, chỉ thêm ca của mình).
- `src/app/api/v1/listings/[id]/route.ts` chỉ khi cửa PATCH cần đổi chữ ký; mặc định không chạm (luồng nằm ở
  `listings-http.ts`).
- `wiki/entities/owner-call.md`, `wiki/decisions/` (một trang quyết định), mục nhật ký qua `make log`.
- `design/decisions.yaml` — dòng độ rộng của Gọi, dãy ghi qua lối design-assembly (G đã nới, L-1112-6).
- `src/modules/listings/create.ts` (trong vùng) — gỡ lần nhập giữ căn đã có cuộc gọi, nếu chủ kho chọn lối ấy ở Hỏi-8.

## 6. Số sau khi bật

Một câu đọc, không thêm màn: số dòng `owner_calls` mỗi tuần theo kết quả và theo sàn; tỉ lệ cuộc gọi có ghi chú; tỉ lệ
«Không nghe máy». Câu đọc ghi vào phụ lục ở S3.

### Phụ lục — câu đọc (S3)

Chạy chỉ đọc, bằng vai chủ bảng hay một vai đọc ngoài luật hàng theo sàn (vai ứng dụng chỉ thấy sàn của mình). Không
trả chữ ghi chú, chỉ đếm.

```sql
select company_id,
       date_trunc('week', called_at at time zone 'Asia/Ho_Chi_Minh') as tuan,
       outcome,
       count(*) as so_cuoc_goi,
       round(avg((note is not null and btrim(note) <> '')::int) * 100, 1) as ty_le_co_ghi_chu,
       round(sum(count(*)) filter (where outcome = 'NoAnswer')
               over (partition by company_id, date_trunc('week', called_at at time zone 'Asia/Ho_Chi_Minh'))
             * 100.0
             / sum(count(*)) over (partition by company_id, date_trunc('week', called_at at time zone 'Asia/Ho_Chi_Minh')),
             1) as ty_le_khong_nghe_may
  from owner_calls
 group by company_id, tuan, outcome
 order by company_id, tuan desc, outcome;
```
