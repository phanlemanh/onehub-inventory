# Thiết kế — so-co-zalo-va-ket-ban (hàng ZL-4)

Ở mọi nơi có chủ nhà của căn mình giữ, Đầu chủ tìm được số ấy trên Zalo và tự bấm gửi một lời mời kết bạn từ Zalo của sàn: bảng và hồ sơ ở màn
Liên hệ, phần «Chủ nhà» ở Bảng hàng, và Hộp thư khi màn ấy vào bản chính.

## Sửa theo lời chủ kho ngày 24/12

> «Kiểm lại chúng ta có 2 nơi có thể thực hiện invite đó là trên bảng liên hệ và Liên hệ ở bảng hàng hoặc nơi có liên hệ. Và một điểm nữa là ux
> hiện nay nên thân quen với cách dùng zalo như cách """ZL-2 · Hộp thư Zalo — soạn Cổng Phạm vi""" đang làm, bên cạnh rà soát lại một lần để
> thống nhất về ux.»

> «Tương tự như video bên hộp thư đây là video của tiếp cận, xem và có thể học được điều gì kết hợp các thông tin khác.»

| Lời ấy đòi gì | Bản trước | Bản này |
| --- | --- | --- |
| Mời ở mọi nơi có liên hệ | Chỉ ở phần «Chủ nhà» của Bảng hàng | Thêm bảng và hồ sơ ở màn Liên hệ, và Hộp thư; một khối dùng chung |
| Quen như Zalo, khớp Hộp thư | «Xem trên Zalo», «Thử lại», «Xem lại trên Zalo», nút tắt | «Tìm trên Zalo», «Kết bạn», «Gửi lời mời»; chữ và ô viết của Hộp thư; không nút mờ |
| Học từ video tiếp cận | Chưa có | Cột «Zalo» cho biết ai chưa mời, lọc được, đi lần lượt từng người |
| Thống nhất với Hộp thư | Trưởng nhóm cũng tìm và mời được | Chỉ Đầu chủ đang giữ căn của chủ nhà ấy, đúng người đọc được tin của họ trong Hộp thư |

## Cách làm

| Việc | Người làm gì | Máy làm gì |
| --- | --- | --- |
| Tìm | Bấm «Tìm trên Zalo» cạnh số | Hỏi Zalo đúng một số, hiện tên, ảnh và quan hệ ngay dưới số |
| Mời | Bấm «Kết bạn», đọc hay sửa lời chào, bấm «Gửi lời mời» | Gửi đúng một lời mời, ghi ai mời và lúc nào |
| Biết ai đã mời | Đọc cột «Zalo» ở Liên hệ, hay dòng dưới số ở mọi nơi | Mọi Đầu chủ đang giữ căn của chủ nhà ấy thấy cùng một dấu |

### Một luật đặt chỗ

Khối «người Zalo» luôn nằm **ngay dưới số điện thoại**, ở mọi nơi. Hai dáng: vừa tìm xong thì có ảnh và tên trên Zalo để đối chiếu; mở lại hồ sơ
thì một dòng chữ và một nút, vì tên và ảnh không được giữ. Hộp thư luôn dùng dáng không ảnh: chữ đầu tên và tên trong danh bạ.

| Nơi | «Tìm trên Zalo» ở đâu | Sau khi tìm |
| --- | --- | --- |
| Liên hệ, bảng | Trong «…» của dòng, sau «Sửa»; bấm là tìm ngay và mở hồ sơ | Cột «Zalo» đổi chữ |
| Liên hệ, hồ sơ | Cạnh «Hiện số» | Khối dưới dòng số |
| Bảng hàng, chủ nhà đã ghi | Trong «…» của dòng chủ nhà | Khối dưới dòng ấy |
| Bảng hàng, đang ghi chủ nhà | Dưới ô số | Khối dưới ô số; lưu xong thì xuống dòng chủ nhà |
| Hộp thư | Ở chủ nhà chưa có cuộc trò chuyện (ZL-2 đã có) | «Kết bạn» cạnh người ấy; bấm thì ô viết của cuộc là ô lời chào |
| Hôm nay | Chưa có: thẻ ở đó hiện căn cần gọi, không hiện chủ nhà | ZL-5 đưa nút «Nhắn» vào và trỏ về chính khối này |

Hàng này chỉ dựng sau khi ZL-2 vào bản chính, nên cả ba nơi vào cùng một hàng; ZL-2 không phải dựng gì thêm. Màn Hộp thư chưa có trong sổ màn hôm nay: hình trên trang cổng vẽ trên
bản mẫu ZL-2 đã duyệt, và màn ấy được thêm vào `screens:` khi ZL-2 đã vào. Các hàng sau có nhu cầu «chưa là bạn» (ZL-5 nhắn từ Hôm
nay, ZL-8 gửi căn cho khách) trỏ vào chính khối này.

### Cột «Zalo» ở bảng Liên hệ

Đứng ngay sau cột số, lọc như mọi cột chọn: «Chưa tìm» · «Chưa kết bạn» · «Đã mời» · «Đã là bạn» · «Không thấy Zalo» · «Chưa rõ đã mời». «Chưa kết bạn» gồm cả
người đã mời sàn trước và người Zalo không nói rõ quan hệ mà sàn chưa mời lần nào. Người mà người xem không tìm được (mục «Ai tìm và mời được») thì là «—». Ô chỉ đổi khi có kết quả: đang tìm hay đang gửi thì giữ chữ
cũ. Mở bảng, lọc, sắp xếp không hỏi Zalo.

Muốn mời nhiều chủ nhà thì đi lần lượt: lọc «Chưa tìm» hay «Chưa kết bạn», mở người đầu, làm xong bấm «Sau». Mỗi lần tìm và mỗi lời mời vẫn là một
lần bấm: máy không tự sang người kế, không tìm sẵn, không mở sẵn ô lời chào của người kế.

Người vừa tìm hay vừa mời rời khỏi bộ lọc trong lúc hồ sơ còn mở. Hôm nay «Trước» và «Sau» tắt ở đó. Hàng này cho chúng đi tiếp từ chỗ người ấy vừa đứng, theo một luật ở vùng bảng dùng chung (`data-region.tsx`):

| Dòng đang mở không còn trong bảng vì | «Trước», «Sau» |
| --- | --- |
| Chính nó đổi (vừa tìm, vừa mời, vừa sửa), kể cả khi dòng khác cùng rời | Đi tiếp từ chỗ cũ |
| Người dùng đổi bộ lọc, cách sắp xếp hay cách gộp nhóm, kể cả khi chỉ mình nó mất | Tắt, đúng luật đã ký ở hồ sơ căn |
| Đã đi tiếp được, rồi người dùng mới đổi bộ lọc, cách sắp xếp hay cách gộp nhóm | Tắt |

Đang sắp theo chính cột «Zalo» thì người vừa mời nhảy xuống nhóm «Đã mời» và «Sau» đi tiếp từ chỗ mới; lối đi lần lượt là lọc, không phải sắp. Màn Liên hệ không tự làm được việc này: bảng lọc và vẽ chữ từ cùng một giá
trị, nên giữ dòng lại thì ô phải nói sai. Vì sửa ở chỗ chung nên bảng nào cũng được, ví dụ đổi trạng thái một căn khi đang lọc theo trạng thái. Bản mẫu chạy theo cách này: sáu ca của bảng trên đạt, trả về như hôm nay thì bốn ca đỏ, giữ chỗ cả
khi đổi bộ lọc thì hai ca đỏ, và hai bài đã ký của khung vẫn xanh.

### Ai tìm và mời được

