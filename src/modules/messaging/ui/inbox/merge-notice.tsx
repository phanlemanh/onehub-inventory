import { MergeIcon } from "lucide-react";

import { mergeNotice } from "../../buyer-copy";
import { Notice } from "./notice";

/**
 * Stands over the write box after two contacts were made one, until a message sent since has arrived (row ZL-8a, AC-2). It
 * reminds and stops nothing: «Gửi» works as before. `tail` is missing for whoever may not open this contact's numbers.
 */
export function MergeNotice({ merge }: { merge: { at: string; by: string; tail?: string } }) {
  return <Notice icon={MergeIcon}>{mergeNotice(merge)}</Notice>;
}
