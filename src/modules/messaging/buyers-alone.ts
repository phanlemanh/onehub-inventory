// Whether somebody reads the inbox for their buyers and for nobody else (row ZL-8a). The database says the same in ./buyer-reach.ts.
import type { Role } from "@/generated/ontology";
import { allowedScope } from "@/modules/identity";

export function forBuyersAlone(roles: readonly Role[]): boolean {
  const others = roles.filter((role) => role !== "BuyerAgent");
  return others.length < roles.length && allowedScope(others, "viewConversations") === null;
}
