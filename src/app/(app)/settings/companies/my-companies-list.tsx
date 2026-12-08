"use client";

import { useState } from "react";

import { Badge } from "@/components/reui/badge";
import { SettingsGroup, SettingsRow } from "@/components/candidate/settings-row";
import { TouchTarget } from "@/components/candidate/touch-target";
import { Button } from "@/components/ui/button";

import { type SwitchOutcome, useSwitchCompany } from "../../company-switch";
import { SETTINGS_COPY as COPY } from "../copy";

interface CompanyRef {
  id: string;
  name: string;
}

/**
 * The companies a person belongs to (row IA-2), one settings row each in the order the session gives them — the order
 * of the top bar's switch. The company being worked in wears «Đang làm»; every other one has «Đổi sang» at the row's
 * end, through the one door that changes the company (useSwitchCompany): the screen reloads where it is. A person in one
 * company sees that row and no way to switch.
 */
export function MyCompaniesList({
  companies,
  currentId,
  title,
}: {
  companies: readonly CompanyRef[];
  currentId: string | null;
  /** The place's name, for the group's accessible name. */
  title: string;
}) {
  const { switching, switchTo } = useSwitchCompany(currentId ?? undefined);
  const [failed, setFailed] = useState<{
    why: Exclude<SwitchOutcome, "done">;
    company: string;
  } | null>(null);

  if (companies.length === 0) {
    return (
      <p className="text-sm text-muted-foreground" data-slot="my-companies-empty">
        {COPY.noCompanies}
      </p>
    );
  }

  async function choose(company: CompanyRef) {
    setFailed(null);
    const outcome = await switchTo(company.id);
    if (outcome !== "done") setFailed({ why: outcome, company: company.name });
  }

  return (
    <div className="flex flex-col gap-3">
      <SettingsGroup label={title}>
        {companies.map((c) => {
          const current = c.id === currentId;
          return (
            <SettingsRow
              key={c.id}
              row="company"
              title={
                <span className="wrap-anywhere" data-slot="company-row-name">
                  {c.name}
                </span>
              }
            >
              {current ? (
                <Badge variant="success-light" data-slot="company-current">
                  {COPY.currentCompany}
                </Badge>
              ) : (
                <TouchTarget phoneOnly>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={switching}
                    aria-label={COPY.switchToNamed(c.name)}
                    data-slot="company-switch-to"
                    onClick={() => void choose(c)}
                  >
                    {COPY.switchTo}
                  </Button>
                </TouchTarget>
              )}
            </SettingsRow>
          );
        })}
      </SettingsGroup>
      {failed ? (
        <p role="alert" className="text-sm text-destructive" data-slot="company-switch-failed">
          {failMessage(failed.why, failed.company)}
        </p>
      ) : null}
    </div>
  );
}

function failMessage(why: Exclude<SwitchOutcome, "done">, company: string): string {
  const say = COPY.switchFailed[why];
  return typeof say === "function" ? say(company) : say;
}
