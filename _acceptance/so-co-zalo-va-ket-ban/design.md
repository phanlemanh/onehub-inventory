# Thiết kế — so-co-zalo-va-ket-ban (hàng ZL-4)

Ở mọi nơi có chủ nhà, người của sàn tìm được số ấy trên Zalo và tự bấm gửi một lời mời kết bạn từ Zalo của sàn: bảng và hồ sơ ở màn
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

## Cách làm

| Việc | Người làm gì | Máy làm gì |
| --- | --- | --- |
| Tìm | Bấm «Tìm trên Zalo» cạnh số | Hỏi Zalo đúng một số, hiện tên, ảnh và quan hệ ngay dưới số |
| Mời | Bấm «Kết bạn», đọc hay sửa lời chào, bấm «Gửi lời mời» | Gửi đúng một lời mời, ghi ai mời và lúc nào |
| Biết ai đã mời | Đọc cột «Zalo» ở Liên hệ, hay dòng dưới số ở mọi nơi | Ai của sàn xem được số ấy đều thấy cùng một dấu |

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

Hàng này chỉ dựng sau khi ZL-2 vào bản chính, nên cả ba nơi vào cùng một hàng; ZL-2 không phải dựng gì thêm. Màn Hộp thư chưa có trong sổ màn hôm nay: hình trên trang cổng vẽ trên
bản mẫu ZL-2 đã duyệt, và màn ấy được thêm vào `screens:` khi ZL-2 đã vào. Các hàng sau có nhu cầu «chưa là bạn» (ZL-5 nhắn từ Hôm
nay, ZL-8 gửi căn cho khách) trỏ vào chính khối này.

### Cột «Zalo» ở bảng Liên hệ

Đứng ngay sau cột số, lọc như mọi cột chọn: «Chưa tìm» · «Chưa kết bạn» · «Đã mời» · «Đã là bạn» · «Không thấy Zalo» · «Chưa rõ đã mời». «Chưa kết bạn» gồm cả
người đã mời sàn trước và người Zalo không nói rõ quan hệ mà sàn chưa mời lần nào. Người chưa là chủ căn nào, hay chủ nhà mà người xem không được xem số, thì là «—». Tìm hay gửi xong thì ô đổi ngay. Mở bảng, lọc, sắp xếp không hỏi Zalo.

Muốn mời nhiều chủ nhà thì đi lần lượt: lọc «Chưa tìm» hay «Chưa kết bạn», mở người đầu, làm xong bấm «Sau». Mỗi lần tìm và mỗi lời mời vẫn là một
lần bấm: máy không tự sang người kế, không tìm sẵn, không mở sẵn ô lời chào của người kế.

Người vừa tìm hay vừa mời rời khỏi bộ lọc trong lúc hồ sơ còn mở. Hôm nay «Trước» và «Sau» tắt ở đó; hàng này cho chúng đi tiếp từ chỗ người ấy vừa đứng. Chỗ sửa là khung
hồ sơ dùng chung (`record-panel.tsx`), nên bảng nào cũng được, ví dụ đổi trạng thái một căn khi đang lọc theo trạng thái. Luật đã ký ở hồ sơ căn giữ nguyên: đang mở mà **đổi bộ
lọc** làm dòng ấy biến mất thì hai nút tắt. Khung phân biệt bằng một điều: chỉ mình dòng đang mở rời bảng, hay nhiều dòng cùng rời. Bản mẫu đã chạy theo cách này và hai bài kiểm
hiện có của khung vẫn xanh.

### Mời được ai

Người đang là chủ nhà của ít nhất một căn, và người bấm xem được số của họ. Lý do nằm ở Hộp thư đã duyệt: tin của người chưa từng là chủ nhà không ai trong sàn đọc
được và bị xoá sau 30 ngày, nên mời họ là mời vào chỗ không ai trả lời. Hồ sơ của họ có một dòng: «Chưa là chủ căn nào nên chưa kết bạn được.» Khách mua chờ ZL-8,
theo lời chủ kho ngày 08/12 «Chủ nhà trước» (`docs/zalo-inbox/quyet-dinh.md`); người chưa gắn căn chờ ZL-3.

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
- **Trình duyệt không cầm mã người dùng Zalo.** Lúc mời nó chỉ đưa mã liên hệ; máy chủ tự lấy người nhận từ cuộc trò chuyện đang gắn, nên mời một người đã tìm hôm
  trước không phải tìm lại.
