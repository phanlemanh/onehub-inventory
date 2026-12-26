import { LockIcon } from "lucide-react";
import type { ReactNode } from "react";

/** What cannot be done now, said where its button would be: never a dimmed button (design/behaviors.md). */
export function Locked({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="flex items-start gap-1.5 text-sm text-muted-foreground">
      <LockIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
