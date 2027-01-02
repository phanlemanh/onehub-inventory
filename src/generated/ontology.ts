// Generated from ontology/ by tools/ontology_codegen.py. Do not edit: run `make gen`.

export type AdminEventKind = "member-invited" | "member-roles" | "config" | "phone-reveal";

export type AdminEventPart = "fees" | "labels" | "fields" | "aliases" | "templates";

export type AdminEventChange = "add" | "edit" | "retire" | "set";

export type AdminEventRevealFrom = "unit-record" | "contacts";

/** One line of a company's admin log: who did what, when — a person invited, a person's roles changed, a company setting changed, or a phone number revealed. Written by the database in the same transaction as the change, never by the application, and never changed or removed afterwards. It holds codes and ids only, never a phone number or a name (row 19a, decision 0016). Our own. */
export interface AdminEvent {
  id: number;
  /** id of Company */
  companyId: string;
  /** ISO datetime */
  at: string;
  actor?: string;
  actorRoles?: string;
  kind: AdminEventKind;
  subjectUser?: string;
  rolesBefore?: string;
  rolesAfter?: string;
  part?: AdminEventPart;
  change?: AdminEventChange;
  item?: string;
  revealFrom?: AdminEventRevealFrom;
  /** id of Listing */
  listingId?: string;
  /** id of Contact */
  contactId?: string;
}

export type AgreementKind = "catalog_source" | "listing_channel" | "lead_source" | "spreadsheet" | "company_partnership" | "company_api" | "ai_processing" | "catalog_confirmation";

export type AgreementDirection = "inbound" | "outbound";

export type AgreementStatus = "active" | "paused" | "ended";

/** Permission for one kind of connection to flow in one direction, for given data classes, for a period of time. */
export interface Agreement {
  id: string;
  /** id of Company */
  companyId: string;
  kind: AgreementKind;
  direction: AgreementDirection;
  counterparty: string;
  dataClasses: string;
  /** ISO datetime */
  validFrom: string;
  /** ISO datetime */
  validUntil?: string;
  status: AgreementStatus;
  approvedBy: string;
  specialTerms: boolean;
}

export type BuildingRoadFrontageType = "City Street" | "Private Road" | "Car Alley" | "Motorbike Alley";

/** A tower (toà) of the shared catalog, under a complex when one is known, otherwise directly under its project; no companyId. Keyed like onehub-invest buildings. In a low-rise project the same level is a row of houses (dãy, row NT-F): a row is a Building, and its houses are its units. */
export interface Building {
  buildingKey: string;
  /** id of Subdivision */
  subdivisionKey: string;
  /** id of Complex */
  complexKey?: string;
  buildingName: string;
  upi: string;
  streetName?: string;
  roadFrontageType?: BuildingRoadFrontageType;
  roadWidth?: number;
}

export type CatalogAliasKind = "ma_goc" | "ten";

/** An original code or a name of a tower, stack or unit in the shared catalog, kept as an alias so the catalog key never depends on how a source wrote it. Our own; shared catalog, no companyId. */
export interface CatalogAlias {
  id: number;
  objectKey: string;
  kind: CatalogAliasKind;
  value: string;
  source: string;
  /** ISO datetime */
  firstSeen: string;
  /** ISO datetime */
  retiredAt?: string;
}

/** A brokerage using the product; the tenant that owns one isolated area of data. */
export interface Company {
  id: string;
  name: string;
}

export type CompanyCatalogAliasKind = "ma" | "ten";

/** A code or name one company uses for a tower or a unit of the shared catalog. Belongs to that company only; the shared catalog never changes. */
export interface CompanyCatalogAlias {
  id: number;
  /** id of Company */
  companyId: string;
  /** id of Building */
  buildingKey?: string;
  /** id of Unit */
  unitKey?: string;
  kind: CompanyCatalogAliasKind;
  value: string;
  /** ISO datetime */
  createdAt: string;
  /** ISO datetime */
  retiredAt?: string;
}

/** The words one company uses for a standard concept instead of the preferred label («Block» for «Toà»). Belongs to that company only; the customer page never reads it. */
export interface CompanyLabel {
  id: number;
  /** id of Company */
  companyId: string;
  concept: string;
  label: string;
  /** ISO datetime */
  createdAt: string;
  /** ISO datetime */
  retiredAt?: string;
}

/** One pairing of a company's dictionary: the text the company writes for a value («ĐN») and the standard value of one field it stands for (Đông Nam). Belongs to that company only. */
export interface CompanyValueAlias {
  id: number;
  /** id of Company */
  companyId: string;
  field: string;
  raw: string;
  rawFold: string;
  value: string;
  /** ISO datetime */
  createdAt: string;
  /** ISO datetime */
  retiredAt?: string;
}

export type CompanyWorkAreaPropertySubType = "Condominium" | "Townhouse" | "Single Family Residence" | "Unimproved Land";

export type CompanyWorkAreaPriceUnit = "Billion" | "Million" | "Dong" | "MillionPerSqm";

/** A project (dự án, the `Subdivision` of the catalog) a company usually works in — and its phân khu (`Complex`) when known — with the kind of property and the price unit its people use there. The next import guesses its context from these rows instead of asking again. Our own concept; RESO has none. Field names and RESO tags follow `Listing`, `Subdivision` and `Complex`: the project is `subdivisionName`, the phân khu is `complexName`. Not `Workspace`: the module `workspace` is the app's home and navigation. */
export interface CompanyWorkArea {
  id: string;
  /** id of Company */
  companyId: string;
  /** id of Subdivision */
  subdivisionKey?: string;
  /** id of PendingSubdivision */
  pendingSubdivisionId?: string;
  subdivisionName: string;
  complexName?: string;
  propertySubType?: CompanyWorkAreaPropertySubType;
  /** How the company's people write a bare price in this project, as the last import settled it: billions, millions or whole đồng of the price, or millions of đồng per square metre. */
  priceUnit?: CompanyWorkAreaPriceUnit;
  /** ISO datetime */
  createdAt: string;
  /** ISO datetime */
  lastUsedAt: string;
}

/** A subdivision of a project (phân khu), child of exactly one Subdivision; shared catalog, no companyId. Stored in catalog_nodes with node_type complex. */
export interface Complex {
  slug: string;
  name: string;
  /** id of Subdivision */
  subdivisionSlug: string;
}

export type ContactLeadSource = "Referral" | "SocialZalo" | "SocialFacebook" | "Portal" | "Canvass" | "Other";

/** One person a company works with; owner, buyer, tenant and landlord are types of contact, not separate records. */
export interface Contact {
  id: string;
  /** id of Company */
  companyId: string;
  fullName?: string;
  contactTypes: string;
  phones?: string;
  /** The member in charge; the adder until a team lead hands it over */
  ownerMemberKey?: string;
  /** Last three digits of the first number, the only part a list carries */
  phoneTail?: string;
  /** How many numbers the contact keeps */
  phoneCount?: number;
  email?: string;
  leadSource?: ContactLeadSource;
  notes?: string;
  version?: number;
  createdBy?: string;
  /** ISO datetime */
  createdAt?: string;
  /** ISO datetime */
  removedAt?: string;
  removedBy?: string;
  /** id of Contact */
  mergedInto?: string;
  /** ISO datetime */
  erasedAt?: string;
  erasedBy?: string;
  /** The day the company received the person's request; ISO date */
  eraseRequestedOn?: string;
  /** The request day of an erasure this contact still keeps something of: a number, or a conversation; empty once it is erased; ISO date */
  eraseDueOn?: string;
}

/** One phone number of a contact and what the product knows about its origin: the contact it was typed for, when, and when it was taken off. The contact's own list says which numbers are in use; this says whether one of them proves who somebody is. Never shown by itself. Our own (row ZL-3, decision 0103). */
export interface ContactNumber {
  id: string;
  /** id of Company */
  companyId: string;
  /** Whose list it stands in now; a merge moves it to the contact that is kept.; id of Contact */
  contactId: string;
  /** Empty once the number is taken off; the row stays to say that one was. */
  phone?: string;
  /** The contact it was typed for, kept through every merge; empty when nobody can tell any more.; id of Contact */
  side?: string;
  /** ISO datetime */
  enteredAt: string;
  /** ISO datetime */
  goneAt?: string;
}

/** A mark that one person revealed the full numbers of one contact on the Contacts screen, at one moment, inside one company. It never holds the number or the name: usage is logged, content is not (row 13a). Our own; the reveal from a listing's «Chủ nhà» part is OwnerPhoneReveal. */
export interface ContactPhoneReveal {
  id: string;
  /** id of Company */
  companyId: string;
  /** id of Contact */
  contactId: string;
  userId: string;
  /** ISO datetime */
  revealedAt: string;
}

export type ConversationStatus = "open" | "done";

export type ConversationClaimedResult = "found" | "someone-else" | "nobody";

/** Everything one person on Zalo and the brokerage's own Zalo number wrote to each other, from the day the number was connected. It belongs to the brokerage, not to an agent: who sees it follows from who keeps a unit of that owner. It has no contact until the person is recognised. Our own (row ZL-2, decision 0101). */
export interface Conversation {
  id: string;
  /** id of Company */
  companyId: string;
  /** id of MessagingChannel */
  channelId: string;
  /** A hash of the Zalo account the brokerage had connected; another account never joins its conversations. */
  account: string;
  zaloUser: string;
  /** id of Contact */
  contactId?: string;
  status: ConversationStatus;
  /** When the earliest message kept here was written; until the person writes, when a lookup found them. A missed message that comes later and is older moves it back.; ISO datetime */
  startedAt: string;
  /** The place, in the order of arrival, of the last message the person wrote; empty when they never wrote. */
  lastInSeq?: number;
  /** The place of the last entry known to have reached the other side, whoever wrote it. */
  lastDeliveredSeq?: number;
  /** ISO datetime */
  lastEntryAt?: string;
  /** When a number of the contact was removed; sending is closed until the person is looked up again.; ISO datetime */
  phoneChangedAt?: string;
  /** Who a team lead or a company admin gave it to, beside whoever keeps a unit of the owner. It counts only while that person can do the work, and only if it was given after they last joined.; id of Member */
  assignedTo?: string;
  /** id of Member */
  assignedBy?: string;
  /** ISO datetime */
  assignedAt?: string;
  /** The entry of the last change of assignment, which is also its version; it stays when the conversation is taken back. */
  assignment?: string;
  /** ISO datetime */
  assignmentSeenAt?: string;
  /** The contact somebody saved this person as; it is what they say of themselves, not who they were found to be.; id of Contact */
  savedContact?: string;
  claimedPhone?: string;
  claimedResult?: ConversationClaimedResult;
  /** The contact it was linked to when migration 074 ran; it follows no merge.; id of Contact */
  stoodBefore?: string;
  /** When its contact was removed while a merge kept it locked; the lock goes with it to its next contact.; ISO datetime */
  leftMergeAt?: string;
  /** The contacts this conversation left, by id only: each one had been removed from the brokerage when it moved, or was merged into the contact that holds it. Read only when one of them is erased, to mark the contact that holds the conversation now. It goes with the conversation. */
  earlierContactIds: Record<string, unknown> | unknown[];
}

export type ConversationCardMoved = "unit-not-active" | "unit-not-ready" | "unit-changed";

/** A unit a message from the brokerage's Zalo carried: which unit, the words about it that went with the message, and what the unit was at that press. A list agent attaches one to a message to its owner (row ZL-7, decision 0106); a message to a buyer carries up to ten (row ZL-8, decision 0108). Whoever gets the message reads words only, built from the redaction rule. Our own. */
export interface ConversationCard {
  /** id of Company */
  companyId: string;
  /** id of ConversationEntry */
  entryId: string;
  /** Which card of the message it is. A message to an owner has one; in a message to a buyer it is the number the buyer sees in front of the unit, from 1. */
  position: number;
  /** id of Listing */
  listingId: string;
  /** The words that went, as they went. They are part of the text of the message, which is what the screen shows. */
  text: string;
  /** Two digests of the unit at the press, only to tell whether it is still the same. No door gives it out and no screen shows it. */
  mark: string;
  /** Whether the message went to a buyer or tenant (row ZL-8). Who may write the card and what is compared follow from it. */
  forBuyer: boolean;
  /** On a card to a buyer, why this unit kept the message from going (row ZL-8). Written by the database as it refuses the message; the people of the brokerage read it, the Zalo service is not told. */
  moved?: ConversationCardMoved;
}

export type ConversationEntryKind = "in" | "out" | "note" | "assign" | "confirm";

export type ConversationEntryBody = "text" | "photo" | "file" | "voice" | "sticker" | "other" | "unreadable";

export type ConversationEntryDelivery = "sending" | "delivered" | "not-sent" | "unclear";

export type ConversationEntryTransactionSide = "none" | "list" | "buyer" | "unclear";

/** One line of a conversation: a message the owner wrote, a message a person of the brokerage pressed send on, or an internal note. A note is another kind of line and never leaves the brokerage. Our own (row ZL-2, decision 0101). */
export interface ConversationEntry {
  id: string;
  /** id of Company */
  companyId: string;
  /** id of Conversation */
  conversationId: string;
  /** The order of arrival in the product, which is the order on screen. */
  seq: number;
  kind: ConversationEntryKind;
  /** id of Member */
  authorUserId?: string;
  /** The name of the person who pressed, as it was then. The owner never sees it. */
  authorName?: string;
  body: ConversationEntryBody;
  text?: string;
  cut: boolean;
  messageRef?: string;
  /** ISO datetime */
  wroteAt: string;
  /** ISO datetime */
  arrivedAt: string;
  delivery?: ConversationEntryDelivery;
  /** Why a message did not go, as a code of the service protocol. */
  why?: string;
  requestId?: string;
  /** On a line of assigning, who it was given to; empty when it was taken back; with no author, the assignment to this person ended by itself because the conversation moved to another contact.; id of Member */
  aboutUserId?: string;
  aboutName?: string;
  /** On a line of a call, which number was called.; id of ContactNumber */
  numberId?: string;
  /** id of Contact */
  ownerContactId?: string;
  /** On a message that goes out, the unit it asks about (row ZL-5); empty when it asks about none.; id of Listing */
  listingId?: string;
  /** On a line of a call, whether somebody else stood at that owner then. */
  toldApart?: boolean;
  /** Where Zalo keeps the small size of a photo an owner sent. Never leaves the server. */
  pictureSmall?: string;
  /** Where Zalo keeps the full size of that photo. Never leaves the server. */
  pictureLarge?: string;
  /** Ties a photo of a unit to the line it came from. It says nothing of who sent it, and never leaves the server. */
  photoKey?: string;
  /** The words an owner sent with a photo. */
  caption?: string;
  photoSet?: string;
  photoIndex?: number;
  /** When Zalo first answered that it no longer has the photo. A lost connection writes nothing.; ISO datetime */
  pictureGoneAt?: string;
  /** Which side of a deal the line belongs to (`ConversationSide`, row ZL-8a). Written with the line and never worked out again; only a team lead changes an unclear one. */
  transactionSide: ConversationEntryTransactionSide;
  /** The team lead who placed the line; empty when nobody did.; id of Member */
  sideSetBy?: string;
  /** ISO datetime */
  sideSetAt?: string;
}

