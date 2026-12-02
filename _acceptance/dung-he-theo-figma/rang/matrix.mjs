// The matrix written before the stylesheet changes: for each question of the sheet, the roles it
// names, the Figma value of each role in light and dark (read from the .fig by design-assembly's
// reader, never typed), the value of main at 5f7fc488, and — from the answer on the sheet — the
// value the role must hold. The list of spots held for contrast is derived from the ratios, not
// typed: every pair the repository uses as text whose Figma value falls under its threshold.
// Usage: node matrix.mjs [--root DIR] [--bang] [--contrast]
//   --bang      the target table, role × mode → #hex, for the screen check (E13)
//   --contrast  every text pair with its Figma ratio, and the spots under threshold
// Exit: 0 printed; 3 no .fig on this machine.
import { pathToFileURL } from "node:url";
import {
  answers,
  baseColors,
  contrastOf,
  figmaColor,
  figmaExport,
  figmaNumber,
  rootOf,
  say,
} from "./lib.mjs";

const pick = (names, prefix = "color/") =>
  Object.fromEntries(names.map((n) => [n, `${prefix}${n}`]));

export const QUESTIONS = {
  "figma-neutral-roles": {
    ...pick([
      "background",
      "foreground",
      "card",
      "card-foreground",
      "popover",
      "popover-foreground",
      "secondary",
      "secondary-foreground",
      "muted",
      "muted-foreground",
      "accent",
      "accent-foreground",
      "input",
    ]),
    border: "color/border/default",
    sidebar: "color/bg/sidebar",
    "sidebar-foreground": "color/foreground",
    "sidebar-border": "color/border/default",
    "sidebar-accent": "color/accent",
    "sidebar-accent-foreground": "color/accent-foreground",
  },
  "figma-status-tones": {
    destructive: "color/destructive",
    "destructive-foreground": "color/tone/destructive/text",
    success: "color/success",
    "success-foreground": "color/tone/success/text",
    warning: "color/warning",
    "warning-foreground": "color/tone/warning/text",
    info: "color/info",
    "info-foreground": "color/tone/info/text",
  },
  "figma-chart-colors": pick(["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"]),
  // The primary family: the spots held for contrast, and the roles the repository ties to them.
  "figma-contrast-holds": {
    primary: "color/primary",
    "primary-foreground": "color/primary-foreground",
    ring: "color/ring",
    "sidebar-primary": "color/primary",
    "sidebar-primary-foreground": "color/primary-foreground",
    "sidebar-ring": "color/ring",
  },
};

// Roles the repository ties to a held spot: they hold main whenever the spot does (the ring and the
// sidebar's primary are the primary in this repository; text on a held light primary is dark).
const FOLLOWS = {
  "ring:dark": "primary:dark",
  "primary-foreground:dark": "primary:dark",
  "sidebar-primary:dark": "primary:dark",
  "sidebar-primary-foreground:dark": "primary:dark",
  "sidebar-ring:dark": "primary:dark",
  "sidebar-ring:light": "ring:light",
};

// Spots the screens' own check (axe, S4 round 1) found under threshold, on pairs the table above does not declare,
// asked on design/waiting/figma-contrast-holds-2.json; the repository's value holds unless the owner refuses. Each spot
// names its ledger row and the ratio that row must state. The tone labels on their tint and the remove item are
// ReUI arrangements the matrix cannot redraw: their ratios are the ones axe measured in round 1 (run-log.jsonl, r1). The
// column headers are the secondary text at 80% on the muted ground: their ratio is worked out here.
export const HOLDS2 = {
  "card:dark": { row: "figma-hold-card-dark", ratios: ["4.31:1", "3.96:1", "4.11:1", "4.30:1"] },
  "popover:dark": { row: "figma-hold-popover-dark", ratios: ["3.77:1"] },
  "secondary-foreground:light": { row: "figma-hold-secondary-foreground", over: "muted", alpha: 0.8 },
  "secondary-foreground:dark": { row: "figma-hold-secondary-foreground-dark", over: "muted", alpha: 0.8 },
};

// A colour at an alpha over a ground, as the browser paints it (sRGB).
export function blend(fg, alpha, ground) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const f = p(fg);
  const g = p(ground);
  return `#${f.map((c, i) => Math.round(c * alpha + g[i] * (1 - alpha)).toString(16).padStart(2, "0")).join("")}`;
}

// Pairs the repository uses as text (4.5:1) or as a focus mark (3:1), foreground on ground.
export const TEXT_PAIRS = [
  ["foreground", "background", 4.5],
  ["card-foreground", "card", 4.5],
  ["popover-foreground", "popover", 4.5],
  ["muted-foreground", "background", 4.5],
  ["muted-foreground", "card", 4.5],
  ["secondary-foreground", "secondary", 4.5],
  ["sidebar-foreground", "sidebar", 4.5],
  ["primary", "background", 4.5],
  ["primary-foreground", "primary", 4.5],
  ["ring", "background", 3],
  ["destructive", "background", 4.5],
  ["destructive", "card", 4.5],
  ["destructive-foreground", "background", 4.5],
  ["success-foreground", "background", 4.5],
  ["warning-foreground", "background", 4.5],
];

const MODES = ["light", "dark"];

