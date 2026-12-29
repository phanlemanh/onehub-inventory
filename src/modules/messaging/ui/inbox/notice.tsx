import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** One sentence of the inbox about something that is so right now, with what can be done about it. */
export function Notice({
  icon: Icon,
  children,
  action,
}: {
  icon: LucideIcon;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    // An action that asks for a line of its own (`basis-full`) gets one; every other stands at the end, beside the sentence.
    <div
      role="status"
      className="flex flex-wrap items-start gap-2 rounded-lg bg-muted px-3 py-2 text-sm"
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span className="min-w-0 flex-1">{children}</span>
      {action}
    </div>
  );
}
