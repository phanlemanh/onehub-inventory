import { companyLayerHandlers } from "@/modules/company-config/server";

/** Say which project some of the company's pending units belong to, then match them inside it. */
export function POST(req: Request): Promise<Response> {
  return companyLayerHandlers().assign(req);
}
