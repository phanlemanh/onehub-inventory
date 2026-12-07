import { redirect } from "next/navigation";

import { PageState, loginHref } from "@/components/templates/page-state";
import { label } from "@/modules/company-config";
import {
  CONTACT_TYPES,
  SAMPLE_TEAM,
  buildSampleContacts,
  sampleContactRows,
  type ContactType,
} from "@/modules/contacts";
import { myContacts } from "@/modules/contacts/server";
import { LiveContactsScreen, SampleContactsScreen } from "@/modules/contacts/ui";
import { allowedScope } from "@/modules/identity";

import { inventorySource, standInRole } from "../inventory-source";
import { CONTACTS_WORDS } from "./contacts-words";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/**
 * /contacts (row 13a): the company's contacts on the Grid. With a database, the signed-in company's contacts through
 * the session's door (viewContacts) and every write over /api/v1/contacts; without one, off production only, the sample
 * company, with `?role=` standing in for a role. `?loai=` opens the list at one contact type (the second column's
 * «Theo loại»), `?them=1` opens a new contact's draft.
 */
export default async function ContactsPage({ searchParams }: Props) {
  const query = await searchParams;
  const type = first(query.loai);
  const contactType = (CONTACT_TYPES as readonly string[]).includes(type ?? "")
    ? (type as ContactType)
    : undefined;
  const here = `/contacts${contactType ? `?loai=${contactType}` : ""}`;
  const source = await inventorySource();
  if (source.kind === "signed-out") redirect(loginHref(here));
  const listings = source.kind === "ready" ? source.data.current : [];
  const unitNames = Object.fromEntries(listings.map((l) => [l.id, l.unitNumber ?? l.id]));
  const common = {
    words: CONTACTS_WORDS,
    state: "ready" as const,
    title: label("Contact"),
    pageTitle: label("Contact"),
    contactType,
  };

  if (source.kind !== "ready" || source.live) {
    const read = await myContacts();
    if (read.kind === "signed-out") redirect(loginHref(here));
    // The screen's entry rule (design/screens.yaml `vao`): a role without viewContacts sees «not allowed», no row.
    if (read.kind === "forbidden") return <PageState kind="forbidden" homeHref="/" />;
    if (read.kind === "unreadable")
      return (
        <LiveContactsScreen
          key="unreadable"
          initial={[]}
          unitNames={{}}
          {...common}
          state="error"
        />
      );
    return (
      <LiveContactsScreen
        key={contactType ?? ""}
        initial={read.list.contacts}
        unitNames={unitNames}
        {...common}
        {...(read.list.team ? { team: read.list.team } : {})}
      />
    );
  }

  // The sample company (no database, off production): `?role=` stands in for the session's role.
  const role = standInRole(source, first(query.role), process.env.NODE_ENV);
  const roles = role ? [role] : [];
  if (allowedScope(roles, "viewContacts") === null)
    return <PageState kind="forbidden" homeHref="/" />;
  const scope = allowedScope(roles, "updateContact");
  const seed = sampleContactRows({
    data: buildSampleContacts({
      companyId: listings[0]?.companyId ?? "",
      listingIds: listings.map((l) => l.id),
    }),
    unitOf: (id) => unitNames[id] ?? id,
    scope,
    seesOwnerPhones: allowedScope(roles, "viewOwnerPhone") !== null,
  });
  return (
    <SampleContactsScreen
      key={`${role ?? ""}-${contactType ?? ""}`}
      seed={seed}
      roles={roles}
      {...common}
      {...(scope === "company" ? { team: SAMPLE_TEAM } : {})}
    />
  );
}
