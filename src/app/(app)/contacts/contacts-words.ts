import { label } from "@/modules/company-config";
import { CONTACT_TYPES, LEAD_SOURCES, type ContactType, type LeadSource } from "@/modules/contacts";
import type { ContactsWords } from "@/modules/contacts/ui";

// The Contacts screen's words (row 13a), for /contacts and its clickable build under /proto.
/** The screen's words, from the label table. */
export const CONTACTS_WORDS: ContactsWords = {
  contact: label("Contact"),
  newContact: label("NewContact"),
  draftBadge: label("DraftBadge"),
  discardDraftQuestion: label("DiscardDraftQuestion"),
  discardDraft: label("DiscardDraft"),
  create: label("CreateContact"),
  save: label("SaveContact"),
  edit: label("Edit"),
  remove: label("RemoveContact"),
  merge: label("MergeContacts"),
  mergeWith: label("MergeContactWith"),
  reveal: label("RevealOwnerPhone"),
  fullName: label("ContactFullName"),
  contactTypes: label("ContactTypes"),
  phones: label("ContactPhones"),
  ownerOf: label("OwnerOfUnits"),
  createdBy: label("CreatedByMember"),
  createdAt: label("OriginalEntryTimestamp"),
  ownerMember: label("ContactOwnerMember"),
  email: label("ContactEmail"),
  leadSource: label("LeadSource"),
  notes: label("ContactNotes"),
  // Row 18b: the last item of a contact's «…» and the field of its dialog.
  erase: label("EraseContactPersonalData"),
  requestedOn: label("EraseRequestedOn"),
  types: Object.fromEntries(CONTACT_TYPES.map((t) => [t, label(t)])) as Record<ContactType, string>,
  leadSources: Object.fromEntries(LEAD_SOURCES.map((s) => [s, label(`LeadSource${s}`)])) as Record<
    LeadSource,
    string
  >,
};
