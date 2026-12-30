import { InputGroup, InputGroupTextarea } from "@/components/ui/input-group";

/** What a person was writing where it cannot go any more: theirs, to copy. */
export function LeftWords({ name, why, text }: { name: string; why: string; text: string }) {
  if (!text) return null;
  return (
    <div className="flex w-full flex-col gap-2">
      <p className="text-muted-foreground">{why}</p>
      <InputGroup>
        <InputGroupTextarea readOnly rows={3} aria-label={name} value={text} />
      </InputGroup>
    </div>
  );
}
