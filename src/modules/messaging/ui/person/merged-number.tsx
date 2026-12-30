"use client";

// Under the numbers of a buyer two contacts were merged into (row ZL-8a, ST-khach-them-so-da-gop): a number written straight onto
// them, once they wrote from it, locks their conversation with no way to open it. It never stops saving.
import { InfoIcon } from "lucide-react";

import { useActionPermission } from "@/components/candidate/action-permission";

import { BUYER_COPY } from "../../buyer-copy";

export function MergedNumber() {
  const merges = useActionPermission()("mergeContacts", false);
  return (
    <p className="flex items-start gap-1.5 text-xs text-muted-foreground md:ps-32">
      <InfoIcon className="mt-px size-3.5 shrink-0" aria-hidden />
      {BUYER_COPY[merges ? "number-after-merge-lead" : "number-after-merge"]}
    </p>
  );
}