- **Tìm trước khi lưu:** số đang gõ thì chưa có liên hệ để gắn, nên lúc lưu máy chủ gắn kết quả vừa tìm vào liên hệ mới, nếu lần tìm ấy chưa quá 15 phút và đúng người
  bấm, đúng số (`linkFound` của ZL-2). Quá hạn mới lưu thì không gắn và không tự tìm lại. Người Zalo đã gắn với liên hệ khác thì không tự chuyển.
- **Hai trần mỗi ngày của cả sàn:** 100 lần tìm, gồm cả Hộp thư, đã nằm trong phạm vi ZL-2 chủ kho duyệt 24/12; và 20 lời mời (Hỏi-4). ZL-2 đếm ở một chỗ cho cả hai hàng.
  Không có thêm giới hạn theo phút: Hộp thư không có, và trần 100 đã chặn việc tra dồn.

## Dữ liệu nào đi, dữ liệu nào ở

| Dữ liệu | Đi tới Zalo | Ở lại sàn |
| --- | --- | --- |
| Số điện thoại của chủ nhà | Có, khi người bấm «Tìm trên Zalo» | Có, như hôm nay, trong liên hệ. Tìm mà không lưu chủ nhà thì số và mã người dùng ở bản tạm hết hạn sau 15 phút |
| Lời chào | Có, khi người bấm «Gửi lời mời» | Không; bản tạm xoá trong 2 phút sau khi việc xong |
| Tên sàn | Có, trong câu chào có sẵn; người gửi xoá được | Có, như hôm nay |
| Tên và ảnh trên Zalo | Zalo đưa về | Không; bản tạm xoá trong 2 phút sau khi việc xong, chỉ người bấm đọc được. Ảnh do trình duyệt tải thẳng từ Zalo, nên bộ nhớ đệm của trình duyệt có thể còn giữ một lúc |
| Mã người dùng Zalo của chủ nhà | Có, khi mời | Có, gắn với cuộc trò chuyện của ZL-2, để biết mời ai và để Hộp thư nhận ra người này |
| Có Zalo không, đã là bạn chưa, ai tìm, lúc nào | Không | Có: điều biết gần nhất, không kèm tên hay ảnh Zalo |
| Ai mời, lúc nào, kết quả | Không | Có |
| Mã căn, giá, ghi chú, tên người của sàn | Không, trừ khi người gửi tự gõ vào lời chào | Như hôm nay |

Mã người dùng Zalo được ghi vào sàn ngay khi tìm một số thuộc một liên hệ, chưa cần mời. Trang cổng nói thẳng điều này.

Xoá liên hệ theo yêu cầu thì trong cùng một lần xoá, mã Zalo của người ấy ở Hộp thư và quan hệ Zalo của người ấy đều mất.

## Lời mời: các trạng thái

| Trạng thái | Khi nào | Mời lại được không |
| --- | --- | --- |
| Đang gửi | Vừa bấm, chưa có kết quả | Không |
| Đã mời | Zalo nhận | Sau 30 ngày (Hỏi-2) và một lần «Tìm trên Zalo». Lúc ấy Zalo vẫn báo đang chờ thì vẫn là «Đã mời» |
| Đã là bạn | Zalo báo đã là bạn | Không cần |
| Chưa đi | Zalo từ chối, hoặc chưa chạm tới Zalo | Được ngay, bằng một lần bấm mới |
| Chưa rõ | Đã gọi Zalo mà không đọc được trả lời | Phải «Tìm trên Zalo» trước. Zalo không báo đã mời hay đã là bạn thì mời được |

Lần tìm cho biết quan hệ. Quan hệ ấy (không tên, không ảnh) là điều biết gần nhất của sàn về người ấy, để cột «Zalo» và đồng nghiệp thấy đúng. Màn hiện gì:

