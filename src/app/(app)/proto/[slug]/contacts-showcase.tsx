import { notFound } from "next/navigation";

import { PageState } from "@/components/templates/page-state";
import { label } from "@/modules/company-config";
import {
  CONTACT_TYPES,
  LEAD_SOURCES,
  SAMPLE_TEAM,
  buildSampleContacts,
  sampleContactRows,
  type ContactType,
  type LeadSource,
} from "@/modules/contacts";
import {
  SampleContactsScreen,
  type ContactsState,
  type ContactsWords,
} from "@/modules/contacts/ui";
import { allowedScope } from "@/modules/identity";

import { inventorySource, standInRole } from "../../inventory-source";

const STATES: readonly ContactsState[] = [
  "ready",
  "loading",
  "error",
  "partial",
  "forbidden",
  "empty",
];

/** The screen's words, from the label table. */
const WORDS: ContactsWords = {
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
  types: Object.fromEntries(CONTACT_TYPES.map((t) => [t, label(t)])) as Record<ContactType, string>,
  leadSources: Object.fromEntries(LEAD_SOURCES.map((s) => [s, label(`LeadSource${s}`)])) as Record<
    LeadSource,
    string
  >,
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/**
 * /proto/lien-he-tren-luoi: the clickable build of the Contacts screen for row 13a's scope gate, on the sample company only (no database,
 * outside production): `?role=` stands in for the session's role and `?state=` opens a state of the region. The
 * screen itself lands at /contacts with its database door (S3 of the row).
 */
export async function ContactsShowcase({ searchParams }: Props) {
  const query = await searchParams;
  const source = await inventorySource();
  if (source.kind !== "ready" || source.live) notFound();
  const role = standInRole(source, first(query.role), process.env.NODE_ENV);
  const roles = role ? [role] : [];
  // The screen's entry rule (design/screens.yaml `vao`): a role without viewContacts sees «not allowed», no row.
  if (allowedScope(roles, "viewContacts") === null)
    return <PageState kind="forbidden" homeHref="/" />;
  const listings = source.data.current;
  const scope = allowedScope(roles, "updateContact");
  const unitOf = new Map(listings.map((l) => [l.id, l.unitNumber ?? l.id]));
  const seed = sampleContactRows({
    data: buildSampleContacts({
      companyId: listings[0]?.companyId ?? "",
      listingIds: listings.map((l) => l.id),
    }),
    unitOf: (id) => unitOf.get(id) ?? id,
    scope,
    seesOwnerPhones: allowedScope(roles, "viewOwnerPhone") !== null,
  });
  const state = first(query.state);
  // The second column's «Theo loại» entries open the list at `?loai=<type>`.
  const type = first(query.loai);
  const contactType = (CONTACT_TYPES as readonly string[]).includes(type ?? "")
    ? (type as ContactType)
    : undefined;
  return (
    <SampleContactsScreen
      key={`${role ?? ""}-${contactType ?? ""}`}
      seed={seed}
      words={WORDS}
      state={STATES.includes(state as ContactsState) ? (state as ContactsState) : "ready"}
      title={label("Contact")}
      pageTitle={label("Contact")}
      roles={roles}
      contactType={contactType}
      team={scope === "company" ? SAMPLE_TEAM : undefined}
    />
  );
}
