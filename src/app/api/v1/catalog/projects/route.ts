import { projectsHandlers } from "@/modules/company-config/server";

/** The projects of a typed name: the shared catalog's and the company's own (row DT-5). */
export async function GET(req: Request): Promise<Response> {
  return projectsHandlers().search(req);
}
