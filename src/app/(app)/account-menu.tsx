"use client";

import {
  ArrowLeftRightIcon,
  LogInIcon,
  LogOutIcon,
  PaletteIcon,
  SettingsIcon,
  UserIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

import { askOpenRecord } from "@/components/candidate/record-leave";
import { BOTTOM_BAR_ITEM } from "@/components/templates/app-shell/bottom-bar";
import { FRAME_COPY } from "@/components/templates/frame-copy";
import { loginHref } from "@/components/templates/page-state";
import { ThemeMenuChoice } from "@/components/templates/theme";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { LOGIN_COPY as COPY } from "../login/copy";
import { signOut } from "../login/sign-out";

import { useSwitchCompany } from "./company-switch";

/** Nothing to subscribe to: the value only differs between the server render and the browser. */
const noSubscribe = () => () => {};

interface CompanyRef {
  id: string;
  name: string;
}

export interface AccountView {
  name: string;
  email: string;
  company: CompanyRef | null;
  companies: CompanyRef[];
}

/** One letter for the account button: the first letter of the name, else of the email. */
function initial(account: AccountView): string {
  const letter = (account.name.match(/\p{L}/u) ?? account.email.match(/\p{L}/u))?.[0];
  return (letter ?? "?").toUpperCase();
}

/**
 * The account menu at the foot of the App Shell's rail (row 8, N6), arranged as the ReUI Verve template: the look
 * (light, dark, following the device) and «sign in» when nobody is signed in; otherwise who you are, the company you
 * work in, switching company when you belong to several, the look, and signing out.
 */
export function AccountMenu({
  account,
  labels,
  settings,
  place = "rail",
}: {
  account: AccountView | null;
  labels: { signIn: string; signOut: string };
  /**
   * The shortcut into the person's own group of the settings entry (row IA-1): its name and address. Absent, the menu
   * has no shortcut (nobody is signed in).
   */
  settings?: { title: string; href: string };
  /** Where the menu opens from: the foot of the rail, or the last entry of the phone's bottom bar (Hỏi-1). */
  place?: "rail" | "bar";
}) {
  const inBar = place === "bar";
  const side = inBar ? "top" : "right";
  // In the bar the button is an entry like the others: the icon over the word, a 44 px target.
  const barButton = (slot: string) => (
    <Button
      variant="ghost"
      className={BOTTOM_BAR_ITEM}
      data-slot={`${slot}-bar`}
      data-ready={ready || undefined}
    />
  );
  const barFace = (
    <>
      <UserIcon aria-hidden />
      <span>{COPY.account}</span>
    </>
  );
  const pathname = usePathname();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const { switching, switchTo: switchCompany } = useSwitchCompany(account?.company?.id);
  // Set once the menu runs in the browser: before that, a click on the button opens nothing.
  const ready = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

  // The three looks, for the signed-in and the signed-out alike: each look is a menu item of its own, so the arrow keys
  // reach it.
  const theme = (
    <div
      data-slot="account-theme"
      className="flex items-center gap-1.5 px-1.5 py-1 text-sm [&>svg]:size-4 [&>svg]:shrink-0"
    >
      <PaletteIcon aria-hidden />
      <span>{FRAME_COPY.theme.row}</span>
      <span className="ml-auto">
        <ThemeMenuChoice />
      </span>
    </div>
  );

  if (!account) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            inBar ? (
              barButton("account-sign-in")
            ) : (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={COPY.account}
                title={COPY.account}
                data-slot="account-sign-in"
                data-ready={ready || undefined}
              />
            )
          }
        >
          {inBar ? barFace : <UserIcon aria-hidden />}
        </DropdownMenuTrigger>
        <DropdownMenuContent side={side} align="end" className="w-80">
          {theme}
          <DropdownMenuSeparator />
          <DropdownMenuItem render={<Link href={loginHref(pathname || "/")} />}>
            <LogInIcon />
            {labels.signIn}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  async function switchTo(companyId: string) {
    setOpen(false);
    await switchCompany(companyId);
  }

  async function signOutHere() {
    setBusy(true);
    const done = await signOut(labels.signOut);
    if (!done) {
      setBusy(false);
      return;
    }
    router.replace("/login");
    router.refresh();
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={
          inBar ? (
            barButton("account-menu")
          ) : (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={COPY.account}
              title={COPY.account}
              data-slot="account-menu"
              data-ready={ready || undefined}
            />
          )
        }
      >
        {inBar ? (
          barFace
        ) : (
          <Avatar size="sm">
            <AvatarFallback>{initial(account)}</AvatarFallback>
          </Avatar>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent side={side} align="end" className="w-80">
        <DropdownMenuGroup>
          {/* No avatar beside the name: the button that opens the menu already shows it, and the room it took cut a
              39-character email on Linux, where Inter sets about 4.5% wider than on macOS. */}
          <DropdownMenuLabel>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-sm font-semibold text-foreground">{account.name}</span>
              <span className="truncate" title={account.email}>
                {account.email}
              </span>
            </span>
          </DropdownMenuLabel>
          <DropdownMenuLabel>
            {account.company
              ? `${COPY.currentCompany} ${account.company.name}`
              : COPY.noCurrentCompany}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        {account.companies.length > 1 ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger disabled={busy || switching}>
                <ArrowLeftRightIcon />
                {COPY.switchCompany}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuRadioGroup
                  value={account.company?.id ?? ""}
                  onValueChange={(value) => void switchTo(String(value))}
                >
                  {account.companies.map((c) => (
                    <DropdownMenuRadioItem key={c.id} value={c.id} closeOnClick>
                      {c.name}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </>
        ) : null}
        <DropdownMenuSeparator />
        {settings ? (
          <DropdownMenuItem render={<Link href={settings.href} />} data-slot="account-settings">
            <SettingsIcon />
            {settings.title}
          </DropdownMenuItem>
        ) : null}
        {theme}
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled={busy} onClick={() => askOpenRecord(() => void signOutHere())}>
          <LogOutIcon />
          {labels.signOut}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
