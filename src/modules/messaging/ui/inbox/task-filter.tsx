"use client";

// The one filter of the inbox (row ZL-5, Hỏi-4): only the conversations whose owner has a task of this kind. The button names
// what is filtered and carries no number.
import { ListFilterIcon } from "lucide-react";

import { TouchTarget } from "@/components/candidate/touch-target";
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
import { LABELS } from "@/generated/labels";

import { NEXT_TASK, TASK_FILTER } from "./copy";
import type { TaskKind } from "./next-task";
import { TASK_KINDS } from "./places";

const EVERY = "all";

export function TaskFilter({
  kind,
  onChange,
}: {
  kind: TaskKind | null;
  onChange: (kind: TaskKind | null) => void;
}) {
  return (
    <DropdownMenu>
      <span className="flex">
        <TouchTarget phoneOnly>
          <DropdownMenuTrigger
            render={
              <Button variant={kind ? "secondary" : "outline"} size="sm" data-slot="task-filter" />
            }
          >
            <ListFilterIcon aria-hidden />
            {TASK_FILTER.button(kind)}
          </DropdownMenuTrigger>
        </TouchTarget>
      </span>
      <DropdownMenuContent align="start">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{LABELS.NextTask.pref}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={kind ?? EVERY}
            onValueChange={(value) => onChange(TASK_KINDS.find((one) => one === value) ?? null)}
          >
            <DropdownMenuRadioItem value={EVERY} closeOnClick>
              {TASK_FILTER.every}
            </DropdownMenuRadioItem>
            {TASK_KINDS.map((one) => (
              <DropdownMenuRadioItem key={one} value={one} closeOnClick>
                {NEXT_TASK[one]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
