// The project of a unit as read text (row DT-5, AC-4): its name, and under it «CompanyMadeProject» when the company made
// it, so nobody takes it for one of the shared catalog. The record and the add-unit draft read the same two lines.
import type { ReactNode } from "react";

import { label } from "@/modules/company-config";

/** The line under the name of a project the company made. */
export function CompanyMadeMark(): ReactNode {
  return (
    <span data-slot="project-company-made" className="block w-full text-xs text-muted-foreground">
      {label("CompanyMadeProject")}
    </span>
  );
}

export function ProjectText({ name, companyMade }: { name: string; companyMade: boolean }) {
  return (
    <span className="min-w-0">
      {name}
      {companyMade ? <CompanyMadeMark /> : null}
    </span>
  );
}
