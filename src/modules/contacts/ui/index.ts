// The contacts module's React components (its `ui` door): the owner part of the unit record (row 13 `so-chu-nha`)
// and the door the inventory page lends it.
export {
  OwnerDoorProvider,
  httpOwnerDoor,
  sampleOwnerDoor,
  useOwnerDoor,
  type OwnerDoor,
  type SampleOwnerSeed,
} from "./owner-door";
export { OWNER_COPY, type OwnerWords } from "./owner-copy";
export { useOwnerPart, type OwnerPart } from "./owner-part";
// Row 13a (`lien-he-tren-luoi`): the Contacts screen's grid and the door it writes through.
export {
  ContactsGrid,
  ContactsWaysBack,
  LiveContactsScreen,
  SampleContactsScreen,
  type ContactsState,
  type ContactsWords,
  type SampleContactsInput,
} from "./contacts-grid";
export { httpContactsDoor, sampleContactsDoor, type ContactsDoor } from "./contacts-door";
export { CONTACTS_COPY } from "./contacts-copy";
/** The Contacts screen opened at one contact type: the second column's «Theo loại» entries (Hỏi-3 lối A). */
export const contactsTypeHref = (type: string) => `/contacts?loai=${encodeURIComponent(type)}`;
// Row ZL-7: the photos a person sent, which a page lends to the box that erases them.
export { SentPhotosProvider, useReadSentPhotos, type ReadSentPhotos } from "./erase-photos";
// Row ZL-4: the places at a person that a page may lend to another module.
export {
  PersonSlotsProvider,
  usePersonSlots,
  type DrawnPerson,
  type PersonSlots,
  type SlotPerson,
} from "./person-slots";
// Row ZL-8 (`gui-can-qua-zalo-cua-san`): a new buyer saved from another screen.
export { SaveBuyer } from "./save-buyer";
