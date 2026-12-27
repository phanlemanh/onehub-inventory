import { companyLayerHandlers } from "@/modules/company-config/server";
import { stillToCome } from "@/modules/imports/server";

/**
 * Say which project some of the company's pending units belong to, then match them inside it. What the open imports still
 * have rows for comes from here: company-config knows no import (architecture/modules.yaml).
 */
export function POST(req: Request): Promise<Response> {
  return companyLayerHandlers().assign(req, (c) => stillToCome(c));
}
