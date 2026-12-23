// The addresses of the settings entry (row IA-1): one root, one address per place of its second column. The person's
// group and the company's group share the root; the old addresses of the members and company layer screens lead here.
import { layerPartFrom, type ShownPart } from "@/modules/company-config/ui";

/** The settings entry's root: it opens the first place of the person's group. */
export const SETTINGS_ROUTE = "/settings";

/** Who the signed-in person is — their name and email (row IA-2). */
export const PROFILE_HREF = `${SETTINGS_ROUTE}/profile`;

/** The companies the person belongs to, and the way to move to another (row IA-2). */
export const MY_COMPANIES_HREF = `${SETTINGS_ROUTE}/companies`;

/** The look of the app (light, dark, following the device): the person's own setting. */
export const APPEARANCE_HREF = `${SETTINGS_ROUTE}/appearance`;

/** The people of the company (row 9b), once at `/members`. */
export const MEMBERS_HREF = `${SETTINGS_ROUTE}/members`;

/** Which role may do which action, read only (row 19a). */
export const ROLES_HREF = `${SETTINGS_ROUTE}/roles`;

/** The company's admin log, read only (row 19a). */
export const ADMIN_LOG_HREF = `${SETTINGS_ROUTE}/admin-log`;

/** The brokerage's own messaging channel: connected, watched and disconnected (row ZL-1). */
export const ZALO_HREF = `${SETTINGS_ROUTE}/zalo`;

/** The locked members whose units and contacts a team lead hands over to someone working (row 18a). */
export const HANDOVER_HREF = `${SETTINGS_ROUTE}/handover`;

/** The address of one part of the company layer (row 7e), once `/company-layer?part=<part>`. */
export function settingsPartHref(part: ShownPart): string {
  return `${SETTINGS_ROUTE}/${part}`;
}

/**
 * Where an old company layer address leads: the part its `?part=` named (the first one when repeated), else the first
 * part, as the old screen opened it.
 */
export function oldLayerTarget(query: Record<string, string | string[] | undefined>): string {
  return settingsPartHref(layerPartFrom(query));
}
