import { redirect } from "next/navigation";

import { PageState, loginHref } from "@/components/templates/page-state";
import { label } from "@/modules/company-config";
import {
  CONTACT_TYPES,
  SAMPLE_TEAM,
  SAMPLE_VIEWER_ROLE,
  type ContactType,
} from "@/modules/contacts";
import { myContacts } from "@/modules/contacts/server";
import {
  ContactsWaysBack,
  LiveContactsScreen,
  SampleContactsScreen,
  type ContactsState,
} from "@/modules/contacts/ui";
import { allowedScope } from "@/modules/identity";
import { readZaloPeople } from "@/modules/messaging/server";
import { PhotosBeforeErase, ZaloPeople } from "@/modules/messaging/ui";

import { inventorySource, standInRole } from "../inventory-source";
import { samplePeople } from "../zalo-people";
import { CONTACTS_WORDS } from "./contacts-words";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** The region states `?state=` may open off production, signed in or on the sample company, as /inventory does. */
const REGION_STATES: readonly ContactsState[] = [
  "loading",
  "error",
  "partial",
  "forbidden",
  "empty",
];

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/**
 * /contacts (row 13a): the company's contacts on the Grid. With a database, the signed-in company's contacts through
 * the session's door (viewContacts) and every write over /api/v1/contacts; without one, off production only, the sample
 * company, with `?role=` standing in for a role and `?zalo=` for how its owners stand on the network (row ZL-4).
 * `?loai=` opens the list at one contact type (the second column's «Theo loại»), `?them=1` opens a new contact's draft.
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
  // Off production, `?state=` opens a state of the region, as /inventory does (the register's region cases open it,
  // signed in and on the sample company alike).
  const asked = first(query.state);
  const state: ContactsState =
    process.env.NODE_ENV !== "production" && REGION_STATES.includes(asked as ContactsState)
      ? (asked as ContactsState)
      : "ready";
  const common = {
    words: CONTACTS_WORDS,
    state,
    title: label("Contact"),
    pageTitle: label("Contact"),
    contactType,
  };

  if (source.kind !== "ready" || source.live) {
    const read = await myContacts(readZaloPeople);
    if (read.kind === "signed-out") redirect(loginHref(here));
    // The screen's entry rule (design/screens.yaml `vao`): a role without viewContacts sees «not allowed», no row.
    if (read.kind === "forbidden") return <PageState kind="forbidden" homeHref="/" />;
    if (read.kind === "unreadable")
      return (
        <ContactsWaysBack>
          <LiveContactsScreen
            key="unreadable"
            initial={[]}
            unitNames={{}}
            {...common}
            state="error"
          />
        </ContactsWaysBack>
      );
    return (
      <ContactsWaysBack>
        <ZaloPeople people={read.list.beside ?? null}>
          <PhotosBeforeErase>
            <LiveContactsScreen
              key={contactType ?? ""}
              initial={read.list.contacts}
              unitNames={unitNames}
              {...common}
              {...(read.list.team ? { team: read.list.team } : {})}
              {...(read.list.due ? { due: read.list.due } : {})}
            />
          </PhotosBeforeErase>
        </ZaloPeople>
      </ContactsWaysBack>
    );
  }

  // The sample company (no database, off production): `?role=` stands in for the session's role. Without one, the
  // sample's viewer is a list agent, the role the sample contacts are written for: the screen opens like the Grid's
  // other sample screens instead of «not allowed» (row 13a, round 1 of the gate).
  const role = standInRole(source, first(query.role) ?? SAMPLE_VIEWER_ROLE, process.env.NODE_ENV);
  const roles = role ? [role] : [];
  if (allowedScope(roles, "viewContacts") === null)
    return <PageState kind="forbidden" homeHref="/" />;
  const scope = allowedScope(roles, "updateContact");
  // The sample contacts are made in the browser from these: the page carries no number.
  const sample = {
    companyId: listings[0]?.companyId ?? "",
    listingIds: listings.map((l) => l.id),
    unitNames,
    scope,
    seesOwnerPhones: allowedScope(roles, "viewOwnerPhone") !== null,
  };
  const looksUp = allowedScope(roles, "findOwnerOnZalo");
  const people = looksUp && samplePeople(source.data, first(query.zalo), looksUp);
  const screen = (
    <SampleContactsScreen
      key={`${role ?? ""}-${contactType ?? ""}`}
      sample={sample}
      roles={roles}
      {...common}
      {...(scope === "company" ? { team: SAMPLE_TEAM } : {})}
    />
  );
  // The sample company has no photo of anybody: `?photos=1` has the erase box ask the door as signed in, for the browser
  // tests to answer (row ZL-7).
  const asks = first(query.photos) === "1";
  return (
    <ContactsWaysBack>
      <ZaloPeople people={people}>
        {asks ? <PhotosBeforeErase>{screen}</PhotosBeforeErase> : screen}
      </ZaloPeople>
    </ContactsWaysBack>
  );
}
