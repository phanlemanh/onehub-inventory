// The import doors with a person behind them who keeps every column that waits (row nap-tep-cot-la-cho-bam-giu). The
// tests written before that row send a file and measure what its columns hold in the company; since that row a column
// nobody knows waits for «Giữ». This stands where the screen stands: it asks the real preview, presses «Giữ» on what
// waits, asks again, and sends those choices to the two doors that write. The doors themselves are the real ones. What
// they do with no press is measured in nap-tep-cot-la.db.test.ts, which does not use this.
import { isHeld, NO_CHOICES, type Choices, type MarkedTable } from "@/modules/imports";
import type { createImportsHandlers } from "@/modules/imports/imports-http";

import { keepHeld } from "../cot-cho";

type Handlers = ReturnType<typeof createImportsHandlers>;
interface Sent {
  headers?: string[];
  choices?: Choices;
  [key: string]: unknown;
}

const again = (req: Request, body: Sent): Request =>
  new Request(req.url, {
    method: req.method,
    headers: req.headers,
    body: JSON.stringify(body),
  });

const readBody = async (req: Request): Promise<Sent | null> => {
  try {
    return (await req.clone().json()) as Sent;
  } catch {
    return null;
  }
};

/** The same doors, for a person who answers «Giữ» to every column that waits. */
export function keepingAll(doors: Handlers): Handlers {
  // The answers by who sent which columns with which choices: a batch carries a part of the rows, and is not read again.
  const answers = new Map<string, Choices>();
  const keyOf = (req: Request, b: Sent) =>
    JSON.stringify([req.headers.get("cookie"), b.headers, b.choices ?? null]);

  const preview: Handlers["preview"] = async (req) => {
    const body = await readBody(req);
    if (body) answers.delete(keyOf(req, body));
    const first = await doors.preview(req);
    if (!body || first.status !== 200) return first;
    const marked = (await first.clone().json()) as MarkedTable;
    if (!marked.columns.some(isHeld)) return first;
    const kept = keepHeld(marked.columns, body.choices ?? NO_CHOICES);
    answers.set(keyOf(req, body), kept);
    return doors.preview(again(req, { ...body, choices: kept }));
  };

  /**
   * The request with the answers a preview gives now. It is asked again at each opening: a file of the same columns may
   * have made its fields since, and an answer from before would ask for a field the company has.
   */
  const answered = async (req: Request): Promise<Request> => {
    const body = await readBody(req);
    if (!body?.headers) return req;
    const { headers, rows, choices, about } = body;
    const url = req.url.replace(/\/imports.*$/, "/imports/preview");
    const seen = new Request(url, { method: "POST", headers: req.headers });
    await preview(again(seen, { headers, rows, choices, about }));
    const kept = answers.get(keyOf(req, body));
    return kept ? again(req, { ...body, choices: kept }) : req;
  };

  return {
    ...doors,
    preview,
    open: async (req) => doors.open(await answered(req)),
    batch: async (req, id) => {
      const body = await readBody(req);
      const kept = body ? answers.get(keyOf(req, body)) : undefined;
      return doors.batch(kept ? again(req, { ...body, choices: kept }) : req, id);
    },
  };
}