/** That a photo of a unit was taken from a message of its owner: which line of the conversation, which photo, who pressed and when. The photo itself is a ListingPhoto. Our own (row ZL-7, decision 0106). */
export interface ConversationPhoto {
  id: string;
  /** id of Company */
  companyId: string;
  /** id of ConversationEntry */
  entryId: string;
  /** id of ListingPhoto */
  photoId: string;
  addedBy: string;
  /** ISO datetime */
  addedAt: string;
}

export type ConversationSideTransactionSide = "none" | "list" | "buyer" | "unclear";

export type ConversationSideStatus = "open" | "done";

/** The lines of one conversation that belong to one side of a deal. A person who sells one home and buys another writes to the brokerage in one conversation; the list agent works on one part of it and the buyer's agent on the other. Not the legal party (`Seller`, `Buyer`) and not the agent (`ListAgent`, `BuyerAgent`). Our own (row ZL-8a, decision 0105). */
export interface ConversationSide {
  /** id of Company */
  companyId: string;
  /** id of Conversation */
  conversationId: string;
  /** `none` until the person is known as an owner or a buyer; `unclear` when the person is both and nobody can tell which of the two the line is about. */
  transactionSide: ConversationSideTransactionSide;
  /** Each side is marked done on its own. A line of the person that reaches the side, written there or placed there, and is newer than the last message delivered on it, opens it again. */
  status: ConversationSideStatus;
  /** The place of the last message of the person on this side; empty when there is none. */
  lastInSeq?: number;
  /** The place of the last message on this side known to have reached the person. */
  lastDeliveredSeq?: number;
  /** ISO datetime */
  lastEntryAt?: string;
}

/** That a person of the brokerage has a conversation open, and when that was last seen, so that a colleague opening the same one is told before both answer. It is not a history: a row nobody renewed for a short while counts for nothing. Our own (row ZL-3, decision 0103). */
export interface ConversationViewer {
  /** id of Company */
  companyId: string;
  /** id of Conversation */
  conversationId: string;
  /** id of Member */
  userId: string;
  /** ISO datetime */
  seenAt: string;
}

export type CustomFieldKind = "text" | "number" | "date" | "single_select" | "boolean";

/** A column one company keeps that the standard has no field for («Hướng view»), shown on the inventory after the standard columns. Belongs to that company only; its values live on the company's listings. */
export interface CustomField {
  /** id of Company */
  companyId: string;
  code: string;
  name: string;
  kind: CustomFieldKind;
  options?: Record<string, unknown> | unknown[];
  position: number;
  /** ISO datetime */
  createdAt: string;
  /** ISO datetime */
  retiredAt?: string;
}

export type FeeItemKind = "Law" | "Own";

/** One item of a company's fee schedule (FeeSchedule), as a percentage of the list price that comes off an Included listing. Two items are fixed by law and only switched on or off; the company's own items (Phí môi giới by default) can be added, renamed, re-rated and retired. The table keeps only what a company changed or added: an item with no row is at its default. Internal; the customer page never reads it (SP-4). */
export interface FeeItem {
  id: number;
  /** id of Company */
  companyId: string;
  code: string;
  kind: FeeItemKind;
  name?: string;
  rateBasisPoints: number;
  included: boolean;
  removed: boolean;
  position: number;
  changedBy: string;
  changedByName: string;
  /** ISO datetime */
  changedAt: string;
  retiredBy?: string;
  /** ISO datetime */
  retiredAt?: string;
}

/** One fee schedule a company has applied, kept whole (every item: code, kind, name, rate, switched on or off) with the moment it started to apply. A save that changes the schedule adds one; none is ever edited or removed, and a version ends when the next one starts. The first version of each company starts «from before» (no start), holding the schedule in force when row 19b came in. Về tay of a listing is worked out under the version in force when its price was set (Listing.priceSetAt). Internal; the customer page never reads it (SP-4). */
export interface FeeScheduleVersion {
  id: number;
  /** id of Company */
  companyId: string;
  items: Record<string, unknown> | unknown[];
  /** ISO datetime */
  validFrom?: string;
  changedBy?: string;
  changedByName?: string;
}

export type ImportRunStatus = "open" | "done" | "undone";

/** One time a person brought a sheet file into the company's inventory: who imported it, for which list agent, the shape of the file, how many listings it added, what the company learned from the person's choices, which cells were kept as written, and whether it was undone. Not the file itself — the file never reaches the server. */
export interface ImportRun {
  id: string;
  /** id of Company */
  companyId: string;
  /** id of Member */
  importedBy: string;
  /** id of Member */
  listAgentUserId: string;
  fileName: string;
  sheetName?: string;
  signature: Record<string, unknown> | unknown[];
  rowCount: number;
  createdCount: number;
  learned: Record<string, unknown> | unknown[];
  kept: Record<string, unknown> | unknown[];
  batchesDone: Record<string, unknown> | unknown[];
  status: ImportRunStatus;
  /** ISO datetime */
  createdAt: string;
  /** ISO datetime */
  undoneAt?: string;
  /** id of Member */
  undoneBy?: string;
  /** Fingerprint of the headers and choices the person saw when the import was opened; every batch must carry the same (migration 017). */
  tableHash?: string;
  /** Fingerprint of each slice of 200 rows opened; a batch is written only at its own place with its own rows (migration 017). */
  batchHashes?: Record<string, unknown> | unknown[];
  /** When the file's unit attribute values of this import became the listings' own values from a file (row 3h): an import made since then is marked when it is made; an older one when the one-time reading reads it, so a run again skips it (migration 021).; ISO datetime */
  fileValuesReadAt?: string;
  /** When the original text of this import went (original-text-forgotten, migration 093); empty while it is still there. The database writes it at an undo, at an erasure of personal data and past the days; make don-chu-goc writes it past the days, as somebody who may undo every import of the company. Whoever reads the import reads it. Once set it stays, and no later write brings the text back.; ISO datetime */
  textDroppedAt?: string;
  /** The columns as the whole file was marked when the import was opened: every batch writes by them instead of guessing its columns again from its own 200 rows, so a custom field made at the end has the options and values of the whole file (row NT-B, S4-r1 t1/t3, migration 036). A column that makes a new field says a person pressed keep on it (pressed); a batch of an import without that mark is refused as a changed table. Each column carries its facts too: the unit of its bare prices, its middle price and the rows left out for a repeated unit code (row NT-C). Empty on an import opened before, and on one not finished whose original text is gone (original-text-forgotten): its batches are refused as a changed table and the person opens the file again. A finished one keeps then only what its last batch, sent again, is answered by. */
  columns?: Record<string, unknown> | unknown[];
  /** What the file is about, settled when the import was opened (row NT-D, migration 067): a list of import contexts (ImportContext of the glossary), each with how far it reaches, its group rows among them. Every batch reads its rows by them. Empty when nothing was settled, and once the original text is gone: no finished import reads them. A context may also carry the price unit of the last import of the same project beside the file's own (priceBefore, row gia-chua-ro-don-vi): no price is read by it, it only tells a file that follows another from a first import, and it goes when the person leaves the unit empty. */
  contexts: Record<string, unknown> | unknown[];
}

/** The shape of a sheet a company imported — its column names in order — and where each column goes: a standard field, a custom field, or left out on purpose. The next sheet of the same shape needs no matching again. */
export interface ImportTemplate {
  id: string;
  /** id of Company */
  companyId: string;
  name: string;
  signature: Record<string, unknown> | unknown[];
  columns: Record<string, unknown> | unknown[];
  /** ISO datetime */
  createdAt: string;
  /** ISO datetime */
  retiredAt?: string;
}

export type ListingStandardStatus = "Incomplete" | "Active" | "Pending" | "Closed" | "Hold" | "Withdrawn";

export type ListingWithdrawnReason = "sold_elsewhere" | "owner_changed_mind" | "unreachable";

export type ListingFurnished = "Furnished" | "Partially" | "Unfurnished";

export type ListingOccupantType = "Owner" | "Tenant" | "Vacant";

export type ListingFeeInclusion = "Included" | "Excluded";

export type ListingLivingAreaSource = "Typed" | "File" | "Supplemented";

export type ListingFloorSource = "Typed" | "File" | "Supplemented";

export type ListingBedroomsTotalSource = "Typed" | "File" | "Supplemented";

export type ListingDirectionFacesSource = "Typed" | "File" | "Supplemented";

export type ListingPropertySubType = "Condominium" | "Townhouse" | "Single Family Residence" | "Unimproved Land";

export type ListingPropertySubTypeSource = "Typed" | "File" | "Supplemented";

export type ListingStoriesSource = "Typed" | "File" | "Supplemented";

export type ListingFinishLevel = "Shell" | "ExteriorFinished" | "BasicFinished" | "Finished";

export type ListingFinishLevelSource = "Typed" | "File" | "Supplemented";

export type ListingLotPosition = "Corner" | "Interior" | "EndUnit";

export type ListingLotPositionSource = "Typed" | "File" | "Supplemented";

export type ListingLowRiseType = "Attached" | "SemiDetached" | "Quad" | "Shophouse" | "Detached";

export type ListingLowRiseTypeSource = "Typed" | "File" | "Supplemented";

export type ListingLotSizeAreaSource = "Typed" | "File" | "Supplemented";

export type ListingBuildingAreaTotalSource = "Typed" | "File" | "Supplemented";

export type ListingLotWidthSource = "Typed" | "File" | "Supplemented";

export type ListingLotDepthSource = "Typed" | "File" | "Supplemented";

export type ListingLotShape = "Regular" | "WidensToBack" | "NarrowsToBack" | "Irregular";

export type ListingLotShapeSource = "Typed" | "File" | "Supplemented";

export type ListingRoadFrontageType = "City Street" | "Private Road" | "Car Alley" | "Motorbike Alley";

export type ListingRoadFrontageTypeSource = "Typed" | "File" | "Supplemented";

export type ListingRoadWidthSource = "Typed" | "File" | "Supplemented";

export type ListingOpenSidesSource = "Typed" | "File" | "Supplemented";

/** One offer by a company to sell or lease one unit. */
export interface Listing {
  id: string;
  /** id of Company */
  companyId: string;
  subdivisionName?: string;
  complexName?: string;
  buildingName: string;
  unitNumber?: string;
  standardStatus: ListingStandardStatus;
  listPrice?: number;
  closePrice?: number;
  /** ISO date */
  closeDate?: string;
  withdrawnReason?: ListingWithdrawnReason;
  /** ISO datetime */
  lastConfirmedAt?: string;
  /** ISO datetime */
  removedAt?: string;
  removedBy?: string;
  /** ISO datetime */
  originalEntryTimestamp?: string;
  furnished?: ListingFurnished;
  occupantType?: ListingOccupantType;
  feeInclusion?: ListingFeeInclusion;
  /** ISO datetime */
  priceSetAt?: string;
  legalStatus?: string;
  financing?: string;
  listAgentKey?: string;
  listAgentFullName?: string;
  version: number;
  livingArea?: number;
  livingAreaSource?: ListingLivingAreaSource;
  floor?: string;
  floorSource?: ListingFloorSource;
  bedroomsTotal?: number;
  bedroomsTotalSource?: ListingBedroomsTotalSource;
  directionFaces?: string;
  directionFacesSource?: ListingDirectionFacesSource;
  propertySubType?: ListingPropertySubType;
  propertySubTypeSource?: ListingPropertySubTypeSource;
  stories?: number;
  storiesSource?: ListingStoriesSource;
  finishLevel?: ListingFinishLevel;
  finishLevelSource?: ListingFinishLevelSource;
  lotPosition?: ListingLotPosition;
  lotPositionSource?: ListingLotPositionSource;
  lowRiseType?: ListingLowRiseType;
  lowRiseTypeSource?: ListingLowRiseTypeSource;
  lotSizeArea?: number;
  lotSizeAreaSource?: ListingLotSizeAreaSource;
  buildingAreaTotal?: number;
  buildingAreaTotalSource?: ListingBuildingAreaTotalSource;
  lotWidth?: number;
  lotWidthSource?: ListingLotWidthSource;
  lotDepth?: number;
  lotDepthSource?: ListingLotDepthSource;
  lotShape?: ListingLotShape;
  lotShapeSource?: ListingLotShapeSource;
  roadFrontageType?: ListingRoadFrontageType;
  roadFrontageTypeSource?: ListingRoadFrontageTypeSource;
  roadWidth?: number;
  roadWidthSource?: ListingRoadWidthSource;
  openSides?: number;
  openSidesSource?: ListingOpenSidesSource;
  /** ISO date */
  listingContractDate?: string;
  purchaseContractPrice?: number;
  customFields?: Record<string, unknown> | unknown[];
}

export type ListingEventKind = "Created" | "PriceChanged" | "StatusChanged" | "DetailsChanged" | "OwnerConfirmed" | "KeeperChanged";

/** One thing a person did on a listing, written in the same transaction as the change: the listing was created, its price or fee condition changed, its status changed, its details changed, or it was confirmed with the owner. Carries the roles the person held at that moment and when it happened, never a name or a phone number. Append-only: an event is never changed, and leaves only with its listing. Not the listing's values — the listing stays the source of values; the events only tell its history. */
export interface ListingEvent {
  id: string;
  /** id of Company */
  companyId: string;
  /** id of Listing */
  listingId: string;
  /** Order of writing across the company; breaks ties between events of the same instant. */
  seq: number;
  kind: ListingEventKind;
  /** What changed, one key per field: old → new for the fields of the allow-list (prices, statuses, chosen values, numbers, dates, the five unit attributes and the eight land and road attributes with their sources, the unit code); `{changed: true}` for every other field, free text included. A Created event carries its source (a file and its import, or typed). When the file wrote the status in other words than the status the listing took, it also carries those words (`statusWritten`): the one free text of the history, left out as the rule status-text-to-history of ImportRun says (decision 0100). */
  change: Record<string, unknown> | unknown[];
  /** id of Member */
  actorUserId: string;
  /** The roles the person held in the company when the event was written; a later role change leaves it. */
  actorRoles: Record<string, unknown> | unknown[];
  /** ISO datetime */
  occurredAt: string;
}

export type ListingOwnerContactType = "Seller" | "Landlord";

