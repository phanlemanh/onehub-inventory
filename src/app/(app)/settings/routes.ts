// The addresses of the settings entry (row IA-1): one root, one address per place of its second column. The person's
// group and the company's group share the root; the old addresses of the members and company layer screens lead here.
import { layerPartFrom, type ShownPart } from "@/modules/company-config/ui";

/** The settings entry's root: it opens the first place of the person's group. */
export const SETTINGS_ROUTE = "/settings";

/** The look of the app (light, dark, following the device): the person's own setting. */
export const APPEARANCE_HREF = `${SETTINGS_ROUTE}/appearance`;

/** The people of the company (row 9b), once at `/members`. */
export const MEMBERS_HREF = `${SETTINGS_ROUTE}/members`;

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
