// What one import teaches the company layer (row 11, nhap-excel; rule learn-on-success of ImportRun): written once,
// after the import's last batch, through the store's own writes so every rule of row 7e holds. An item the company
// already has is left as it is and not counted as learned, so undoing the import never retires it.
import {
  addAlias,
  addField,
  addLabel,
  addPendingUnit,
  retireItem,
  saveTemplate,
  type RunAs,
  type TemplateTarget,
  type UnitPlace,
} from "./store";
import { fold, templateSignature, type FieldDraft } from "./rules";

export interface LearnInput {
  template: { name: string; headers: readonly string[]; columns: readonly TemplateTarget[] } | null;
  labels: readonly { concept: string; label: string }[];
  fields: readonly FieldDraft[];
  /** `insteadOf`: the value of the company's own spelling this one takes the place of, when the import never reads it. */
  aliases: readonly { field: string; raw: string; value: string; insteadOf?: string }[];
  /** `place` (row NT-D): where the import says the unit is. */
  pendingUnits: readonly { rawCode: string; buildingText?: string; place?: UnitPlace }[];
}

export interface LearnedIds {
  templateId: string | null;
  /** The template the new one took the place of; the undo puts it back. Absent when there is none. */
  replacedTemplateId?: string;
  labelIds: string[];
  fieldCodes: string[];
  aliasIds: string[];
  /** Spellings the new ones took the place of; the undo puts them back. Absent when there is none. */
  replacedAliasIds?: string[];
  /** Pending units this import created, by the code as written in the file. */
  pendingUnits: { rawCode: string; id: string }[];
}

/** Custom fields first (a template or a spelling may point at them), then the rest. */
export async function learnFromImport(
  run: RunAs,
  input: LearnInput,
  standardHeaders: readonly string[],
  fieldTemplate: (draft: FieldDraft, code: string) => void = () => {},
): Promise<LearnedIds> {
  const out: LearnedIds = {
    templateId: null,
    labelIds: [],
    fieldCodes: [],
    aliasIds: [],
    pendingUnits: [],
  };
  for (const f of input.fields) {
    const w = await addField(run, f, standardHeaders);
    if (w.ok) {
      out.fieldCodes.push(w.id);
      fieldTemplate(f, w.id);
    }
  }
  for (const l of input.labels) {
    const w = await addLabel(run, l);
    if (w.ok) out.labelIds.push(w.id);
  }
  for (const a of input.aliases) {
    const old = a.insteadOf === undefined ? null : await setAside(run, a, a.insteadOf);
    const w = await addAlias(run, a);
    if (w.ok) out.aliasIds.push(w.id);
    if (old === null) continue;
    if (w.ok) out.replacedAliasIds = [...(out.replacedAliasIds ?? []), old];
    else await putBack(run, old);
  }
  for (const p of input.pendingUnits) {
    const w = await addPendingUnit(run, {
      rawCode: p.rawCode,
      ...(p.buildingText ? { buildingText: p.buildingText } : {}),
      ...(p.place ? { place: p.place } : {}),
    });
    if (w.ok) out.pendingUnits.push({ rawCode: p.rawCode, id: w.id });
  }
  const { template } = input;
  if (template) {
    const save = () => saveTemplate(run, template);
    let w = await save();
    // Taken: the company has a template of these headers. One that answers otherwise gives its place.
    const old = !w.ok && w.problem === "taken" ? await setTemplateAside(run, template) : null;
    if (old) {
      w = await save();
      if (w.ok) out.replacedTemplateId = old;
      else await putTemplateBack(run, old);
    }
    if (w.ok) out.templateId = w.id;
  }
  return out;
}

/**
 * Stops using the company's template of a file of these headers when it answers otherwise than the import just written;
 * its id, or null when there is none, or it says the same. Another import that writes its own at that moment is waited
 * for by the row's lock, and the one template in use a signature keeps the two from both standing.
 */
async function setTemplateAside(
  run: RunAs,
  { headers, columns }: NonNullable<LearnInput["template"]>,
): Promise<string | null> {
  return run(async (c) => {
    const { rows } = await c.query(
      `update company_import_templates set retired_at = now()
        where signature = $1::text[] and columns <> $2::jsonb and retired_at is null returning id::text`,
      [templateSignature(headers), JSON.stringify(columns)],
    );
    return (rows[0] as { id: string } | undefined)?.id ?? null;
  });
}

/** Uses a template set aside again, unless the company has one for the same headers since. */
async function putTemplateBack(run: RunAs, id: string): Promise<void> {
  await run(async (c) => {
    await c.query(
      `update company_import_templates a set retired_at = null
        where a.id::text = $1 and not exists (
          select from company_import_templates b
           where b.company_id = a.company_id and b.signature = a.signature and b.retired_at is null)`,
      [id],
    );
  });
}

/** Stops using the company's spelling of these words when it holds this value; its id, or null when there is none. */
async function setAside(
  run: RunAs,
  { field, raw }: { field: string; raw: string },
  value: string,
): Promise<string | null> {
  return run(async (c) => {
    const { rows } = await c.query(
      `update company_value_aliases set retired_at = now()
        where field = $1 and raw_fold = $2 and value = $3 and retired_at is null returning id::text`,
      [field, fold(raw), value],
    );
    return (rows[0] as { id: string } | undefined)?.id ?? null;
  });
}

/** Uses a spelling set aside again, unless the company has taught the same words since. */
async function putBack(run: RunAs, id: string): Promise<void> {
  await run(async (c) => {
    await c.query(
      `update company_value_aliases a set retired_at = null
        where a.id::text = $1 and not exists (
          select from company_value_aliases b
           where b.company_id = a.company_id and b.field = a.field and b.raw_fold = a.raw_fold and b.retired_at is null)`,
      [id],
    );
  });
}

/** Retire what one import taught (undo); pending units are retired by the caller once no listing sits on them. */
export async function retireLearned(run: RunAs, ids: LearnedIds): Promise<void> {
  if (ids.templateId) {
    // A template a person stopped, or a later import replaced, is not in use: nothing comes back in its place.
    const w = await retireItem(run, "templates", ids.templateId);
    if (w.ok && ids.replacedTemplateId) await putTemplateBack(run, ids.replacedTemplateId);
  }
  for (const id of ids.aliasIds) await retireItem(run, "aliases", id);
  for (const id of ids.replacedAliasIds ?? []) await putBack(run, id);
  for (const id of ids.labelIds) await retireItem(run, "labels", id);
  for (const code of ids.fieldCodes) await retireItem(run, "fields", code);
}