/** One contact linked to one listing as its owner, in a stated role, inside one company. */
export interface ListingOwner {
  id: string;
  /** id of Company */
  companyId: string;
  /** id of Contact */
  contactId: string;
  /** id of Listing */
  listingId: string;
  contactType: ListingOwnerContactType;
  createdBy?: string;
  /** ISO datetime */
  createdAt?: string;
  /** ISO datetime */
  removedAt?: string;
  removedBy?: string;
  /** Whose unit it is, as the contact was before any merge; empty when nobody can tell, or when both sides of a merge owned it.; id of Contact */
  side?: string;
}

/** The link between one listing and the company's pending unit it offers, when the shared catalog does not have the unit yet. A listing has exactly one unit link in use: a ListingUnit (catalog) or a ListingPendingUnit, never both. A listing moved off its pending unit to a catalog unit (row 12) keeps its pending link closed and marked moved. */
export interface ListingPendingUnit {
  id: string;
  /** id of Company */
  companyId: string;
  /** id of Listing */
  listingId: string;
  /** id of PendingUnit */
  pendingUnitId: string;
  /** ISO datetime */
  movedAt?: string;
}

export type ListingPhotoPermission = "Public" | "Private";

/** One photo of a listing, inside one company, in one of two tabs: Public (Gửi được, may go to a customer) or Private (Nội bộ, only the agent keeping the unit and the team lead see it). The server keeps a large and a small copy with every hidden metadata block removed, never the original file. Removing a photo marks it; the bytes are kept 30 days for undo, then erased (row 15, _acceptance/anh-va-san-sang-ban). */
export interface ListingPhoto {
  id: string;
  /** id of Company */
  companyId: string;
  /** id of Listing */
  listingId: string;
  permission: ListingPhotoPermission;
  preferredPhotoYN: boolean;
  order: number;
  mimeType: string;
  imageWidth: number;
  imageHeight: number;
  addedBy: string;
  /** ISO datetime */
  addedAt: string;
  removedBy?: string;
  /** ISO datetime */
  removedAt?: string;
  sourceKey?: string;
  /** ISO datetime */
  erasedAt?: string;
  senderErased: boolean;
}

/** The link between one listing and the shared-catalog unit it offers, inside one company. */
export interface ListingUnit {
  id: string;
  /** id of Company */
  companyId: string;
  /** id of Listing */
  listingId: string;
  /** id of Unit */
  upi: string;
}

/** A person who works in one company, with the roles that company gave them and the name it knows them by. */
export interface Member {
  companyId: string;
  userId: string;
  name: string;
  roles: string;
  invitedBy?: string;
  /** ISO datetime */
  invitedAt?: string;
  /** ISO datetime */
  lockedAt?: string;
  lockedBy?: string;
  /** ISO datetime */
  removedAt?: string;
  removedBy?: string;
}

/** One handover in a company: a team lead hands every listing and every contact a locked person still holds to people still working, the listings to one list agent and the contacts to one member, in one transaction. It can be undone; undoing gives back only the rows the receivers have not changed since (row 18a). Our own. */
export interface MemberHandover {
  id: string;
  /** id of Company */
  companyId: string;
  fromUser: string;
  listingsTo?: string;
  contactsTo?: string;
  listingsCount: number;
  contactsCount: number;
  by: string;
  /** ISO datetime */
  at: string;
  undoneBy?: string;
  /** ISO datetime */
  undoneAt?: string;
  restoredListings?: number;
  restoredContacts?: number;
  kept?: number;
}

export type MessagingChannelKind = "zalo";

export type MessagingChannelState = "new" | "connected" | "dropped" | "expired" | "disconnected";

export type MessagingChannelExpiredReason = "refused" | "kicked" | "opened-elsewhere" | "key-missing";

/** The brokerage's own Zalo number connected to the product: one for each company, connected by a company admin who scans a code, seen connected, lost or expired, and disconnected by a company admin. It records when a message last came, never the message, its sender or the session key. Nothing sends through it by itself. Our own (row ZL-1, decision 0093). */
export interface MessagingChannel {
  id: string;
  /** id of Company */
  companyId: string;
  kind: MessagingChannelKind;
  state: MessagingChannelState;
  expiredReason?: MessagingChannelExpiredReason;
  accountName?: string;
  connectedBy?: string;
  /** ISO datetime */
  connectedAt?: string;
  disconnectedBy?: string;
  /** ISO datetime */
  disconnectedAt?: string;
  /** ISO datetime */
  stateAt: string;
  /** ISO datetime */
  lastMessageAt?: string;
  /** ISO datetime */
  serviceSeenAt?: string;
  /** ISO datetime */
  firstConnectedAt?: string;
  /** When another Zalo number first took the place of the first one; infinity when none did, empty is read as changed.; ISO datetime */
  accountChangedAt?: string;
}

export type MessagingRelationResult = "not-found" | "attached";

export type MessagingRelationRelation = "friend" | "asked" | "asked-us" | "none" | "unknown";

/** What the brokerage last knew of one person on Zalo from its own number: whether they are friends, who looked them up, who last invited them and when. One row for each person of a conversation, or for a contact whose lookup tied to nobody. It never holds the name, the picture or the Zalo id of the person, nor the greeting. Our own (row ZL-4, decision 0102). */
export interface MessagingRelation {
  id: string;
  /** id of Company */
  companyId: string;
  /** The person Zalo showed. Exactly one of this and the contact is there.; id of Conversation */
  conversationId?: string;
  /** The owner whose lookup tied to nobody; it speaks only while no usable conversation of the contact exists.; id of Contact */
  contactId?: string;
  /** A hash of the brokerage's Zalo account at that lookup; only on the row of a contact. */
  account?: string;
  /** Why the lookup tied to nobody: nobody was found, or the person belongs to another contact; only on the row of a contact. */
  result?: MessagingRelationResult;
  /** What Zalo last said. Asked: the brokerage invited them and they have not answered. Asked-us: they invited the brokerage. */
  relation?: MessagingRelationRelation;
  /** When Zalo last said the relation.; ISO datetime */
  foundAt?: string;
  /** When somebody last looked, found or not.; ISO datetime */
  lookedAt?: string;
  lookedBy?: string;
  /** ISO datetime */
  invitedAt?: string;
  invitedBy?: string;
  /** The task of the last invitation; how it ended is read there and never copied.; id of MessagingTask */
  inviteTask?: string;
  /** When a later lookup showed that an invitation of unclear ending did go.; ISO datetime */
  confirmedAt?: string;
}

export type MessagingTaskKind = "send-text" | "find-user" | "read-profile" | "ask-friend";

export type MessagingTaskState = "waiting" | "granted" | "done" | "not-done" | "unclear";

export type MessagingTaskRelation = "friend" | "asked" | "asked-us" | "none" | "unknown";

export type MessagingTaskNowState = "asked" | "friend";

/** One thing the messaging service is asked to do at Zalo, for one receiver: send one message, look one number up, read the profile of one person who wrote, or ask one person to be friends. A person placed it, except the reading of a profile. The service does it at most once. Never shown by itself. Our own (rows ZL-2 and ZL-4, decision 0101). */
export interface MessagingTask {
  id: string;
  /** id of Company */
  companyId: string;
  /** Empty, like the account, only on a task that ended as it was placed, in a brokerage that never connected.; id of MessagingChannel */
  channelId?: string;
  account?: string;
  kind: MessagingTaskKind;
  /** id of Member */
  requestedBy?: string;
  requestId?: string;
  /** id of Contact */
  contactId?: string;
  phone?: string;
  zaloUser?: string;
  /** The lookup asked for the name and the picture as well, to show them once. */
  card: boolean;
  greeting?: string;
  /** id of ConversationEntry */
  entryId?: string;
  state: MessagingTaskState;
  why?: string;
  /** The number Zalo gave with a refusal. */
  code?: number;
  /** The run of the service the task was granted to. */
  run?: string;
  /** ISO datetime */
  placedAt: string;
  /** ISO datetime */
  grantedAt?: string;
  /** ISO datetime */
  endedAt?: string;
  found?: boolean;
  foundName?: string;
  foundAvatar?: string;
  relation?: MessagingTaskRelation;
  nowState?: MessagingTaskNowState;
}

/** What Zalo answered about one number of a contact, asked from one Zalo account of the brokerage: which conversation it is, or that nobody has it. It holds neither the number nor a name. Never shown by itself. Our own (row ZL-3, decision 0103). */
export interface NumberLookup {
  /** id of Company */
  companyId: string;
  /** id of ContactNumber */
  numberId: string;
  /** A hash of the account that asked; the id of a person is good for that account only. */
  account: string;
  /** Empty when nobody has this number on Zalo.; id of Conversation */
  conversationId?: string;
  /** ISO datetime */
  firstAt: string;
  /** ISO datetime */
  lastAt: string;
}

export type OwnerCallOutcome = "PriceLowered" | "PriceKept" | "Deposited" | "SoldHere" | "SoldElsewhere" | "NoAnswer" | "Talked" | "OwnerPaused" | "DetailsCompleted" | "DepositFell" | "OwnerResumed" | "StillPaused" | "OwnerChangedMind" | "WantsToRelist" | "PriceRaised";

export type OwnerCallSource = "Call" | "ZaloMessage";

/** One call the list agent made to the owner of a listing, saved once from the record's call mode (row 14a), or one reply the owner wrote on Zalo that the list agent recorded as the result of a call (row ZL-6): its outcome, an optional note, where it was heard, the person and the roles they held, and when it was saved. Written in the same transaction as the listing changes the outcome makes; «No answer» writes only the call. Not a ListingEvent: the history book is append-only and keeps no free text (decision 0057), while a call carries a note that may name the owner's position, so it lives in its own table, readable in the record's history, with the note returned only to those who may see the owner's phone. */
export interface OwnerCall {
  id: string;
  /** id of Company */
  companyId: string;
  /** id of Listing */
  listingId: string;
  /** What the owner said: the price lowered, the price kept, a deposit taken, sold by our company, sold elsewhere, the owner did not answer, talked with nothing to change, paused the sale, completed what the listing needed, the deposit fell through, resumed the sale, is still paused, changed their mind and stopped, wants to sell again a unit already sold or stopped (row DT-2), or the price raised (row ZL-6). Which outcomes a call may have depends on the listing's status (outcome-by-status). */
  outcome: OwnerCallOutcome;
  /** Where it was heard: on the phone, or in a message the owner wrote on Zalo and a person recorded (row ZL-6). Every call saved before is a phone call. */
  source: OwnerCallSource;
  /** What the person noted of the call, at most 500 characters, optional. Free text that may name a person or the owner's negotiating position: returned only to those who may see the owner's phone of the listing. */
  note?: string;
  /** id of Member */
  callerUserId: string;
  /** The roles the person held in the company when the call was saved; a later role change leaves it. */
  callerRoles: Record<string, unknown> | unknown[];
  /** ISO datetime */
  calledAt: string;
  /** The key of the press that saved the call: a hash of the press's own code with the person, the listing and all the call said. Unique in the company. Absent on a call saved before row mot-lan-luu-mot-dong, or by a request that named no press. Never shown and never returned. */
  requestKey?: string;
  /** The version of the listing the call left. Absent on a call that is only noted, and on one saved before row mot-lan-luu-mot-dong. Tells a change the person's own calls made from a change of somebody else. */
  leftVersion?: number;
}

/** One time the owner of a listing named the lowest price they would sell at, taken as the net to the seller, with the day they said it, the person who recorded it and the call that recorded it (row 14b). Saved only with an owner call, in the same transaction. Not the listing's price and not a price the company proposes: it changes no value of the listing. A source-layer fact: read only by those who may see the owner's phone of the listing, never leaves the company, never kept on the device. */
export interface OwnerFloorPrice {
  id: string;
  /** id of Company */
  companyId: string;
  /** id of Listing */
  listingId: string;
  /** id of OwnerCall */
  ownerCallId: string;
  /** The floor the owner named, as the net to the seller, in whole đồng, from 1 million to 1,000 billion. */
  netAmount: number;
  /** The day the owner said it, the call's day on the Vietnam calendar (UTC+7).; ISO date */
  statedOn: string;
  /** id of Member */
  recordedBy: string;
  /** ISO datetime */
  recordedAt: string;
}

/** A mark that one person revealed the phone number of one owner of one listing, at one moment, inside one company. It never holds the number or the name: usage is logged, content is not (row 13). Our own. */
export interface OwnerPhoneReveal {
  id: string;
  /** id of Company */
  companyId: string;
  /** id of Listing */
  listingId: string;
  /** id of Contact */
  contactId: string;
  userId: string;
  /** ISO datetime */
  revealedAt: string;
}

/** One person set one suggestion aside: it is hidden from that person only, and another who keeps a unit of the same owner still sees it. Not shown on any screen. Our own (row ZL-6, decision 0107). */
export interface OwnerReplyDismissal {
  /** id of Company */
  companyId: string;
  /** id of Conversation */
  conversationId: string;
  /** id of OwnerReplySuggestion */
  suggestionId: string;
  /** id of Member */
  userId: string;
  /** ISO datetime */
  at: string;
}

/** Whether a company lets the machine read what its owners reply on Zalo: off until a company admin turns it on, with who changed it last and when. Our own (row ZL-6, decision 0107). */
export interface OwnerReplyReading {
  /** id of Company */
  companyId: string;
  reading: boolean;
  /** id of Member */
  changedBy: string;
  changedName: string;
  /** ISO datetime */
  changedAt: string;
}

export type OwnerReplyRecordOutcome = "PriceLowered" | "PriceKept" | "Deposited" | "SoldHere" | "SoldElsewhere" | "NoAnswer" | "Talked" | "OwnerPaused" | "DetailsCompleted" | "DepositFell" | "OwnerResumed" | "StillPaused" | "OwnerChangedMind" | "WantsToRelist" | "PriceRaised";

/** One unit recorded from a suggestion: which call it became, what was recorded, who pressed and when. It keeps one press from being recorded twice, and shows «Đã ghi» under the reply to whoever may see it. Our own (row ZL-6, decision 0107). */
export interface OwnerReplyRecord {
  /** id of Company */
  companyId: string;
  /** id of Conversation */
  conversationId: string;
  /** id of OwnerReplySuggestion */
  suggestionId: string;
  /** id of Listing */
  listingId: string;
  /** The last message of the reply it was recorded from; the line stands under it. */
  toSeq: number;
  /** The press it came from; the same press sent again after a lost connection carries the same one. */
  requestId: string;
  /** The call it became, set in the same transaction.; id of OwnerCall */
  callId?: string;
  outcome: OwnerReplyRecordOutcome;
  /** The asking price of the unit once recorded. */
  price?: number;
  /** Whether what was recorded differs from what was offered; the server compares, nobody says so. */
  edited: boolean;
  /** id of Member */
  recordedBy: string;
  /** The name of the person who pressed, as it was then. */
  recordedName: string;
  /** ISO datetime */
  recordedAt: string;
}

