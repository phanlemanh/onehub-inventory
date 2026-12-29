"use client";

import { ChevronsUpDownIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { askOpenRecord } from "@/components/candidate/record-leave";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AUTH_BASE_PATH, tellSessionChanged } from "@/modules/identity";

import { LOGIN_COPY as COPY } from "../login/copy";

interface CompanyRef {
  id: string;
  name: string;
}

/**
 * The one way to change the company a person works in: the session moves to it and the screen reloads its data.
 * The account menu, the company name of the App Shell (row 1o) and My companies (row IA-2) use it; `switchTo` answers
 * whether the move happened and, when it did not, why — so a page can say what to do next.
 */
export type SwitchOutcome = "done" | "not-member" | "signed-out" | "server" | "offline";

export function useSwitchCompany(currentId: string | undefined) {
  const router = useRouter();
  const [switching, setSwitching] = useState(false);
  async function move(companyId: string): Promise<SwitchOutcome> {
    setSwitching(true);
    try {
      const res = await fetch(`${AUTH_BASE_PATH}/session/company`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ companyId }),
      });
      if (res.ok) {
        tellSessionChanged();
        router.refresh();
        return "done";
      }
      if (res.status === 401) return "signed-out";
      if (res.status === 403) return "not-member";
      return "server";
    } catch {
      return "offline";
    } finally {
      setSwitching(false);
    }
  }
  /**
   * What is typed in the record open on the page is asked about first. A person who stays has changed nothing, so nothing is
   * answered then.
   */
  const switchTo = (companyId: string) =>
    new Promise<SwitchOutcome>((resolve) => {
      if (companyId === currentId) resolve("done");
      else askOpenRecord(() => void move(companyId).then(resolve));
    });
  return { switching, switchTo };
}

/** The company being worked in, at the start of the App Shell's top bar; a person in several companies changes it here. */
export function CompanySwitch({
  company,
  companies,
}: {
  company: CompanyRef | null;
  companies: readonly CompanyRef[];
}) {
  const { switching, switchTo } = useSwitchCompany(company?.id);
  if (!company) return null;
  if (companies.length < 2) {
    return (
      <span className="truncate px-2 text-sm font-medium" data-slot="company-name">
        {company.name}
      </span>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="sm" disabled={switching} data-slot="company-name" />}
      >
        <span className="max-w-40 truncate">{company.name}</span>
        <ChevronsUpDownIcon aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{COPY.switchCompany}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={company.id}
            onValueChange={(value) => void switchTo(String(value))}
          >
            {companies.map((c) => (
              <DropdownMenuRadioItem key={c.id} value={c.id} closeOnClick>
                {c.name}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
