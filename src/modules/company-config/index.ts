// Public, browser-safe API of the company-config module. Server code goes in ./server.ts.
import { LABELS, type ConceptCode } from "../../generated/labels";

export type TransactionKind = "sale" | "lease";

export interface LabelOptions {
  /** Labels this company has chosen instead of the preferred ones. */
  overrides?: Partial<Record<ConceptCode, string>>;
  transaction?: TransactionKind;
  /** The concept's first alternative label instead of the preferred one, where it has one (DT-7 Hỏi-6: the alternative word of Building for a low-rise unit). */
  alt?: boolean;
}

/** The labels a company chose, as `label()` overrides; a concept the company has no word for keeps the preferred one. */
export function labelOverrides(
  labels: readonly { concept: string; label: string }[],
): Partial<Record<ConceptCode, string>> {
  const out: Partial<Record<ConceptCode, string>> = {};
  for (const l of labels) if (l.concept in LABELS) out[l.concept as ConceptCode] = l.label;
  return out;
}

/** The display label of a concept: the company's own label, otherwise the preferred one. */
export function label(concept: ConceptCode, options: LabelOptions = {}): string {
  const override = options.overrides?.[concept];
  if (override) return override;
  const entry: { pref: string; lease?: string; alt?: readonly string[] } = LABELS[concept];
  if (options.alt && entry.alt?.[0]) return entry.alt[0];
  return options.transaction === "lease" && entry.lease ? entry.lease : entry.pref;
}

export {
  FIELD_KINDS,
  FIELD_LIMIT,
  NAME_LIMIT,
  OPTION_LIMIT,
  STANDARD_VALUE_SETS,
  PENDING_CODE_LIMIT,
  TEXT_VALUE_LIMIT,
  checkCustomValue,
  checkFieldDraft,
  columnKindOf,
  customColumnsOf,
  fold,
  groupKey,
  templateSignature,
  valueSetOf,
  type CustomFieldShape,
  type FieldContext,
  type FieldDraft,
  type FieldKind,
  type FieldProblem,
  type LiveFieldShape,
  type ValueProblem,
} from "./rules";

// The standard columns a company may give its own words; no field of its own takes one of their names (rows 7e and 3i).
export { LABELABLE_CONCEPTS } from "./layer-types";

// Row NT-D: what past imports were about, and the names a file's context is guessed with.
export { complexNameOf } from "./work-area";
export type { ContextNames, WorkArea } from "./work-area";
// Row DT-5: the one rule for project names, and the choice a person sends.
export {
  PROJECT_NAME_LIMIT,
  isProjectChoice,
  projectName,
  projectNameKey,
  searchProjectNames,
  type ProjectChoice,
  type ProjectOption,
  type ProjectSearch,
} from "./project-names";

export {
  DEFAULT_OWN_ITEM,
  FEE_NAME_LIMIT,
  INCLUDED_TOTAL_MAX,
  LAW_FEE_ITEMS,
  OWN_ITEM_LIMIT,
  OWN_RATE_MAX,
  OWN_RATE_STEP,
  checkFeeDraft,
  defaultFeeSchedule,
  feeVersionAt,
  formatRatePercent,
  grossForNet,
  includedTotal,
  netToSeller,
  parseRatePercent,
  PRICE_ROUND,
  withBrokerRate,
  type FeeInclusion,
  type FeeItemDraft,
  type FeeItemKind,
  type FeeItemValue,
  type FeeProblem,
  type FeeProblemCode,
  type FeeScheduleVersion,
  type LawFeeCode,
} from "./fee-schedule";
// The name of a fee item as a person reads it: pure, so the record's call mode takes it through this door and not the
// module's ui barrel, which reaches the server's store by its types (tests/dia-ly.test.tsx).
export { feeItemName } from "./ui/fee-copy";