**Một điều kiện hai vế, cho cả đọc lẫn làm, đúng điều kiện của Hộp thư: đang có vai Đầu chủ, và đang giữ ít nhất một căn mà người ấy là chủ nhà.** Đúng cả hai thì có cột, dấu và nút. Không đúng thì:

| Ai xem | Thấy gì |
| --- | --- |
| Đầu chủ, xem khách mua, người chưa là chủ căn nào, chủ nhà cũ, hay chủ nhà của căn người khác giữ | Cột «—», không có việc nào trong «…»; hồ sơ liên hệ có một dòng ổ khoá «Chỉ kết bạn được với chủ nhà của căn bạn giữ.» |
| Trưởng nhóm, Đầu khách, Quản trị sàn không kiêm Đầu chủ; người đã hết vai Đầu chủ mà còn đứng tên căn | Không có gì của Zalo, như hôm nay |

Người kiêm vai, như chủ sàn vừa là Trưởng nhóm vừa là Đầu chủ, thì tính theo vai Đầu chủ với căn mình giữ: vai được cộng quyền (`wiki/decisions/0016-permission-model.md`).

Lý do nằm ở Hộp thư đã duyệt: chỉ Đầu chủ giữ căn đọc được tin của chủ nhà ấy, và tin của người chưa từng là chủ nhà thì không ai đọc được rồi bị xoá sau 30 ngày. Cho người khác mời là mời vào chỗ không ai trả lời. Trưởng nhóm
được mời khi ZL-3 cho họ đọc Hộp thư. Khách mua chờ ZL-8, theo lời chủ kho ngày 08/12 «Chủ nhà trước» (`docs/zalo-inbox/quyet-dinh.md`); người chưa gắn căn chờ ZL-3. Ai phụ trách liên hệ không tính: Đầu
chủ giữ căn mà liên hệ do đồng nghiệp phụ trách thì vẫn tìm và mời được.

### Quen như Zalo, khớp Hộp thư

| Bước | Trên Zalo | Liên hệ, Bảng hàng | Hộp thư |
| --- | --- | --- | --- |
| Tìm | Gõ số, bấm «Tìm» | «Tìm trên Zalo» cạnh số đã ghi | «Tìm trên Zalo» ở chủ nhà chưa có cuộc |
| Nhận ra | Hồ sơ có ảnh, tên | Ảnh, tên trên Zalo, dưới số | Chữ đầu tên, tên trong danh bạ |
| Mời | «Kết bạn» | «Kết bạn» | «Kết bạn» |
| Lời chào | Gửi kèm một câu | Ô lời chào mở ngay tại chỗ, cùng dáng ô viết của Hộp thư | Chính ô viết của cuộc |
| Chờ | Chờ họ đồng ý | «Đã mời kết bạn 24/12 · [Tên]» | như bên trái |