export type OwnerReplySuggestionState = "reading" | "none" | "failed" | "suggested";

export type OwnerReplySuggestionOutcome = "PriceNew" | "PriceLowered" | "PriceKept" | "PriceRaised" | "Deposited" | "SoldElsewhere" | "OwnerPaused" | "OwnerChangedMind" | "DepositFell" | "OwnerResumed" | "StillPaused";

/** What the machine understood of one reply of an owner on Zalo, offered under that reply as the result of a call: an outcome and, when it names one, a price. One for each reply of a conversation. It holds no word of the message, and nothing is recorded until a person presses. Our own (row ZL-6, decision 0107). */
export interface OwnerReplySuggestion {
  id: string;
  /** id of Company */
  companyId: string;
  /** id of Conversation */
  conversationId: string;
  /** Where what was read begins, by its place in the conversation: the message of the brokerage that was answered, or else the first message of the reply. */
  fromSeq: number;
  /** The last message of the reply; the suggestion stands under it. */
  toSeq: number;
  /** The messages that were read, each by its place: the question, if any, and those of the reply (row ZL-8a). When the reply has others now, for one was placed with the owner since, what was read is not offered and the reply is read once more. Empty on a reading of before. */
  readLines?: Record<string, unknown> | unknown[];
  /** Being read, read with nothing to offer, the machine failed, or something is offered. Which units it is offered for is worked out each time somebody reads it, never kept. */
  state: OwnerReplySuggestionState;
  /** How many times the machine was asked about this reply, twice at most. */
  reads: number;
  /** ISO datetime */
  startedAt: string;
  /** What a call may give, and one more: a new price said without up or down (PriceNew), told by the price of each unit. */
  outcome?: OwnerReplySuggestionOutcome;
  /** The new price in đồng, when the words say it in full. */
  price?: number;
  /** A price written without its unit, as 4.1; it is worked out again for each unit it is offered for. */
  priceBare?: number;
  /** The last message there was when a unit was recorded from it: a later message starts a new reply. It does not say which unit. */
  recordedToSeq?: number;
}

/** A project (dự án) a company has typed that the shared catalog does not have yet, kept with the company's own words; matched to the catalog's project (`Subdivision`) when the catalog has it. Belongs to that company only; the catalog never changes. Our own concept; RESO has none. Not `PendingComplex`: in this model `Complex` is a phân khu, and the project level is `Subdivision` (row DT-4). */
export interface PendingSubdivision {
  id: string;
  /** id of Company */
  companyId: string;
  name: string;
  /** id of Subdivision */
  subdivisionKey?: string;
  /** ISO datetime */
  matchedAt?: string;
  /** ISO datetime */
  unlinkedAt?: string;
  /** ISO datetime */
  createdAt: string;
  /** ISO datetime */
  retiredAt?: string;
}

export type PendingUnitProjectSource = "Typed" | "File" | "Supplemented";

export type PendingUnitComplexSource = "Typed" | "File" | "Supplemented";

/** A unit a company has that the shared catalog does not have yet, kept with the code the company typed; usable at once and matched to the catalog's unit when the catalog has it. Belongs to that company only; the catalog never changes. */
export interface PendingUnit {
  id: string;
  /** id of Company */
  companyId: string;
  rawCode: string;
  buildingText?: string;
  unitText?: string;
  /** id of Subdivision */
  subdivisionKey?: string;
  /** id of PendingSubdivision */
  pendingSubdivisionId?: string;
  projectSource?: PendingUnitProjectSource;
  complexName?: string;
  complexSource?: PendingUnitComplexSource;
  /** id of PendingSubdivision */
  viaPendingSubdivisionId?: string;
  /** id of Unit */
  unitKey?: string;
  /** ISO datetime */
  matchedAt?: string;
  /** ISO datetime */
  createdAt: string;
  /** ISO datetime */
  retiredAt?: string;
}

export type SavedViewScreen = "inventory";

/** A way of looking at one grid screen that one person saved under a name — the filter of each column, the sort, whether rows are grouped, and the hidden columns — shown as an item of the App Shell's second column and opened again exactly as saved. Belongs to the person who saved it, inside one company. */
export interface SavedView {
  id: string;
  /** id of Company */
  companyId: string;
  userId: string;
  screen: SavedViewScreen;
  name: string;
  view: string;
  /** ISO datetime */
  createdAt: string;
  /** ISO datetime */
  updatedAt: string;
}

/** One link a company member sent to one recipient, carrying one or more listings; the customer opens it without signing in. */
export interface ShareLink {
  id: string;
  /** id of Company */
  companyId: string;
  senderId: string;
  code: string;
  recipientName?: string;
  listingCount: number;
  /** ISO datetime */
  sentAt: string;
  openCount: number;
  interestCount: number;
  /** ISO datetime */
  lastOpenedAt?: string;
}

/** A stack (trục) of one tower; a local extension, as in onehub-invest; shared catalog, no companyId. */
export interface Stack {
  stackKey: string;
  /** id of Building */
  buildingKey: string;
  stackCode: string;
}

/** A project (dự án), the root of the shared catalog; shared by every company, so it has no companyId. Stored in catalog_nodes with node_type project, as onehub-invest stores projects in asset_nodes. */
export interface Subdivision {
  slug: string;
  name: string;
  sourceId?: string;
  ward?: string;
  builderName?: string;
  buildingCount?: number;
  /** ISO datetime */
  missingAt?: string;
}

export type UnitPropertyType = "Residential" | "Land";

export type UnitPropertySubType = "Condominium" | "Townhouse" | "Single Family Residence" | "Unimproved Land";

export type UnitFinishLevel = "Shell" | "ExteriorFinished" | "BasicFinished" | "Finished";

export type UnitLotPosition = "Corner" | "Interior" | "EndUnit";

export type UnitLowRiseType = "Attached" | "SemiDetached" | "Quad" | "Shophouse" | "Detached";

export type UnitLotShape = "Regular" | "WidensToBack" | "NarrowsToBack" | "Irregular";

export type UnitRoadFrontageType = "City Street" | "Private Road" | "Car Alley" | "Motorbike Alley";

/** A physical apartment, house or plot in the shared catalog; shared by every company, so it has no company_id. */
export interface Unit {
  unitKey: string;
  upi: string;
  /** id of Subdivision */
  subdivisionKey: string;
  /** id of Complex */
  complexKey?: string;
  /** id of Building */
  buildingKey?: string;
  buildingName?: string;
  /** id of Stack */
  stackKey?: string;
  stack?: string;
  unitNumber: string;
  floor?: string;
  livingArea?: number;
  bedroomsTotal?: number;
  directionFaces?: string;
  propertyType: UnitPropertyType;
  propertySubType: UnitPropertySubType;
  stories?: number;
  finishLevel?: UnitFinishLevel;
  lotPosition?: UnitLotPosition;
  lowRiseType?: UnitLowRiseType;
  lotSizeArea?: number;
  buildingAreaTotal?: number;
  lotWidth?: number;
  lotDepth?: number;
  lotShape?: UnitLotShape;
  streetName?: string;
  roadFrontageType?: UnitRoadFrontageType;
  roadWidth?: number;
  openSides?: number;
  streetNumber?: string;
}

/** An apartment in a tower: the catalog unit whose PropertySubType is Condominium. */
export function isApartment(e: Unit): boolean {
  return e.propertySubType === "Condominium";
}

/** A low-rise house (attached house, shophouse, villa): PropertySubType Townhouse or Single Family Residence. */
export function isLowRise(e: Unit): boolean {
  return (e.propertySubType === "Townhouse") || (e.propertySubType === "Single Family Residence");
}

/** A plot of land with no house to sell: PropertySubType Unimproved Land. */
export function isLand(e: Unit): boolean {
  return e.propertySubType === "Unimproved Land";
}

export type WebVitalSampleMetric = "LCP" | "INP" | "CLS";

export type WebVitalSampleScreen = "today" | "inventory" | "contacts" | "sent" | "settings" | "nhap-tep" | "khac";

export type WebVitalSampleFormFactor = "phone" | "tablet" | "desktop";

/** One speed number a real person's browser measured on a signed-in screen, inside one company: Largest Contentful Paint, Interaction to Next Paint or Cumulative Layout Shift, with the screen code and the device width class at the moment of measuring. It never names the person, the address of the page or any word shown on it (row 20a, decision 0086). The run's measure command reads the 75th percentile of each company from these rows. Our own. */
export interface WebVitalSample {
  id: string;
  /** id of Company */
  companyId: string;
  metric: WebVitalSampleMetric;
  value: number;
  screen: WebVitalSampleScreen;
  formFactor: WebVitalSampleFormFactor;
  /** ISO datetime */
  recordedAt: string;
}

// ---- Roles, actions and personal data (ontology/roles.yaml, actions.yaml)

export type Role = "ListAgent" | "BuyerAgent" | "TeamLead" | "CompanyAdmin";

export const ROLE_INHERITS: Readonly<Record<string, readonly Role[]>> = {
  "ListAgent": [],
  "BuyerAgent": [],
  "TeamLead": [],
  "CompanyAdmin": [],
};

/** Who runs an action, and as which role. */
export interface ActionContext {
  role: Role;
  actor: string;
}

export interface ReadOwnRolesInput {
}

export interface ReadCompanyInput {
}

export interface ListMembersInput {
}

export interface InviteMemberInput {
}

export interface ChangeMemberRolesInput {
}

export interface LockMemberInput {
}

export interface UnlockMemberInput {
}

export interface RemoveMemberInput {
}

export interface HandOverMemberInput {
}

export interface ListHandoversInput {
}

export interface UndoHandoverInput {
}

export interface ViewPermissionTableInput {
}

export interface ViewAdminLogInput {
}

export interface ReadAgreementsInput {
}

export interface ManageAgreementsInput {
}

export interface ReadCatalogInput {
}

export interface ReadCompanyCodesInput {
}

export interface ManageCompanyCodesInput {
}

export interface ListSavedViewsInput {
}

export interface SaveViewInput {
}

export interface EditViewInput {
}

export interface RemoveViewInput {
}

export interface ReadCompanyLayerInput {
}

export interface AddCompanyLayerInput {
}

export interface EditCompanyLayerInput {
}

export interface RetireCompanyLayerInput {
}

export interface ReadFeeScheduleInput {
}

export interface SetFeeScheduleInput {
}

export interface MatchPendingUnitsInput {
}

export interface AssignPendingUnitProjectInput {
  ids: string;
  /** id of Subdivision */
  subdivisionKey?: string;
  /** id of PendingSubdivision */
  pendingSubdivisionId?: string;
  newSubdivisionName?: string;
}

export interface LinkPendingSubdivisionInput {
  /** id of Subdivision */
  subdivisionKey: string;
}

export interface UnlinkPendingSubdivisionInput {
}

export interface ViewListingsInput {
}

export interface CreateListingInput {
}

export interface UpdateListingInput {
}

export interface RecordOwnerCallInput {
}

export interface ActivateListingInput {
}

export interface ClaimListingInput {
}

export interface ChangeListAgentInput {
}

export interface AddListingPhotoInput {
}

export interface UpdateListingPhotoInput {
}

export interface RemoveListingPhotoInput {
}

export interface ViewInternalPhotosInput {
}

export interface ImportListingsInput {
}

export interface ViewImportsInput {
}

export interface ContinueImportInput {
}

export interface UndoImportInput {
}

export interface ViewOwnerPhoneInput {
}

export interface AddListingOwnerInput {
}

export interface RemoveListingOwnerInput {
}

export interface CreateShareLinkInput {
}

export interface ListShareLinksInput {
}

export interface RemoveListingInput {
}

export interface ViewContactsInput {
}

export interface CreateContactInput {
}

export interface UpdateContactInput {
}

export interface RemoveContactInput {
}

export interface MergeContactsInput {
}

export interface EraseContactPersonalDataInput {
}

export interface RecordWebVitalsInput {
}

export interface ViewMessagingChannelInput {
}

export interface ConnectMessagingChannelInput {
}

export interface DisconnectMessagingChannelInput {
}

export interface ViewConversationsInput {
}

export interface SendMessageInput {
}

export interface AttachUnitCardInput {
}

export interface SendListingsInput {
}

export interface ListSentListingsInput {
}

export interface AddPhotoFromConversationInput {
}

export interface AddInternalNoteInput {
}

export interface ChangeConversationStatusInput {
}

export interface SetEntrySideInput {
}

export interface FindOwnerOnZaloInput {
}

export interface SendFriendInvitationInput {
}

export interface AssignConversationInput {
}

export interface SaveSenderAsContactInput {
}

export interface UnlockConversationInput {
}

export interface ReadOwnerReplyInput {
}

export interface RecordOwnerReplyInput {
}

export interface SetReplyReadingInput {
}

