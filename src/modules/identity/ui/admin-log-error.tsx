"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { PageState } from "@/components/templates/page-state";

/**
 * The log that could not be read (row NQ-C, AC-10): «Thử lại» asks the server for the page again, as the lists read in
 * the browser do. The page stays as it is until the answer is in; read at last, the log takes its place.
 */
export function AdminLogError() {
  const router = useRouter();
  const [busy, startReading] = useTransition();
  return (
    <div data-state="error">
      <PageState kind="error" busy={busy} onRetry={() => startReading(() => router.refresh())} />
    </div>
  );
}
