"use client";
import { useEffect, useRef } from "react";

import {
  noticeBottom,
  PLAIN_NOTICE_VAR,
  standingBottom,
} from "@/components/candidate/record-footer";
import { Toaster } from "@/components/ui/sonner";

import { FRAME_COPY } from "./frame-copy";
import { STANDING_REGION } from "./notify";

/** Hidden while a box is open (`OPEN_BOX` of notify.ts, the same words: a class is only made from words that are written). */
export const STANDING_LOOK =
  "contents [body:has([role=dialog]:not([data-slot=record-panel],[aria-modal=false],[data-closed]),[role=alertdialog]:not([data-closed]))_&]:invisible";

/** The × beside the button, 44 px to press, in the line of the notice instead of over its corner. */
const CLOSE_LOOK =
  "static! order-last -my-3! -me-3! size-11! shrink-0! transform-none! border-0! bg-transparent! text-foreground! [&>svg]:size-4!";

const px = (value: string) => Number.parseFloat(value) || 0;

/**
 * How far above the foot of the window the notices that leave by themselves reach once they stand still: read from what
 * the library says of each, not from where it is on its way to.
 */
export function plainReach(list: HTMLElement | null): number {
  const shown = [
    ...(list?.querySelectorAll<HTMLElement>(
      '[data-sonner-toast]:not([data-removed="true"]):not([data-visible="false"])',
    ) ?? []),
  ];
  if (!list || shown.length === 0) return 0;
  const of = (el: HTMLElement, name: string) => px(getComputedStyle(el).getPropertyValue(name));
  const spread = shown.some((el) => el.dataset["expanded"] === "true");
  const tall = spread
    ? Math.max(...shown.map((el) => of(el, "--offset") + of(el, "--initial-height")))
    : of(shown[0]!, "--initial-height") + of(list, "--gap") * (shown.length - 1);
  return px(getComputedStyle(list).bottom) + tall;
}

/**
 * The two places of the app's notices. Those that leave by themselves stand above an open record's footer (row 3g). Those
 * that stay until they are answered (row hop-hoi-mot-cach-tra-loi, AC-12) stand above the phone's bottom bar, that footer
 * and the ones that leave, two at a time with the newest at the bottom, and step aside while a box is open.
 */
export function NoticeRegions({ label }: { label: string }) {
  const around = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = around.current;
    if (!box) return;
    let said = "";
    const measure = () => {
      const now = `${plainReach(box.querySelector("[data-sonner-toaster]:not([data-standing] *)"))}px`;
      if (now === said) return;
      said = now;
      box.style.setProperty(PLAIN_NOTICE_VAR, now);
    };
    measure();
    const watch = new MutationObserver(measure);
    watch.observe(box, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["style", "data-visible", "data-removed", "data-expanded"],
    });
    // The record's footer moves them too, by a variable of the page.
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={around} className="contents">
      {/* The region's name comes from the label table, not sonner's «Notifications alt+T»; Alt+T still moves focus into it
          (row VP13). sonner's own gaps are 24px, 16px on phones. */}
      <Toaster
        customAriaLabel={label}
        offset={{ bottom: noticeBottom("24px") }}
        mobileOffset={{ bottom: noticeBottom("16px") }}
      />
      <div data-standing className={STANDING_LOOK}>
        <Toaster
          id={STANDING_REGION}
          customAriaLabel={FRAME_COPY.standingNotices}
          expand
          visibleToasts={2}
          offset={{ bottom: standingBottom("24px") }}
          mobileOffset={{ bottom: standingBottom("16px") }}
          toastOptions={{
            closeButtonAriaLabel: FRAME_COPY.closeNotice,
            classNames: {
              toast: "cn-toast",
              closeButton: CLOSE_LOOK,
              actionButton: "max-md:h-11!",
            },
          }}
        />
      </div>
    </div>
  );
}