/** Implement these in src/actions/ — one function per ontology action. */
export interface ActionHandlers {
  /** Read the roles one holds in the company of the session. */
  readOwnRoles(input: ReadOwnRolesInput, ctx: ActionContext): Promise<void>;
  /** Read the name of the company of the session. */
  readCompany(input: ReadCompanyInput, ctx: ActionContext): Promise<void>;
  /** See the people of the company, with their roles. */
  listMembers(input: ListMembersInput, ctx: ActionContext): Promise<void>;
  /** Invite a person into the company with a set of roles. */
  inviteMember(input: InviteMemberInput, ctx: ActionContext): Promise<void>;
  /** Change the roles of a person of the company. */
  changeMemberRoles(input: ChangeMemberRolesInput, ctx: ActionContext): Promise<void>;
  /** Lock a person of the company who left; their row and history stay, no door of the company opens for them. */
  lockMember(input: LockMemberInput, ctx: ActionContext): Promise<void>;
  /** Unlock a locked person of the company; they work again with the roles they had. */
  unlockMember(input: UnlockMemberInput, ctx: ActionContext): Promise<void>;
  /** Remove a locked person who holds nothing any more from the company; their row stays for history, no door of the company opens for them again until they are invited back. */
  removeMember(input: RemoveMemberInput, ctx: ActionContext): Promise<void>;
  /** Hand every listing and every contact a locked person still holds to people still working, in one go. */
  handOverMember(input: HandOverMemberInput, ctx: ActionContext): Promise<void>;
  /** See the locked people whose listings and contacts wait for a handover, and their last handover. */
  listHandovers(input: ListHandoversInput, ctx: ActionContext): Promise<void>;
  /** Undo a handover; only the rows the receiver has not changed since go back. */
  undoHandover(input: UndoHandoverInput, ctx: ActionContext): Promise<void>;
  /** See which role may do which action, and at which scope, read from this permission table itself. */
  viewPermissionTable(input: ViewPermissionTableInput, ctx: ActionContext): Promise<void>;
  /** Read the company's admin log — invites, role changes, configuration changes and phone reveals. */
  viewAdminLog(input: ViewAdminLogInput, ctx: ActionContext): Promise<void>;
  /** See the connection agreements of the company. */
  readAgreements(input: ReadAgreementsInput, ctx: ActionContext): Promise<void>;
  /** Add a connection agreement or change one. */
  manageAgreements(input: ManageAgreementsInput, ctx: ActionContext): Promise<void>;
  /** Read the shared unit catalog — projects, complexes, towers, stacks, units and original codes. */
  readCatalog(input: ReadCatalogInput, ctx: ActionContext): Promise<void>;
  /** Read the codes and names the company uses for catalog towers and units. */
  readCompanyCodes(input: ReadCompanyCodesInput, ctx: ActionContext): Promise<void>;
  /** Add or change a code or name the company uses for a catalog tower or unit. */
  manageCompanyCodes(input: ManageCompanyCodesInput, ctx: ActionContext): Promise<void>;
  /** List one's own saved views of a grid screen, for the App Shell's second column. */
  listSavedViews(input: ListSavedViewsInput, ctx: ActionContext): Promise<void>;
  /** Save the current way of looking at a grid screen as a new view, under a name. */
  saveView(input: SaveViewInput, ctx: ActionContext): Promise<void>;
  /** Rename one's own saved view, or overwrite it with the current way of looking. */
  editView(input: EditViewInput, ctx: ActionContext): Promise<void>;
  /** Remove one's own saved view. */
  removeView(input: RemoveViewInput, ctx: ActionContext): Promise<void>;
  /** See the company's own labels, custom fields, value spellings, pending units and import templates. */
  readCompanyLayer(input: ReadCompanyLayerInput, ctx: ActionContext): Promise<void>;
  /** Add a company label, custom field or value spelling. */
  addCompanyLayer(input: AddCompanyLayerInput, ctx: ActionContext): Promise<void>;
  /** Change a company label's words, a custom field's name and options (never its kind), a value spelling, or an import template's name. */
  editCompanyLayer(input: EditCompanyLayerInput, ctx: ActionContext): Promise<void>;
  /** Stop using a label, field, value spelling, pending unit or import template; nothing is deleted and values already on units stay. */
  retireCompanyLayer(input: RetireCompanyLayerInput, ctx: ActionContext): Promise<void>;
  /** See the company's fee items, their rates, which are switched on, and who changed them. */
  readFeeSchedule(input: ReadFeeScheduleInput, ctx: ActionContext): Promise<void>;
  /** Set the company's fee schedule in one save: switch items on or off, change or reset an own item's rate, add, rename and retire own items; nothing is deleted. */
  setFeeSchedule(input: SetFeeScheduleInput, ctx: ActionContext): Promise<void>;
  /** Match the company's pending units with units the shared catalog now has; the catalog never changes. */
  matchPendingUnits(input: MatchPendingUnitsInput, ctx: ActionContext): Promise<void>;
  /** Say which project some of the company's pending units belong to — one of the catalog, one the company made, or a new name, which makes the company's project — then match them inside it when it is the catalog's. Adding a listing and changing one ask for this right too, on top of their own, when they carry a project. */
  assignPendingUnitProject(input: AssignPendingUnitProjectInput, ctx: ActionContext): Promise<void>;
  /** Join a project the company made to one of the shared catalog, once: every live unit of it moves into the catalog project and is matched there, and the company's name stays as another name of that project. */
  linkPendingSubdivision(input: LinkPendingSubdivisionInput, ctx: ActionContext): Promise<void>;
  /** Take that link back: every live unit that came through it returns to the company's project, matched or not. A unit somebody gave another project since, and one whose listing moved onto the catalog unit for good, stay. */
  unlinkPendingSubdivision(input: UnlinkPendingSubdivisionInput, ctx: ActionContext): Promise<void>;
  /** See the listings of the company. */
  viewListings(input: ViewListingsInput, ctx: ActionContext): Promise<void>;
  /** Add a listing. */
  createListing(input: CreateListingInput, ctx: ActionContext): Promise<void>;
  /** Change a listing's price, fees or details. */
  updateListing(input: UpdateListingInput, ctx: ActionContext): Promise<void>;
  /** Record a call to the owner of a listing the person keeps. */
  recordOwnerCall(input: RecordOwnerCallInput, ctx: ActionContext): Promise<void>;
  /** Put a listing on sale (own scope is the unit one keeps, or a unit nobody keeps yet). */
  activateListing(input: ActivateListingInput, ctx: ActionContext): Promise<void>;
  /** Take a listing nobody keeps (own scope is for oneself, a unit nobody keeps yet). */
  claimListing(input: ClaimListingInput, ctx: ActionContext): Promise<void>;
  /** Change who keeps a listing, or leave it to nobody. */
  changeListAgent(input: ChangeListAgentInput, ctx: ActionContext): Promise<void>;
  /** Add photos to a listing (own scope is the unit one keeps). */
  addListingPhoto(input: AddListingPhotoInput, ctx: ActionContext): Promise<void>;
  /** Set the cover photo of a listing and move a photo to the other tab (own scope is the unit one keeps). */
  updateListingPhoto(input: UpdateListingPhotoInput, ctx: ActionContext): Promise<void>;
  /** Remove a photo and undo the removal; the bytes of a photo removed 30 days ago are erased (own scope is the unit one keeps). */
  removeListingPhoto(input: RemoveListingPhotoInput, ctx: ActionContext): Promise<void>;
  /** See the Private (Nội bộ) photos of a listing (own scope is the unit one keeps). */
  viewInternalPhotos(input: ViewInternalPhotosInput, ctx: ActionContext): Promise<void>;
  /** Start importing a sheet file into the inventory — preview the marks and open an import (own scope imports for oneself; company scope picks a list agent of the company). */
  importListings(input: ImportListingsInput, ctx: ActionContext): Promise<void>;
  /** See the company's recent imports and what each one added, taught and kept as written. */
  viewImports(input: ViewImportsInput, ctx: ActionContext): Promise<void>;
  /** Write the next batches of an open import, or send a failed batch again. */
  continueImport(input: ContinueImportInput, ctx: ActionContext): Promise<void>;
  /** Undo a whole import: remove its listings nobody changed since and retire what it taught (own scope is an import one made). */
  undoImport(input: UndoImportInput, ctx: ActionContext): Promise<void>;
  /** See the owners of a listing and reveal an owner's phone number, each reveal leaving a mark without the number (own scope is the unit one keeps). */
  viewOwnerPhone(input: ViewOwnerPhoneInput, ctx: ActionContext): Promise<void>;
  /** Record the owner of a listing, linking the contact that already has the number or creating one (own scope is the unit one keeps). */
  addListingOwner(input: AddListingOwnerInput, ctx: ActionContext): Promise<void>;
  /** Remove an owner recorded by mistake from a listing; the contact stays, who removed it and when is kept (own scope is the unit one keeps). */
  removeListingOwner(input: RemoveListingOwnerInput, ctx: ActionContext): Promise<void>;
  /** Create a link that carries up to 30 ready units for one customer (own scope is the links one sends). */
  createShareLink(input: CreateShareLinkInput, ctx: ActionContext): Promise<void>;
  /** See the links sent to customers (own scope is the links one sent). */
  listShareLinks(input: ListShareLinksInput, ctx: ActionContext): Promise<void>;
  /** Remove a listing from the list; who removed it and when is kept (own scope is the unit one keeps). */
  removeListing(input: RemoveListingInput, ctx: ActionContext): Promise<void>;
  /** See the contacts of the company. */
  viewContacts(input: ViewContactsInput, ctx: ActionContext): Promise<void>;
  /** Add a contact. */
  createContact(input: CreateContactInput, ctx: ActionContext): Promise<void>;
  /** Change a contact's details (own scope is a contact one is in charge of). */
  updateContact(input: UpdateContactInput, ctx: ActionContext): Promise<void>;
  /** Remove a contact from the list; who removed it and when is kept (own scope is a contact one is in charge of). */
  removeContact(input: RemoveContactInput, ctx: ActionContext): Promise<void>;
  /** Merge two records of the same contact into one. */
  mergeContacts(input: MergeContactsInput, ctx: ActionContext): Promise<void>;
  /** Erase a contact's name and phone number at that person's request; the rest of the history is kept. */
  eraseContactPersonalData(input: EraseContactPersonalDataInput, ctx: ActionContext): Promise<void>;
  /** Record the speed numbers one signed-in page measured (LCP, INP, CLS) for the company of the session. */
  recordWebVitals(input: RecordWebVitalsInput, ctx: ActionContext): Promise<void>;
  /** See whether the brokerage's messaging channel is connected, since when and by whom, and the code while it is scanned. */
  viewMessagingChannel(input: ViewMessagingChannelInput, ctx: ActionContext): Promise<void>;
  /** Ask for a code and connect the brokerage's messaging channel by scanning it, for the first time or again. */
  connectMessagingChannel(input: ConnectMessagingChannelInput, ctx: ActionContext): Promise<void>;
  /** Disconnect the brokerage's messaging channel; its session key is deleted and connecting again needs a new scan. */
  disconnectMessagingChannel(input: DisconnectMessagingChannelInput, ctx: ActionContext): Promise<void>;
  /** Read the conversations with the owners of the units one keeps, and those units beside them. */
  viewConversations(input: ViewConversationsInput, ctx: ActionContext): Promise<void>;
  /** Send one message to one owner from the brokerage's Zalo, by pressing send. */
  sendMessage(input: SendMessageInput, ctx: ActionContext): Promise<void>;
  /** Attach one unit one keeps to a message to its owner, as words built from the redaction rule. */
  attachUnitCard(input: AttachUnitCardInput, ctx: ActionContext): Promise<void>;
  /** Send up to ten units to one buyer in one message from the brokerage's Zalo, by pressing send; the text is built by the redaction rule. */
  sendListings(input: SendListingsInput, ctx: ActionContext): Promise<void>;
  /** See what was sent to buyers from the brokerage's Zalo, how each message ended and when the buyer first answered. */
  listSentListings(input: ListSentListingsInput, ctx: ActionContext): Promise<void>;
  /** Put a photo an owner sent into the Private photos of a unit one keeps. */
  addPhotoFromConversation(input: AddPhotoFromConversationInput, ctx: ActionContext): Promise<void>;
  /** Write a note in a conversation that only the brokerage reads. */
  addInternalNote(input: AddInternalNoteInput, ctx: ActionContext): Promise<void>;
  /** Mark a conversation done, or open it again; nothing is sent. */
  changeConversationStatus(input: ChangeConversationStatusInput, ctx: ActionContext): Promise<void>;
  /** Say whether a line the machine could not place is about buying or about a unit being sold, or put that right. */
  setEntrySide(input: SetEntrySideInput, ctx: ActionContext): Promise<void>;
  /** Look up on Zalo one number of an owner of a unit one keeps, or of a buyer one looks after, so that their messages are recognised. */
  findOwnerOnZalo(input: FindOwnerOnZaloInput, ctx: ActionContext): Promise<void>;
  /** Ask one person to be friends with the brokerage's Zalo, by pressing send. A list agent asks owners of the units they keep, a buyer's agent the buyers they look after. */
  sendFriendInvitation(input: SendFriendInvitationInput, ctx: ActionContext): Promise<void>;
  /** Give a conversation to one person of the company, beside whoever keeps a unit of the owner, or take it back. */
  assignConversation(input: AssignConversationInput, ctx: ActionContext): Promise<void>;
  /** Save a person nobody recognised as a new contact, with the name and the number they gave. */
  saveSenderAsContact(input: SaveSenderAsContactInput, ctx: ActionContext): Promise<void>;
  /** Record that a call to the owner's own number confirmed that they wrote, so that messages can be sent again. */
  unlockConversation(input: UnlockConversationInput, ctx: ActionContext): Promise<void>;
  /** Have the machine read the last reply of the owner of a unit one keeps, see what it offers, and set that aside. */
  readOwnerReply(input: ReadOwnerReplyInput, ctx: ActionContext): Promise<void>;
  /** Record what an owner replied as the result of a call to them, for a unit one keeps, by pressing. */
  recordOwnerReply(input: RecordOwnerReplyInput, ctx: ActionContext): Promise<void>;
  /** Let the machine read what the brokerage's owners reply on Zalo, or stop it. */
  setReplyReading(input: SetReplyReadingInput, ctx: ActionContext): Promise<void>;
}

export interface ActionSpec {
  name: keyof ActionHandlers & string;
  description: string;
  entity: string | null;
  kind: "create" | "update" | "delete" | "query" | "command";
  roles: readonly Role[];
  agent: "allowed" | "confirm" | "forbidden";
  idempotent: boolean;
  output: string | null;
  inputSchema: Record<string, unknown>;
  /** Permission table (decision 0016): each role's scope; a role without a cell may not run it. */
  scope: Readonly<Partial<Record<Role, "company" | "own">>>;
  status: "live" | "planned" | null;
  states: readonly string[];
  doors: { api: readonly string[]; db: readonly string[] };
}

/** A door no role decides (ontology/actions.yaml `exempt`). */
export interface ExemptDoor {
  door: string;
  reason: string;
  reads: readonly string[];
}