Khác Zalo ba chỗ, có lý do: Enter trong ô lời chào chỉ xuống dòng, vì gửi nhầm thì 30 ngày không mời lại được; dấu «Đã mời» có ngày và tên người của sàn, vì cả sàn
dùng chung một Zalo; hồ sơ dùng nút gửi xanh nhạt, vì hồ sơ đã có một nút chính ở đáy. Nguồn đọc ngày 24/12:
[Zalo, danh bạ](https://help.zalo.me/huong-dan/chuyen-muc/ban-be-va-danh-ba/quan-ly-danh-ba-tren-zalo/) ·
[Zalo, không kết bạn được](https://help.zalo.me/huong-dan/chuyen-muc/ban-be-va-danh-ba/khong-ket-ban-duoc-tren-zalo-ly-do-va-cach-khac-phuc/) ·
[Điện máy Xanh, các bước kết bạn](https://www.dienmayxanh.com/kinh-nghiem-hay/huong-dan-them-ban-huy-ket-ban-zalo-don-gian-nhat-1228565). Bộ chữ chung hai hàng giữ ở một bảng; chữ của
ZL-2 là chuẩn.

### Học gì từ video tiếp cận

Video quay một phần mềm mời cộng tác viên qua Zalo theo đợt: chọn danh sách, soạn một mẫu, máy rải tin theo giờ, rồi theo dõi từng người.

| Trong video | Ở đây |
| --- | --- |
| Mỗi người nhận có một trạng thái đọc được, lọc được | Lấy: cột «Zalo» |
| Nói rõ ai không gửi được và vì sao, trước khi gửi | Lấy: «Không thấy Zalo», dòng có ổ khoá, câu lý do ngay tại chỗ |
| Xem trước đúng chữ người nhận sẽ đọc | Lấy: ô lời chào có sẵn chữ thật, sửa được, chưa gửi gì |
| Ghi rõ tin đi từ tài khoản Zalo nào, ai nối | Lấy: «Gửi từ Zalo của sàn, chủ nhà không thấy tên bạn.» |
| Có mức an toàn mỗi ngày; Zalo chặn thì nói lý do | Lấy: trần mỗi ngày của cả sàn, hết lượt thì nói tại chỗ |
| Ai mời, lúc nào | Lấy: «Đã mời kết bạn 24/12 · [Tên]» |
| Từ một người sang thẳng cuộc trò chuyện; nhắc người chưa trả lời | Để ZL-5 |
| Mẫu tin dùng lại | Để sau, mã Z6 (câu mẫu của sàn) |
| Mời người ngoài danh sách chủ nhà | Để ZL-8 (khách mua), ZL-3 (người chưa gắn căn) |
| Nhật ký các lần tiếp cận một người | Để sau; hàng này chỉ giữ lần mời gần nhất |
| Gửi cả danh sách một lần, máy rải tin theo giờ, tự nhắc, đổi tài khoản khi bị chặn | Không lấy: trái SP-3, một lần bấm tới đúng một người |

Ghép với các nguồn khác:

- **Zalo** nói mời quá nhiều trong thời gian ngắn thì tính năng có thể bị khoá một tới bảy ngày. Cách gửi cả đợt trong video là đúng điều ấy. Cả sàn dùng chung một Zalo, nên khoá một lần là không ai mời được.
- **Con số:** bên bán trong video ghi khoảng 100 người mỗi tài khoản mỗi ngày; [một bên bán khác](https://zachat.vn/blog/ket-ban-zalo-bang-so-dien-thoai) ghi 20 tới hơn 100 số mỗi ngày, đã chia cho nhiều tài khoản. Cả hai
  là con số của bên bán, chưa kiểm được; Hỏi-4 dẫn chúng làm dữ kiện, không làm căn cứ.
- **Lời chào:** trang ấy khuyên không gửi lời mời trống và ghi mức 150 ký tự, trùng với thư viện nối Zalo. Vì vậy ô có sẵn một câu và không gửi được lúc trống.

### Chỗ đặt mã và người nhận

- **Hai việc của dịch vụ:** `find-user` (ZL-2 dựng) và `ask-friend` (hàng này thêm vào bảng việc của dịch vụ). Hình dạng lời gọi theo
  «Giao thức chung bản 3.2» của ZL-2; hàng này không có giao thức riêng và chỉ dựng sau khi ZL-2 đã gộp.
- **Chỗ đặt mã:** khối «người Zalo», ô lời chào và chữ của cột ở `src/modules/messaging/ui/`. Mô-đun liên hệ không biết gì về Zalo: phần «Chủ nhà», bảng và
  hồ sơ liên hệ chừa khe có kiểu; trang Bảng hàng và trang Liên hệ đặt khối của `messaging` vào khe. Không thêm phụ thuộc từ liên hệ sang nhắn tin.
- **Ba cửa, mỗi lời gọi đúng một số hay một người:**

  | Cửa | Nhận gì | Xét gì trước khi đặt việc |
  | --- | --- | --- |
  | Tìm theo liên hệ | mã liên hệ | Người ấy là chủ nhà của căn người bấm giữ. Máy chủ lấy số đầu; trình duyệt không gửi số |
  | Tìm theo số đang gõ | mã căn đang mở, số | Người bấm giữ căn ấy |
  | Mời | mã cuộc trò chuyện của sàn, lời chào | Như cửa thứ nhất |

  Cửa tìm của Hộp thư trả ngay «đã thấy» khi đã có cuộc trò chuyện. Hai cửa tìm ở đây luôn hỏi Zalo, vì tìm lại là cách duy nhất để biết họ đã đồng ý chưa.
- **Lời mời tới đúng người trên màn.** Trình duyệt không cầm mã người dùng Zalo, chỉ cầm mã cuộc trò chuyện của sàn, và lời mời nhắm đúng cuộc ấy. Vì vậy chủ nhà có hai số, hay
  đồng nghiệp vừa tìm số khác của họ, thì lời mời vẫn tới người mà màn đang nói tới. Ô lời chào mở rồi thì giữ người ấy tới khi gửi hay thôi, dù máy đọc lại dữ liệu giữa chừng. Người đã tìm từ hôm trước thì mời được ngay, không phải tìm lại.
- **Tìm trước khi lưu:** số đang gõ chưa thuộc liên hệ nào, nên kết quả chỉ người bấm thấy. Bấm «Lưu» thì máy chủ gắn kết quả vào liên hệ vừa ghi, nếu lần tìm ấy chưa quá 15 phút và đúng người
  bấm, đúng số (`linkFound` của ZL-2). Lưu lúc còn «Đang tìm…» thì dòng chủ nhà hiện tiếp «Đang tìm…» và nhận kết quả khi nó tới. Quá hạn mới lưu thì không gắn và không tự tìm lại.
- **Số đang gõ vốn đã có trong sàn:** người bấm chỉ thấy điều Zalo trả. Màn không nói số ấy đã có trong danh bạ hay ai phụ trách, cho tới khi lưu như hôm nay. Số ấy đang là của một chủ nhà trong sàn thì người Zalo được
  gắn vào đúng chủ nhà đó, như khi tìm ở hồ sơ của họ.
- **Người Zalo đã gắn với liên hệ khác thì không tự chuyển**, như Hộp thư. Chỉ một trường hợp máy tự chuyển, vì không thì chủ nhà mới kẹt mãi ở câu «Nhờ Trưởng nhóm gộp» mà không có gì để gộp: liên hệ kia đã bị
  xoá khỏi sàn. Khi đó lần tìm chuyển cả cuộc sang liên hệ đang mang số: tin, ghi chú nội bộ, quan hệ và lời mời đã gửi.
  Người giữ căn mới đọc được, người giữ căn cũ hết thấy, như khi căn chuyển người ở Hộp thư. Đây là ngoại lệ của câu đã duyệt ở Hộp thư «đã gắn với B thì cuộc không bị kéo sang A», nên trang cổng nói thẳng.
- **Mọi trường hợp khác thì không chuyển,** và màn hiện câu sẵn có «Người này đang gắn với một liên hệ khác của sàn. Nhờ Trưởng nhóm gộp hai liên hệ.»: liên hệ kia chưa từng mang số ấy; liên hệ kia vừa bỏ một số khác;
  và cả khi liên hệ kia đã bỏ đúng số đang tìm. Cuộc bị khoá chỉ nói có số bị bỏ, không nói số nào.
- **Không giữ dấu của số đã bỏ.** Muốn biết chắc số nào đã bị bỏ thì phải giữ lại một dấu của số ấy, là thêm một thứ dữ liệu cá nhân. Chủ kho chọn ngày 24/12: «Không giữ dấu». Cái giá: số ghi nhầm ở liên hệ cũ rồi mới ghi sang
  đúng người thì cuộc vẫn nằm ở liên hệ cũ, và chủ nhà ấy tạm thời chỉ gọi điện.
- **Hàng này làm việc chuyển, trong migration 073** (giám sát giao 24/12). Hộp thư đã có một hàm chăm cuộc trò chuyện khi liên hệ đổi (`messaging_follow_contact`): gộp thì chuyển, bỏ số thì khoá, xoá theo yêu cầu thì mất.
  Không viết hàm thứ hai cho cùng sự kiện, chỉ thêm vào hai hàm sẵn có:
  - `messaging_follow_contact` nghe thêm lúc một liên hệ bị xoá khỏi sàn, và khoá cuộc của người ấy như khi bỏ số. Không ai mất gì: liên hệ còn là chủ một căn thì sản phẩm không cho xoá, nên lúc ấy không còn ai đọc cuộc đó.
    Dòng theo liên hệ của hàng này cũng do chính hàm ấy chăm.
  - `messaging_attach`, khi có người bấm tìm, chuyển cuộc sang liên hệ đang tìm nếu liên hệ kia đã bị xoá khỏi sàn: mở khoá, và chuyển theo dòng việc của lời mời gần nhất. Việc «đã xoá» đọc thẳng từ liên hệ, không ghi thêm gì. Liên hệ đã xoá mà còn là chủ một căn thì không chuyển, vì người giữ căn ấy còn đọc cuộc. Mọi trường hợp khác vẫn trả lời như hôm nay.
- **Hai trần mỗi ngày của cả sàn:** 100 lần tìm, gồm cả Hộp thư, đã nằm trong phạm vi ZL-2 chủ kho duyệt 24/12; và 20 lời mời (Hỏi-4). ZL-2 đếm ở một chỗ cho cả hai hàng.
  Không có thêm giới hạn theo phút: Hộp thư không có, và trần 100 đã chặn việc tra dồn.

## Dữ liệu nào đi, dữ liệu nào ở

| Dữ liệu | Đi tới Zalo | Ở lại sàn |
| --- | --- | --- |
| Số điện thoại của chủ nhà | Có, khi người bấm «Tìm trên Zalo» | Có, như hôm nay, trong liên hệ. Tìm một số chưa có trong sàn mà không lưu thì số và mã người dùng ở bản tạm hết hạn sau 15 phút |
| Lời chào | Có, khi người bấm «Gửi lời mời» | Không; bản tạm hết hạn 2 phút sau khi việc xong |
| Tên sàn | Có, trong câu chào có sẵn; người gửi xoá được | Có, như hôm nay |
| Tên và ảnh trên Zalo | Zalo đưa về | Không; bản tạm hết hạn 2 phút sau khi việc xong, chỉ người bấm đọc được. Trên màn cũng mất đúng lúc ấy dù hồ sơ còn mở, khối còn lại một dòng quan hệ. Ảnh do trình duyệt tải thẳng từ Zalo, nên bộ nhớ đệm của trình duyệt có thể còn giữ một lúc |
| Mã người dùng Zalo của chủ nhà | Có, khi mời | Có, gắn với cuộc trò chuyện của ZL-2, để biết mời ai và để Hộp thư nhận ra người này |
| Có Zalo không, đã là bạn chưa, ai tìm, lúc nào | Không | Có: điều biết gần nhất, không kèm tên hay ảnh Zalo |
| Ai mời, lúc nào, kết quả | Không | Có |
| Mã căn, giá, ghi chú, tên người của sàn | Không, trừ khi người gửi tự gõ vào lời chào | Như hôm nay |

**Hết hạn** nghĩa là không lối nào đọc được nữa. Kho không có lịch chạy nền, nên bản tạm bị xoá hẳn ở lần dịch vụ hay người dùng gọi kế tiếp, đúng như Hộp thư đã duyệt: dịch vụ đang chạy thì vài giây sau,
dịch vụ dừng thì chờ tới lần gọi kế.

Mã người dùng Zalo được ghi vào sàn ngay khi tìm một số đang là của một chủ nhà, chưa cần mời. Trang cổng nói thẳng điều này.

Xoá liên hệ theo yêu cầu thì trong cùng một lần xoá, mã Zalo của người ấy ở Hộp thư và quan hệ Zalo của người ấy đều mất, kể cả khi người ấy chỉ từng được tìm mà không thấy.

## Lời mời: các trạng thái

| Trạng thái | Khi nào | Mời lại được không |
| --- | --- | --- |
| Đang gửi | Vừa bấm, chưa có kết quả | Không |
| Đã mời | Zalo nhận | Sau 30 ngày (Hỏi-2) và một lần «Tìm trên Zalo». Lúc ấy Zalo vẫn báo đang chờ thì vẫn là «Đã mời» |
| Đã là bạn | Zalo báo đã là bạn | Không cần |
| Chưa đi | Zalo từ chối bằng mã đã có nguồn, hoặc chưa chạm tới Zalo | Được ngay, bằng một lần bấm mới |
| Chưa rõ | Đã gọi Zalo mà không đọc được trả lời, hoặc Zalo trả một mã không có nguồn | Phải «Tìm trên Zalo» trước. Zalo không báo đã mời hay đã là bạn thì mời được |

Lần tìm cho biết quan hệ. Quan hệ ấy (không tên, không ảnh) là điều biết gần nhất của sàn về người ấy, để cột «Zalo» và đồng nghiệp thấy đúng. Màn hiện gì:

| Zalo báo | Chưa có dấu | Đã mời, trong 30 ngày | Chưa rõ | Quá 30 ngày |
| --- | --- | --- | --- | --- |
| Chưa là bạn | «Chưa kết bạn với Zalo của sàn.» và «Kết bạn» | «Đã mời kết bạn …», khoá | «Kết bạn» | «Kết bạn» |
| Sàn đã mời, còn chờ | «Zalo của sàn đã mời, đang chờ trả lời.», khoá | «Đã mời kết bạn …», khoá | Thành «Đã mời kết bạn …» của người đã bấm | «Đã mời kết bạn …», khoá |
| Đã là bạn | «Đã là bạn với Zalo của sàn.» | như bên trái, thay dấu | như bên trái | như bên trái |
| Họ đã mời sàn | «Người này đã mời kết bạn với Zalo của sàn.» và «Kết bạn» | «Đã mời kết bạn …», khoá | như ô đầu | như ô đầu |
| Không rõ quan hệ | «Đã thấy trên Zalo, chưa rõ đã kết bạn chưa.» và «Kết bạn» | «Đã mời kết bạn …», khoá | «Zalo không cho biết lời mời trước đã đi chưa.» và «Kết bạn» | «Kết bạn» |
| Không thấy, nhưng trước đó đã thấy | Giữ câu và nút của lần thấy trước | «Đã mời kết bạn …», khoá | như ô trên | như ô trên |
| Không thấy, và chưa từng thấy | «Số này không có Zalo, …», không «Kết bạn» | không xảy ra | không xảy ra | không xảy ra |

Dấu còn trong 30 ngày thì luôn thắng, trừ khi Zalo báo đã là bạn. Lần tìm không thấy không xoá điều đã biết, kể cả «đã là bạn»: người ấy có thể vừa tắt tìm bằng số, và sàn vẫn có mã của họ để mời. Riêng người bấm thấy
thêm câu «Số này không có Zalo, …».

**Đã thấy mà chưa biết quan hệ thì theo hàng «Không rõ quan hệ»,** nên mời được ngay (cuộc đã có tin thì mời ở hồ sơ). Có ba lối tới đó: Hộp thư đã tìm người ấy từ trước khi có hàng này; chủ nhà nhắn trước và Zalo cho biết số; người bấm
đóng trang trước khi có kết quả. Coi họ là «Chưa tìm» thì Hộp thư ghi «Đã thấy trên Zalo.» mà không có nút nào để đi tiếp.

| Tình huống | Chữ ở cột «Zalo» |
| --- | --- |
| Đang tìm, đang gửi | Giữ chữ cũ tới khi có kết quả |
| Khoá vì đã mời hay đang chờ; quá 30 ngày mà chưa tìm lại | «Đã mời» |
| Zalo báo đã là bạn, kể cả khi lần tìm sau không thấy | «Đã là bạn» |
| Lời mời chưa rõ, kể cả khi tìm lại mà Zalo vẫn không nói rõ | «Chưa rõ đã mời» |
| Không thấy, và trước đó chưa từng thấy | «Không thấy Zalo» |
| Chưa thấy và chưa tìm lần nào, hay số của chủ nhà vừa đổi | «Chưa tìm» |
| Người ấy đang thuộc liên hệ khác | Theo quan hệ Zalo báo |
| Còn lại, gồm cả người đã thấy mà chưa biết quan hệ | «Chưa kết bạn» |

**Đồng nghiệp cùng giữ căn của chủ nhà ấy** thấy đúng câu và đúng nút của hai bảng trên, không tên, không ảnh Zalo. Chỉ riêng người vừa bấm thấy: «Đang tìm…», câu «Chưa tìm được: …», câu «Chưa đi: …», và câu không thấy khi trước đó đã thấy.

| Lý do không làm được | Khi tìm: «Chưa tìm được:» rồi | Khi mời: «Chưa đi:» rồi |
| --- | --- | --- |
| Zalo từ chối | «Zalo từ chối lần tìm này.» | «Zalo từ chối lời mời này.» |
| Zalo mất kết nối, hay dịch vụ im | «Zalo của sàn đang mất kết nối.» | như bên trái |
| Việc trước chưa xong, quá 60 giây | «Các việc trước chưa xong.» | như bên trái |
| Người bấm vừa mất căn ấy | «Bạn không còn giữ căn của chủ nhà này.» | như bên trái |
| Sàn vừa đổi số Zalo | «Sàn đã đổi số Zalo.» | như bên trái |
| Dịch vụ còn bản cũ | «Zalo của sàn chưa làm được việc này.» | như bên trái |
| Đã hỏi Zalo mà 60 giây không có trả lời | «Zalo không trả lời.» | Thành «Chưa rõ», không phải «Chưa đi» |

- **«Zalo của sàn chưa làm được việc này.»** gặp ở mỗi lần đưa lên: sản phẩm lên trước, dịch vụ lên sau. Hàm đặt việc của ZL-2 đang gộp ca ấy vào «mất kết nối»; hàng này tách ra khi thêm việc mời, đúng như giao thức chung đã ghi.
- **Màn theo dòng việc, không có đồng hồ riêng,** như Hộp thư: «Đang tìm…» và «Đang gửi…» đứng tới khi dòng việc có kết cục. Đang mất kết nối thì có câu ngay; dịch vụ vừa dừng thì chậm nhất 2 phút. Trong lúc
  ấy vẫn lưu chủ nhà, vẫn sang người khác được.
- **Hết lượt trong ngày** thay hẳn nút bằng một dòng có ổ khoá: «Hôm nay sàn đã hết lượt tìm trên Zalo.» hay «Hôm nay sàn đã hết lượt mời kết bạn.» Hết lượt mời thì báo trước
  khi soạn; lượt cuối bị người khác dùng trong lúc đang soạn thì dòng ấy thay nút gửi, chữ còn nguyên. Báo sớm bằng `dayHasRoom`, chỉ đọc nên có thể cũ vài
  giây; chỗ chặn thật là `placeTask` trả `day-full`, không có dòng việc nào. Lời mời bị Zalo từ chối vẫn tính một lượt; chưa đi vì mất kết nối thì không tính.
- **Hết phiên:** «Zalo của sàn đã hết phiên. Nhờ Quản trị sàn [Tên] quét lại mã ở Cài đặt › Zalo của sàn.» đứng ở chỗ nút; cột và dấu cũ vẫn đọc được. **Chưa nối, đã
  ngắt:** hai màn này không hiện gì của Zalo.
- **Người Zalo này đang thuộc liên hệ khác:** «Người này đang gắn với một liên hệ khác của sàn. Nhờ Trưởng nhóm gộp hai liên hệ.» đứng thay «Kết bạn». Trường hợp máy tự chuyển thì ở mục «Chỗ đặt mã và người nhận».
- «Đang gửi» mà đồng nghiệp mở hồ sơ thì họ thấy «[Tên] đang gửi lời mời…», không có nút. Mốc đổi sang «Chưa rõ» theo giao thức: 60 giây sau khi dịch vụ được làm.
- Hai người cùng mời một chủ nhà: cơ sở dữ liệu chỉ nhận một, người sau thấy «Đã mời kết bạn …» của người trước.
- **Dấu nói về đúng người đã được mời.** Bỏ một số của chủ nhà thì mọi điều biết từ số cũ thôi tính: cột về «Chưa tìm», khối nói «Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi mời.» Tìm lại mà ra đúng người cũ
  thì dấu trở lại; ra người khác thì mời được ngay. Số ghi sai mà đã lỡ tìm, sửa xong cũng theo luật này, nên lời mời không đi tới người của số sai.
- **Khoá 30 ngày tính theo chủ nhà,** kể cả khi họ có hai số Zalo hay vừa được gộp từ hai liên hệ. Gộp thì dấu theo sang; hai bên đều có lời mời thì hiện lời mời gần hơn.
  Vừa tìm ra một người mà lời mời trong hạn là ở số kia của chủ nhà, thì câu là «Đã mời kết bạn 24/12 · [Tên], ở số khác của chủ nhà này.», để không ai tưởng người trong ảnh đã được mời.
- Sàn đổi sang số Zalo khác thì mọi người về «Chưa tìm»; nối lại số cũ thì dấu cũ trở lại.
- Zalo báo «chưa là bạn, chưa mời» trong 30 ngày thì màn vẫn ghi «Đã mời», không suy ra là họ đã từ chối.
- «Đã mời» thì vẫn «Tìm trên Zalo» được: đó là cách duy nhất để biết họ đã đồng ý chưa.

## Dữ liệu và mô hình

- Một thực thể mới `MessagingRelation` (của mình; RESO không có), nhãn «Quan hệ kết bạn», mô-đun `messaging`: điều sàn biết gần nhất về một người Zalo trên số Zalo đang nối.
  Bảng `messaging_relations`, **mỗi người Zalo một dòng**, gắn với cuộc trò chuyện của ZL-2 chứ không gắn thẳng với liên hệ: quan hệ, ai tìm, lúc nào; người mời gần nhất, lúc mời, dòng việc. Lần tìm không gắn được ai
  (không thấy, hay người ấy đang thuộc liên hệ khác) thì ghi một dòng theo liên hệ, luật ở bảng dưới. Không tên, ảnh, lời chào hay mã người dùng Zalo. Một migration mới, số do giám sát cấp (đang giữ 073).
- **Dòng theo liên hệ chỉ nói hộ khi liên hệ chưa có người Zalo nào dùng được.** Có rồi thì dòng ấy thôi tính. Nó đi theo liên hệ như sau:

  | Việc | Dòng theo liên hệ |
  | --- | --- |
  | Lưu chủ nhà trong 15 phút sau một lần tìm không gắn được ai | Ghi cho người vừa lưu, cùng điều kiện với lần tìm có thấy: đúng người bấm, đúng số |
  | Gộp hai liên hệ | Dòng của bên bị gộp mất. Người Zalo theo sang bên được giữ, nên màn thôi đòi gộp |
  | Bỏ một số | Mất, về «Chưa tìm» |
  | Xoá theo yêu cầu | Mất trong cùng lần xoá |
  | Sàn đổi số Zalo | Thôi tính; nối lại số cũ thì tính lại |

- **Vì sao gắn với cuộc trò chuyện:** ZL-2 đã làm cho cuộc đi theo khi gộp liên hệ, khoá lại khi bỏ số, thuộc về một số Zalo của sàn, và mất khi xoá dữ liệu cá nhân. Dấu gắn vào đó thì đúng theo ở cả bốn trường hợp mà không phải viết lại
  luật nào. Liên hệ có hai người Zalo thì màn nói về người đang có lời mời trong hạn; không có thì người vừa tìm gần nhất.
- Đọc và ghi đều theo điều kiện hai vế ở mục «Ai tìm và mời được», ép ở luật theo dòng chứ không chỉ ở cửa: quyền của vai, và `app.my_owner_contacts()` của ZL-2. Hàm ấy tự nó không xét vai, nên thiếu vế đầu thì người đã hết vai vẫn đọc được.
- Ghi quan hệ ở chỗ `messaging` trả kết quả tìm cho người bấm, nên tìm từ Hộp thư cũng vào đây. Người bấm đóng trang trước khi có kết quả thì quan hệ không được ghi:
  đã thấy thì theo hàng «Không rõ quan hệ», không thấy thì vẫn «Chưa tìm». Cuộc được chuyển sang liên hệ khác thì dòng việc của lời mời gần nhất chuyển theo, để người giữ căn mới đọc được kết cục. Kết cục của lời
  mời đọc từ dòng việc (`readOutcome`), không chép. Hai hàm mà dịch vụ gọi không tự đọc hay ghi dấu, nhưng có gọi hai hàm đọc nó: hỏi lại trước khi cho lời mời đi, và chuyển lời mời gần nhất theo cuộc trò chuyện. Vì vậy vai của dịch vụ cần thêm quyền trên bảng dấu, và chủ kho trả lời riêng điều ấy (quyết định 0102).
- **Đúng một thao tác mới:** `sendFriendInvitation` «Kết bạn», chỉ Đầu chủ, phạm vi «của mình» là căn mình giữ. «Tìm trên Zalo» dùng lại thao tác `findOwnerOnZalo` của ZL-2, cùng phạm vi.
- **Dấu của lần tìm:** dòng việc giữ ai tìm, liên hệ nào, lúc nào. Tìm không mở số ra màn nên không ghi vào dấu «ai đã xem số»; ghi vào đó thì thứ tự của Hôm nay đổi mà không ai gọi cho chủ nhà.
- Trang Liên hệ đọc cột «Zalo» trong cùng lần đọc danh sách, bằng một câu truy vấn cho cả bảng.

## Luật sản phẩm

- **SP-1:** bảng mới có `company_id` và luật ép buộc; mọi truy vấn qua `withCompany`; thêm ca vào bộ kiểm cách ly. Kết quả tìm và dấu «Đã mời» của
  sàn này không bao giờ tới sàn khác, kể cả khi hai sàn ghi cùng một số. Phép đo riêng: AC-7, E7.
- **SP-3:** chủ kho đã đồng ý ở phiên Hộp thư ngày 24/12, 11:08 («Duyệt trang mới») câu thêm vào luật: «Mỗi lần bấm gửi một tin hay một lời mời kết bạn tới đúng một người; sản phẩm không gửi
  hàng loạt.» Máy đã soạn, chủ kho gộp. Hàng này nằm trong câu ấy: mỗi lời mời sinh ra từ một lần bấm của một người, cho một người; không danh sách, không hẹn giờ, không tự gửi lại. Bài canh
  «không dòng nào gửi» do ZL-2 đổi thành «chỉ tệp nối thư viện được gọi hàm gửi, và chỉ khi bảng việc bảo»; hàng này thêm đúng một tên hàm. Phép đo riêng: AC-9, E9.
- **SP-4:** trang khách không nhập gì từ `messaging` hay `contacts`.

<!-- <<<UX-SPEC-TEMPLATE -->
## Đặc tả UX

### 1. Luồng

- Suôn sẻ ở Liên hệ: lọc cột «Zalo» theo «Chưa tìm» → «…» › «Tìm trên Zalo» → hồ sơ mở, thấy tên, ảnh để đối chiếu → «Kết bạn» → lời chào → «Gửi lời mời» → «Đã mời kết bạn
  24/12 · [Tên]» → «Sau».
- Suôn sẻ ở Bảng hàng: hồ sơ căn › Chủ nhà › «Ghi chủ nhà» → gõ tên, số → «Tìm trên Zalo» → đối chiếu → «Lưu» → «Kết bạn» trên dòng chủ nhà → như trên.
- Biên: người đã tìm hôm trước thì «Kết bạn» ngay, không tìm lại; sửa số đang gõ thì kết quả cũ mất; sửa số của chủ nhà đã ghi thì người của số cũ mất ngay, máy chủ của sàn nói điều biết về số mới, và không hỏi Zalo; lưu lúc còn «Đang tìm…» thì kết quả xuống dòng chủ nhà; người này nhiều số thì tìm số đầu; không phải chủ nhà của căn mình giữ thì không tìm, không mời.
- Lỗi & quay lại: tìm không xong → «Chưa tìm được:» kèm lý do và «Tìm trên Zalo»; lời mời không đi → «Chưa đi:» kèm lý do, lời chào còn nguyên.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| inbox | Chủ nhà chưa nhắn tới: biết đã kết bạn với Zalo của sàn chưa, và mời ngay trong cuộc | Tìm tên chủ nhà / về danh sách |
| contacts | Biết chủ nhà nào chưa kết bạn với Zalo của sàn, và mời từng người | Dải biểu tượng / hồ sơ liên hệ, «Sau» |
| inventory | Phần «Chủ nhà» của hồ sơ căn: đối chiếu số với Zalo và mời kết bạn | Bấm một căn / đóng hồ sơ |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-inventory-loading | inventory | Như hôm nay; chưa biết sàn có nối Zalo không thì chưa hiện nút | Chờ |
| ST-inventory-empty | inventory | Như hôm nay | Như hôm nay |
| ST-inventory-error | inventory | Như hôm nay | Như hôm nay |
| ST-inventory-no-results | inventory | Như hôm nay | Như hôm nay |
| ST-inventory-zalo-not-connected | inventory | Không hiện gì của Zalo; phần «Chủ nhà» y như hôm nay. Trưởng nhóm không kiêm Đầu chủ luôn thấy như vậy | Ghi chủ nhà như thường |
| ST-inventory-zalo-ready | inventory | «Tìm trên Zalo» dưới ô số, và trong «…» của dòng chủ nhà | Bấm |
| ST-inventory-zalo-short-number | inventory | Bấm lúc số chưa đủ: ô số báo «Số chủ nhà cần 10 chữ số, bắt đầu bằng 0 hoặc +84.» | Gõ nốt |
| ST-inventory-zalo-looking | inventory | «Đang tìm…» ngay dưới số; lưu lúc ấy thì «Đang tìm…» theo xuống dòng chủ nhà | Chờ, vẫn lưu được |
| ST-inventory-zalo-found | inventory | Ảnh, tên trên Zalo, «Chưa kết bạn với Zalo của sàn.»; chưa lưu thì thêm «Lưu chủ nhà rồi bấm «Kết bạn».» | «Kết bạn» (sau khi lưu) |
| ST-inventory-zalo-found-before | inventory | Một dòng «Chưa kết bạn với Zalo của sàn.», không tên, không ảnh | «Kết bạn» |
| ST-inventory-zalo-friend | inventory | «Đã là bạn với Zalo của sàn.» | Không cần làm gì |
| ST-inventory-zalo-asked-us | inventory | «Người này đã mời kết bạn với Zalo của sàn.» | «Kết bạn» |
| ST-inventory-zalo-other-contact | inventory | «Người này đang gắn với một liên hệ khác của sàn. Nhờ Trưởng nhóm gộp hai liên hệ.» | Nhờ Trưởng nhóm |
| ST-inventory-zalo-not-found | inventory | «Số này không có Zalo, hoặc người ấy chặn tìm bằng số.»; trước đó đã thấy thì dòng cũ và nút của nó còn nguyên dưới câu ấy | Kiểm lại số, hoặc gọi điện |
| ST-inventory-zalo-look-failed | inventory | «Chưa tìm được:» kèm lý do | «Tìm trên Zalo» |
| ST-inventory-zalo-look-full | inventory | Dòng có ổ khoá «Hôm nay sàn đã hết lượt tìm trên Zalo.» thay nút | Để hôm sau |
| ST-inventory-zalo-expired | inventory | Dòng có ổ khoá «Zalo của sàn đã hết phiên. Nhờ Quản trị sàn [Tên] quét lại mã ở Cài đặt › Zalo của sàn.»; dấu cũ vẫn đọc được | Nhờ người ấy |
| ST-inventory-zalo-greeting | inventory | Ô «Lời chào» có sẵn chữ, số đếm ký tự, «Gửi từ Zalo của sàn, chủ nhà không thấy tên bạn.» | «Gửi lời mời» hoặc «Thôi» |
| ST-inventory-zalo-greeting-wrong | inventory | «Viết lời chào trước khi gửi.» hay «Lời chào dài quá 150 ký tự.», con trỏ về ô | Sửa rồi gửi |
| ST-inventory-zalo-inviting | inventory | «Đang gửi…» trên nút; đồng nghiệp thấy «[Tên] đang gửi lời mời…» | Chờ |
| ST-inventory-zalo-invited | inventory | «Đã mời kết bạn 24/12 · [Tên]» | Không mời lại được trong 30 ngày |
| ST-inventory-zalo-invited-long-ago | inventory | «Đã mời kết bạn 20/11 · [Tên]» và nút tìm | «Tìm trên Zalo», rồi mời lại nếu Zalo báo chưa mời |
| ST-inventory-zalo-not-gone | inventory | «Chưa đi:» kèm lý do, viền đỏ; lời chào còn nguyên | Bấm lần nữa, hoặc «Thôi» |
| ST-inventory-zalo-invite-full | inventory | Dòng có ổ khoá «Hôm nay sàn đã hết lượt mời kết bạn.» thay «Kết bạn» hay «Gửi lời mời» | Để hôm sau |
| ST-inventory-zalo-unclear | inventory | «Chưa rõ lời mời đã đi chưa. Tìm trên Zalo để biết trước khi mời lại.» | «Tìm trên Zalo» |
| ST-inventory-zalo-still-unclear | inventory | Tìm lại rồi mà Zalo không nói rõ quan hệ: «Zalo không cho biết lời mời trước đã đi chưa.» | «Kết bạn» nếu vẫn muốn mời |
| ST-inventory-zalo-number-changed | inventory | «Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi mời.» | «Tìm trên Zalo» |
| ST-contacts-loading | contacts | Như hôm nay; cột «Zalo» tới cùng danh sách, không tới sau | Chờ |
| ST-contacts-empty | contacts | Như hôm nay | Như hôm nay |
| ST-contacts-error | contacts | Như hôm nay | Như hôm nay |
| ST-contacts-no-results | contacts | Như hôm nay; lọc cột «Zalo» không còn ai thì theo câu ấy | Bỏ lọc |
| ST-contacts-zalo-not-connected | contacts | Không cột, không nút, không mục nào của Zalo. Trưởng nhóm và Đầu khách không kiêm Đầu chủ luôn thấy như vậy | Như hôm nay |
| ST-contacts-zalo-column | contacts | Cột «Zalo» sáu chữ, «—» cho người không tìm được; lọc được | Lọc, mở một người, hay «…» › «Tìm trên Zalo» |
| ST-contacts-zalo-found | contacts | Hồ sơ: khối có ảnh, tên ngay dưới dòng số; cột đổi thành «Chưa kết bạn» | «Kết bạn» |
| ST-contacts-zalo-found-before | contacts | Hồ sơ: một dòng và «Kết bạn»; «Tìm trên Zalo» vẫn ở cạnh số | «Kết bạn» |
| ST-contacts-zalo-greeting | contacts | Như ở Bảng hàng; nút tìm cạnh số ẩn trong lúc soạn | «Gửi lời mời» hoặc «Thôi» |
| ST-contacts-zalo-invited | contacts | Dấu dưới số, cột thành «Đã mời» | «Sau» |
| ST-contacts-zalo-expired | contacts | Cột vẫn đọc được; chỗ nút là dòng có ổ khoá hết phiên | Nhờ Quản trị sàn |
| ST-contacts-zalo-not-owner | contacts | Dòng có ổ khoá «Chỉ kết bạn được với chủ nhà của căn bạn giữ.»; cột «—», «…» không có «Tìm trên Zalo» | Ghi người ấy làm chủ nhà ở căn mình giữ |
| ST-inbox-zalo-found-before | inbox | «Chưa kết bạn với Zalo của sàn.» thay «Đã thấy trên Zalo.», ở dòng danh sách và ở đáy cuộc; giữa khung «Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.» | «Kết bạn» |
| ST-inbox-zalo-friend | inbox | «Đã là bạn với Zalo của sàn.» | Không cần làm gì |
| ST-inbox-zalo-asked-us | inbox | «Người này đã mời kết bạn với Zalo của sàn.» | «Kết bạn» |
| ST-inbox-zalo-other-contact | inbox | Đã tìm ở màn khác: «Người này đang gắn với một liên hệ khác của sàn. Nhờ Trưởng nhóm gộp hai liên hệ.» hiện sẵn | «Tìm trên Zalo» |
| ST-inbox-zalo-not-found | inbox | Đã tìm ở màn khác: «Số này không có Zalo, hoặc người ấy chặn tìm bằng số.» hiện sẵn | «Tìm trên Zalo» |
| ST-inbox-zalo-greeting | inbox | Ô viết của cuộc là ô lời chào, có sẵn câu; không còn dòng «Enter để gửi, Shift+Enter xuống dòng» | «Gửi lời mời» hoặc «Thôi» |
| ST-inbox-zalo-greeting-wrong | inbox | Như ở hồ sơ | Sửa rồi gửi |
| ST-inbox-zalo-inviting | inbox | «Đang gửi…» trên nút; đồng nghiệp thấy «[Tên] đang gửi lời mời…» | Chờ |
| ST-inbox-zalo-invited | inbox | «Đã mời kết bạn 24/12 · [Tên]» | Không mời lại được trong 30 ngày |
| ST-inbox-zalo-invited-long-ago | inbox | «Đã mời kết bạn 20/11 · [Tên]» và nút tìm | «Tìm trên Zalo» |
| ST-inbox-zalo-not-gone | inbox | «Chưa đi:» kèm lý do; lời chào còn nguyên | Bấm lần nữa, hoặc «Thôi» |
| ST-inbox-zalo-invite-full | inbox | Dòng có ổ khoá «Hôm nay sàn đã hết lượt mời kết bạn.» thay nút | Để hôm sau |
| ST-inbox-zalo-unclear | inbox | «Chưa rõ lời mời đã đi chưa. Tìm trên Zalo để biết trước khi mời lại.» | «Tìm trên Zalo» |
| ST-inbox-zalo-still-unclear | inbox | «Zalo không cho biết lời mời trước đã đi chưa.» | «Kết bạn» |
| ST-inbox-zalo-lost | inbox | «Chưa mời được: Zalo của sàn đang mất kết nối.» thay nút, nói sẵn; chữ đang soạn còn nguyên | Chờ tự nối lại |
| ST-inbox-zalo-expired | inbox | «Chưa mời được: Zalo của sàn đã hết phiên. Nhờ Quản trị sàn [Tên] quét lại mã ở Cài đặt › Zalo của sàn.» thay nút | Nhờ Quản trị sàn |
<!-- UX-STATE-TABLE>>> -->

Các trạng thái còn lại của khối (đang tìm, không thấy, lỗi, hết lượt, chưa đi, chưa rõ, quan hệ khác) ở Liên hệ dùng đúng khối và đúng câu của Bảng hàng.

**Trong Hộp thư,** với chủ nhà chưa có cuộc trò chuyện nào. Câu của lần tìm là của ZL-2; phần còn lại hàng này thêm. Màn này vào sổ màn cùng ZL-2, nên bảng dưới được chép vào bảng trạng thái ở trên trước khi viết mã:

| Trạng thái | Hộp thư hiện gì | Nút | Ai dựng |
|---|---|---|---|
| Chưa tìm, đang tìm, không thấy, tìm không xong, hết lượt tìm | Như bản đã duyệt | «Tìm trên Zalo» hay dòng lý do | ZL-2 |
| Đã thấy, chưa là bạn | Chữ đầu tên, tên trong danh bạ, «Chưa kết bạn với Zalo của sàn.» thay câu «Đã thấy trên Zalo.»; giữa khung vẫn có «Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.» | «Kết bạn» | ZL-4 |
| Đã là bạn, họ mời trước, không rõ quan hệ; người Hộp thư đã thấy từ trước khi có hàng này thì là không rõ | Câu quan hệ của bảng ở mục «Lời mời: các trạng thái» | «Kết bạn», trừ khi đã là bạn | ZL-4 |
| Đã tìm ở Liên hệ hay Bảng hàng: không thấy, hay đang gắn với liên hệ khác | Đúng câu ấy của bản đã duyệt, hiện sẵn, không phải tìm lại mới biết | «Tìm trên Zalo» | ZL-4 |
| Đang soạn | Ô viết của cuộc là ô lời chào, có sẵn câu; bỏ dòng «Enter để gửi, Shift+Enter xuống dòng» | «Gửi lời mời», «Thôi» | ZL-4 |
| Đang gửi, đã mời, chưa đi | «Đang gửi…»; «Đã mời kết bạn 24/12 · [Tên]»; «Chưa đi:» kèm lý do, chữ còn nguyên | như ở hồ sơ | ZL-4 |
| Chưa rõ, quá 30 ngày | Câu như ở hồ sơ | «Tìm trên Zalo», gọi cửa của hàng này để hỏi lại Zalo | ZL-4 |
| Hết lượt mời | Dòng có ổ khoá «Hôm nay sàn đã hết lượt mời kết bạn.» thay nút | không | ZL-4 |
| Mất kết nối, hết phiên | «Chưa mời được: Zalo của sàn đang mất kết nối.» hay «Chưa mời được: Zalo của sàn đã hết phiên. Nhờ Quản trị sàn [Tên] quét lại mã ở Cài đặt › Zalo của sàn.» thay nút; chữ đang soạn còn nguyên | không | ZL-4 |

Hộp thư tự hỏi trạng thái liên tục nên nói sẵn khi mất kết nối; hồ sơ căn và hồ sơ liên hệ thì bấm mới biết. Cuộc đã có tin thì Hộp thư không có «Kết bạn»: muốn mời thì mời ở hồ sơ.

### 4. Hành vi

- Không có nút mờ (chuẩn nút dùng chung câu 2, `design/behaviors.md`). Số chưa đủ hay lời chào sai thì nút vẫn bấm được và màn nói thiếu gì; việc bị chặn thì một dòng có ổ khoá đứng
  thay nút. Chỉ lúc đang gửi thì hai nút trong ô khoá lại.
- «Tìm trên Zalo» ở «…» của dòng là một lần bấm: tìm ngay, hồ sơ mở ra với «Đang tìm…». Trong hồ sơ, nút cạnh số ẩn khi đang tìm, khi đang soạn, và khi khối đã có nút tìm của nó.
- Sửa số đang gõ thì kết quả mất và trả lời tới muộn bị bỏ. «Kết bạn» chỉ có sau khi đã lưu chủ nhà; lưu xong, kết quả đang hiện hay đang chờ xuống dòng chủ nhà, không hỏi Zalo lần nữa.
- Tìm số đã lưu không mở số ra màn, và không tính là một lần xem số.
- «Trước», «Sau» theo bảng ở mục «Cột «Zalo» ở bảng Liên hệ».
- Lời chào có sẵn (Hỏi-3): «Chào anh chị, em ở sàn [Tên sàn]. Em xin kết bạn để tiện trao đổi về căn của anh chị ạ.» Một câu cho cả ba nơi. Không có mã căn: chủ nhà có thể có nhiều căn do nhiều người giữ,
  và số ghi nhầm người thì mã căn tới tay người lạ. Tên sàn đã mở đầu bằng «Sàn» thì không lặp chữ ấy; tên dài làm câu quá 150 ký tự thì bỏ «về căn của anh chị», vẫn quá (tên trên 91 ký tự) thì bỏ «em ở sàn …», nên ô không bao giờ mở ra với câu quá dài. Con trỏ vào ô khi mở; Enter xuống dòng; Esc hay «Thôi» đóng ô, không đóng hồ sơ, con trỏ về «Kết bạn».
- Chữ gõ dở giữ riêng cho từng người trong lúc trang còn mở: sang người khác rồi quay lại vẫn còn. Không ghi xuống máy.
- Đóng hồ sơ hay sang người khác thì tên và ảnh mất khỏi màn, còn lại một dòng quan hệ. Muốn thấy lại thì tìm lại.
- Câu báo và kết quả được đọc cho trình đọc màn; ảnh là trang trí, tên bằng chữ; nút của khối cao 44 px ở điện thoại. Gửi xong có một thông báo «Đã gửi lời mời kết bạn tới <tên>.»

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| `Item`, `Avatar`, `InputGroup`, `InputGroupTextarea`, `Button`, `RecordField`, `valueColumn`, `notifyResult` | dùng | có sẵn trong kho |
| Khối «người Zalo» và ô lời chào | ghép từ `Item`, `Avatar`, `InputGroup` | một khối cho mọi nơi, đặt ở `src/modules/messaging/ui/` |
| Khe Zalo của phần «Chủ nhà», của bảng và hồ sơ liên hệ | mở rộng `owner-part`, `contacts-grid` | ba chỗ ấy chưa có chỗ cho nội dung của mô-đun khác |
| «…» của dòng | mở rộng `RowActions` | mỗi việc mang được dấu «của mình» riêng: ở Liên hệ, «Sửa» theo người phụ trách, còn «Tìm trên Zalo» theo căn mình giữ |
| Vùng bảng dùng chung | mở rộng `DataRegion` | «Trước», «Sau» đi tiếp khi dòng đang mở rời bảng vì chính nó đổi; đổi bộ lọc thì vẫn tắt như đã ký |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: hai khuôn có sẵn của kho, `ho-so-can` cho phần «Chủ nhà» và `luoi` cho màn Liên hệ. Không thêm màn, phần, ngăn hay hộp thoại nào; Liên hệ thêm đúng một cột và một việc trong «…».

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Đối chiếu số chủ nhà với Zalo và mời kết bạn |
| Tần suất | mỗi ngày |
| Số bản ghi | một |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->

## Chưa biết, chỉ Zalo thật trả lời được

- Zalo có phân biệt «số không dùng Zalo» với «người này tắt tìm bằng số» không. Vì vậy màn nói cả hai khả năng.
- Mời một người đã mời sàn trước thì có thành bạn ngay không. Màn chỉ ghi «Đã là bạn» khi Zalo báo như vậy.
- Lời mời hết hạn ở phía Zalo sau bao lâu, và Zalo cho một số tìm hay mời bao nhiêu lần một ngày. Trang trợ giúp của Zalo chỉ nói mời quá nhiều trong thời gian ngắn thì tính năng có thể bị khoá một tới bảy ngày.
- Danh bạ Zalo của sàn đầy thì sao. Trang trợ giúp ghi một tài khoản thường chứa tối đa 1.000 liên hệ, đầy thì lời mời không đi. Chưa biết Zalo trả mã nào; mã không có nguồn thì màn nói «Chưa rõ», nhật ký giữ mã. Sàn nhiều chủ nhà hơn phải dùng
  gói trả phí của Zalo.
- Chủ kho thử một lần trước Cổng Bằng chứng, bằng một số Zalo thứ hai của mình (AC-11). Máy không tra số thật nào.

## Rủi ro

- Lối nối không chính thức: chủ kho đã ghi nhận 06/12.
- Hàng đứng trên ZL-2. ZL-2 đổi giao thức thì hợp đồng này sửa theo trước khi dựng.
- **Migration 073 thay vài hàm mà ZL-2 vừa viết:** đặt việc, nhận kết quả, gắn người, đi theo liên hệ. Chép từ bản cũ thì làm mất chỗ ZL-2 sửa sau. Vì vậy bản thay lấy từ mã đã vào bản chính, không lấy từ nhánh đang viết. Mọi bài của
  Hộp thư phải còn xanh; chỉ được thêm tên bảng và tên hàm mới vào danh sách mà bài đếm, không đổi điều bài nào đang hỏi (E5).
- Hàng 3i đang sửa kiểu cột, ô lọc và vùng bảng; hàng DT-11 đang sửa «…» của dòng. Hàng này đứng trên cả hai: cột «Zalo» dùng kiểu cột chọn có sẵn (`valueColumn`), không sửa kiểu cột chung.
- **Giá ghim lại:** trong 239 hồ sơ đã ký, các tệp màn mà hàng này chắc chắn chạm đã kéo theo 174 hồ sơ phải ghim lại; sửa thêm vùng bảng dùng chung chỉ thêm 4 (`bang-hang-keo-gian-cot`, `bang-hang-mot-dong-cong-cu`, `gui-link`,
  `loi-vao-ho-so`). Không sửa thì «Sau» tắt sau mỗi lời mời, tức là mất hẳn lối mời lần lượt. Ghim đúng một lượt, lúc hàng ở đầu lượt gộp, không ghim giữa chừng; giám sát xếp lượt.
