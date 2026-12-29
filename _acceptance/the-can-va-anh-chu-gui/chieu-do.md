| Phép đo | Lời hứa | Phép phá | Câu đỏ phải mang | Bài |
| --- | --- | --- | --- | --- |
| E1 | «internal field in card» | the number of the unit in the text of the card | «internal field in card» | `src/modules/sharing/unit-card.test.ts` |
| E1 | «internal field in card» | số căn trong chữ của thẻ | «internal field in card» | `tests/e2e-db/the-can-anh-the.ts` |
| E1 | «second redaction rule» | the chat writes the text of a card itself | «second redaction rule» | `tests/the-can-anh-mot-luat.test.ts` |
| E2 | «card in a note» | the card on the box goes into a note | «card in a note» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E2 | «card in a note» | thẻ ở lại trên ô ghi chú | «card in a note» | `tests/e2e-db/the-can-anh-the.ts` |
| E2 | «sent twice» | one press, two messages: without the look for the press and the id of the request in the database | «sent twice» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E2 | «sent twice» | một lần bấm đặt hai tin, lời gọi đi muộn | «sent twice» | `tests/e2e-db/the-can-anh-the.ts` |
| E3 | «sent a card nobody saw» | the text that was looked at is not compared at the press | «sent a card nobody saw: changed before the press» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E3 | «sent a card nobody saw» | the service takes the message without asking of the unit | «sent a card nobody saw: changed after the press» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E3 | «sent a card nobody saw» | không so chữ đã xem lúc bấm | «sent a card nobody saw» | `tests/e2e-db/the-can-anh-doi-can.ts` |
| E3 | «sent a card nobody saw» | dịch vụ nhận việc mà không hỏi căn | «sent a card nobody saw» | `tests/e2e-db/the-can-anh-doi-can.ts` |
| E4 | «left the picture hosts» | a redirect is followed | «left the picture hosts» | `src/lib/pictures/read.test.ts` |
| E4 | «left the picture hosts» | any host is called | «left the picture hosts» | `src/lib/pictures/read.test.ts` |
| E4 | «left the picture hosts» | đi theo chuyển hướng | «left the picture hosts» | `tests/e2e-db/the-can-anh-xem.ts` |
| E4 | «picture read by a stranger» | a photo for a stranger: without the question who may see the person and the rules of the rows | «picture read by a stranger» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E5 | «duplicate photo» | the same photo twice: without the look for the photo and the index of the database | «duplicate photo» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E5 | «public photo from chat» | the caller names the tab: without the closed form and the tab written in the code | «public photo from chat» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E5 | «public photo from chat» | ảnh từ tin vào ngăn cho khách | «public photo from chat» | `tests/e2e-db/the-can-anh-them.ts` |
| E6 | «chat photo reached a customer» | ảnh từ tin tới khách | «chat photo reached a customer» | `tests/e2e-db/the-can-anh-khach.ts` |
| E7 | «read past the limit» | the reading has no end | «read past the limit» | `src/lib/pictures/read.test.ts` |
| E7 | «said all were added» | what went wrong with one photo is swallowed | «said all were added» | `src/modules/messaging/ui/inbox/use-add-photos.test.tsx` |
| E7 | «said all were added» | nuốt lỗi của một ảnh | «said all were added» | `tests/e2e-db/the-can-anh-loi.ts` |
| E8 | «erased photo still readable» | an erased photo is read like any other | «erased photo still readable» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E8 | «erased photo still readable» | an erased photo comes back: without the two questions of the undo and the constraint of the table | «erased photo still readable» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E8 | «photo of a removed unit survived» | a unit that was removed counts as in use | «photo of a removed unit survived» | `tests/db/the-can-anh-nguon.db.test.ts` |
| E8 | «photo of a removed unit survived» | a photo that stays gets no mark | «photo of a removed unit survived» | `tests/db/the-can-anh-nguon.db.test.ts` |
| E8 | «photo of a removed unit survived» | the photos do not go with the unit | «photo of a removed unit survived» | `tests/db/the-can-anh-nguon.db.test.ts` |
| E8 | «photo of a removed unit survived» | xoá căn mà ảnh ở lại | «photo of a removed unit survived» | `tests/e2e-db/the-can-anh-xoa.ts` |
| E9 | «state sentence differs» | a sentence of the card is another one | «state sentence differs» | `tests/e2e/the-can-anh.spec.ts` |
| E9 | «state sentence differs» | a sentence of the photos is another one | «state sentence differs» | `tests/e2e/the-can-anh.spec.ts` |
| E9 | «state sentence differs» | a sentence of the erase box is another one | «state sentence differs» | `tests/e2e/the-can-anh.spec.ts` |
| E10 | «missing step» | nhật ký thiếu hay sai | «missing step» | `tests/the-can-anh-thu-that.test.ts` |
| E10 | «large photo neither tried nor declared» | nhật ký thiếu hay sai | «large photo neither tried nor declared» | `tests/the-can-anh-thu-that.test.ts` |
| E10 | «unexpected field» | nhật ký thiếu hay sai | «unexpected field» | `tests/the-can-anh-thu-that.test.ts` |
| E2 | một lớp | one press, two messages: without the look for the press still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E2 | một lớp | one press, two messages: without the id of the request in the database still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E2 | thêm | a question about a removed unit reads as a plain message | «a question about a removed unit reads as a plain message» | `tests/db/the-can-anh-roi-kho.db.test.ts` |
| E2 | thêm | one unit that went in a card keeps every other unit of its import | «the other units of the import stayed» | `tests/db/the-can-anh-roi-kho.db.test.ts` |
| E3 | thêm | messaging_refusal is copied again without the unit | «copied short: the refusal of a unit is not asked» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E3 | thêm | messaging_refusal asks of the unit after «not-allowed» | «copied out of order» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E4 | thêm | messaging_store_message is copied again without the words of a photo | «copied short: what a photo carries is not stored» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E8 | thêm | erase_photos_by_source is copied again without its mark | «copied short: a photo that stays forgets that its sender was erased» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E7 | thêm | photos_by_source is copied again without the right of a list agent | «copied short: the unit is named to who is no list agent any more» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E3 | thêm | messaging_refusal is copied again without the account of the conversation | «copied short: a reason to refuse is lost» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E3 | thêm | messaging_refusal is copied again without one of two reasons that answer the same | «copied short: a reason to refuse is lost» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E3 | thêm | messaging_refusal is copied again without the question of row ZL-5 about its unit | «copied short: a reason to refuse is lost» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E3 | thêm | messaging_refusal is copied again without asking whether this is surely the owner | «copied short: a reason to refuse is lost» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E3 | thêm | somebody a call set aside is invited again | «an invitation reached somebody set aside» | `tests/db/giao-quyen-tim-moi.db.test.ts` |
| E3 | thêm | somebody who may not be the owner is invited | «invited a person in doubt» | `tests/db/giao-quyen-tim-moi.db.test.ts` |
| E3 | thêm | the words of a card go alone, and nobody looks at the unit | «the words of a card went alone» | `tests/db/the-can-anh-cua.db.test.ts` |
| E3 | thêm | a press stored before the rule is refused with it | «a stored press is refused» | `tests/db/the-can-anh-cua.db.test.ts` |
| E3 | thêm | the screen says nothing of what to do with the words of a card | «nothing says to attach the unit» | `src/modules/messaging/ui/inbox/inbox-screen.test.tsx` |
| E3 | thêm | the unit is not asked for again after its text was built | «changed after its text was built» | `src/modules/messaging/card-store.test.ts` |
| E3 | thêm | the service compares no mark | «granted although the unit may not go» | `tests/db/the-can-anh-tin.db.test.ts` |
| E3 | thêm | the question of the service, without the company | «a card of another company is spoken of» | `tests/db/the-can-anh-tin.db.test.ts` |
| E3 | thêm | the question of the service answers for a message to anybody | «how a unit stands is told of somebody else's message» | `tests/db/the-can-anh-tin.db.test.ts` |
| E3 | thêm | a column of the unit the question may not read | «other columns of a unit are read» | `tests/db/the-can-anh-tin.db.test.ts` |
| E3 | thêm | the mark of a unit of another company | «a unit of another company has a mark» | `tests/db/the-can-anh-tin.db.test.ts` |
| E3 | thêm | why a unit of another company may not go | «a unit of another company is looked at» | `tests/db/the-can-anh-tin.db.test.ts` |
| E3 | thêm | a list agent of another company counts | «a role in another company counts» | `tests/db/the-can-anh-tin.db.test.ts` |
| E3 | thêm | the cards of another company are read | «a card of another company is read» | `tests/db/the-can-anh-tin.db.test.ts` |
| E3 | thêm | a column comes to the unit and nobody asks whether the card shows it | «a column of the unit was not tried» | `tests/db/the-can-anh-tin.db.test.ts` |
| E3 | thêm | a card is written for another company | «a card is written for another company» | `tests/db/the-can-anh-tin.db.test.ts` |
| E4 | một lớp | a card of a unit somebody else keeps: without the question whether it may go still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E4 | một lớp | a card of a unit somebody else keeps: without the rule of the rows still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E4 | thêm | a card of a unit somebody else keeps: without the question whether it may go and the rule of the rows | «a card of a unit that is not theirs went out» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E4 | một lớp | a photo into a unit somebody else keeps: without the look at the unit that is held still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E4 | một lớp | a photo into a unit somebody else keeps: without the rule of the rows still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E4 | thêm | a photo into a unit somebody else keeps: without the look at the unit that is held and the rule of the rows | «a photo went into a unit that is not theirs» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E4 | một lớp | a photo for a stranger: without the question who may see the person still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E4 | một lớp | a photo for a stranger: without the rules of the rows still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E5 | một lớp | the mark of a photo at another company: without the rule of the company still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E5 | một lớp | the mark of a photo at another company: without the rule by the message still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E5 | thêm | the mark of a photo at another company: without the rule of the company and the rule by the message | «a mark of another company is read» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E5 | một lớp | a mark written from another company: without the rule of the company still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E5 | một lớp | a mark written from another company: without the rule by the message and the unit still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E5 | thêm | a mark written from another company: without the rule of the company and the rule by the message and the unit | «a mark is written for another company» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E7 | một lớp | a photo called gone from another company: without the rule of the company still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E7 | một lớp | a photo called gone from another company: without the rule by the conversation still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E7 | thêm | a photo called gone from another company: without the rule of the company and the rule by the conversation | «a photo of another company is called gone» | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E5 | một lớp | the same photo twice: without the look for the photo still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E5 | một lớp | the same photo twice: without the index of the database still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E5 | thêm | the table takes a second one in use | «the table takes the same photo twice» | `tests/db/the-can-anh-nguon.db.test.ts` |
| E5 | một lớp | the caller names the tab: without the closed form still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E5 | một lớp | the caller names the tab: without the tab written in the code still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E5 | thêm | whom a conversation may be given to, of every company | «somebody of the other company is offered» | `tests/db/giao-san-khac.db.test.ts` |
| E5 | thêm | the conversations of every company are told of | «a conversation of the other company is told of» | `tests/db/giao-san-khac.db.test.ts` |
| E5 | thêm | who has a conversation, by their name at every company | «called as they are at the other company» | `tests/db/giao-san-khac.db.test.ts` |
| E5 | thêm | where a photo is, asked of every company | «a photo of another company is found» | `tests/db/the-can-anh-nguon.db.test.ts` |
| E5 | thêm | who lost the role still learns which unit | «no list agent, and learns which unit» | `tests/db/the-can-anh-nguon.db.test.ts` |
| E5 | thêm | nobody reads where a photo came from | «where a photo came from is hidden from its reader» | `tests/db/the-can-anh-anh.db.test.ts` |
| E6 | thêm | a photo of a message goes into the tab for customers | «a photo of a message is not Private» | `tests/db/the-can-anh-cua.db.test.ts` |
| E7 | thêm | an add whose answer was lost says the photo did not load | «says the photo did not load, and it did» | `src/modules/messaging/ui/inbox/photo-group.test.tsx` |
| E7 | thêm | a lost answer is forgotten when it is tried again | «a lost answer is forgotten» | `src/modules/messaging/ui/inbox/use-add-photos.test.tsx` |
| E7 | thêm | a picture that does not come the second time ends that it is not known | «a lost answer is forgotten» | `src/modules/messaging/ui/inbox/use-add-photos.test.tsx` |
| E7 | thêm | a unit handed over says the photo is not in, after a lost answer | «says the photo is not in, and nobody knows» | `src/modules/messaging/ui/inbox/photo-group.test.tsx` |
| E7 | thêm | a picture that is gone hides that its add lost the answer | «asks the owner to send again one that may be in» | `src/modules/messaging/ui/inbox/use-add-photos.test.tsx` |
| E7 | thêm | one that can never be read is offered again | «tried again for ever» | `src/modules/messaging/ui/inbox/use-add-photos.test.tsx` |
| E7 | thêm | one photo added anew forgets the lost answer | «one photo is asked for anew» | `src/modules/messaging/ui/inbox/photo-group-lost.test.tsx` |
| E7 | thêm | the whole group added anew forgets the lost answer | «the group is asked for anew» | `src/modules/messaging/ui/inbox/photo-group-lost.test.tsx` |
| E7 | thêm | the large photo added anew forgets the lost answer | «the large one is asked for anew» | `src/modules/messaging/ui/inbox/photo-group-lost.test.tsx` |
| E7 | thêm | a refusal ends the lost answer before it | «trying again forgets» | `src/modules/messaging/ui/inbox/photo-group-lost.test.tsx` |
| E7 | thêm | an answer about another unit ends the lost one | «the other unit wipes it out» | `src/modules/messaging/ui/inbox/photo-group-lost.test.tsx` |
| E7 | thêm | the large photo says of a lost answer only while it stays open | «closing it forgets» | `src/modules/messaging/ui/inbox/photo-group-lost.test.tsx` |
| E7 | thêm | what was not heard goes with the group | «reading again forgets» | `src/modules/messaging/ui/inbox/photo-group-lost.test.tsx` |
| E7 | thêm | an add still on its way counts as never sent | «the one on its way is forgotten» | `src/modules/messaging/ui/inbox/photo-group-lost.test.tsx` |
| E7 | thêm | what stands in the place of a photo that did not go in takes no focus | «the focus is nowhere» | `src/modules/messaging/ui/inbox/photo-group.test.tsx` |
| E4 | thêm | the buttons that walk are drawn again with every photo | «the button was drawn again» | `src/modules/messaging/ui/inbox/photo-group.test.tsx` |
| E4 | thêm | the photo before is not forgotten when another is asked for: the photo before under the name of this one | «the photo before under the name of this one» | `src/modules/messaging/ui/inbox/photo-group.test.tsx` |
| E4 | thêm | the photo before is not forgotten when another is asked for: an address that was given back is shown | «an address that was given back is shown» | `src/modules/messaging/ui/inbox/use-picture.test.tsx` |
| E4 | thêm | the bytes of a photo that comes late are kept | «the bytes of the late one are kept» | `src/modules/messaging/ui/inbox/use-picture.test.tsx` |
| E4 | thêm | the button of the large photo turns to the other unit and takes the tap of before | «put into a unit nobody chose» | `src/modules/messaging/ui/inbox/photo-group.test.tsx` |
| E4 | thêm | the button of the large photo comes up with the photo and takes a second tap on «next» | «a tap on «next» put the photo into a unit» | `src/modules/messaging/ui/inbox/photo-group.test.tsx` |
| E7 | thêm | the large photo offers the same unit beside «try again» | «two buttons ask for the same» | `src/modules/messaging/ui/inbox/photo-group-lost.test.tsx` |
| E7 | thêm | a photo seen in the unit stays not known | «not known for ever» | `src/modules/messaging/ui/inbox/photo-group-lost.test.tsx` |
| E7 | thêm | «no longer there» is written over again | ««no longer there» is written again» | `tests/db/the-can-anh-anh.db.test.ts` |
| E8 | một lớp | an erased photo comes back: without the two questions of the undo still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E8 | một lớp | an erased photo comes back: without the constraint of the table still blocked | vẫn bị chặn | `tests/db/the-can-anh-hai-lop.db.test.ts` |
| E8 | thêm | the erase does not wait for the list of the photos | «erase before the list is read» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | the button that erases comes without its room being kept | ««Thôi» moves when the button comes» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | the pause does not begin again when the list comes | «erased by a tap that was meant for «Thôi»» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | the box grows when the list comes | «the box grows when the list comes» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | the erase does not ask for the list again | «erased on a list nobody saw» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E2 | thêm | «Gửi lại» is not held as the list gets another height | «sent again by a press on its way to what stood there» | `src/modules/messaging/ui/inbox/inbox-screen.test.tsx` |
| E2 | thêm | a press in the frame before the browser tells of the list goes | «sent again before the browser told that the list moved» | `src/modules/messaging/ui/inbox/inbox-screen.test.tsx` |
| E2 | thêm | only the height of the list is looked at, not where the messages stand | «sent again though the message moved in a list of the same height» | `src/modules/messaging/ui/inbox/inbox-screen.test.tsx` |
| E2 | thêm | messages that move in a list of the same height are seen only as somebody presses | «a press long after the messages moved is lost» | `src/modules/messaging/ui/inbox/inbox-screen.test.tsx` |
| E2 | thêm | a list that takes itself to its end lets the press go | «sent again by a press while the list went to its end» | `src/modules/messaging/ui/inbox/inbox-screen.test.tsx` |
| E2 | thêm | a list that grew for long is never held again | «sent again by a press on its way to what stood there» | `src/modules/messaging/ui/inbox/inbox-screen.test.tsx` |
| E2 | thêm | the frame around a growing list is let go with it | «sent again by a press on its way to another message» | `src/modules/messaging/ui/inbox/inbox-screen.test.tsx` |
| E2 | thêm | «Gửi lại» is held for as long as the list grows | «no press gets through any more» | `src/modules/messaging/ui/inbox/inbox-screen.test.tsx` |
| E2 | thêm | Enter in the pane of notes sends the note to the owner | «note sent by Enter» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E2 | thêm | one message sent again takes the next one along | «the second went by the press on the first» | `src/modules/messaging/ui/inbox/inbox-screen.test.tsx` |
| E2 | thêm | nothing could be sent for a while, and «Gửi» takes a press made before | «sent by the press made before it came back» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E8 | thêm | the list is another one after a lost answer, and nobody asks the server | «says nothing was erased, and nobody knows» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | the server is asked only while an answer is known to be lost | «says nothing was erased, and it was» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | a colleague erased them while the box was open, and nobody asks | «nobody asked the server» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | closed and opened again after a lost answer, and nobody asks | «says nothing was erased, and it was» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | the server cannot be asked, and the box says nothing was erased | «says nothing was erased, and nobody knows» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | the list is another one, nobody can be asked, and the box says nothing of it | «the press did nothing and nothing says why» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | a list nobody could read is said to have changed | «says it changed, and nobody read it» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | a press the server had not carried out yet when asked is forgotten | «an earlier press is forgotten» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | «Chưa gửi được» is said of a lost connection, after a lost answer | «says it was not sent, and one was» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | the server says not erased, and the list hears that it is not known | «what the server said is not heard» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | a save meanwhile does not end that it is not known | «what the server said is not heard» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | the day of a press that is known to have done nothing is kept | «the day of a press that did nothing» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | a session that ended counts as an answer to the lost one | «the list hears it is known» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | a refusal on its way when the box closes counts as an answer to the lost one | «the list hears it is known» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | «Chưa xoá được» is said of a session that ended, after a lost answer | «says it was not erased, and nobody knows» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | the list cannot be read, and what is not known is not said any more | «what is not known is not said any more» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | erased on the day of the last press | «the day of the press that did it» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | the list says a photo of a removed unit stays | «a photo of a removed unit is said to stay» | `tests/db/the-can-anh-cua.db.test.ts` |
| E8 | thêm | whoever reads the inbox reads the list | «read by who may not erase» | `tests/db/the-can-anh-cua.db.test.ts` |
| E8 | thêm | a removed contact is said to have sent none | «said to have none» | `tests/db/the-can-anh-cua.db.test.ts` |
| E8 | một lớp | the photos of a removed contact, asked from another company: without the company of the contact still blocked | vẫn bị chặn | `tests/db/the-can-anh-da-go.db.test.ts` |
| E8 | một lớp | the photos of a removed contact, asked from another company: without the company of the conversation still blocked | vẫn bị chặn | `tests/db/the-can-anh-da-go.db.test.ts` |
| E8 | thêm | the photos of a removed contact, asked from another company: without the company of the contact and the company of the conversation | «photos of a contact of another company» | `tests/db/the-can-anh-da-go.db.test.ts` |
| E8 | thêm | whoever is signed in reads the photos of a removed contact | «photos of a removed contact, by who may not erase» | `tests/db/the-can-anh-da-go.db.test.ts` |
| E8 | thêm | the narrow question answers for a contact still in the book | «photos of a contact still in the book» | `tests/db/the-can-anh-da-go.db.test.ts` |
| E8 | thêm | every photo goes with the unit | «a photo of somebody else goes with the unit» | `tests/db/the-can-anh-nguon.db.test.ts` |
| E8 | thêm | the removal of the unit holds no photo | «the removal of the unit does not wait» | `tests/db/the-can-anh-nguon.db.test.ts` |
| E8 | thêm | the removal of the unit holds only the photos with a mark | «the removal of the unit does not wait» | `tests/db/the-can-anh-nguon.db.test.ts` |
| E8 | thêm | the erase reaches another company | «a photo of another company is erased» | `tests/db/the-can-anh-nguon.db.test.ts` |
| E8 | thêm | the erase holds a photo of another company | «a photo of another company is held» | `tests/db/the-can-anh-nguon.db.test.ts` |
| E8 | thêm | the person is erased and their photos stay | «the photo stays when its owner is erased» | `tests/db/the-can-anh-anh.db.test.ts` |
| E8 | thêm | an add in flight is not waited for | «an add in flight is not waited for» | `tests/db/the-can-anh-anh.db.test.ts` |
| E8 | thêm | a conversation goes and its photos stay | «the photos stay when their conversation is deleted» | `tests/db/the-can-anh-anh.db.test.ts` |
| E2 | thêm | a lost message is forgotten with its card | «the same card again is a second message» | `src/modules/messaging/ui/inbox/drafts.test.tsx` |
| E2 | thêm | the words go while the card is on its way | «the words went without the card» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E2 | thêm | nothing says that the card is on its way | «nothing says that the card is on its way» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E2 | thêm | the words go by themselves once the card is there | «it went by itself» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E2 | thêm | «Gửi» is not held while the new card is unread | «the new card went unread» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E2 | thêm | Enter is not held while the new card is unread | «the new card went unread» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E2 | thêm | a card that was taken away leaves the words to the second press | «the words went without the card» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E2 | thêm | a card that did not come leaves the words to the second press | «the words went without the card» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E2 | thêm | a card that stays after a press nobody answered goes with the second one | «sent again unread» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E2 | thêm | the words being written are part of what has to be seen | «typing starts the wait again» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E2 | thêm | a card the person put away is taken for one that went away | «held though nothing changed» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E2 | thêm | the words under a card the person put away are taken for some that were only left there | «held though nothing changed» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E2 | thêm | a card that was dropped on its way comes after all | «a dropped card came» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E2 | thêm | a card on its way is forgotten when the person leaves the conversation | «forgotten once they left» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E2 | thêm | words that were lost are not said once a card stands beside them | «nothing says that the words may have gone» | `src/modules/messaging/ui/inbox/card-lost.test.tsx` |
| E2 | thêm | a lost message with a card is not said in the box | «nothing says that it may have gone» | `src/modules/messaging/ui/inbox/card-lost.test.tsx` |
| E2 | thêm | any message counts as the lost one | «one sent before counts as the lost one» | `src/modules/messaging/ui/inbox/card-lost.test.tsx` |
| E2 | thêm | a lost message is forgotten once it is read, with its card still on the box | «pressed again it is a second message» | `src/modules/messaging/ui/inbox/card-lost.test.tsx` |
| E2 | thêm | «Gửi lại» still carries the press whose message did not go | «it is known by now» | `tests/nhan-chu-nha-ngan.test.tsx` |
| E2 | thêm | words pressed again after a lost answer are another message | «second send for one press» | `tests/nhan-chu-nha-ngan.test.tsx` |
| E2 | thêm | the id of a press goes with the page | «one press made two messages» | `src/modules/messaging/ui/inbox/card-lost.test.tsx` |
| E2 | thêm | the id of a press is kept only once its answer is lost | «one press made two messages» | `src/modules/messaging/ui/inbox/kept-press.test.ts` |
| E2 | thêm | a kept press belongs to whoever sits at the machine | «somebody else holds the id» | `src/modules/messaging/ui/inbox/card-lost.test.tsx` |
| E2 | thêm | a kept press outlives the message seen in the conversation | «a message sent on purpose was swallowed» | `src/modules/messaging/ui/inbox/card-lost.test.tsx` |
| E2 | thêm | a kept press outlives the answer to it | «a message sent on purpose was swallowed» | `src/modules/messaging/ui/inbox/kept-press.test.ts` |
| E2 | thêm | a kept press is held for ever | «a message sent on purpose was swallowed» | `src/modules/messaging/ui/inbox/kept-press.test.ts` |
| E2 | thêm | what was pressed is kept as it was said | «what was said is kept on the device» | `src/modules/messaging/ui/inbox/kept-press.test.ts` |
| E2 | thêm | a browser that keeps nothing stops the message | «the message was stopped» | `src/modules/messaging/ui/inbox/kept-press.test.ts` |
| E2 | thêm | the press of somebody else is said | «the press of somebody else is said» | `tests/db/the-can-anh-cua.db.test.ts` |
| E2 | thêm | the press of a note is said to all who read the conversation | «the press of somebody else is said» | `tests/db/giao-man.db.test.ts` |
| E2 | một lớp | the units of a colleague are named to whom the conversation is given: without the question whose the unit is still blocked | vẫn bị chặn | `tests/db/giao-man.db.test.ts` |
| E2 | một lớp | the units of a colleague are named to whom the conversation is given: without the rule of the rows still blocked | vẫn bị chặn | `tests/db/giao-man.db.test.ts` |
| E2 | thêm | the units of a colleague are named to whom the conversation is given: without the question whose the unit is and the rule of the rows | «a unit is named as theirs that they do not keep» | `tests/db/giao-man.db.test.ts` |
| E2 | thêm | the units to attach are named without asking whether they may attach one | «a unit to attach is named to who may attach none» | `tests/db/the-can-anh-cua.db.test.ts` |
| E2 | thêm | no press is said to anybody | «a lost press is not found again» | `tests/db/the-can-anh-cua.db.test.ts` |
| E2 | thêm | a message seen in the conversation is let go only at the next reading | «nothing went, and the box looks as if it had» | `src/modules/messaging/ui/inbox/card-lost.test.tsx` |
| E2 | thêm | words seen in the conversation after all are still said to be unsure | «still not known though it is there» | `src/modules/messaging/ui/inbox/drafts.test.tsx` |
| E2 | thêm | words that were changed are another message once it was seen | «one press made two messages» | `src/modules/messaging/ui/inbox/press-rule.test.ts` |
| E2 | thêm | the words beside a card make it another message once it was seen | «one press made two messages» | `src/modules/messaging/ui/inbox/press-rule.test.ts` |
| E2 | thêm | another unit is the same message | «a message sent on purpose was swallowed» | `src/modules/messaging/ui/inbox/press-rule.test.ts` |
| E2 | thêm | written again after the page was loaded again, it is not the press of this box | «one press made two messages» | `src/modules/messaging/ui/inbox/press-rule.test.ts` |
| E2 | thêm | the box emptied on the next page forgets nothing | «a message sent on purpose was swallowed» | `src/modules/messaging/ui/inbox/press-rule.test.ts` |
| E2 | thêm | the refusal of the tab ends a press nobody knows of | «the refusal of the tab made it another message» | `src/modules/messaging/ui/inbox/press-rule.test.ts` |
| E2 | thêm | words whose answer was lost are not said again | «nothing says that it may have gone» | `src/modules/messaging/ui/inbox/card-lost.test.tsx` |
| E2 | thêm | the card of somebody else counts as the lost one | «the card of somebody else counts as the lost one» | `src/modules/messaging/ui/inbox/card-lost.test.tsx` |
| E2 | thêm | the screen without a session says nothing of a lost card | «signed out, and nothing says that it may have gone» | `src/modules/messaging/ui/inbox/card-lost.test.tsx` |
| E8 | thêm | the end of the session reads as photos that cannot be read | «nothing says to sign in again» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E8 | thêm | after a lost erase the end of the session says that nothing was erased | «says that nothing was erased, and nobody knows» | `src/modules/contacts/ui/erase-photos.test.tsx` |
| E5 | thêm | an answer that comes late is told whoever is in front of the page: the unit is named to somebody else | «the unit is named to somebody else» | `src/modules/messaging/ui/inbox/photo-group.test.tsx` |
| E2 | thêm | an answer that comes late is told whoever is in front of the page: the owner is named to somebody else | «the owner is named to somebody else» | `src/modules/messaging/ui/inbox/write-box.test.tsx` |
| E4 | thêm | a conversation that was taken back is still in the hands of whoever had it | «still read after it was taken back» | `tests/db/the-can-anh-cua.db.test.ts` |
| E3 | thêm | a locked conversation takes a message with a card | «a card went to a person nobody is sure of» | `tests/db/the-can-anh-cua.db.test.ts` |
| E5 | thêm | a photo nobody is known to have sent goes into any unit the person keeps | «a photo of a stranger went into the unit of an owner» | `tests/db/the-can-anh-cua.db.test.ts` |
| E2 | thêm | trang mới không nhớ lần bấm của trang cũ | «one press made two messages» | `tests/e2e-db/the-can-anh-the.ts` |
| E6 | thêm | hồ sơ không nói sẵn sàng bán hay chưa | «the record says nothing of readiness» | `tests/e2e-db/the-can-anh-khach.ts` |
| E8 | thêm | xoá mà không hỏi lại danh sách ảnh | «erased on a list nobody saw» | `tests/e2e-db/the-can-anh-hop-xoa.ts` |
| E8 | thêm | có nút xoá khi chưa đọc được danh sách | «erase before the list is read» | `tests/e2e-db/the-can-anh-hop-xoa.ts` |
| E9 | thêm | a photo without a name | «axe button-name» | `tests/e2e/the-can-anh.spec.ts` |
| E9 | thêm | the place of a photo on its way is of the grey behind it | «a photo on its way is unseen or out of shape» | `tests/e2e/the-can-anh.spec.ts` |
| E9 | thêm | the column of a conversation does not scroll where it has no room | ««Gửi» is out of reach» | `tests/e2e/the-can-anh.spec.ts` |
| E9 | thêm | the erase box grows when the list of photos comes | «the button that erases comes to where «Thôi» stood» | `tests/e2e/the-can-anh.spec.ts` |
| E9 | một lớp | a short conversation moves «Gửi lại» without a word: without the height of the lines still blocked | vẫn bị chặn | `tests/e2e/the-can-anh.spec.ts` |
| E9 | một lớp | a short conversation moves «Gửi lại» without a word: without the look at where each line ends still blocked | vẫn bị chặn | `tests/e2e/the-can-anh.spec.ts` |
| E9 | thêm | a short conversation moves «Gửi lại» without a word: without both | «sent again by a press on its way to what stood there» | `tests/e2e/the-can-anh.spec.ts` |