| Zalo báo | Chưa có dấu | Đã mời, trong 30 ngày | Chưa rõ | Quá 30 ngày |
| --- | --- | --- | --- | --- |
| Chưa là bạn | «Chưa kết bạn với Zalo của sàn.» và «Kết bạn» | «Đã mời kết bạn …», khoá | «Kết bạn» | «Kết bạn» |
| Sàn đã mời, còn chờ | «Zalo của sàn đã mời, đang chờ trả lời.», khoá | «Đã mời kết bạn …», khoá | Thành «Đã mời kết bạn …» của người đã bấm | «Đã mời kết bạn …», khoá |
| Đã là bạn | «Đã là bạn với Zalo của sàn.» | như bên trái, thay dấu | như bên trái | như bên trái |
| Họ đã mời sàn | «Người này đã mời kết bạn với Zalo của sàn.» và «Kết bạn» | như bên trái | như bên trái | như bên trái |
| Không rõ quan hệ | «Đã thấy trên Zalo, chưa rõ đã kết bạn chưa.» và «Kết bạn» | «Đã mời kết bạn …», khoá | «Zalo không cho biết lời mời trước đã đi chưa.» và «Kết bạn» | «Kết bạn» |

Chữ ở cột theo bảng ấy: khoá vì đã mời hay đang chờ là «Đã mời»; đã là bạn là «Đã là bạn»; lời mời chưa rõ mà Zalo vẫn không nói rõ quan hệ thì giữ «Chưa rõ đã mời»; còn lại là «Chưa kết bạn».

| Lý do không làm được | Khi tìm: «Chưa tìm được:» rồi | Khi mời: «Chưa đi:» rồi |
| --- | --- | --- |
| Zalo từ chối | «Zalo từ chối lần tìm này.» | «Zalo từ chối lời mời này.» |
| Mất kết nối | «Zalo của sàn đang mất kết nối.» | như bên trái |
| Việc trước chưa xong, quá 60 giây | «Các việc trước chưa xong.» | như bên trái |
| Người bấm vừa mất căn ấy | «Bạn không còn giữ căn của chủ nhà này.» | như bên trái |
| Sàn vừa đổi số Zalo | «Sàn đã đổi số Zalo.» | như bên trái |
| Dịch vụ còn bản cũ | «Zalo của sàn chưa làm được việc này.» | như bên trái |
| Không có trả lời | «Zalo không trả lời.» sau 15 giây | Thành «Chưa rõ», không phải «Chưa đi» |

- **Hết lượt trong ngày** thay hẳn nút bằng một dòng có ổ khoá: «Hôm nay sàn đã hết lượt tìm trên Zalo.» hay «Hôm nay sàn đã hết lượt mời kết bạn.» Hết lượt mời thì báo trước
  khi soạn; lượt cuối bị người khác dùng trong lúc đang soạn thì dòng ấy thay nút gửi, chữ còn nguyên. Báo sớm bằng `dayHasRoom`, chỉ đọc nên có thể cũ vài
  giây; chỗ chặn thật là `placeTask` trả `day-full`, không có dòng việc nào. Lời mời bị Zalo từ chối vẫn tính một lượt; chưa đi vì mất kết nối thì không tính.
- **Hết phiên:** «Zalo của sàn đã hết phiên. Nhờ Quản trị sàn [Tên] quét lại mã ở Cài đặt › Zalo của sàn.» đứng ở chỗ nút; cột và dấu cũ vẫn đọc được. **Chưa nối, đã
  ngắt:** hai màn này không hiện gì của Zalo.
- Người Zalo này đã gắn với liên hệ khác: «Người này đang gắn với một liên hệ khác của sàn. Nhờ Trưởng nhóm gộp hai liên hệ.», không có «Kết bạn», không ghi quan hệ. Gộp xong thì quan
  hệ của hai bên về liên hệ được giữ, lời mời gần hơn thắng.
