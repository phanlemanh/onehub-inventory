"use client";

import { cn } from "cn";
import { CircleDotIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { useActionPermission } from "@/components/candidate/action-permission";
import { useHeightVar } from "@/components/candidate/height-var";
import { BOTTOM_BAR_VAR } from "@/components/candidate/record-footer";
import type { Role } from "@/generated/ontology";

import { FILLED } from "../filled";
import { FRAME_COPY } from "../frame-copy";
import { bottomBarItems, isCurrent, type NavItem } from "../nav-items";

/** One entry's look: a 44 px target at least, the icon over its short name, the open screen in the primary colour. */
export const BOTTOM_BAR_ITEM =
  "flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-md px-1 text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-[current=page]:text-primary [&_svg]:size-4";

/**
 * The phone's bottom bar (ledger row navigation-in-frame, Gate 1 Hỏi-1): today's screen, the inventory and the sent list when the
 * person's roles open them, then the account. The page does not reach under the phone's safe area (no viewport-fit),
 * so the bar needs no room for it. Below 768 px only; it steps aside while a record fills the screen
 * (`data-record-full` on the page, set by the record panel), while a screen covers it (FillFrame) and in focus mode (the
 * App Shell leaves it out).
 */
export function BottomBar({
  items,
  roles,
  account,
}: {
  items: readonly NavItem[];
  roles?: readonly Role[];
  /** The account menu, drawn as a bar entry. */
  account?: ReactNode;
}) {
  const pathname = usePathname();
  const permitted = useActionPermission();
  const measured = useHeightVar(BOTTOM_BAR_VAR);
  const entries = bottomBarItems(items, roles, permitted);
  if (entries.length === 0 && !account) return null;
  return (
    <nav
      ref={measured}
      aria-label={FRAME_COPY.bottomBar}
      data-slot="app-shell-bottom-bar"
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 flex items-stretch gap-1 border-t bg-background px-2 py-1 md:hidden [body[data-record-full]_&]:hidden",
        FILLED.bar,
      )}
    >
      {entries.map((item) => {
        const current = isCurrent(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={BOTTOM_BAR_ITEM}
          >
            {item.icon ?? <CircleDotIcon aria-hidden />}
            <span>{item.title}</span>
          </Link>
        );
      })}
      {account ? <div className="flex flex-1 [&>button]:h-auto">{account}</div> : null}
    </nav>
  );
}

/** Room at the foot of the content so the bar never covers its last line (phone only). */
export function BottomBarRoom() {
  return (
    <div
      aria-hidden
      data-slot="app-shell-bottom-room"
      className={cn("h-16 shrink-0 md:hidden", FILLED.bar)}
    />
  );
}