export async function build(root) {
  const exported = await figmaExport();
  if (!exported) return null;
  const sheet = answers(root);
  const { colors: main, tokens: mainTokens } = await baseColors(root);
  const figmaOf = (name, mode) => figmaColor(exported, name, mode);

  // Figma values of every role named, both modes.
  const figma = {};
  for (const roles of Object.values(QUESTIONS))
    for (const [role, name] of Object.entries(roles))
      figma[role] = { light: figmaOf(name, "light"), dark: figmaOf(name, "dark") };

  // Spots held for contrast: a text pair whose Figma value falls under threshold, where main reaches it.
  const pairs = [];
  for (const [fg, bg, min] of TEXT_PAIRS)
    for (const mode of MODES) {
      const f = figma[fg]?.[mode] ?? null;
      const g = figma[bg]?.[mode] ?? main[bg]?.[mode];
      const ratio = f && g ? await contrastOf(root, f, g) : null;
      const m = await contrastOf(root, main[fg][mode], main[bg][mode]);
      pairs.push({ fg, bg, mode, min, figma: f, ground: g, ratio, mainRatio: m });
    }
  const holds = new Map();
  for (const p of pairs)
    if (p.ratio !== null && p.ratio < p.min && p.mainRatio >= p.min && p.figma !== main[p.fg][p.mode])
      holds.set(`${p.fg}:${p.mode}`, p);

  const status = (id) => sheet[id]?.answer ?? null;
  const rows = [];
  for (const [question, roles] of Object.entries(QUESTIONS)) {
    const answer = status(question);
    for (const role of Object.keys(roles))
      for (const mode of MODES) {
        const key = `${role}:${mode}`;
        const f = figma[role][mode];
        const m = main[role]?.[mode] ?? null;
        let target = m;
        let why = "main";
        const held2 = HOLDS2[key] && status("figma-contrast-holds-2") !== "refuse";
        if (answer === "keep" && held2) {
          why = `held for contrast (figma-contrast-holds-2 ${status("figma-contrast-holds-2") ?? "waiting"})`;
        } else if (answer === "keep") {
          if (question === "figma-contrast-holds") {
            const held = holds.get(key) ?? (FOLLOWS[key] && holds.get(FOLLOWS[key]));
            if (held) why = holds.has(key) ? "held for contrast" : `follows ${FOLLOWS[key]}`;
            else if (f) [target, why] = [f, "figma"];
          } else if (question === "figma-status-tones" && role.startsWith("info")) {
            why = "kept fuchsia (VP11)";
          } else if (holds.has(key) && status("figma-contrast-holds") === "keep") {
            why = "held for contrast";
          } else if (f) {
            [target, why] = [f, "figma"];
          } else {
            why = "Figma has no value here";
          }
        } else if (answer === "refuse") {
          why = "refused";
        } else if (answer === null) {
          why = "waiting";
        }
        rows.push({ question, answer, role, mode, figma: f, main: m, target, why });
      }
  }

  // Values that are not colours.
  const weights = {
    question: "figma-font-weights",
    answer: status("figma-font-weights"),
    figma: {
      normal: figmaNumber(exported, "typography/weight/regular"),
      semibold: figmaNumber(exported, "typography/weight/semibold"),
    },
    main: { normal: 400, semibold: 600 },
  };
  weights.target = weights.answer === "keep" ? weights.figma : weights.main;
  const radiusId = Object.keys(sheet).find((id) => id.endsWith("-corner-radius"));
  const radiusSaid = sheet[radiusId]?.said ?? null;
  const toPx = (v) => (String(v).endsWith("rem") ? parseFloat(v) * 16 : parseFloat(v));
  const radius = {
    question: radiusId,
    answer: sheet[radiusId]?.answer ?? null,
    said: radiusSaid,
    figma: figmaNumber(exported, "radius/default"),
    main: toPx(mainTokens.radius.lg.$value),
  };
  radius.target =
    radius.answer === "value" && /(\d+(?:\.\d+)?)\s*px/.test(radiusSaid ?? "")
      ? Number(/(\d+(?:\.\d+)?)\s*px/.exec(radiusSaid)[1])
      : radius.main;
  const typeId = Object.keys(sheet).find((id) => id.endsWith("-type-scale"));
  const typeScale = { question: typeId, answer: sheet[typeId]?.answer ?? null, main: mainTokens.text };

  return { rows, pairs, holds: [...holds.keys()], weights, radius, typeScale, main };
}

async function cli() {
  const root = rootOf();
  const m = await build(root);
  if (!m) {
    say("matrix: no .fig here");
    process.exit(3);
  }
  if (process.argv.includes("--bang")) {
    for (const r of m.rows) say(`${r.role.padEnd(28)} ${r.mode.padEnd(6)} ${r.target}  (${r.why})`);
    return;
  }
  if (process.argv.includes("--contrast")) {
    for (const p of m.pairs)
      say(
        `${`${p.fg} on ${p.bg}`.padEnd(44)} ${p.mode.padEnd(6)} figma ${p.ratio?.toFixed(2) ?? "—"}:1  main ${p.mainRatio?.toFixed(2)}:1  (min ${p.min})`,
      );
    say(`held for contrast: ${m.holds.join(", ")}`);
    return;
  }
  for (const r of m.rows)
    say(
      `${r.question.padEnd(22)} ${String(r.answer).padEnd(6)} ${r.role.padEnd(28)} ${r.mode.padEnd(6)} figma ${String(r.figma).padEnd(9)} main ${String(r.main).padEnd(9)} → ${r.target} (${r.why})`,
    );
  say(`font weights: figma ${JSON.stringify(m.weights.figma)} → ${JSON.stringify(m.weights.target)}`);
  say(`corner radius: figma ${m.radius.figma}px, main ${m.radius.main}px → ${m.radius.target}px`);
  say(`held for contrast: ${m.holds.join(", ")}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await cli();