- «Đang gửi» mà đồng nghiệp mở hồ sơ thì họ thấy «[Tên] đang gửi lời mời…», không có nút. Mốc đổi sang «Chưa rõ» theo giao thức: 60 giây sau khi dịch vụ được làm.
- Hai người cùng mời một chủ nhà: cơ sở dữ liệu chỉ nhận một, người sau thấy «Đã mời kết bạn …» của người trước.
- Dấu gắn với đúng số ấy và đúng số Zalo của sàn lúc ấy. Sửa số chủ nhà thì dấu cũ mất và khối nói «Số của chủ nhà đã đổi. Tìm lại trên Zalo trước khi mời.»; sàn đổi sang số Zalo
  khác thì mọi người về «Chưa tìm», nối lại số cũ thì dấu cũ trở lại.
- Zalo báo «chưa là bạn, chưa mời» trong 30 ngày thì màn vẫn ghi «Đã mời», không suy ra là họ đã từ chối.
- «Đã mời» thì vẫn «Tìm trên Zalo» được: đó là cách duy nhất để biết họ đã đồng ý chưa.

## Dữ liệu và mô hình

- Một thực thể mới `MessagingRelation` (của mình; RESO không có), nhãn «Quan hệ Zalo», mô-đun `messaging`: điều sàn biết gần nhất về một liên hệ trên số Zalo đang nối.
  Bảng `messaging_relations`, mỗi liên hệ một dòng cho mỗi tài khoản Zalo của sàn: `company_id`, liên hệ, tài khoản, thấy hay không, quan hệ, ai tìm, lúc nào; người mời gần nhất, lúc
  mời, dòng việc. Không tên, ảnh, lời chào hay mã người dùng Zalo. Luật theo dòng ép buộc theo sàn, luật thu hẹp theo quyền xem số của liên hệ ấy. Một migration mới, số do giám sát
  cấp (đang giữ 073).
- Gộp «lời mời» và «điều biết gần nhất» vào một dòng, vì cột của Liên hệ, khoá 30 ngày, xoá dữ liệu cá nhân, đổi số và gộp liên hệ đều cần cả hai cùng lúc. Các lần mời trước vẫn còn ai bấm và lúc nào ở dòng việc
  của ZL-2.
- Ghi quan hệ ở chỗ `messaging` trả kết quả tìm cho người bấm, nên tìm từ Hộp thư cũng vào đây. Người bấm đóng trang trước khi có kết quả thì người ấy vẫn «Chưa tìm». Kết cục của lời
  mời đọc từ dòng việc (`readOutcome`), không chép, nên hàm đặc quyền của dịch vụ không chạm thêm bảng nào vì hàng này.
