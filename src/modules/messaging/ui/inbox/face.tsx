import { Avatar, AvatarFallback } from "@/components/ui/avatar";

/** The first letter of the given name, which comes last: for the eye only, the name stands beside it. */
export function Face({ name }: { name: string }) {
  return (
    <Avatar aria-hidden>
      <AvatarFallback>{name.trim().split(/\s+/).at(-1)?.charAt(0) ?? ""}</AvatarFallback>
    </Avatar>
  );
}