export const ACTIONS: readonly ActionSpec[] = [
  {
    name: "readOwnRoles",
    description: "Read the roles one holds in the company of the session.",
    entity: "Member",
    kind: "query",
    roles: ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      BuyerAgent: "own",
      TeamLead: "own",
      CompanyAdmin: "own",
    },
    status: "live",
    states: [],
    doors: {
      api: [],
      db: ["function app.member_roles()", "table company_members select"],
    },
  },
  {
    name: "readCompany",
    description: "Read the name of the company of the session.",
    entity: "Company",
    kind: "query",
    roles: ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      BuyerAgent: "company",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: [],
      db: ["table companies select"],
    },
  },
  {
    name: "listMembers",
    description: "See the people of the company, with their roles.",
    entity: "Member",
    kind: "query",
    roles: ["CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/members"],
      db: ["function app.member_list()", "table company_members select"],
    },
  },
  {
    name: "inviteMember",
    description: "Invite a person into the company with a set of roles.",
    entity: "Member",
    kind: "create",
    roles: ["CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/members"],
      db: ["function app.member_invite(text, text, text[])"],
    },
  },
  {
    name: "changeMemberRoles",
    description: "Change the roles of a person of the company.",
    entity: "Member",
    kind: "update",
    roles: ["CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["PUT /api/v1/members/[id]/roles"],
      db: ["function app.member_set_roles(uuid, text[])"],
    },
  },
  {
    name: "lockMember",
    description: "Lock a person of the company who left; their row and history stay, no door of the company opens for them.",
    entity: "Member",
    kind: "update",
    roles: ["CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/members/[id]/lock"],
      db: ["function app.member_lock(uuid)"],
    },
  },
  {
    name: "unlockMember",
    description: "Unlock a locked person of the company; they work again with the roles they had.",
    entity: "Member",
    kind: "update",
    roles: ["CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/members/[id]/unlock"],
      db: ["function app.member_unlock(uuid)"],
    },
  },
  {
    name: "removeMember",
    description: "Remove a locked person who holds nothing any more from the company; their row stays for history, no door of the company opens for them again until they are invited back.",
    entity: "Member",
    kind: "delete",
    roles: ["CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/members/[id]/remove"],
      db: ["function app.member_remove(uuid)"],
    },
  },
  {
    name: "handOverMember",
    description: "Hand every listing and every contact a locked person still holds to people still working, in one go.",
    entity: "MemberHandover",
    kind: "create",
    roles: ["TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/handovers"],
      db: ["function app.handover_recipients()", "function app.member_hand_over(uuid, uuid, uuid)"],
    },
  },
  {
    name: "listHandovers",
    description: "See the locked people whose listings and contacts wait for a handover, and their last handover.",
    entity: "MemberHandover",
    kind: "query",
    roles: ["TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/handovers"],
      db: ["function app.handover_list()"],
    },
  },
  {
    name: "undoHandover",
    description: "Undo a handover; only the rows the receiver has not changed since go back.",
    entity: "MemberHandover",
    kind: "update",
    roles: ["TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/handovers/[id]/undo"],
      db: ["function app.member_hand_over_undo(uuid)"],
    },
  },
  {
    name: "viewPermissionTable",
    description: "See which role may do which action, and at which scope, read from this permission table itself.",
    entity: "Member",
    kind: "query",
    roles: ["CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/permissions"],
      db: [],
    },
  },
  {
    name: "viewAdminLog",
    description: "Read the company's admin log — invites, role changes, configuration changes and phone reveals.",
    entity: "AdminEvent",
    kind: "query",
    roles: ["CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/admin-log"],
      db: ["table admin_events select", "function app.admin_log_people(uuid[])"],
    },
  },
  {
    name: "readAgreements",
    description: "See the connection agreements of the company.",
    entity: "Agreement",
    kind: "query",
    roles: ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      BuyerAgent: "company",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: [],
      db: ["table agreements select"],
    },
  },
  {
    name: "manageAgreements",
    description: "Add a connection agreement or change one.",
    entity: "Agreement",
    kind: "command",
    roles: ["CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: [],
      db: ["table agreements insert", "table agreements update"],
    },
  },
  {
    name: "readCatalog",
    description: "Read the shared unit catalog — projects, complexes, towers, stacks, units and original codes.",
    entity: "Unit",
    kind: "query",
    roles: ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      BuyerAgent: "company",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/catalog/units", "GET /api/v1/catalog/projects"],
      db: ["table catalog_nodes select", "table catalog_buildings select", "table catalog_stacks select", "table catalog_units select", "table catalog_aliases select", "table catalog_project_sources select"],
    },
  },
  {
    name: "readCompanyCodes",
    description: "Read the codes and names the company uses for catalog towers and units.",
    entity: "CompanyCatalogAlias",
    kind: "query",
    roles: ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      BuyerAgent: "company",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: [],
      db: ["table company_catalog_aliases select"],
    },
  },
  {
    name: "manageCompanyCodes",
    description: "Add or change a code or name the company uses for a catalog tower or unit.",
    entity: "CompanyCatalogAlias",
    kind: "command",
    roles: ["ListAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: [],
      db: ["table company_catalog_aliases insert", "table company_catalog_aliases update"],
    },
  },
  {
    name: "listSavedViews",
    description: "List one's own saved views of a grid screen, for the App Shell's second column.",
    entity: "SavedView",
    kind: "query",
    roles: ["ListAgent", "BuyerAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      BuyerAgent: "own",
      TeamLead: "own",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/saved-views"],
      db: ["table saved_view select"],
    },
  },
  {
    name: "saveView",
    description: "Save the current way of looking at a grid screen as a new view, under a name.",
    entity: "SavedView",
    kind: "create",
    roles: ["ListAgent", "BuyerAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      BuyerAgent: "own",
      TeamLead: "own",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/saved-views"],
      db: ["table saved_view insert"],
    },
  },
  {
    name: "editView",
    description: "Rename one's own saved view, or overwrite it with the current way of looking.",
    entity: "SavedView",
    kind: "update",
    roles: ["ListAgent", "BuyerAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      BuyerAgent: "own",
      TeamLead: "own",
    },
    status: "live",
    states: [],
    doors: {
      api: ["PATCH /api/v1/saved-views/[id]"],
      db: ["table saved_view update"],
    },
  },
  {
    name: "removeView",
    description: "Remove one's own saved view.",
    entity: "SavedView",
    kind: "delete",
    roles: ["ListAgent", "BuyerAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      BuyerAgent: "own",
      TeamLead: "own",
    },
    status: "live",
    states: [],
    doors: {
      api: ["DELETE /api/v1/saved-views/[id]"],
      db: ["table saved_view delete"],
    },
  },
  {
    name: "readCompanyLayer",
    description: "See the company's own labels, custom fields, value spellings, pending units and import templates.",
    entity: "CompanyLabel",
    kind: "query",
    roles: ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      BuyerAgent: "company",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/company-layer"],
      db: ["table company_labels select", "table company_fields select", "table company_value_aliases select", "table company_pending_units select", "table company_pending_subdivisions select", "table company_import_templates select"],
    },
  },
  {
    name: "addCompanyLayer",
    description: "Add a company label, custom field or value spelling.",
    entity: "CompanyLabel",
    kind: "create",
    roles: ["ListAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/company-layer/[part]"],
      db: ["table company_labels insert", "table company_fields insert", "table company_value_aliases insert", "table company_pending_units insert", "table company_import_templates insert"],
    },
  },
  {
    name: "editCompanyLayer",
    description: "Change a company label's words, a custom field's name and options (never its kind), a value spelling, or an import template's name.",
    entity: "CompanyLabel",
    kind: "update",
    roles: ["ListAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["PATCH /api/v1/company-layer/[part]/[id]"],
      db: ["table company_labels update", "table company_fields update", "table company_value_aliases update", "table company_import_templates update"],
    },
  },
  {
    name: "retireCompanyLayer",
    description: "Stop using a label, field, value spelling, pending unit or import template; nothing is deleted and values already on units stay.",
    entity: "CompanyLabel",
    kind: "delete",
    roles: ["ListAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/company-layer/[part]/[id]/retire"],
      db: ["table company_labels update", "table company_fields update", "table company_value_aliases update", "table company_pending_units update", "table company_import_templates update"],
    },
  },
  {
    name: "readFeeSchedule",
    description: "See the company's fee items, their rates, which are switched on, and who changed them.",
    entity: "FeeItem",
    kind: "query",
    roles: ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      BuyerAgent: "company",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/company/fee-schedule"],
      db: ["table company_fee_items select", "table company_fee_schedule_versions select"],
    },
  },
  {
    name: "setFeeSchedule",
    description: "Set the company's fee schedule in one save: switch items on or off, change or reset an own item's rate, add, rename and retire own items; nothing is deleted.",
    entity: "FeeItem",
    kind: "update",
    roles: ["CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["PUT /api/v1/company/fee-schedule"],
      db: ["table company_fee_items insert", "table company_fee_items update", "table company_fee_schedule_versions insert"],
    },
  },
  {
    name: "matchPendingUnits",
    description: "Match the company's pending units with units the shared catalog now has; the catalog never changes.",
    entity: "PendingUnit",
    kind: "command",
    roles: ["ListAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/company-layer/pending-units/match"],
      db: ["table company_pending_units update"],
    },
  },
  {
    name: "assignPendingUnitProject",
    description: "Say which project some of the company's pending units belong to — one of the catalog, one the company made, or a new name, which makes the company's project — then match them inside it when it is the catalog's. Adding a listing and changing one ask for this right too, on top of their own, when they carry a project.",
    entity: "PendingUnit",
    kind: "command",
    roles: ["ListAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {
        ids: {
          type: "string",
          format: "uuid",
        },
        subdivisionKey: {
          type: "string",
          description: "id of Subdivision",
        },
        pendingSubdivisionId: {
          type: "string",
          description: "id of PendingSubdivision",
        },
        newSubdivisionName: {
          type: "string",
        },
      },
      additionalProperties: false,
      required: ["ids"],
    },
    scope: {
      ListAgent: "company",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/company-layer/pending-units/assign"],
      db: ["table company_pending_units update", "table company_pending_subdivisions insert (company_id)", "table company_pending_subdivisions insert (name)", "table company_pending_subdivisions insert (name_key)"],
    },
  },
  {
    name: "linkPendingSubdivision",
    description: "Join a project the company made to one of the shared catalog, once: every live unit of it moves into the catalog project and is matched there, and the company's name stays as another name of that project.",
    entity: "PendingSubdivision",
    kind: "command",
    roles: ["ListAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {
        subdivisionKey: {
          type: "string",
          description: "id of Subdivision",
        },
      },
      additionalProperties: false,
      required: ["subdivisionKey"],
    },
    scope: {
      ListAgent: "company",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/company-layer/pending-projects/[id]/link"],
      db: ["table company_pending_units update", "table company_pending_subdivisions update (subdivision_key)", "table company_pending_subdivisions update (matched_at)", "table company_pending_subdivisions update (unlinked_at)"],
    },
  },
  {
    name: "unlinkPendingSubdivision",
    description: "Take that link back: every live unit that came through it returns to the company's project, matched or not. A unit somebody gave another project since, and one whose listing moved onto the catalog unit for good, stay.",
    entity: "PendingSubdivision",
    kind: "command",
    roles: ["ListAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["DELETE /api/v1/company-layer/pending-projects/[id]/link"],
      db: ["table company_pending_units update", "table company_pending_subdivisions update (subdivision_key)", "table company_pending_subdivisions update (matched_at)", "table company_pending_subdivisions update (unlinked_at)"],
    },
  },
  {
    name: "viewListings",
    description: "See the listings of the company.",
    entity: "Listing",
    kind: "query",
    roles: ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      BuyerAgent: "company",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/listings/[id]/events", "GET /api/v1/listings/[id]/comparables", "GET /api/v1/listings/[id]/photos", "GET /api/v1/listing-photos/[photoId]/[variant]"],
      db: ["table listings select", "table listing_units select", "table listing_pending_units select", "table listing_events select", "table owner_calls select", "table listing_photos select", "table photo_bytes select", "function app.my_reveals_today(uuid[])", "function app.photos_by_source(uuid[])"],
    },
  },
  {
    name: "createListing",
    description: "Add a listing.",
    entity: "Listing",
    kind: "create",
    roles: ["ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/listings"],
      db: ["table listings insert", "table listing_units insert", "table listing_pending_units insert", "table listing_events insert"],
    },
  },
  {
    name: "updateListing",
    description: "Change a listing's price, fees or details.",
    entity: "Listing",
    kind: "update",
    roles: ["ListAgent", "BuyerAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      BuyerAgent: "company",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["PATCH /api/v1/listings/[id]"],
      db: ["table listings update", "table listing_units update (upi)", "table listing_units update (open)", "table listing_pending_units update (open)", "table listing_pending_units update (moved_at)", "table listing_events insert"],
    },
  },
  {
    name: "recordOwnerCall",
    description: "Record a call to the owner of a listing the person keeps.",
    entity: "OwnerCall",
    kind: "create",
    roles: ["ListAgent"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
    },
    status: "live",
    states: [],
    doors: {
      api: ["PATCH /api/v1/listings/[id]"],
      db: ["table owner_calls insert", "table owner_floor_prices insert"],
    },
  },
  {
    name: "activateListing",
    description: "Put a listing on sale (own scope is the unit one keeps, or a unit nobody keeps yet).",
    entity: "Listing",
    kind: "command",
    roles: ["ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["PATCH /api/v1/listings/[id]"],
      db: [],
    },
  },
  {
    name: "claimListing",
    description: "Take a listing nobody keeps (own scope is for oneself, a unit nobody keeps yet).",
    entity: "Listing",
    kind: "command",
    roles: ["ListAgent"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/listings/[id]/claim"],
      db: ["function app.claim_listing(uuid)"],
    },
  },
  {
    name: "changeListAgent",
    description: "Change who keeps a listing, or leave it to nobody.",
    entity: "Listing",
    kind: "command",
    roles: ["TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/listings/[id]/list-agent", "PATCH /api/v1/listings/[id]/list-agent"],
      db: ["function app.change_list_agent(uuid, uuid, uuid)"],
    },
  },
  {
    name: "addListingPhoto",
    description: "Add photos to a listing (own scope is the unit one keeps).",
    entity: "ListingPhoto",
    kind: "create",
    roles: ["ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/listings/[id]/photos"],
      db: ["table listing_photos insert", "table photo_bytes insert", "table photo_bytes delete"],
    },
  },
  {
    name: "updateListingPhoto",
    description: "Set the cover photo of a listing and move a photo to the other tab (own scope is the unit one keeps).",
    entity: "ListingPhoto",
    kind: "update",
    roles: ["ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["PATCH /api/v1/listing-photos/[photoId]"],
      db: ["table listing_photos update"],
    },
  },
  {
    name: "removeListingPhoto",
    description: "Remove a photo and undo the removal; the bytes of a photo removed 30 days ago are erased (own scope is the unit one keeps).",
    entity: "ListingPhoto",
    kind: "delete",
    roles: ["ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["PATCH /api/v1/listing-photos/[photoId]"],
      db: ["table listing_photos update", "table photo_bytes delete"],
    },
  },
  {
    name: "viewInternalPhotos",
    description: "See the Private (Nội bộ) photos of a listing (own scope is the unit one keeps).",
    entity: "ListingPhoto",
    kind: "query",
    roles: ["ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/listings/[id]/photos", "GET /api/v1/listing-photos/[photoId]/[variant]"],
      db: ["table listing_photos select", "table photo_bytes select"],
    },
  },
  {
    name: "importListings",
    description: "Start importing a sheet file into the inventory — preview the marks and open an import (own scope imports for oneself; company scope picks a list agent of the company).",
    entity: "ImportRun",
    kind: "create",
    roles: ["ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/imports/preview", "POST /api/v1/imports", "GET /api/v1/imports/list-agents", "POST /api/v1/imports/suggest"],
      db: ["table import_runs insert", "function app.import_list_agents()", "table company_pending_units update", "table import_ai_call_days select", "table import_ai_call_days insert", "table import_ai_call_days update (calls)", "table company_work_areas select"],
    },
  },
  {
    name: "viewImports",
    description: "See the company's recent imports and what each one added, taught and kept as written.",
    entity: "ImportRun",
    kind: "query",
    roles: ["ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/imports"],
      db: ["table import_runs select"],
    },
  },
  {
    name: "continueImport",
    description: "Write the next batches of an open import, or send a failed batch again.",
    entity: "ImportRun",
    kind: "update",
    roles: ["ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/imports/[id]/batches"],
      db: ["table import_runs update", "table company_pending_units update", "table company_work_areas insert", "table company_work_areas update"],
    },
  },
  {
    name: "undoImport",
    description: "Undo a whole import: remove its listings nobody changed since and retire what it taught (own scope is an import one made).",
    entity: "ImportRun",
    kind: "delete",
    roles: ["ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/imports/[id]/undo"],
      db: ["table import_runs update", "table listings delete", "table company_work_areas update", "table company_work_areas delete"],
    },
  },
  {
    name: "viewOwnerPhone",
    description: "See the owners of a listing and reveal an owner's phone number, each reveal leaving a mark without the number (own scope is the unit one keeps).",
    entity: "ListingOwner",
    kind: "query",
    roles: ["ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/listings/[id]/owners", "POST /api/v1/listings/[id]/owners/[ownerId]/reveal", "GET /api/v1/listings/[id]/floor-prices"],
      db: ["table listing_owners select", "table owner_phone_reveals insert", "table owner_floor_prices select"],
    },
  },
  {
    name: "addListingOwner",
    description: "Record the owner of a listing, linking the contact that already has the number or creating one (own scope is the unit one keeps).",
    entity: "ListingOwner",
    kind: "create",
    roles: ["ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/listings/[id]/owners"],
      db: ["table listing_owners insert", "table contacts insert", "function app.contact_for_phone(text)", "function app.contact_number_side(uuid, text)"],
    },
  },
  {
    name: "removeListingOwner",
    description: "Remove an owner recorded by mistake from a listing; the contact stays, who removed it and when is kept (own scope is the unit one keeps).",
    entity: "ListingOwner",
    kind: "delete",
    roles: ["ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["DELETE /api/v1/listings/[id]/owners/[ownerId]"],
      db: ["table listing_owners update"],
    },
  },
  {
    name: "createShareLink",
    description: "Create a link that carries up to 30 ready units for one customer (own scope is the links one sends).",
    entity: "ShareLink",
    kind: "create",
    roles: ["BuyerAgent", "ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      BuyerAgent: "own",
      ListAgent: "own",
      TeamLead: "own",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/share-links"],
      db: ["table share_link insert", "table share_link_listing insert"],
    },
  },
  {
    name: "listShareLinks",
    description: "See the links sent to customers (own scope is the links one sent).",
    entity: "ShareLink",
    kind: "query",
    roles: ["BuyerAgent", "ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      BuyerAgent: "own",
      ListAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/share-links"],
      db: ["table share_link select", "table share_link_listing select"],
    },
  },
  {
    name: "removeListing",
    description: "Remove a listing from the list; who removed it and when is kept (own scope is the unit one keeps).",
    entity: "Listing",
    kind: "delete",
    roles: ["ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["DELETE /api/v1/listings/[id]"],
      db: ["function app.remove_listing(uuid, integer)"],
    },
  },
  {
    name: "viewContacts",
    description: "See the contacts of the company.",
    entity: "Contact",
    kind: "query",
    roles: ["ListAgent", "BuyerAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      BuyerAgent: "company",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/contacts", "POST /api/v1/contacts/lookup"],
      db: ["table contacts select (id)", "table contacts select (company_id)", "table contacts select (full_name)", "table contacts select (contact_types)", "table contacts select (created_by)", "table contacts select (created_at)", "table contacts select (version)", "table contacts select (updated_at)", "table contacts select (updated_by)", "table contacts select (removed_at)", "table contacts select (removed_by)", "table contacts select (merged_into)", "table contacts select (phone_tail)", "table contacts select (phone_count)", "table contacts select (owner_member)", "table contacts select (email)", "table contacts select (lead_source)", "table contacts select (notes)", "table contacts select (erase_due_on)", "function app.contact_for_phone(text)", "function app.contact_members()"],
    },
  },
  {
    name: "createContact",
    description: "Add a contact.",
    entity: "Contact",
    kind: "create",
    roles: ["ListAgent", "BuyerAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      BuyerAgent: "company",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/contacts"],
      db: ["table contacts insert"],
    },
  },
  {
    name: "updateContact",
    description: "Change a contact's details (own scope is a contact one is in charge of).",
    entity: "Contact",
    kind: "update",
    roles: ["ListAgent", "BuyerAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      BuyerAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["PATCH /api/v1/contacts/[id]", "POST /api/v1/contacts/[id]/reveal"],
      db: ["table contacts update", "function app.contact_phones(uuid)", "table contact_phone_reveals insert"],
    },
  },
  {
    name: "removeContact",
    description: "Remove a contact from the list; who removed it and when is kept (own scope is a contact one is in charge of).",
    entity: "Contact",
    kind: "delete",
    roles: ["ListAgent", "BuyerAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      BuyerAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["DELETE /api/v1/contacts/[id]"],
      db: ["table contacts update"],
    },
  },
  {
    name: "mergeContacts",
    description: "Merge two records of the same contact into one.",
    entity: "Contact",
    kind: "command",
    roles: ["TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/contacts/[id]/merge"],
      db: ["table contacts update"],
    },
  },
  {
    name: "eraseContactPersonalData",
    description: "Erase a contact's name and phone number at that person's request; the rest of the history is kept.",
    entity: "Contact",
    kind: "command",
    roles: ["TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/contacts/[id]/erase", "GET /api/v1/contacts/[id]/erase", "GET /api/v1/messaging/contacts/[id]/photos"],
      db: ["function app.erase_contact(uuid, integer, date)", "function app.removed_contacts_for_phone(text)", "function app.mark_same_number_for_erase(uuid, text, date)", "function app.photo_keys_of_removed_contact(uuid)"],
    },
  },
  {
    name: "recordWebVitals",
    description: "Record the speed numbers one signed-in page measured (LCP, INP, CLS) for the company of the session.",
    entity: "WebVitalSample",
    kind: "create",
    roles: ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "company",
      BuyerAgent: "company",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/web-vitals"],
      db: ["table web_vital_samples insert"],
    },
  },
  {
    name: "viewMessagingChannel",
    description: "See whether the brokerage's messaging channel is connected, since when and by whom, and the code while it is scanned.",
    entity: "MessagingChannel",
    kind: "query",
    roles: ["CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/messaging/channel", "GET /api/v1/messaging/reading"],
      db: ["table messaging_channels select", "table messaging_channel_codes select", "function app.messaging_clean_codes()", "table owner_reply_switches select", "table owner_reply_call_days select"],
    },
  },
  {
    name: "connectMessagingChannel",
    description: "Ask for a code and connect the brokerage's messaging channel by scanning it, for the first time or again.",
    entity: "MessagingChannel",
    kind: "create",
    roles: ["CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/messaging/channel/code", "POST /api/v1/messaging/channel/code/watch"],
      db: ["table messaging_channels insert (company_id)", "table messaging_channel_codes insert (company_id)", "table messaging_channel_codes insert (channel_id)", "table messaging_channel_codes insert (requested_by)", "table messaging_channel_codes update", "function app.messaging_clean_codes()"],
    },
  },
  {
    name: "disconnectMessagingChannel",
    description: "Disconnect the brokerage's messaging channel; its session key is deleted and connecting again needs a new scan.",
    entity: "MessagingChannel",
    kind: "delete",
    roles: ["CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/messaging/channel/disconnect"],
      db: ["table messaging_channels update (state)", "table messaging_channels update (state_at)", "table messaging_channels update (expired_reason)", "table messaging_channels update (account_name)", "table messaging_channels update (disconnected_by)", "table messaging_channels update (disconnected_at)", "table messaging_channel_codes update", "function app.messaging_clean_codes()"],
    },
  },
  {
    name: "viewConversations",
    description: "Read the conversations with the owners of the units one keeps, and those units beside them.",
    entity: "Conversation",
    kind: "query",
    roles: ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      BuyerAgent: "own",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/messaging/inbox", "GET /api/v1/messaging/inbox/[contactId]", "GET /api/v1/messaging/conversations/[id]", "POST /api/v1/messaging/conversations/[id]/here", "GET /api/v1/messaging/asks", "GET /api/v1/messaging/asks/[listing]", "GET /api/v1/messaging/next-tasks", "GET /api/v1/messaging/talks", "GET /api/v1/messaging/photos/[entry]/[size]"],
      db: ["table conversations select (id)", "table conversations select (company_id)", "table conversations select (channel_id)", "table conversations select (account)", "table conversations select (zalo_user)", "table conversations select (contact_id)", "table conversations select (phone_changed_at)", "table conversations select (saved_contact)", "table conversations select (claimed_phone)", "table conversations select (claimed_result)", "table conversation_entries select (id)", "table conversation_entries select (seq)", "table conversation_entries select (company_id)", "table conversation_entries select (conversation_id)", "table conversation_entries select (kind)", "table conversation_entries select (author_user_id)", "table conversation_entries select (author_name)", "table conversation_entries select (body)", "table conversation_entries select (text)", "table conversation_entries select (cut)", "table conversation_entries select (message_ref)", "table conversation_entries select (wrote_at)", "table conversation_entries select (arrived_at)", "table conversation_entries select (delivery)", "table conversation_entries select (why)", "table conversation_entries select (request_id)", "table conversation_entries select (listing_id)", "table conversation_entries select (about_user_id)", "table conversation_entries select (about_name)", "table conversation_entries select (number_id)", "table conversation_entries select (owner_contact_id)", "table conversation_entries select (told_apart)", "table conversation_entries select (transaction_side)", "table conversation_entries select (picture_small)", "table conversation_entries select (picture_large)", "table conversation_entries select (photo_key)", "table conversation_entries select (caption)", "table conversation_entries select (photo_set)", "table conversation_entries select (photo_index)", "table conversation_entries select (picture_gone_at)", "table conversation_entries update (picture_gone_at)", "table conversation_photos select", "table conversation_sides select", "table conversation_cards select", "function app.messaging_state()", "function app.conversation_people()", "function app.conversation_units()", "function app.messaging_here(uuid, boolean)", "function app.conversation_lock(uuid)", "function app.messaging_may_send(uuid, uuid)", "function app.conversation_given()", "function app.conversation_set_aside(uuid)", "function app.messaging_wrote(uuid)", "function app.messaging_unclear()", "function app.messaging_merge_notice(uuid)", "table owner_reply_records select", "table owner_reply_switches select", "function app.messaging_stored(uuid[])"],
    },
  },
  {
    name: "sendMessage",
    description: "Send one message to one owner from the brokerage's Zalo, by pressing send.",
    entity: "ConversationEntry",
    kind: "create",
    roles: ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      BuyerAgent: "own",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/messaging/conversations/[id]/messages", "POST /api/v1/messaging/asks/[listing]"],
      db: ["function app.messaging_place_task(jsonb)"],
    },
  },
  {
    name: "attachUnitCard",
    description: "Attach one unit one keeps to a message to its owner, as words built from the redaction rule.",
    entity: "ConversationCard",
    kind: "create",
    roles: ["ListAgent"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/messaging/conversations/[id]/cards/[listing]"],
      db: ["table conversation_cards insert (company_id)", "table conversation_cards insert (entry_id)", "table conversation_cards insert (position)", "table conversation_cards insert (listing_id)", "table conversation_cards insert (text)", "table conversation_cards insert (mark)"],
    },
  },
  {
    name: "sendListings",
    description: "Send up to ten units to one buyer in one message from the brokerage's Zalo, by pressing send; the text is built by the redaction rule.",
    entity: "ConversationEntry",
    kind: "create",
    roles: ["BuyerAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      BuyerAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/messaging/conversations/[id]/listings", "POST /api/v1/messaging/buyers"],
      db: ["function app.messaging_place_task(jsonb)", "table conversation_cards insert (company_id)", "table conversation_cards insert (entry_id)", "table conversation_cards insert (position)", "table conversation_cards insert (listing_id)", "table conversation_cards insert (text)", "table conversation_cards insert (mark)", "table conversation_cards insert (for_buyer)"],
    },
  },
  {
    name: "listSentListings",
    description: "See what was sent to buyers from the brokerage's Zalo, how each message ended and when the buyer first answered.",
    entity: "ConversationEntry",
    kind: "query",
    roles: ["BuyerAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      BuyerAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/messaging/sent", "GET /api/v1/messaging/sent/[entry]"],
      db: ["table conversations select (id)", "table conversations select (contact_id)", "table conversation_entries select (id)", "table conversation_entries select (seq)", "table conversation_entries select (conversation_id)", "table conversation_entries select (kind)", "table conversation_entries select (author_user_id)", "table conversation_entries select (author_name)", "table conversation_entries select (text)", "table conversation_entries select (wrote_at)", "table conversation_entries select (delivery)", "table conversation_entries select (why)", "table conversation_entries select (request_id)", "table conversation_cards select"],
    },
  },
  {
    name: "addPhotoFromConversation",
    description: "Put a photo an owner sent into the Private photos of a unit one keeps.",
    entity: "ConversationPhoto",
    kind: "create",
    roles: ["ListAgent"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/messaging/photos/[entry]/listings"],
      db: ["table conversation_photos insert (company_id)", "table conversation_photos insert (entry_id)", "table conversation_photos insert (photo_id)", "table conversation_photos insert (added_by)"],
    },
  },
  {
    name: "addInternalNote",
    description: "Write a note in a conversation that only the brokerage reads.",
    entity: "ConversationEntry",
    kind: "create",
    roles: ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      BuyerAgent: "own",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/messaging/conversations/[id]/notes"],
      db: ["table conversation_entries insert (company_id)", "table conversation_entries insert (conversation_id)", "table conversation_entries insert (kind)", "table conversation_entries insert (author_user_id)", "table conversation_entries insert (author_name)", "table conversation_entries insert (text)", "table conversation_entries insert (request_id)"],
    },
  },
  {
    name: "changeConversationStatus",
    description: "Mark a conversation done, or open it again; nothing is sent.",
    entity: "Conversation",
    kind: "update",
    roles: ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      BuyerAgent: "own",
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["PATCH /api/v1/messaging/conversations/[id]"],
      db: ["table conversation_sides update (status)", "table conversations update (status)"],
    },
  },
  {
    name: "setEntrySide",
    description: "Say whether a line the machine could not place is about buying or about a unit being sold, or put that right.",
    entity: "ConversationEntry",
    kind: "update",
    roles: ["TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["PATCH /api/v1/messaging/conversations/[id]/entries/[entry]"],
      db: ["function app.messaging_set_entry_side(uuid, text)"],
    },
  },
  {
    name: "findOwnerOnZalo",
    description: "Look up on Zalo one number of an owner of a unit one keeps, or of a buyer one looks after, so that their messages are recognised.",
    entity: "Conversation",
    kind: "command",
    roles: ["ListAgent", "BuyerAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      BuyerAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/messaging/find", "GET /api/v1/messaging/tasks/[id]", "POST /api/v1/messaging/lookups/contact", "POST /api/v1/messaging/lookups/number", "GET /api/v1/messaging/lookups/[task]", "POST /api/v1/messaging/lookups/[task]", "GET /api/v1/messaging/relations/[contact]"],
      db: ["function app.messaging_place_task(jsonb)", "function app.messaging_read_task(uuid)", "function app.messaging_link_found(uuid, uuid)", "function app.messaging_member_names(uuid[])", "table messaging_relations select (id)", "table messaging_relations select (company_id)", "table messaging_relations select (conversation_id)", "table messaging_relations select (contact_id)", "table messaging_relations select (account)", "table messaging_relations select (relation)", "table messaging_relations select (result)", "table messaging_relations select (found_at)", "table messaging_relations select (looked_at)", "table messaging_relations select (invited_at)", "table messaging_relations select (invite_task)", "table messaging_relations select (confirmed_at)", "function app.messaging_inviters(uuid[])"],
    },
  },
  {
    name: "sendFriendInvitation",
    description: "Ask one person to be friends with the brokerage's Zalo, by pressing send. A list agent asks owners of the units they keep, a buyer's agent the buyers they look after.",
    entity: "MessagingRelation",
    kind: "command",
    roles: ["ListAgent", "BuyerAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      BuyerAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/messaging/invitations"],
      db: ["function app.messaging_place_task(jsonb)"],
    },
  },
  {
    name: "assignConversation",
    description: "Give a conversation to one person of the company, beside whoever keeps a unit of the owner, or take it back.",
    entity: "Conversation",
    kind: "command",
    roles: ["TeamLead", "CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      TeamLead: "company",
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/messaging/conversations/[id]/assignment", "GET /api/v1/messaging/conversations/assignees"],
      db: ["function app.messaging_assign(uuid, uuid, uuid, uuid)", "function app.conversation_assignees()"],
    },
  },
  {
    name: "saveSenderAsContact",
    description: "Save a person nobody recognised as a new contact, with the name and the number they gave.",
    entity: "Conversation",
    kind: "command",
    roles: ["ListAgent", "TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/messaging/conversations/[id]/contact", "PATCH /api/v1/messaging/conversations/[id]/contact"],
      db: ["function app.messaging_claim(uuid, text, uuid)", "function app.messaging_claimed_is(uuid)"],
    },
  },
  {
    name: "unlockConversation",
    description: "Record that a call to the owner's own number confirmed that they wrote, so that messages can be sent again.",
    entity: "Conversation",
    kind: "command",
    roles: ["TeamLead"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      TeamLead: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["GET /api/v1/messaging/conversations/[id]/unlock", "POST /api/v1/messaging/conversations/[id]/unlock"],
      db: ["function app.messaging_call_card(uuid)", "function app.messaging_confirm(uuid, uuid, uuid)"],
    },
  },
  {
    name: "readOwnerReply",
    description: "Have the machine read the last reply of the owner of a unit one keeps, see what it offers, and set that aside.",
    entity: "OwnerReplySuggestion",
    kind: "create",
    roles: ["ListAgent"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/messaging/conversations/[id]/reply", "POST /api/v1/messaging/conversations/[id]/reply/dismiss"],
      db: ["table owner_reply_suggestions select", "table owner_reply_suggestions insert", "table owner_reply_suggestions update (state)", "table owner_reply_suggestions update (reads)", "table owner_reply_suggestions update (started_at)", "table owner_reply_suggestions update (from_seq)", "table owner_reply_suggestions update (read_lines)", "table owner_reply_suggestions update (outcome)", "table owner_reply_suggestions update (price)", "table owner_reply_suggestions update (price_bare)", "table owner_reply_suggestions update (recorded_to_seq)", "table owner_reply_dismissals select", "table owner_reply_dismissals insert", "table owner_reply_call_days select", "table owner_reply_call_days insert", "table owner_reply_call_days update (calls)", "table owner_reply_switches select", "function app.owner_has_unit_elsewhere(uuid)", "function app.reply_names_to_hide(uuid)", "function app.reply_all_owners(uuid, bigint, bigint, bigint)"],
    },
  },
  {
    name: "recordOwnerReply",
    description: "Record what an owner replied as the result of a call to them, for a unit one keeps, by pressing.",
    entity: "OwnerReplyRecord",
    kind: "create",
    roles: ["ListAgent"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      ListAgent: "own",
    },
    status: "live",
    states: [],
    doors: {
      api: ["POST /api/v1/messaging/conversations/[id]/reply/record"],
      db: ["table owner_reply_records select", "table owner_reply_records insert", "table owner_reply_records update (call_id)", "table owner_reply_records update (price)", "table owner_reply_records update (edited)", "table owner_reply_suggestions select", "table owner_reply_suggestions update (recorded_to_seq)", "function app.owner_has_unit_elsewhere(uuid)", "function app.reply_all_owners(uuid, bigint, bigint, bigint)"],
    },
  },
  {
    name: "setReplyReading",
    description: "Let the machine read what the brokerage's owners reply on Zalo, or stop it.",
    entity: "OwnerReplyReading",
    kind: "update",
    roles: ["CompanyAdmin"],
    agent: "forbidden",
    idempotent: false,
    output: null,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    scope: {
      CompanyAdmin: "company",
    },
    status: "live",
    states: [],
    doors: {
      api: ["PUT /api/v1/messaging/reading"],
      db: ["table owner_reply_switches select", "table owner_reply_switches insert", "table owner_reply_switches update (reading)", "table owner_reply_switches update (changed_by)", "table owner_reply_switches update (changed_name)", "table owner_reply_switches update (changed_at)"],
    },
  },
];

