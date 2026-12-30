"use client";

import { BookmarkIcon, CopyPlusIcon, SaveIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { leaveOpenRecord } from "@/components/candidate/data-region";
import { EMPTY_VIEW, type GridView } from "@/components/candidate/grid-view";
import { TouchTarget } from "@/components/candidate/touch-target";
import type { WayBackProps } from "@/components/candidate/way-back";
import {
  OutsidePhoneToolbar,
  useInPhoneToolbar,
  usePhoneToolbarRow,
} from "@/components/candidate/phone-list";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { notifyResult } from "@/components/templates/notify";
import { Button } from "@/components/ui/button";
import { PermittedAction } from "@/modules/identity/ui";

import { SAVED_VIEWS_BASE_PATH, type SavedView } from "../saved-view";
import { JSON_HEADERS, readOutcome, savedViewHref, storedView } from "./saved-view-api";
import type { SavedViewCopy } from "./saved-view-copy";
import { ViewNameDialog } from "./view-name-dialog";
import { TOOLBAR_LABEL } from "./views-button";
import { useInventoryWaysBack, type ViewDraft } from "./ways-back-context";

/**
 * In the phone toolbar a view button shows its icon alone on the toolbar's 44 px square, sized by this wrapper as the
 * toolbar's own icon buttons are (row IA-3, G-0812-28). In the row under it (Hỏi-9 of row VP10-3) a save stands 36 px
 * high and a 44 px finger area spills around it (owner 2026-12-13, «Lối 1 gọn, nút 36»). Elsewhere the button stands
 * as it is.
 */
export function PhoneSquare({ children }: { children: ReactElement }) {
  const inToolbar = useInPhoneToolbar();
  const inRow = usePhoneToolbarRow() !== null && !inToolbar;
  if (inToolbar) return <span className="flex [&>button]:size-11">{children}</span>;
  if (inRow) return <TouchTarget spill>{children}</TouchTarget>;
  return children;
}

/** The box that names the grid's arrangement and saves it as a new view, then opens it (behind saveView). */
export function SaveViewBox({
  view,
  asNew,
  taken,
  copy,
  open,
  onOpenChange,
  trigger,
  start,
  onLeft,
}: WayBackProps<ViewDraft> & {
  view: GridView | null;
  asNew: boolean;
  taken: readonly string[];
  copy: SavedViewCopy;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: { render: ReactElement; label: ReactNode };
}) {
  const router = useRouter();
  return (
    <ViewNameDialog
      open={open}
      onOpenChange={onOpenChange}
      copy={copy}
      {...(trigger ? { trigger } : {})}
      title={asNew ? copy.labels.saveAsNew : copy.labels.add}
      // The opener adds a view, the commit saves it: their first words differ (Gate 1 Hỏi-3).
      {...(asNew ? {} : { submitLabel: copy.labels.save })}
      description={asNew ? copy.saveAsNewDescription : copy.saveDescription}
      taken={taken}
      start={start}
      // The arrangement goes along as it was sent: the grid may be filtered another way by the time the box comes back.
      onLeft={
        onLeft &&
        ((left) =>
          onLeft({
            ...left,
            draft: { of: asNew ? "saveAsNew" : "save", view, name: left.draft.name },
          }))
      }
      send={(name) =>
        readOutcome(
          fetch(SAVED_VIEWS_BASE_PATH, {
            method: "POST",
            headers: JSON_HEADERS,
            body: JSON.stringify({
              screen: "inventory",
              name,
              view: storedView(view ?? EMPTY_VIEW),
            }),
          }),
        )
      }
      onDone={({ view: saved }, still) => {
        notifyResult({ message: copy.saved(saved.name) });
        // Going to the new view closes the open record: what is typed there is asked about first, and once the box
        // was left the person is doing something else, so the page stays (row NQ-B).
        if (still) leaveOpenRecord(() => router.push(savedViewHref(saved.id)));
        router.refresh();
      }}
    />
  );
}

/** The toolbar's button that opens that box. */
function SaveViewDialog({
  view,
  asNew,
  taken,
  copy,
}: {
  view: GridView | null;
  asNew: boolean;
  taken: readonly string[];
  copy: SavedViewCopy;
}) {
  const [open, setOpen] = useState(false);
  const ways = useInventoryWaysBack();
  // In the phone toolbar the opener is one of the toolbar's own buttons (ghost, its size), like «Lọc» (AC-11); there it
  // shows its icon alone, named by its label, so the cards' toolbar fits 360 (row IA-3, supervisor G-0812-28).
  const inToolbar = useInPhoneToolbar();
  // In the row under the phone toolbar (Hỏi-9) the button keeps its words and is one family with «Lọc»: ghost, its
  // type, its icon beside the words.
  const inRow = usePhoneToolbarRow() !== null && !inToolbar;
  const words = asNew ? copy.labels.saveAsNew : copy.labels.add;
  return (
    <PermittedAction action="saveView">
      <PhoneSquare>
        <SaveViewBox
          open={open}
          onOpenChange={setOpen}
          view={view}
          asNew={asNew}
          taken={taken}
          copy={copy}
          onLeft={ways?.view}
          trigger={{
            render: (
              <Button
                variant={inToolbar || inRow ? "ghost" : "outline"}
                size={inToolbar ? "icon-lg" : inRow ? "lg" : "sm"}
                data-slot={asNew ? "save-view-as-new" : "save-view"}
                aria-label={inToolbar ? words : undefined}
                title={asNew && !inToolbar ? undefined : words}
              />
            ),
            label: inToolbar ? (
              asNew ? (
                <CopyPlusIcon aria-hidden="true" />
              ) : (
                <BookmarkIcon aria-hidden="true" />
              )
            ) : asNew ? (
              inRow ? (
                <>
                  <CopyPlusIcon aria-hidden="true" />
                  {copy.labels.saveAsNew}
                </>
              ) : (
                copy.labels.saveAsNew
              )
            ) : (
              <>
                <BookmarkIcon aria-hidden="true" />
                {/* Icon only while the record is open beside the grid (Hỏi-7) or the toolbar is narrow (round 5 of IA-3). */}
                <span className={TOOLBAR_LABEL}>{copy.labels.add}</span>
              </>
            ),
          }}
        />
      </PhoneSquare>
    </PermittedAction>
  );
}

/** Overwrites the open view with the grid's arrangement (behind editView). */
function SaveChangesButton({
  open,
  view,
  copy,
}: {
  open: SavedView;
  view: GridView | null;
  copy: SavedViewCopy;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const inToolbar = useInPhoneToolbar();
  // In the row under the phone toolbar (Hỏi-9): the primary button with its words, in the type of the toolbar's buttons.
  const inRow = usePhoneToolbarRow() !== null && !inToolbar;
  const words = busy ? copy.busy : problem ? FRAME_COPY.retry : copy.labels.saveChanges;
  return (
    <>
      <PhoneSquare>
        <Button
          size={inToolbar ? "icon-lg" : inRow ? "lg" : "sm"}
          data-slot="save-view-changes"
          // On a phone the icon alone, still the primary button, named by its words (G-0812-28).
          aria-label={inToolbar ? words : undefined}
          title={inToolbar ? words : undefined}
          disabled={busy || !view}
          onClick={async () => {
            if (!view) return;
            setBusy(true);
            const outcome = await readOutcome(
              fetch(`${SAVED_VIEWS_BASE_PATH}/${encodeURIComponent(open.id)}`, {
                method: "PATCH",
                headers: JSON_HEADERS,
                body: JSON.stringify({ view: storedView(view) }),
              }),
            );
            setBusy(false);
            if (outcome.ok) {
              setProblem(null);
              notifyResult({ message: copy.changesSaved(open.name) });
              router.refresh();
            } else setProblem(outcome.error === "refused" ? FRAME_COPY.refusedAction : copy.failed);
          }}
        >
          {inToolbar ? (
            <SaveIcon aria-hidden="true" />
          ) : inRow ? (
            <>
              <SaveIcon aria-hidden="true" />
              {words}
            </>
          ) : (
            words
          )}
        </Button>
      </PhoneSquare>
      {problem ? (
        <span role="alert" data-slot="save-view-error" className="text-sm text-destructive">
          {problem}
        </span>
      ) : null}
    </>
  );
}

/**
 * The region's save button (row 2c, S1 chosen at the scope gate): «save view» names the grid's arrangement; while an
 * open view has unsaved changes it becomes «save changes» (overwrites that view) and «save as new» (a second one).
 * Nothing saves by itself (Hỏi-5). Each button stands behind its row of the permission table. On a phone the two
 * buttons of a changed view leave the toolbar for the row under it, with their words and 44 px each (Hỏi-9 of row
 * VP10-3): two icons side by side could not tell «overwrite» from «save as new».
 */
export function SaveViewButtons({
  current,
  open,
  changed,
  taken,
  copy,
}: {
  /** The grid's arrangement now. */
  current: GridView | null;
  /** The view the grid opened, if any. */
  open: SavedView | null;
  changed: boolean;
  /** Names of the person's views. */
  taken: readonly string[];
  copy: SavedViewCopy;
}) {
  const inToolbar = useInPhoneToolbar();
  const phoneRow = usePhoneToolbarRow();
  if (open && changed) {
    const buttons = (
      <div data-slot="save-view-buttons" className="flex flex-wrap items-center gap-2">
        <PermittedAction action="editView">
          <SaveChangesButton open={open} view={current} copy={copy} />
        </PermittedAction>
        <PermittedAction action="saveView">
          <SaveViewDialog view={current} asNew taken={taken} copy={copy} />
        </PermittedAction>
      </div>
    );
    if (!inToolbar) return buttons;
    // The row is on the page from the list's first draw; until then the buttons wait rather than squeeze the toolbar.
    return phoneRow
      ? createPortal(
          <OutsidePhoneToolbar>
            <div data-slot="save-view-row" className="border-b px-4 py-2">
              {buttons}
            </div>
          </OutsidePhoneToolbar>,
          phoneRow,
        )
      : null;
  }
  return (
    <PermittedAction action="saveView">
      <SaveViewDialog view={current} asNew={false} taken={taken} copy={copy} />
    </PermittedAction>
  );
}
