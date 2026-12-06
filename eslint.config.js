import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import globals from "globals";

import { plugin as shadcn } from "@shadcn/lint";

import onehubUi from "./tools/eslint-ui/index.mjs";

const UI_FILES = [
  "src/app/**/*.{ts,tsx}",
  "src/components/**/*.{ts,tsx}",
  "src/modules/*/ui/**/*.{ts,tsx}",
];
const VENDOR = ["src/components/ui/**", "src/components/reui/**", "src/hooks/use-mobile.ts"];
const UI_RULES = Object.fromEntries(
  Object.keys(onehubUi.rules).map((r) => [`onehub-ui/${r}`, "error"]),
);
const noImports = (group, message) => ({
  "no-restricted-imports": ["error", { patterns: [{ group, message }] }],
});

export default defineConfig([
  globalIgnores([
    ".next/",
    "dist/",
    "coverage/",
    "node_modules/",
    "src/generated/",
    "next-env.d.ts",
    "playwright-report/",
    "test-results/",
    "src/components/reui/",
    // Not part of the repository: run folders of the acceptance kit and the batch, and worktrees of lanes and
    // sessions. Both sit inside the working tree, so `eslint .` would read them.
    ".acceptance-runs/",
    ".claude/worktrees/",
  ]),
  js.configs.recommended,
  ...nextVitals,
  ...nextTs,
  // A name left unused on purpose: the rest of an object without one key (`{ from: _from, ...rest }`), or a fixture
  // Playwright needs written out (`{ page: _page }`). A name that starts with "_" says so.
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true },
      ],
    },
  },
  // The probes of an acceptance round are its evidence. The gate re-checks a round whose folder a change touches, so
  // a probe is not edited after its round to please the lint (owner, 2026-12-04): these warnings are not reported there.
  {
    files: ["_acceptance/*/rang/**"],
    rules: {
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/no-unused-expressions": "off",
      "import/no-anonymous-default-export": "off",
    },
  },
  { files: ["src/hooks/use-mobile.ts"], rules: { "react-hooks/set-state-in-effect": "off" } },
  // The design-assembly tool is plain Node code the plugin writes; it has no React, so a function
  // whose name starts with "use" (contract.mjs `useClashes`) is not a hook.
  { files: ["tools/design-assembly/**"], rules: { "react-hooks/rules-of-hooks": "off" } },
  {
    files: ["**/*.mjs", "tools/**/*.js"],
    languageOptions: { globals: globals.node },
    rules: { "import/no-anonymous-default-export": "off" },
  },
  {
    files: UI_FILES,
    ignores: VENDOR,
    plugins: { "onehub-ui": onehubUi },
    // Keeps the report of an exception with no reason on the line that switches the lint off.
    processor: "onehub-ui/reasons",
    rules: UI_RULES,
  },
  {
    files: UI_FILES,
    ignores: VENDOR,
    plugins: { shadcn },
    rules: {
      "shadcn/no-restyle": [
        "error",
        {
          contracts: [
            { pattern: "^Button$", allow: ["w-full", "mt-*", "mb-*", "ml-*", "mr-*", "self-*"] },
            // A menu as wide as its content, not as its trigger: the account menu at the foot of the rail
            // (owner, 2026-11-17).
            { pattern: "^DropdownMenuContent$", allow: ["w-*", "min-w-*"] },
          ],
        },
      ],
      "shadcn/no-arbitrary-values": "error",
      "shadcn/no-inline-styles": "error",
    },
  },
  {
    files: ["src/components/templates/**/*.{ts,tsx}"],
    rules: noImports(
      ["@/modules/*", "**/modules/*"],
      "A template receives content through slots, never from a module.",
    ),
  },
  {
    files: ["src/components/candidate/**/*.{ts,tsx}", "src/components/core/**/*.{ts,tsx}"],
    rules: noImports(
      ["@/app/*", "@/modules/*", "**/modules/*"],
      "Shared components know nothing about screens or modules.",
    ),
  },
  {
    files: ["src/components/ui/**/*.{ts,tsx}"],
    rules: noImports(
      ["@/components/candidate/*", "@/components/templates/*", "@/modules/*"],
      "Vendor components stay at the bottom.",
    ),
  },
  prettier,
]);