export const PERMISSION_EXEMPT: readonly ExemptDoor[] = [
  {
    door: "POST /api/v1/auth/code",
    reason: "Asks for a sign-in code before the person has a session or a company.",
    reads: [],
  },
  {
    door: "POST /api/v1/auth/session",
    reason: "Signs in with the code; there is no company yet.",
    reads: [],
  },
  {
    door: "GET /api/v1/auth/session",
    reason: "Reads one's own session and the companies one belongs to, before choosing one.",
    reads: [],
  },
  {
    door: "DELETE /api/v1/auth/session",
    reason: "Signs out; works with or without a chosen company.",
    reads: [],
  },
  {
    door: "PUT /api/v1/auth/session/company",
    reason: "Chooses the company of the session among the person's own companies.",
    reads: [],
  },
  {
    door: "GET /api/v1/health",
    reason: "Read-only health of the running build (row 22) — commit, environment and whether the connection role passes the query door; reads no company data and needs no session.",
    reads: [],
  },
  {
    door: "POST /api/v1/messaging/service",
    reason: "The messaging service reports its connections and asks for work (decision 0093); it is no person, so a key opens the door before the body is read and it reaches the messaging tables only (rows ZL-1 and ZL-2).",
    reads: [],
  },
  {
    door: "function app.current_company_id()",
    reason: "Reads the company of the session, set by the one query door.",
    reads: [],
  },
  {
    door: "function app.allowed(text)",
    reason: "Reads the caller's scope for an action from the permission table; every role decision goes through it.",
    reads: ["table app.permissions select"],
  },
  {
    door: "function app.login_request_code(text, text, integer, integer, integer)",
    reason: "Sign-in before a company is chosen (row 8).",
    reads: [],
  },
  {
    door: "function app.login_verify_code(text, text, text, integer, integer)",
    reason: "Sign-in before a company is chosen (row 8).",
    reads: [],
  },
  {
    door: "function app.session_read(text, integer, integer)",
    reason: "Reads one's own session (row 8).",
    reads: [],
  },
  {
    door: "function app.session_companies(text)",
    reason: "Lists one's own companies before choosing one (row 8).",
    reads: [],
  },
  {
    door: "function app.session_set_company(text, uuid)",
    reason: "Chooses the company of the session among one's own (row 8).",
    reads: [],
  },
  {
    door: "function app.session_end(text)",
    reason: "Signs out (row 8).",
    reads: [],
  },
  {
    door: "function app.listing_kept_by_me(uuid)",
    reason: "Reads whether the person of the session keeps a listing — the one «own» rule of the owner tables (row 13), run by their row rules and by the owners door as the caller, so the row rules of listings still apply.",
    reads: ["table listings select"],
  },
  {
    door: "function app.listing_read_by_me(uuid)",
    reason: "Reads whether the person of the session may read a listing — asked by the row rule of the units a buyer is sent (row ZL-8) as the caller, so the row rules of listings still apply.",
    reads: ["table listings select"],
  },
  {
    door: "function app.my_conversations()",
    reason: "Reads the session context — which conversations the person looks after, for the row rules of the inbox.",
    reads: [],
  },
  {
    door: "function app.conversations_of_removed_contacts()",
    reason: "Reads the session context — the ids of the company's own conversations whose contact was removed, which the row rules of the inbox close to every role. No argument, nothing but ids, no row without a session; no function the role already had answers it (its own row rules hide a removed contact from some roles, so asking the table would leave the conversation open).",
    reads: [],
  },
  {
    door: "function app.my_conversation_sides()",
    reason: "Reads the session context — which side of which conversation the person looks after, for the row rules of the inbox (row ZL-8a). No argument, nothing but ids and a side, no row without a session.",
    reads: [],
  },
  {
    door: "function app.my_buyer_contacts()",
    reason: "Reads the session context — the ids of the buyers the person looks after, for the row rule of what is known of a person on Zalo (row ZL-8a). No argument, nothing but ids, no row without a session.",
    reads: [],
  },
  {
    door: "function app.my_owner_contacts()",
    reason: "Reads the contacts who own a unit the person of the session keeps — who may look an owner up on Zalo (row ZL-2), run by row rules as the caller, so the row rules of listings and owners still apply.",
    reads: ["table listings select", "table listing_owners select"],
  },
  {
    door: "function app.messaging_service_report(text, jsonb)",
    reason: "The messaging service, no person and no company, says how the connections it holds are and brings messages and results; it touches the messaging tables only, asks one yes or no about a number, and refuses a signed-in session (rows ZL-1 and ZL-2, decisions 0093 and 0101).",
    reads: [],
  },
  {
    door: "function app.messaging_service_work(text, jsonb)",
    reason: "Gives the messaging service the channels it holds, the scans to run and the tasks people placed; the same tables and the same refusal (rows ZL-1 and ZL-2, decisions 0093 and 0101).",
    reads: [],
  },
  {
    door: "function app.messaging_days_since(timestamp with time zone)",
    reason: "Counts the calendar days of Viet Nam since a moment it is given (row ZL-4); reads no table and no session.",
    reads: [],
  },
  {
    door: "function app.catalog_units_on_offer(text[])",
    reason: "Reads which of these catalog units the company has on offer, so a waiting unit is not matched into a second open listing (row NT-D); runs as the caller, so the row rules of the listings still apply.",
    reads: ["table listing_units select", "table listing_pending_units select"],
  },
  {
    door: "function app.pending_units_on_offer(uuid[])",
    reason: "Reads which of these waiting units the company has on offer, for the same question (row NT-D); runs as the caller as well.",
    reads: ["table listing_pending_units select"],
  },
  {
    door: "function app.pending_units_moved(uuid[])",
    reason: "Reads which of these waiting units have a listing that moved onto the catalog unit for good, so taking a link back leaves them (row DT-11); runs as the caller as well.",
    reads: ["table listing_pending_units select"],
  },
  {
    door: "function app.unit_card_listing_mark(text, bigint, text, text, text, numeric, text, integer, text, text, text)",
    reason: "Digests the row of a listing it is given, so that a changed unit is noticed (row ZL-7); reads no table and no session.",
    reads: [],
  },
  {
    door: "function app.unit_card_mark(uuid, uuid)",
    reason: "Digests a unit with its catalog names, so that a changed unit is noticed before a message goes (row ZL-7); runs as the caller, so the row rules of the listings still apply.",
    reads: ["table listings select", "table listing_units select", "table listing_pending_units select", "table company_pending_units select"],
  },
  {
    door: "function app.unit_card_listing_refusal(uuid, uuid, uuid, uuid, text)",
    reason: "Says why the card of a unit cannot go, from the listing, its owner and its keeper (row ZL-7); runs as the caller, so the row rules of all three still apply.",
    reads: ["table listings select", "table company_members select", "table listing_owners select"],
  },
  {
    door: "function app.unit_card_refusal(uuid, uuid, uuid, uuid, text)",
    reason: "The same question at the press, with the unit's code and names (row ZL-7); runs as the caller as well.",
    reads: ["table listing_units select", "table listing_pending_units select", "table company_pending_units select"],
  },
];

