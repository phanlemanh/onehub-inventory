import { UserRoundIcon } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";

/** The first letter of the given name, which comes last: for the eye only, the name stands beside it. Nobody's letter without one. */
export function Face({ name }: { name: string | null }) {
  return (
    <Avatar aria-hidden>
      <AvatarFallback>
        {name === null ? (
          <UserRoundIcon className="size-4" />
        ) : (
          (name.trim().split(/\s+/).at(-1)?.charAt(0) ?? "")
        )}
      </AvatarFallback>
    </Avatar>
  );
}