- Hai thao tác mới, cùng phạm vi với `viewOwnerPhone` hôm nay (Đầu chủ: chủ nhà của căn mình giữ; Trưởng nhóm: cả sàn): `lookUpOnMessaging` «Tìm trên Zalo» và `sendFriendInvitation`
  «Kết bạn». Trên bảng Liên hệ, «của mình» là xem được số, không phải người phụ trách liên hệ: Đầu chủ giữ căn mà liên hệ do đồng nghiệp phụ trách thì vẫn tìm và mời được.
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
- Biên: người đã tìm hôm trước thì «Kết bạn» ngay, không tìm lại; sửa số đang gõ thì kết quả cũ mất; người này nhiều số thì tìm số đầu; chưa là chủ căn nào thì không mời.
- Lỗi & quay lại: Zalo không trả lời trong 15 giây → «Chưa tìm được: Zalo không trả lời.» và «Tìm trên Zalo»; lời mời không đi → «Chưa đi:» kèm lý do, lời chào còn nguyên.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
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
| ST-inventory-zalo-not-connected | inventory | Không hiện gì của Zalo; phần «Chủ nhà» y như hôm nay | Ghi chủ nhà như thường |
| ST-inventory-zalo-ready | inventory | «Tìm trên Zalo» dưới ô số, và trong «…» của dòng chủ nhà | Bấm |
| ST-inventory-zalo-short-number | inventory | Bấm lúc số chưa đủ: ô số báo «Số chủ nhà cần 10 chữ số, bắt đầu bằng 0 hoặc +84.» | Gõ nốt |
| ST-inventory-zalo-looking | inventory | «Đang tìm…» ngay dưới số | Chờ, vẫn lưu được |
| ST-inventory-zalo-found | inventory | Ảnh, tên trên Zalo, «Chưa kết bạn với Zalo của sàn.»; chưa lưu thì thêm «Lưu chủ nhà rồi bấm «Kết bạn».» | «Kết bạn» (sau khi lưu) |
| ST-inventory-zalo-found-before | inventory | Một dòng «Chưa kết bạn với Zalo của sàn.», không tên, không ảnh | «Kết bạn» |
| ST-inventory-zalo-friend | inventory | «Đã là bạn với Zalo của sàn.» | Không cần làm gì |
| ST-inventory-zalo-asked-us | inventory | «Người này đã mời kết bạn với Zalo của sàn.» | «Kết bạn» |
| ST-inventory-zalo-other-contact | inventory | «Người này đang gắn với một liên hệ khác của sàn. Nhờ Trưởng nhóm gộp hai liên hệ.» | Nhờ Trưởng nhóm |
| ST-inventory-zalo-not-found | inventory | «Số này không có Zalo, hoặc người ấy chặn tìm bằng số.» | Kiểm lại số, hoặc gọi điện |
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
| ST-contacts-zalo-not-connected | contacts | Không cột, không nút, không mục nào của Zalo | Như hôm nay |
| ST-contacts-zalo-column | contacts | Cột «Zalo» sáu chữ, «—» cho người không tìm được; lọc được | Lọc, mở một người, hay «…» › «Tìm trên Zalo» |
| ST-contacts-zalo-found | contacts | Hồ sơ: khối có ảnh, tên ngay dưới dòng số; cột đổi thành «Chưa kết bạn» | «Kết bạn» |
| ST-contacts-zalo-found-before | contacts | Hồ sơ: một dòng và «Kết bạn»; «Tìm trên Zalo» vẫn ở cạnh số | «Kết bạn» |
| ST-contacts-zalo-greeting | contacts | Như ở Bảng hàng; nút tìm cạnh số ẩn trong lúc soạn | «Gửi lời mời» hoặc «Thôi» |
| ST-contacts-zalo-invited | contacts | Dấu dưới số, cột thành «Đã mời» | «Sau» |
| ST-contacts-zalo-expired | contacts | Cột vẫn đọc được; chỗ nút là dòng có ổ khoá hết phiên | Nhờ Quản trị sàn |
| ST-contacts-zalo-not-owner | contacts | Dòng có ổ khoá «Chưa là chủ căn nào nên chưa kết bạn được.»; cột «—» | Gắn vào căn ở Bảng hàng |
<!-- UX-STATE-TABLE>>> -->

Các trạng thái còn lại của khối (đang tìm, không thấy, lỗi, hết lượt, chưa đi, chưa rõ, quan hệ khác) ở Liên hệ dùng đúng khối và đúng câu của Bảng hàng. Ở Hộp thư, câu của lần tìm là của ZL-2; hàng này
thêm «Kết bạn», ô lời chào, dấu «Đã mời» và các câu khi lời mời không đi, cùng chữ. Người đã tìm thấy mà chưa nhắn: câu «Đã thấy trên Zalo. …» của ZL-2 nhường chỗ cho câu quan hệ cạnh nút, vì ở đó
giờ có «Kết bạn»; vế «Chủ nhà nhắn tới Zalo của sàn thì tin hiện ở đây.» ở lại giữa khung cuộc trống.

### 4. Hành vi

- Không có nút mờ (chuẩn nút dùng chung câu 2, `design/behaviors.md`). Số chưa đủ hay lời chào sai thì nút vẫn bấm được và màn nói thiếu gì; việc bị chặn thì một dòng có ổ khoá đứng
  thay nút. Chỉ lúc đang gửi thì hai nút trong ô khoá lại.