/** True if `role` (or a role it inherits) may run the action. */
export function can(role: Role, action: ActionSpec): boolean {
  if ((role as string) === "agent" && action.agent === "forbidden") return false;
  const seen = new Set<string>();
  const todo: string[] = [role];
  while (todo.length > 0) {
    const current = todo.pop() as string;
    if ((action.roles as readonly string[]).includes(current)) return true;
    if (seen.has(current)) continue;
    seen.add(current);
    todo.push(...(ROLE_INHERITS[current] ?? []));
  }
  return false;
}

/** Personal-data properties per entity (`pii: true` in the ontology). */
export const PII_FIELDS: Readonly<Record<string, readonly string[]>> = {
  Contact: ["fullName", "phones", "email", "notes"],
  ContactNumber: ["phone"],
  Conversation: ["zaloUser", "claimedPhone"],
  ConversationEntry: ["authorName", "text", "aboutName", "pictureSmall", "pictureLarge", "caption"],
  FeeItem: ["changedByName"],
  FeeScheduleVersion: ["changedByName"],
  Listing: ["listAgentFullName"],
  Member: ["name"],
  MessagingChannel: ["accountName"],
  MessagingTask: ["phone", "zaloUser", "greeting", "foundName", "foundAvatar"],
  OwnerCall: ["note"],
  OwnerReplyReading: ["changedName"],
  OwnerReplyRecord: ["recordedName"],
  ShareLink: ["recipientName"],
};

/** Copy of `record` with personal data replaced: use before logging or agent output. */
export function redactPII<T extends object>(entity: string, record: T): T {
  const copy: Record<string, unknown> = { ...(record as Record<string, unknown>) };
  for (const field of PII_FIELDS[entity] ?? []) {
    if (field in copy) copy[field] = "[redacted]";
  }
  return copy as unknown as T;
}