- «Tìm trên Zalo» ở «…» của dòng là một lần bấm: tìm ngay, hồ sơ mở ra với «Đang tìm…». Trong hồ sơ, nút cạnh số ẩn khi đang tìm, khi đang soạn, và khi khối đã có nút tìm của nó.
- Sửa số đang gõ thì kết quả mất và trả lời tới muộn bị bỏ. «Kết bạn» chỉ có sau khi đã lưu chủ nhà; lưu xong, kết quả đang hiện xuống dòng chủ nhà, không hỏi Zalo lần nữa.
- Tìm số đã lưu không mở số ra màn, nhưng vẫn ghi vào dấu «ai đã xem số» như một lần mở số.
- Lời chào có sẵn (Hỏi-3): «Chào anh chị, em ở sàn [Tên sàn]. Em xin kết bạn để tiện trao đổi về căn của anh chị ạ.» Một câu cho cả ba nơi. Không có mã căn: chủ nhà có thể có nhiều căn, Trưởng nhóm không phụ
  trách căn nào, và số ghi nhầm người thì mã căn tới tay người lạ. Tên sàn đã mở đầu bằng «Sàn» thì không lặp chữ ấy; tên dài làm câu quá 150 ký tự thì bỏ «về căn của anh chị», vẫn quá (tên trên 91 ký tự) thì bỏ «em ở sàn …», nên ô không bao giờ mở ra với câu quá dài. Con trỏ vào ô khi mở; Enter xuống dòng; Esc hay «Thôi» đóng ô, không đóng hồ sơ, con trỏ về «Kết bạn».
- Chữ gõ dở giữ riêng cho từng người trong lúc trang còn mở: sang người khác rồi quay lại vẫn còn. Không ghi xuống máy.
- Đóng hồ sơ hay sang người khác thì tên và ảnh mất khỏi màn, còn lại một dòng quan hệ. Muốn thấy lại thì tìm lại.
- Câu báo và kết quả được đọc cho trình đọc màn; ảnh là trang trí, tên bằng chữ; nút của khối cao 44 px ở điện thoại. Gửi xong có một thông báo «Đã gửi lời mời kết bạn tới <tên>.»

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| `Item`, `Avatar`, `InputGroup`, `InputGroupTextarea`, `Button`, `RecordField`, `RowActions`, `valueColumn`, `notifyResult` | dùng | có sẵn trong kho |
| Khối «người Zalo» và ô lời chào | ghép từ `Item`, `Avatar`, `InputGroup` | một khối cho mọi nơi, đặt ở `src/modules/messaging/ui/` |
| Khe Zalo của phần «Chủ nhà», của bảng và hồ sơ liên hệ | mở rộng `owner-part`, `contacts-grid` | ba chỗ ấy chưa có chỗ cho nội dung của mô-đun khác |
| Khung hồ sơ dùng chung | mở rộng `RecordPanel` | «Trước», «Sau» đi tiếp khi chỉ mình dòng đang mở rời bảng; đổi bộ lọc thì vẫn tắt như đã ký |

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
- Danh bạ Zalo của sàn đầy thì sao. Trang trợ giúp ghi một tài khoản thường chứa tối đa 1.000 liên hệ, đầy thì lời mời không đi. Màn khi ấy nói «Chưa đi: Zalo từ chối lời mời này.»; sàn nhiều chủ nhà hơn phải dùng
  gói trả phí của Zalo.
- Chủ kho thử một lần trước Cổng Bằng chứng, bằng một số Zalo thứ hai của mình (AC-11). Máy không tra số thật nào.

## Rủi ro

- Lối nối không chính thức: chủ kho đã ghi nhận 06/12.
- Hàng đứng trên ZL-2. ZL-2 đổi giao thức thì hợp đồng này sửa theo trước khi dựng.
- Hàng 3i đang sửa kiểu cột và ô lọc của lưới. Hàng này đứng trên 3i ở phần ấy: cột «Zalo» dùng kiểu cột chọn có sẵn (`valueColumn`), không sửa kiểu cột chung.
- Khung hồ sơ là tệp dùng chung, nên hồ sơ đã ký nào đo tệp ấy phải ghim lại sau khi gộp; giám sát xếp lượt.
